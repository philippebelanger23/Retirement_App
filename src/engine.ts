/* ============================================================
   Calculation Engine — Year-by-year retirement projection
   ============================================================ */

import type { AllInputs, ProjectionRow } from './types';

/**
 * Compute the full projection table from retirement start to end.
 *
 * Withdrawal priority: Comptant → CELI → REER
 * REER has a "Base" forced withdrawal (to reach minimum taxable income)
 * and a "Supplément" for any remaining shortfall.
 */
export function computeProjection(inputs: AllInputs): ProjectionRow[] {
    const { client, coutDeVie, rentes } = inputs;
    const years = client.ageFinRetraite - client.ageDebutRetraite + 1;
    const currentYear = new Date().getFullYear();
    // Start year = year when client reaches ageDebutRetraite
    // We assume the plan starts in the current year + 1 or current year
    const startYear = currentYear + 1;

    const rows: ProjectionRow[] = [];

    // Running balances (beginning of period, after growth)
    let balComptant = client.soldeComptant;
    let balCELI = client.soldeCELI;
    let balREER = client.soldeREER;

    for (let i = 0; i < years; i++) {
        const age = client.ageDebutRetraite + i;
        const anneeFiscale = startYear + i;
        const anneeRetraite = i + 1;

        // ── Coût de vie souhaité ─────────────────────────────
        let coutVie: number;
        if (i < coutDeVie.duree1) {
            coutVie = coutDeVie.coutDeVie1 * Math.pow(1 + coutDeVie.indexation1, i);
        } else {
            const j = i - coutDeVie.duree1;
            coutVie = coutDeVie.coutDeVie2 * Math.pow(1 + coutDeVie.indexation2, j);
        }

        // ── Revenus de retraite (bruts) ──────────────────────
        let rrq = 0;
        if (age >= rentes.rrqAgeDebut) {
            const yearsActive = age - rentes.rrqAgeDebut;
            rrq = rentes.rrqAnnuel * Math.pow(1 + rentes.rrqIndexation, yearsActive);
        }

        let psv = 0;
        if (age >= rentes.psvAgeDebut) {
            const yearsActive = age - rentes.psvAgeDebut;
            psv = rentes.psvAnnuel * Math.pow(1 + rentes.psvIndexation, yearsActive);
        }

        let pension = 0;
        if (age >= rentes.pensionAgeDebut) {
            const yearsActive = age - rentes.pensionAgeDebut;
            pension = rentes.pensionAnnuel * Math.pow(1 + rentes.pensionIndexation, yearsActive);
        }

        const revenusBruts = rrq + psv + pension;
        const revenusNets = revenusBruts * (1 - client.tauxImposition);

        // ── Manque à gagner ──────────────────────────────────
        const manqueAGagner = Math.max(0, coutVie - revenusNets);

        // ── VL Début (current balances, already grew from previous year) ──
        const vlDebutComptant = Math.max(0, balComptant);
        const vlDebutCELI = Math.max(0, balCELI);
        const vlDebutREER = Math.max(0, balREER);

        // ── REER Base: forced minimum taxable income ─────────
        // Revenu imposable minimum, indexed each year
        const revImposableMin = client.revenuImposableMin *
            Math.pow(1 + client.revenuImposableMinIndexation, i);

        // The base REER withdrawal forces taxable income up to the minimum
        // Taxable income = revenusBruts + retraitREERTotal
        // We want: revenusBruts + retraitREERBase >= revImposableMin
        let retraitREERBase = 0;
        if (revenusBruts < revImposableMin && vlDebutREER > 0) {
            retraitREERBase = Math.min(
                revImposableMin - revenusBruts,
                vlDebutREER
            );
        }

        // Net value of the REER base withdrawal
        const reerBaseNet = retraitREERBase * (1 - client.tauxImposition);

        // ── Withdrawal cascade for the shortfall ─────────────
        // Remaining shortfall after REER base net contribution
        let remainingShortfall = Math.max(0, manqueAGagner - reerBaseNet);

        // 1. Comptant (non-taxable withdrawals)
        const retraitComptant = Math.min(remainingShortfall, vlDebutComptant);
        remainingShortfall -= retraitComptant;

        // 2. CELI (non-taxable withdrawals)
        const retraitCELI = Math.min(remainingShortfall, vlDebutCELI - 0); // CELI available
        const actualRetraitCELI = Math.min(retraitCELI, Math.max(0, vlDebutCELI));
        remainingShortfall -= actualRetraitCELI;

        // 3. REER Supplément (remaining shortfall, need gross amount)
        // Net shortfall → gross: remaining / (1 - taux)
        let retraitREERSupp = 0;
        if (remainingShortfall > 0 && vlDebutREER - retraitREERBase > 0) {
            const grossNeeded = remainingShortfall / (1 - client.tauxImposition);
            retraitREERSupp = Math.min(
                grossNeeded,
                vlDebutREER - retraitREERBase
            );
        }

        const retraitREERTotal = retraitREERBase + retraitREERSupp;
        const retraitREERNet = retraitREERTotal * (1 - client.tauxImposition);

        // ── Totals ───────────────────────────────────────────
        // ── Totals ───────────────────────────────────────────
        const retraitsBruts = retraitComptant + actualRetraitCELI + retraitREERTotal;
        const retraitsNets = retraitComptant + actualRetraitCELI +
            retraitREERTotal * (1 - client.tauxImposition);
        const revenuImposable = revenusBruts + retraitREERTotal;



        // ── Update balances for next year ────────────────────
        // (balance - withdrawals) × (1 + rendement)
        const returnRate = client.tauxRendementVMD;

        // (balance - withdrawals) × (1 + rendement)
        balComptant = Math.max(0, (vlDebutComptant - retraitComptant)) * (1 + returnRate);
        balCELI = Math.max(0, (vlDebutCELI - actualRetraitCELI)) * (1 + returnRate);
        balREER = Math.max(0, (vlDebutREER - retraitREERTotal)) * (1 + returnRate);

        const soldeTotalFinAnnee = balComptant + balCELI + balREER;

        rows.push({
            ageClient: age,
            anneeFiscale,
            anneeRetraite,
            coutDeVieSouhaite: coutVie,
            rrq,
            psv,
            pension,
            revenusBruts,
            revenusNets,
            manqueAGagner,
            vlDebutComptant,
            retraitComptant,
            vlDebutCELI,
            retraitCELI: actualRetraitCELI,
            vlDebutREER,
            retraitREERBase,
            retraitREERSupp,
            retraitREERTotal,
            retraitREERNet,
            retraitsBruts,
            retraitsNets,
            revenuImposable,
            soldeTotalFinAnnee,
        });
    }

    return rows;
}
