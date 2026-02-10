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
                            <th className="gh-identity sticky col-ryear separator" rowSpan={2} style={{ textAlign: 'center' }}>Année<br />Retraite</th>
                            <th className="gh-cost separator" rowSpan={2} style={{ textAlign: 'center' }}>Coût de Vie<br />Souhaité</th>
                            <th className="gh-revenue" colSpan={3} style={{ textAlign: 'center' }}>Revenus de Retraite</th>
                            <th className="gh-revenue" colSpan={2} style={{ textAlign: 'center' }}>Revenus</th>
                            <th className="gh-revenue separator" rowSpan={2} style={{ textAlign: 'center' }}>Manque<br />à Gagner</th>
                            <th className="gh-vmd separator" colSpan={2} style={{ textAlign: 'center' }}>Comptant</th>
                            <th className="gh-vmd separator" colSpan={2} style={{ textAlign: 'center' }}>CELI</th>
                            <th className="gh-vmd separator" colSpan={4} style={{ textAlign: 'center' }}>REER / FERR</th>
                            <th className="gh-totals separator" colSpan={2} style={{ textAlign: 'center' }}>Retraits Totaux</th>
                            <th className="gh-fiscal" rowSpan={2} style={{ textAlign: 'center' }}>Revenu<br />Imposable</th>
                        </tr>
                        {/* ── Sub-header Row ───────────────────────── */}
                        <tr className="sub-header">
                            {/* Revenus de retraite */}
                            <th className="sec-revenue">RRQ</th>
                            <th className="sec-revenue">PSV</th>
                            <th className="sec-revenue">Pension</th>
                            {/* Revenus */}
                            <th className="sec-revenue">Bruts</th>
                            <th className="sec-revenue">Nets</th>
                            {/* Comptant */}
                            <th className="sec-comptant">VL Début</th>
                            <th className="sec-comptant separator">Retrait</th>
                            {/* CELI */}
                            <th className="sec-celi">VL Début</th>
                            <th className="sec-celi separator">Retrait</th>
                            {/* REER */}
                            <th className="sec-reer">VL Début</th>
                            <th className="sec-reer">Base</th>
                            <th className="sec-reer">Suppl.</th>
                            <th className="sec-reer separator">Total</th>
                            {/* Retraits totaux */}
                            <th className="sec-totals">Bruts</th>
                            <th className="sec-totals separator">Nets</th>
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
                                <td className="sticky col-ryear separator" style={{ textAlign: 'center' }}>
                                    {row.anneeRetraite}
                                </td>
                                <td className="sec-cost separator" style={{ fontWeight: 600, color: '#dc2626' }}>{fmt(row.coutDeVieSouhaite)}</td>
                                {/* Rentes */}
                                <td className="sec-revenue">{fmtOrDash(row.rrq)}</td>
                                <td className="sec-revenue">{fmtOrDash(row.psv)}</td>
                                <td className="sec-revenue">{fmtOrDash(row.pension)}</td>
                                <td className="sec-revenue" style={{ fontWeight: 500 }}>{fmtOrDash(row.revenusBruts)}</td>
                                <td className="sec-revenue" style={{ fontWeight: 500 }}>{fmtOrDash(row.revenusNets)}</td>
                                <td className="sec-revenue separator" style={{ color: row.manqueAGagner > 0 ? '#ea580c' : '#16a34a', fontWeight: 600 }}>
                                    {fmt(row.manqueAGagner)}
                                </td>
                                {/* Comptant */}
                                <td className={`sec-comptant${row.vlDebutComptant === 0 ? ' depleted' : ''}`}>
                                    {fmtOrDash(row.vlDebutComptant)}
                                </td>
                                <td className="sec-comptant separator">{fmtOrDash(row.retraitComptant)}</td>
                                {/* CELI */}
                                <td className={`sec-celi${row.vlDebutCELI === 0 ? ' depleted' : ''}`}>
                                    {fmtOrDash(row.vlDebutCELI)}
                                </td>
                                <td className="sec-celi separator">{fmtOrDash(row.retraitCELI)}</td>
                                {/* REER */}
                                <td className={`sec-reer${row.vlDebutREER === 0 ? ' depleted' : ''}`}>
                                    {fmtOrDash(row.vlDebutREER)}
                                </td>
                                <td className="sec-reer">{fmtOrDash(row.retraitREERBase)}</td>
                                <td className="sec-reer">{fmtOrDash(row.retraitREERSupp)}</td>
                                <td className="sec-reer separator" style={{ fontWeight: 500 }}>{fmtOrDash(row.retraitREERTotal)}</td>
                                {/* Totaux */}
                                <td className="sec-totals" style={{ fontWeight: 600 }}>{fmtOrDash(row.retraitsBruts)}</td>
                                <td className="sec-totals separator" style={{ fontWeight: 600 }}>{fmtOrDash(row.retraitsNets)}</td>
                                {/* Fiscal */}
                                <td className="sec-fiscal" style={{ fontWeight: 600, color: '#7e22ce' }}>{fmt(row.revenuImposable)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
