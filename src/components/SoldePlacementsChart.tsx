/* ============================================================
   SoldePlacementsChart — Stacked bar showing investment balances
   Comptant (green), CELI (blue), REER (orange)
   + total line overlay + depletion reference line
   ============================================================ */

import React from 'react';
import {
    ComposedChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
    ResponsiveContainer,
} from 'recharts';
import type { ProjectionRow } from '../types';
import { formatCurrency } from '../utils/format';

interface Props {
    rows: ProjectionRow[];
    depletionAge: number | null;
    activeAge: number | null;
    onHoverAge: (age: number | null) => void;
}

interface ChartDatum {
    age: number;
    annee: number;
    comptant: number;
    celi: number;
    reer: number;
    total: number;
}

function buildData(rows: ProjectionRow[]): ChartDatum[] {
    return rows.map((r) => ({
        age: r.ageClient,
        annee: r.anneeFiscale,
        comptant: Math.round(r.vlDebutComptant),
        celi: Math.round(r.vlDebutCELI),
        reer: Math.round(r.vlDebutREER),
        total: Math.round(r.vlDebutComptant + r.vlDebutCELI + r.vlDebutREER),
    }));
}

function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0]?.payload as ChartDatum | undefined;
    if (!d) return null;
    return (
        <div style={{
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            padding: '14px 18px',
            color: '#e2e8f0',
            fontSize: '0.78rem',
            minWidth: 190,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        }}>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.85rem' }}>Âge {d.age} — {d.annee}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#4ade80' }}>● Comptant:</span>
                    <span>{formatCurrency(d.comptant)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#60a5fa' }}>● CELI:</span>
                    <span>{formatCurrency(d.celi)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#fb923c' }}>● REER:</span>
                    <span>{formatCurrency(d.reer)}</span>
                </div>
            </div>
            <div style={{ borderTop: '1px solid #475569', marginTop: 6, paddingTop: 6, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                <span>Total:</span>
                <span>{formatCurrency(d.total)}</span>
            </div>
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

export default function SoldePlacementsChart({ rows, depletionAge, activeAge, onHoverAge }: Props) {
    const data = buildData(rows);
    const startAge = rows.length > 0 ? rows[0].ageClient : 60;

    return (
        <div className="chart-card">
            <h3>Solde Total des Placements</h3>
            <p className="chart-subtitle">Évolution des actifs par type de compte</p>
            <ResponsiveContainer width="100%" height={380}>
                <ComposedChart
                    data={data}
                    margin={{ top: 10, right: 20, left: 20, bottom: 5 }}
                    onMouseMove={(state: any) => {
                        if (state?.activePayload?.[0]?.payload) {
                            onHoverAge(state.activePayload[0].payload.age);
                        }
                    }}
                    onMouseLeave={() => onHoverAge(null)}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                        dataKey="age"
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={{ stroke: '#cbd5e1' }}
                        label={{ value: 'Âge', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#94a3b8' }}
                        interval={0}
                        tickFormatter={(age: number) => (age === startAge || age % 5 === 0) ? `${age}` : ''}
                    />
                    <YAxis
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.06)' }} />
                    <Legend content={<CustomLegend />} />
                    {/* Stacked bars */}
                    <Bar dataKey="comptant" name="Comptant" stackId="a" fill="#4ade80" />
                    <Bar dataKey="celi" name="CELI" stackId="a" fill="#60a5fa" />
                    <Bar dataKey="reer" name="REER" stackId="a" fill="#fb923c" radius={[3, 3, 0, 0]} />
                    {/* Depletion reference line */}
                    {depletionAge && (
                        <ReferenceLine
                            x={depletionAge}
                            stroke="#ef4444"
                            strokeDasharray="6 3"
                            strokeWidth={2}
                            label={{
                                value: `Épuisement →`,
                                position: 'top',
                                fontSize: 10,
                                fill: '#ef4444',
                                fontWeight: 700,
                            }}
                        />
                    )}
                    {/* Linked hover highlight */}
                    {activeAge && (
                        <ReferenceLine
                            x={activeAge}
                            stroke="#3b82f6"
                            strokeDasharray="3 3"
                            strokeWidth={1}
                            strokeOpacity={0.5}
                        />
                    )}
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}
