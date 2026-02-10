/* ============================================================
   App — Root component for Planning Décaissement Retraite
   ============================================================ */

import React, { useState, useMemo } from 'react';
import { TrendingDown, Landmark, PiggyBank, Calculator } from 'lucide-react';
import type { AllInputs } from './types';
import { computeProjection } from './engine';
import { formatCurrency } from './utils/format';
import Sidebar from './components/Sidebar';
import ProjectionTable from './components/ProjectionTable';
import SoldePlacementsChart from './components/SoldePlacementsChart';
import CoutDeVieChart from './components/CoutDeVieChart';

/* ── Default inputs matching the Excel screenshot ────────── */
const DEFAULT_INPUTS: AllInputs = {
    client: {
        nomClient: '',
        ageDebutRetraite: 62,
        ageFinRetraite: 95,
        soldeComptant: 100_000,
        soldeCELI: 145_000,
        soldeREER: 348_000,
        tauxRendementVMD: 0.05,
        tauxImposition: 0.25,
        revenuImposableMin: 25_000,
        revenuImposableMinIndexation: 0.02,
    },
    coutDeVie: {
        coutDeVie1: 55_000,
        indexation1: 0.02,
        duree1: 24,
        coutDeVie2: 45_000,
        indexation2: 0.02,
    },
    rentes: {
        rrqAnnuel: 16_200,
        rrqIndexation: 0.02,
        rrqAgeDebut: 65,
        psvAnnuel: 8_620,
        psvIndexation: 0.02,
        psvAgeDebut: 65,
        pensionAnnuel: 36_000,
        pensionIndexation: 0.00,
        pensionAgeDebut: 65,
    },
};

export default function App() {
    const [inputs, setInputs] = useState<AllInputs>(DEFAULT_INPUTS);

    const rows = useMemo(() => computeProjection(inputs), [inputs]);

    /* ── KPI computations ──────────────────────────────────── */
    const totalPlacements = inputs.client.soldeComptant + inputs.client.soldeCELI + inputs.client.soldeREER;
    const dureeRetraite = inputs.client.ageFinRetraite - inputs.client.ageDebutRetraite;
    const totalRetraitsNets = rows.reduce((s, r) => s + r.retraitsNets, 0);
    const totalRevenusNets = rows.reduce((s, r) => s + r.revenusNets, 0);

    // Year when all placements are depleted
    const depletionRow = rows.find((r) =>
        r.vlDebutComptant <= 0 && r.vlDebutCELI <= 0 && r.vlDebutREER <= 0
    );
    const depletionAge = depletionRow ? depletionRow.ageClient : null;
    const lastYearWithFunds = depletionAge ? depletionAge - 1 : inputs.client.ageFinRetraite;

    // Average annual cost of living
    const avgCoutVie = rows.reduce((s, r) => s + r.coutDeVieSouhaite, 0) / rows.length;

    return (
        <div className="app-layout">
            {/* ── Sidebar ──────────────────────────────────────── */}
            <Sidebar inputs={inputs} onChange={setInputs} />

            {/* ── Main Content ─────────────────────────────────── */}
            <div className="main-content">
                {/* Header */}
                <div className="main-header">
                    <div>
                        <h1>Projection de Décaissement</h1>
                        {inputs.client.nomClient && (
                            <span className="client-name">{inputs.client.nomClient}</span>
                        )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                        {dureeRetraite} ans · {inputs.client.ageDebutRetraite} → {inputs.client.ageFinRetraite} ans
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="main-body">
                    {/* KPI Strip */}
                    <div className="kpi-strip">
                        <div className="kpi-card kpi-blue">
                            <span className="kpi-label"><PiggyBank size={12} style={{ marginRight: 4, verticalAlign: -1 }} />Placements Initiaux</span>
                            <span className="kpi-value">{formatCurrency(totalPlacements)}</span>
                            <span className="kpi-sub">Comptant + CELI + REER</span>
                        </div>
                        <div className={`kpi-card ${depletionAge && depletionAge <= inputs.client.ageFinRetraite ? 'kpi-red' : 'kpi-green'}`}>
                            <span className="kpi-label"><TrendingDown size={12} style={{ marginRight: 4, verticalAlign: -1 }} />Fonds Suffisants Jusqu'à</span>
                            <span className="kpi-value">{lastYearWithFunds} ans</span>
                            <span className="kpi-sub">
                                {depletionAge && depletionAge <= inputs.client.ageFinRetraite
                                    ? `Épuisement à ${depletionAge} ans`
                                    : 'Capital suffisant ✓'}
                            </span>
                        </div>
                        <div className="kpi-card kpi-purple">
                            <span className="kpi-label"><Landmark size={12} style={{ marginRight: 4, verticalAlign: -1 }} />Total Revenus Nets (Rentes)</span>
                            <span className="kpi-value">{formatCurrency(totalRevenusNets)}</span>
                            <span className="kpi-sub">RRQ + PSV + Pension (après impôt)</span>
                        </div>
                        <div className="kpi-card kpi-orange">
                            <span className="kpi-label"><Calculator size={12} style={{ marginRight: 4, verticalAlign: -1 }} />Coût de Vie Moyen</span>
                            <span className="kpi-value">{formatCurrency(Math.round(avgCoutVie))}</span>
                            <span className="kpi-sub">Moyenne annuelle sur {dureeRetraite} ans</span>
                        </div>
                    </div>

                    {/* Projection Table */}
                    <ProjectionTable rows={rows} />

                    {/* Charts */}
                    <div className="charts-grid">
                        <SoldePlacementsChart rows={rows} />
                        <CoutDeVieChart rows={rows} tauxImposition={inputs.client.tauxImposition} />
                    </div>
                </div>
            </div>
        </div>
    );
}
