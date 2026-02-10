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
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            padding: '14px 18px',
            color: '#e2e8f0',
            fontSize: '0.78rem',
            minWidth: 210,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.85rem' }}>Âge {d.age} — {d.annee}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, color: '#fca5a5', fontWeight: 600 }}>
                <span>Coût de vie:</span>
                <span>{formatCurrency(d.coutDeVie)}</span>
            </div>
            <div style={{ borderTop: '1px solid #475569', margin: '6px 0', paddingTop: 6, fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Financement
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#a78bfa' }}>● Revenus Nets:</span>
                    <span>{formatCurrency(d.revenusNets)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#4ade80' }}>● Comptant:</span>
                    <span>{formatCurrency(d.retraitComptant)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#60a5fa' }}>● CELI:</span>
                    <span>{formatCurrency(d.retraitCELI)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#fb923c' }}>● REER (Net):</span>
                    <span>{formatCurrency(d.retraitREERNet)}</span>
                </div>
            </div>
            {gap > 1 && (
                <div style={{ borderTop: '1px solid #475569', marginTop: 6, paddingTop: 6, color: '#ef4444', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span>⚠ Manque:</span>
                    <span>{formatCurrency(gap)}</span>
                </div>
            )}
        </div>
    );
}

/* Custom legend with colored dots */
function CustomLegend({ payload }: any) {
    if (!payload) return null;
    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, paddingTop: 12, flexWrap: 'wrap' }}>
            {payload.map((entry: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#64748b' }}>
                    {entry.type === 'line' ? (
                        <div style={{ width: 16, height: 2, background: entry.color, borderRadius: 1 }} />
                    ) : (
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: entry.color }} />
                    )}
                    <span>{entry.value}</span>
                </div>
            ))}
        </div>
    );
}

export default function CoutDeVieChart({ rows, tauxImposition }: Props) {
    const data = buildData(rows, tauxImposition);

    return (
        <div className="chart-card">
            <h3>Financement du Coût de Vie</h3>
            <p className="chart-subtitle">Sources de revenus vs coût de vie souhaité</p>
            <ResponsiveContainer width="100%" height={380}>
                <ComposedChart data={data} margin={{ top: 10, right: 20, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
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
                        axisLine={false}
                        tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.06)' }} />
                    <Legend content={<CustomLegend />} />
                    {/* Stacked bars — solid colors */}
                    <Bar dataKey="revenusNets" name="Revenus Nets (Rentes)" stackId="fin" fill="#a78bfa" />
                    <Bar dataKey="retraitComptant" name="Comptant" stackId="fin" fill="#4ade80" />
                    <Bar dataKey="retraitCELI" name="CELI" stackId="fin" fill="#60a5fa" />
                    <Bar dataKey="retraitREERNet" name="REER (Net)" stackId="fin" fill="#fb923c" radius={[3, 3, 0, 0]} />
                    {/* Line for cost of living target */}
                    <Line
                        type="monotone"
                        dataKey="coutDeVie"
                        name="Coût de Vie"
                        stroke="#dc2626"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5, fill: '#dc2626', stroke: '#fff', strokeWidth: 2 }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}
