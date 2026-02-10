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
                        <tr>
                            <th className="sticky col-age" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle' }}>Âge</th>
                            <th className="sticky col-year" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle' }}>Année<br />Fiscale</th>
                            <th className="sticky col-ryear separator" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle' }}>Année<br />Retraite</th>
                            <th className="separator" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle', background: '#fef2f2' }}>Coût de<br />Vie</th>

                            <th className="separator-light" colSpan={3} style={{ textAlign: 'center', background: '#ccfbf1' }}>Sources Garanties</th>
                            <th className="separator-light" colSpan={2} style={{ textAlign: 'center', background: '#ccfbf1' }}>Total Revenus</th>
                            <th className="separator" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle', background: '#fee2e2' }}>Manque<br />à gagner</th>

                            <th className="separator" colSpan={2} style={{ textAlign: 'center', background: '#e0f2fe' }}>Comptant</th>
                            <th className="separator" colSpan={2} style={{ textAlign: 'center', background: '#e0f2fe' }}>CELI</th>
                            <th className="separator" colSpan={4} style={{ textAlign: 'center', background: '#fef3c7' }}>REER/FERR</th>

                            <th className="separator" colSpan={2} style={{ textAlign: 'center', background: '#dcfce7' }}>Retraits Totaux</th>
                            <th className="separator" rowSpan={2} style={{ textAlign: 'center', verticalAlign: 'middle', background: '#ede9fe' }}>Revenu<br />Imposable</th>
                        </tr>
                        <tr>
                            {/* Revenus */}
                            <th style={{ fontSize: '0.85rem', background: '#ccfbf1' }}>RRQ</th>
                            <th style={{ fontSize: '0.85rem', background: '#ccfbf1' }}>PSV</th>
                            <th style={{ fontSize: '0.85rem', background: '#ccfbf1' }}>Pension</th>
                            <th style={{ fontSize: '0.85rem', background: '#ccfbf1' }}>Brut</th>
                            <th style={{ fontSize: '0.85rem', background: '#ccfbf1' }} className="separator-light">Net</th>

                            {/* Comptant */}
                            <th style={{ fontSize: '0.85rem', background: '#e0f2fe' }}>Solde</th>
                            <th style={{ fontSize: '0.85rem', background: '#e0f2fe' }} className="separator">Retrait</th>

                            {/* CELI */}
                            <th style={{ fontSize: '0.85rem', background: '#e0f2fe' }}>Solde</th>
                            <th style={{ fontSize: '0.85rem', background: '#e0f2fe' }} className="separator">Retrait</th>

                            {/* REER */}
                            <th style={{ fontSize: '0.85rem', background: '#fef3c7' }}>Solde</th>
                            <th style={{ fontSize: '0.85rem', background: '#fef3c7' }}>Base</th>
                            <th style={{ fontSize: '0.85rem', background: '#fef3c7' }}>Suppl.</th>
                            <th style={{ fontSize: '0.85rem', background: '#fef3c7' }} className="separator">Total</th>

                            {/* Totals */}
                            <th style={{ fontSize: '0.85rem', background: '#dcfce7' }}>Bruts</th>
                            <th style={{ fontSize: '0.85rem', background: '#dcfce7' }} className="separator">Nets</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, idx) => {


                            return (
                                <tr key={idx}>
                                    <td className="sticky col-age" style={{ textAlign: 'center', fontWeight: 700 }}>
                                        {row.ageClient}
                                    </td>
                                    <td className="sticky col-year" style={{ textAlign: 'center' }}>
                                        {row.anneeFiscale}
                                    </td>
                                    <td className="sticky col-ryear separator" style={{ textAlign: 'center' }}>
                                        {row.anneeRetraite}
                                    </td>
                                    <td className="sec-cost separator" style={{ fontWeight: 700, color: '#000' }}>{fmt(row.coutDeVieSouhaite)}</td>
                                    {/* Rentes */}
                                    <td className="sec-revenue">{fmtOrDash(row.rrq)}</td>
                                    <td className="sec-revenue">{fmtOrDash(row.psv)}</td>
                                    <td className="sec-revenue">{fmtOrDash(row.pension)}</td>
                                    <td className="sec-revenue" style={{ fontWeight: 600 }}>{fmtOrDash(row.revenusBruts)}</td>
                                    <td className="sec-revenue separator-light" style={{ fontWeight: 600 }}>{fmtOrDash(row.revenusNets)}</td>

                                    <td className="sec-revenue separator" style={{
                                        fontWeight: 700,
                                        color: row.manqueAGagner > 0 ? '#b91c1c' : '#16a34a'
                                    }}>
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
                                    <td className="sec-reer separator" style={{ fontWeight: 600 }}>{fmtOrDash(row.retraitREERTotal)}</td>

                                    {/* Totaux */}
                                    <td className="sec-totals" style={{ fontWeight: 700 }}>{fmtOrDash(row.retraitsBruts)}</td>
                                    <td className="sec-totals separator" style={{ fontWeight: 700 }}>{fmtOrDash(row.retraitsNets)}</td>

                                    {/* Fiscal */}
                                    <td className="sec-fiscal" style={{ fontWeight: 700, color: '#7e22ce' }}>{fmt(row.revenuImposable)}</td>

                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
