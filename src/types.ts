/* ============================================================
   Types — Planning Décaissement Retraite
   ============================================================ */

export interface ClientInputs {
    nomClient: string;
    ageDebutRetraite: number;
    ageFinRetraite: number;
    soldeComptant: number;
    soldeCELI: number;
    soldeREER: number;
    tauxRendementVMD: number;   // e.g. 0.05 for 5%
    tauxImposition: number;     // e.g. 0.25 for 25%
    revenuImposableMin: number;
    revenuImposableMinIndexation: number; // e.g. 0.02

}

export interface CoutDeVieInputs {
    coutDeVie1: number;
    indexation1: number;       // e.g. 0.02
    duree1: number;            // years
    coutDeVie2: number;
    indexation2: number;
}

export interface RenteInputs {
    rrqAnnuel: number;
    rrqIndexation: number;
    rrqAgeDebut: number;
    psvAnnuel: number;
    psvIndexation: number;
    psvAgeDebut: number;
    pensionAnnuel: number;
    pensionIndexation: number;
    pensionAgeDebut: number;
}

export interface AllInputs {
    client: ClientInputs;
    coutDeVie: CoutDeVieInputs;
    rentes: RenteInputs;
}

export interface ProjectionRow {
    ageClient: number;
    anneeFiscale: number;
    anneeRetraite: number;
    // Coût de vie
    coutDeVieSouhaite: number;
    // Revenus de retraite (bruts)
    rrq: number;
    psv: number;
    pension: number;
    revenusBruts: number;
    revenusNets: number;
    manqueAGagner: number;
    // Placements VMD
    vlDebutComptant: number;
    retraitComptant: number;
    vlDebutCELI: number;
    retraitCELI: number;
    vlDebutREER: number;
    retraitREERBase: number;
    retraitREERSupp: number;
    retraitREERTotal: number;
    retraitREERNet: number;
    // Totals
    retraitsBruts: number;
    retraitsNets: number;
    revenuImposable: number;

    soldeTotalFinAnnee: number;
}
