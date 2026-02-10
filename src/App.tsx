/* ============================================================
   App — Root component for Planning Décaissement Retraite
   ============================================================ */

import React, { useState, useMemo, useCallback } from 'react';
import type { AllInputs } from './types';
import { computeProjection } from './engine';
import Sidebar from './components/Sidebar';
import ProjectionTable from './components/ProjectionTable';
import SoldePlacementsChart from './components/SoldePlacementsChart';
import CoutDeVieChart from './components/CoutDeVieChart';
import ScenariosView from './components/ScenariosView';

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
    const [activeAge, setActiveAge] = useState<number | null>(null);
    const [activeView, setActiveView] = useState<'projection' | 'scenarios'>('projection');

    const rows = useMemo(() => computeProjection(inputs), [inputs]);

    const handleHoverAge = useCallback((age: number | null) => setActiveAge(age), []);

    /* ── Derived values ────────────────────────────────────── */
    const dureeRetraite = inputs.client.ageFinRetraite - inputs.client.ageDebutRetraite;

    // Age when all placements are depleted
    const depletionRow = rows.find((r) =>
        r.vlDebutComptant <= 0 && r.vlDebutCELI <= 0 && r.vlDebutREER <= 0
    );
    const depletionAge = depletionRow ? depletionRow.ageClient : null;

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
                    <div className="view-toggle" style={{ marginLeft: 'auto' }}>
                        <div className="toggle-track" style={{ width: 220, background: '#f3f4f6' }}>
                            <div className={`toggle-pill ${activeView === 'scenarios' ? 'right' : ''}`} style={{ width: '50%' }} />
                            <button className={`toggle-btn ${activeView === 'projection' ? 'active' : ''}`} onClick={() => setActiveView('projection')}>
                                Projection
                            </button>
                            <button className={`toggle-btn ${activeView === 'scenarios' ? 'active' : ''}`} onClick={() => setActiveView('scenarios')}>
                                Scénarios
                            </button>
                        </div>
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="main-body">
                    {activeView === 'projection' ? (
                        <>
                            {/* Projection Table */}
                            <ProjectionTable rows={rows} />

                            {/* Charts */}
                            <div className="charts-grid">
                                <SoldePlacementsChart rows={rows} depletionAge={depletionAge} activeAge={activeAge} onHoverAge={handleHoverAge} />
                                <CoutDeVieChart
                                    rows={rows}
                                    activeAge={activeAge}
                                    onHoverAge={handleHoverAge}
                                    phaseTransitionAge={
                                        inputs.coutDeVie.duree1 > 0 && inputs.coutDeVie.duree1 < rows.length
                                            ? inputs.client.ageDebutRetraite + inputs.coutDeVie.duree1
                                            : null
                                    }
                                />
                            </div>
                        </>
                    ) : (
                        <ScenariosView inputs={inputs} />
                    )}
                </div>
            </div>
        </div>
    );
}
