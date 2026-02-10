/* ============================================================
   ScenariosView — Sensitivity Analysis Matrix
   Shows Depletion Age or Residual Value based on varying inputs.
   ============================================================ */

import React, { useMemo } from 'react';
import { AllInputs, ProjectionRow } from '../types';
import { computeProjection } from '../engine';
import SensitivityMatrix, { MatrixCell } from './SensitivityMatrix';
import { formatCurrency } from '../utils/format';

interface ScenariosViewProps {
    inputs: AllInputs;
}

// Configuration for sensitivity steps
const RATE_STEPS = [-0.01, -0.005, 0, 0.005, 0.01]; // -1% to +1%
const INFL_STEPS = [-0.01, -0.005, 0, 0.005, 0.01]; // -1% to +1%
const EXPENSE_STEPS = [-0.10, -0.05, 0, 0.05, 0.10]; // -10% to +10%
const PORTFOLIO_STEPS = [-0.10, -0.05, 0, 0.05, 0.10]; // -10% to +10%
const RRQ_AGE_STEPS = [60, 62, 65, 67, 70]; // Specific ages for RRQ start

// Helper to determine cell color based on depletion age and residual value
function getCellColor(age: number | null, targetAge: number, residual: number, initialPortfolio: number): string {
    // 1. Failure (Depletion before target age)
    if (age && age < targetAge) {
        if (age < targetAge - 5) return '#fee2e2'; // Red (Early depletion)
        return '#ffedd5'; // Orange/Yellow (Near depletion)
    }

    // 2. Success (Survived to target age)
    if (residual >= initialPortfolio) {
        return '#bbf7d0'; // Darker Green (Growth/Preservation)
    }
    return '#dcfce7'; // Light Green (Survival but consumption)
}

interface SimResult {
    depletionAge: number | null;
    residualValue: number;
}

function runSimulation(inputs: AllInputs, targetAge: number): SimResult {
    const rows = computeProjection(inputs);

    // Check for depletion
    const depletionRow = rows.find((r) =>
        r.vlDebutComptant <= 0 && r.vlDebutCELI <= 0 && r.vlDebutREER <= 0
    );

    if (depletionRow) {
        return { depletionAge: depletionRow.ageClient, residualValue: 0 };
    }

    // No depletion, get last row's total balance
    const lastRow = rows[rows.length - 1];
    return { depletionAge: null, residualValue: lastRow ? lastRow.soldeTotalFinAnnee : 0 };
}

function formatResidual(val: number): string {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} M$`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)} k$`;
    return `${val.toFixed(0)} $`;
}

