/* ============================================================
   ProjectionTable — Year-by-year retirement projection display
   Grouped columns with sticky headers and first 3 columns
   ============================================================ */

import React from 'react';
import type { ProjectionRow } from '../types';
import { formatCurrency } from '../utils/format';

interface ProjectionTableProps {
    rows: ProjectionRow[];
}

function fmt(v: number): string {
    return formatCurrency(Math.round(v));
}

function fmtOrDash(v: number): string {
    if (v === 0) return '-';
    return fmt(v);
}

export default function ProjectionTable({ rows }: ProjectionTableProps) {
    return (
        <div className="table-container">
            <div className="table-scroll">
                <table className="projection-table">
                    <thead>
                        {/* ── Group Header Row ─────────────────────── */}
                        <tr className="group-header">
                            <th className="gh-identity sticky col-age" rowSpan={2} style={{ textAlign: 'center' }}>Âge</th>
                            <th className="gh-identity sticky col-year" rowSpan={2} style={{ textAlign: 'center' }}>Année<br />Fiscale</th>
                            <th className="gh-identity sticky col-ryear" rowSpan={2} style={{ textAlign: 'center' }}>Année<br />Retraite</th>
                            <th className="gh-cost" rowSpan={2} style={{ textAlign: 'center' }}>Coût de Vie<br />Souhaité</th>
                            <th className="gh-revenue" colSpan={3} style={{ textAlign: 'center' }}>Revenus de Retraite</th>
                            <th className="gh-revenue" colSpan={2} style={{ textAlign: 'center' }}>Revenus</th>
                            <th className="gh-revenue" rowSpan={2} style={{ textAlign: 'center' }}>Manque<br />à Gagner</th>
                            <th className="gh-vmd" colSpan={2} style={{ textAlign: 'center' }}>Comptant</th>
                            <th className="gh-vmd" colSpan={2} style={{ textAlign: 'center' }}>CELI</th>
                            <th className="gh-vmd" colSpan={4} style={{ textAlign: 'center' }}>REER / FERR</th>
                            <th className="gh-totals" colSpan={2} style={{ textAlign: 'center' }}>Retraits Totaux</th>
                            <th className="gh-fiscal" rowSpan={2} style={{ textAlign: 'center' }}>Revenu<br />Imposable</th>
                        </tr>
                        {/* ── Sub-header Row ───────────────────────── */}
                        <tr className="sub-header">
                            {/* Revenus de retraite */}
                            <th>RRQ</th>
                            <th>PSV</th>
                            <th>Pension</th>
                            {/* Revenus */}
                            <th>Bruts</th>
                            <th>Nets</th>
                            {/* Comptant */}
                            <th>VL Début</th>
                            <th>Retrait</th>
                            {/* CELI */}
                            <th>VL Début</th>
                            <th>Retrait</th>
                            {/* REER */}
                            <th>VL Début</th>
                            <th>Base</th>
                            <th>Suppl.</th>
                            <th>Total</th>
                            {/* Retraits totaux */}
                            <th>Bruts</th>
                            <th>Nets</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, idx) => (
                            <tr key={idx}>
                                <td className="sticky col-age" style={{ textAlign: 'center', fontWeight: 600 }}>
                                    {row.ageClient}
                                </td>
                                <td className="sticky col-year" style={{ textAlign: 'center' }}>
                                    {row.anneeFiscale}
                                </td>
                                <td className="sticky col-ryear" style={{ textAlign: 'center' }}>
                                    {row.anneeRetraite}
                                </td>
                                <td style={{ fontWeight: 600, color: '#dc2626' }}>{fmt(row.coutDeVieSouhaite)}</td>
                                {/* Rentes */}
                                <td>{fmtOrDash(row.rrq)}</td>
                                <td>{fmtOrDash(row.psv)}</td>
                                <td>{fmtOrDash(row.pension)}</td>
                                <td style={{ fontWeight: 500 }}>{fmtOrDash(row.revenusBruts)}</td>
                                <td style={{ fontWeight: 500 }}>{fmtOrDash(row.revenusNets)}</td>
                                <td style={{ color: row.manqueAGagner > 0 ? '#ea580c' : '#16a34a', fontWeight: 600 }}>
                                    {fmt(row.manqueAGagner)}
                                </td>
                                {/* Comptant */}
                                <td className={row.vlDebutComptant === 0 ? 'depleted' : ''}>
                                    {fmtOrDash(row.vlDebutComptant)}
                                </td>
                                <td>{fmtOrDash(row.retraitComptant)}</td>
                                {/* CELI */}
                                <td className={row.vlDebutCELI === 0 ? 'depleted' : ''}>
                                    {fmtOrDash(row.vlDebutCELI)}
                                </td>
                                <td>{fmtOrDash(row.retraitCELI)}</td>
                                {/* REER */}
                                <td className={row.vlDebutREER === 0 ? 'depleted' : ''}>
                                    {fmtOrDash(row.vlDebutREER)}
                                </td>
                                <td>{fmtOrDash(row.retraitREERBase)}</td>
                                <td>{fmtOrDash(row.retraitREERSupp)}</td>
                                <td style={{ fontWeight: 500 }}>{fmtOrDash(row.retraitREERTotal)}</td>
                                {/* Totaux */}
                                <td style={{ fontWeight: 600 }}>{fmtOrDash(row.retraitsBruts)}</td>
                                <td style={{ fontWeight: 600 }}>{fmtOrDash(row.retraitsNets)}</td>
                                {/* Fiscal */}
                                <td style={{ fontWeight: 600, color: '#7e22ce' }}>{fmt(row.revenuImposable)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
