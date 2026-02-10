/* ============================================================
   SoldePlacementsChart — Stacked bar showing investment balances
   Comptant (green), CELI (blue), REER (orange)
   ============================================================ */

import React from 'react';
import {
    BarChart,
    Bar,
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
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: '10px 14px',
            color: '#e2e8f0',
            fontSize: '0.78rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Âge {d.age} — {d.annee}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#4ade80' }}>Comptant:</span>
                <span>{formatCurrency(d.comptant)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#60a5fa' }}>CELI:</span>
                <span>{formatCurrency(d.celi)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                <span style={{ color: '#fb923c' }}>REER:</span>
                <span>{formatCurrency(d.reer)}</span>
            </div>
            <div style={{ borderTop: '1px solid #475569', marginTop: 6, paddingTop: 6, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                <span>Total:</span>
                <span>{formatCurrency(d.total)}</span>
            </div>
        </div>
    );
}

export default function SoldePlacementsChart({ rows }: Props) {
    const data = buildData(rows);

    return (
        <div className="chart-card">
            <h3>Solde Total des Placements</h3>
            <p className="chart-subtitle">Évolution des actifs par type de compte</p>
            <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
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
                    <Legend
                        wrapperStyle={{ fontSize: '0.75rem', paddingTop: 8 }}
                    />
                    <Bar dataKey="comptant" name="Comptant" stackId="a" fill="#4ade80" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="celi" name="CELI" stackId="a" fill="#60a5fa" />
                    <Bar dataKey="reer" name="REER" stackId="a" fill="#fb923c" radius={[2, 2, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
