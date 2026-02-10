/* ============================================================
   CoutDeVieChart — Combo chart: stacked bar (withdrawals) + line (cost)
   Shows how the cost of living is financed each year
   + shortfall fill area + rentes breakdown tooltip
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
    ReferenceLine,
    ResponsiveContainer,
} from 'recharts';
import type { ProjectionRow } from '../types';
import { formatCurrency } from '../utils/format';

interface Props {
    rows: ProjectionRow[];
    phaseTransitionAge: number | null;
    activeAge: number | null;
    onHoverAge: (age: number | null) => void;
}

interface ChartDatum {
    age: number;
    annee: number;
    revenusNets: number;
    retraitComptant: number;
    retraitCELI: number;
    retraitREERNet: number;
    coutDeVie: number;
    shortfall: number;
    // Raw rentes for tooltip breakdown
    rrq: number;
    psv: number;
    pension: number;
}

function buildData(rows: ProjectionRow[]): ChartDatum[] {
    return rows.map((r) => {
        const totalFin = r.revenusNets + r.retraitComptant + r.retraitCELI + r.retraitREERNet;
        const gap = Math.max(0, r.coutDeVieSouhaite - totalFin);
        return {
            age: r.ageClient,
            annee: r.anneeFiscale,
            revenusNets: Math.round(r.revenusNets),
            retraitComptant: Math.round(r.retraitComptant),
            retraitCELI: Math.round(r.retraitCELI),
            retraitREERNet: Math.round(r.retraitREERNet),
            coutDeVie: Math.round(r.coutDeVieSouhaite),
            shortfall: Math.round(gap),
            rrq: Math.round(r.rrq * (1 - (r.revenusBruts > 0 ? r.revenusNets / r.revenusBruts : 0))),
            psv: Math.round(r.psv * (1 - (r.revenusBruts > 0 ? 1 - r.revenusNets / r.revenusBruts : 0))),
            pension: Math.round(r.pension * (1 - (r.revenusBruts > 0 ? 1 - r.revenusNets / r.revenusBruts : 0))),
        };
    });
}

/* We need the raw rows for the rentes breakdown in the tooltip */
function CustomTooltip({ active, payload, label, rows }: any) {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0]?.payload as ChartDatum | undefined;
    if (!d) return null;
    const totalFin = d.revenusNets + d.retraitComptant + d.retraitCELI + d.retraitREERNet;
    const gap = d.coutDeVie - totalFin;

    // Find matching row for rentes breakdown
    const row = rows?.find((r: ProjectionRow) => r.ageClient === d.age);
    const tauxNet = row && row.revenusBruts > 0 ? row.revenusNets / row.revenusBruts : 1;

    return (
        <div style={{
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            padding: '14px 18px',
            color: '#e2e8f0',
            fontSize: '0.78rem',
            minWidth: 230,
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
                {/* Rentes breakdown — sub-items */}
                {row && (row.rrq > 0 || row.psv > 0 || row.pension > 0) && (
                    <div style={{ paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 1, fontSize: '0.7rem', color: '#94a3b8' }}>
                        {row.rrq > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                                <span>RRQ:</span>
                                <span>{formatCurrency(Math.round(row.rrq * tauxNet))}</span>
                            </div>
                        )}
                        {row.psv > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                                <span>PSV:</span>
                                <span>{formatCurrency(Math.round(row.psv * tauxNet))}</span>
                            </div>
                        )}
                        {row.pension > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                                <span>Pension:</span>
                                <span>{formatCurrency(Math.round(row.pension * tauxNet))}</span>
                            </div>
                        )}
                    </div>
                )}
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
            {payload.map((entry: any, i: number) => {
                // Hide the shortfall from legend
                if (entry.dataKey === 'shortfall') return null;
                return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: '#64748b' }}>
                        {entry.type === 'line' ? (
                            <div style={{ width: 16, height: 2, background: entry.color, borderRadius: 1 }} />
                        ) : (
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: entry.color }} />
                        )}
                        <span>{entry.value}</span>
                    </div>
                );
            })}
        </div>
    );
}

export default function CoutDeVieChart({ rows, phaseTransitionAge, activeAge, onHoverAge }: Props) {
    const data = buildData(rows);
    const startAge = rows.length > 0 ? rows[0].ageClient : 60;

    return (
        <div className="chart-card">
            <h3>Financement du Coût de Vie</h3>
            <p className="chart-subtitle">Sources de revenus vs coût de vie souhaité</p>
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
                    <Tooltip content={<CustomTooltip rows={rows} />} cursor={{ fill: 'rgba(59, 130, 246, 0.06)' }} />
                    <Legend content={<CustomLegend />} />
                    {/* Stacked bars — solid colors */}
                    <Bar dataKey="revenusNets" name="Revenus Nets (Rentes)" stackId="fin" fill="#a78bfa" />
                    <Bar dataKey="retraitComptant" name="Comptant" stackId="fin" fill="#4ade80" />
                    <Bar dataKey="retraitCELI" name="CELI" stackId="fin" fill="#60a5fa" />
                    <Bar dataKey="retraitREERNet" name="REER (Net)" stackId="fin" fill="#fb923c" radius={[3, 3, 0, 0]} />
                    {/* Shortfall bar — stacked on top of financing, shows the gap in red */}
                    <Bar dataKey="shortfall" name="Manque" stackId="fin" fill="#ef4444" fillOpacity={0.35} radius={[3, 3, 0, 0]} />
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
                    {/* Phase 1 → Phase 2 transition marker */}
                    {phaseTransitionAge && (
                        <ReferenceLine
                            x={phaseTransitionAge}
                            stroke="#94a3b8"
                            strokeDasharray="4 4"
                            strokeWidth={1.5}
                            label={{
                                value: 'Phase 2 -',
                                position: 'insideTopRight',
                                fill: '#64748b',
                                fontSize: 11,
                                fontWeight: 700,
                                dy: 6,
                                dx: 4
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
