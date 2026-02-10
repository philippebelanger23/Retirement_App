/* ============================================================
   CoutDeVieChart — Combo chart: stacked bar (withdrawals) + line (cost)
   Shows how the cost of living is financed each year
   ============================================================ */

import React from 'react';
import {
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import type { ProjectionRow } from '../types';
import { formatCurrency } from '../utils/format';

interface Props {
    rows: ProjectionRow[];
    tauxImposition: number;
}

interface ChartDatum {
    age: number;
    annee: number;
    revenusNets: number;
    retraitComptant: number;
    retraitCELI: number;
    retraitREERNet: number;
    coutDeVie: number;
}

function buildData(rows: ProjectionRow[], tauxImp: number): ChartDatum[] {
    return rows.map((r) => ({
        age: r.ageClient,
        annee: r.anneeFiscale,
        revenusNets: Math.round(r.revenusNets),
        retraitComptant: Math.round(r.retraitComptant),
        retraitCELI: Math.round(r.retraitCELI),
        retraitREERNet: Math.round(r.retraitREERTotal * (1 - tauxImp)),
        coutDeVie: Math.round(r.coutDeVieSouhaite),
    }));
}

function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0]?.payload as ChartDatum | undefined;
    if (!d) return null;
    const totalFin = d.revenusNets + d.retraitComptant + d.retraitCELI + d.retraitREERNet;
    const gap = d.coutDeVie - totalFin;
    return (
        <div style={{
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: '10px 14px',
            color: '#e2e8f0',
            fontSize: '0.78rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Âge {d.age} — {d.annee}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, color: '#dc2626', fontWeight: 600 }}>
                <span>Coût de vie:</span>
                <span>{formatCurrency(d.coutDeVie)}</span>
            </div>
            <div style={{ borderTop: '1px solid #475569', margin: '4px 0', paddingTop: 4, fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase' }}>
                Financement
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#a78bfa' }}>Revenus Nets:</span>
                <span>{formatCurrency(d.revenusNets)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#4ade80' }}>Retrait Comptant:</span>
                <span>{formatCurrency(d.retraitComptant)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#60a5fa' }}>Retrait CELI:</span>
                <span>{formatCurrency(d.retraitCELI)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#fb923c' }}>Retrait REER (Net):</span>
                <span>{formatCurrency(d.retraitREERNet)}</span>
            </div>
            {gap > 1 && (
                <div style={{ borderTop: '1px solid #475569', marginTop: 4, paddingTop: 4, color: '#ef4444', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Manque:</span>
                    <span>{formatCurrency(gap)}</span>
                </div>
            )}
        </div>
    );
}

export default function CoutDeVieChart({ rows, tauxImposition }: Props) {
    const data = buildData(rows, tauxImposition);

    return (
        <div className="chart-card">
            <h3>Financement du Coût de Vie</h3>
            <p className="chart-subtitle">Sources de revenus vs coût de vie souhaité</p>
            <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                        dataKey="age"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#cbd5e1' }}
                        label={{ value: 'Âge', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#94a3b8' }}
                    />
                    <YAxis
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: 8 }} />
                    {/* Stacked bars for financing sources */}
                    <Bar dataKey="revenusNets" name="Revenus Nets (Rentes)" stackId="fin" fill="#a78bfa" />
                    <Bar dataKey="retraitComptant" name="Comptant" stackId="fin" fill="#4ade80" />
                    <Bar dataKey="retraitCELI" name="CELI" stackId="fin" fill="#60a5fa" />
                    <Bar dataKey="retraitREERNet" name="REER (Net)" stackId="fin" fill="#fb923c" radius={[2, 2, 0, 0]} />
                    {/* Line for cost of living target */}
                    <Line
                        type="monotone"
                        dataKey="coutDeVie"
                        name="Coût de Vie"
                        stroke="#dc2626"
                        strokeWidth={2.5}
                        dot={false}
                        strokeDasharray="0"
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}