export default function ScenariosView({ inputs }: ScenariosViewProps) {
    const baseRate = inputs.client.tauxRendementVMD;
    const baseInfl = inputs.coutDeVie.indexation1;
    const baseExpense1 = inputs.coutDeVie.coutDeVie1;
    const baseExpense2 = inputs.coutDeVie.coutDeVie2;
    const basePortfolio = inputs.client.soldeComptant + inputs.client.soldeCELI + inputs.client.soldeREER;
    const targetAge = inputs.client.ageFinRetraite;
    // For heatmap comparison
    const initialTotal = basePortfolio;

    // ── Shared Matrix Generator ───────────────────────────────────────────── //
    const generateMatrix = (
        rowSteps: number[],
        colSteps: number[],
        getRowLabel: (d: number) => string,
        getColLabel: (d: number) => string,
        alterInputs: (inputs: AllInputs, rowVal: number, colVal: number) => AllInputs,
        isBase: (r: number, c: number) => boolean
    ) => {
        return rowSteps.map((rowVal) => {
            return colSteps.map((colVal) => {
                const scenarioInputs = alterInputs(JSON.parse(JSON.stringify(inputs)), rowVal, colVal);
                const { depletionAge, residualValue } = runSimulation(scenarioInputs, targetAge);

                const cellIsBase = isBase(rowVal, colVal);

                let displayValue = '> 95 ans';
                let description = '';

                if (depletionAge) {
                    displayValue = `${depletionAge} ans`;
                } else {
                    displayValue = '95+ ans';
                    description = formatResidual(residualValue);
                }

                return {
                    value: displayValue,
                    description,
                    bgColor: getCellColor(depletionAge, targetAge, residualValue, initialTotal),
                    isBase: cellIsBase
                } as MatrixCell;
            });
        });
    };

    // ── Table 1: Rate vs Inflation ────────────────────────────────────────── //
    const matrix1 = useMemo(() => {
        return generateMatrix(
            INFL_STEPS,
            RATE_STEPS,
            (d) => `${((baseInfl + d) * 100).toFixed(1)}%`,
            (d) => `${((baseRate + d) * 100).toFixed(1)}%`,
            (inp, inflDelta, rateDelta) => {
                inp.client.tauxRendementVMD = baseRate + rateDelta;
                inp.coutDeVie.indexation1 = baseInfl + inflDelta;
                inp.coutDeVie.indexation2 = baseInfl + inflDelta;
                return inp;
            },
            (r, c) => r === 0 && c === 0
        );
    }, [inputs, baseRate, baseInfl, targetAge]);

    // ── Table 2: Rate vs Expenses ────────────────────────────────────────── //
    const matrix2 = useMemo(() => {
        return generateMatrix(
            EXPENSE_STEPS,
            RATE_STEPS,
            (d) => {
                const val = baseExpense1 * (1 + d);
                return val >= 1000 ? `${(val / 1000).toFixed(0)}k$` : `${val.toFixed(0)}$`;
            },
            (d) => `${((baseRate + d) * 100).toFixed(1)}%`,
            (inp, expDelta, rateDelta) => {
                const multiplier = 1 + expDelta;
                inp.client.tauxRendementVMD = baseRate + rateDelta;
                inp.coutDeVie.coutDeVie1 = baseExpense1 * multiplier;
                inp.coutDeVie.coutDeVie2 = baseExpense2 * multiplier;
                return inp;
            },
            (r, c) => r === 0 && c === 0
        );
    }, [inputs, baseRate, baseExpense1, baseExpense2, targetAge]);

    // ── Table 3: Rate vs Portfolio ────────────────────────────────────────── //
    const matrix3 = useMemo(() => {
        return generateMatrix(
            PORTFOLIO_STEPS,
            RATE_STEPS,
            (d) => {
                const val = basePortfolio * (1 + d);
                return val >= 1000000 ? `${(val / 1000000).toFixed(2)}M$` : `${(val / 1000).toFixed(0)}k$`;
            },
            (d) => `${((baseRate + d) * 100).toFixed(1)}%`,
            (inp, portDelta, rateDelta) => {
                const multiplier = 1 + portDelta;
                inp.client.tauxRendementVMD = baseRate + rateDelta;
                inp.client.soldeComptant = inputs.client.soldeComptant * multiplier;
                inp.client.soldeCELI = inputs.client.soldeCELI * multiplier;
                inp.client.soldeREER = inputs.client.soldeREER * multiplier;
                return inp;
            },
            (r, c) => r === 0 && c === 0
        );
    }, [inputs, baseRate, basePortfolio, targetAge]);

    // ── Table 4: Rate vs RRQ Start Age ────────────────────────────────────── //
    const matrix4 = useMemo(() => {
        // Rows: RRQ Age Steps, Cols: Rate Steps
        return generateMatrix(
            RRQ_AGE_STEPS,
            RATE_STEPS,
            (age) => `${age} ans`,
            (d) => `${((baseRate + d) * 100).toFixed(1)}%`,
            (inp, rrqAge, rateDelta) => {
                inp.client.tauxRendementVMD = baseRate + rateDelta;
                inp.rentes.rrqAgeDebut = rrqAge;
                return inp;
            },
            (r, c) => r === inputs.rentes.rrqAgeDebut && c === 0
        );
    }, [inputs, baseRate, targetAge]);

    const rateLabels = RATE_STEPS.map(d => `${((baseRate + d) * 100).toFixed(1)}%`);
    const inflLabels = INFL_STEPS.map(d => `${((baseInfl + d) * 100).toFixed(1)}%`);
    const expenseLabels = EXPENSE_STEPS.map(d => {
        const val = baseExpense1 * (1 + d);
        return val >= 1000 ? `${(val / 1000).toFixed(0)}k$` : `${val.toFixed(0)}$`;
    });
    const portfolioLabels = PORTFOLIO_STEPS.map(d => {
        const val = basePortfolio * (1 + d);
        return val >= 1000000 ? `${(val / 1000000).toFixed(2)}M$` : `${(val / 1000).toFixed(0)}k$`;
    });
    const rrqLabels = RRQ_AGE_STEPS.map(age => `${age} ans`);

    return (
        <div className="scenarios-view" style={{ padding: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
                <SensitivityMatrix
                    title="Scenario 1: Rendement vs. Inflation"
                    data={matrix1}
                    rowLabels={inflLabels}
                    colLabels={rateLabels}
                    rowTitle="Indexation Cost of Living"
                    colTitle="Rendement Portefeuille (VMD)"
                />

                <SensitivityMatrix
                    title={`Scenario 2: Rendement vs. Dépenses (Base: ${(baseExpense1 / 1000).toFixed(0)}k$)`}
                    data={matrix2}
                    rowLabels={expenseLabels}
                    colLabels={rateLabels}
                    rowTitle="Dépenses Annuelles"
                    colTitle="Rendement Portefeuille (VMD)"
                />

                <SensitivityMatrix
                    title={`Scenario 3: Rendement vs. Valeur du Portefeuille (Base: ${(basePortfolio / 1000).toFixed(0)}k$)`}
                    data={matrix3}
                    rowLabels={portfolioLabels}
                    colLabels={rateLabels}
                    rowTitle="Valeur Totale Portefeuille"
                    colTitle="Rendement Portefeuille (VMD)"
                />

                <SensitivityMatrix
                    title="Scenario 4: Rendement vs. Âge début RRQ"
                    data={matrix4}
                    rowLabels={rrqLabels}
                    colLabels={rateLabels}
                    rowTitle="Âge début RRQ"
                    colTitle="Rendement Portefeuille (VMD)"
                />
            </div>


        </div>
    );
}
