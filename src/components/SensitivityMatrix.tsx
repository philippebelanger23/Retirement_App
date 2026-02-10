/* ============================================================
   SensitivityMatrix — Reusable Heatmap Component
   ============================================================ */
import React from 'react';

export interface MatrixCell {
    value: string;
    description?: string;
    bgColor: string;
    isBase: boolean;
}

interface SensitivityMatrixProps {
    title: string;
    data: MatrixCell[][]; // rows -> cols
    colLabels: string[];
    rowLabels: string[];
    colTitle: string;
    rowTitle: string;
}

export default function SensitivityMatrix({
    title,
    data,
    colLabels,
    rowLabels,
    colTitle,
    rowTitle
}: SensitivityMatrixProps) {
    return (
        <div className="sensitivity-matrix-container" style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            // marginBottom: '24px' // Removed to allow Grid gap to control spacing evenly
        }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#4b5563', marginBottom: '16px' }}>{title}</h3>

            <div style={{ overflowX: 'auto' }}>
                <table style={{ borderCollapse: 'separate', borderSpacing: '4px', width: '100%', maxWidth: '800px', margin: '0 auto' }}>
                    <thead>
                        <tr>
                            <th rowSpan={2} style={{ textAlign: 'right', paddingRight: '16px', verticalAlign: 'bottom', color: '#6b7280', fontSize: '0.8rem', fontWeight: 600 }}>
                                {rowTitle.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                            </th>
                            <th colSpan={colLabels.length} style={{ textAlign: 'center', paddingBottom: '12px', color: '#1f2937', fontWeight: 700 }}>
                                {colTitle}
                            </th>
                        </tr>
                        <tr>
                            {colLabels.map((label, i) => (
                                <th key={i} style={{ textAlign: 'center', padding: '8px', background: 'transparent', borderRadius: '4px', fontSize: '0.85rem', color: '#374151' }}>
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((rowCells, i) => (
                            <tr key={i}>
                                <th style={{ textAlign: 'right', padding: '8px 16px', background: 'transparent', borderRadius: '4px', fontSize: '0.85rem', color: '#374151', whiteSpace: 'nowrap' }}>
                                    {rowLabels[i]}
                                </th>
                                {rowCells.map((cell, j) => (
                                    <td key={j} style={{
                                        textAlign: 'center',
                                        padding: '16px',
                                        borderRadius: '6px',
                                        background: cell.bgColor,
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: '#1f2937',
                                        border: cell.isBase ? '2px solid #3b82f6' : '1px solid transparent',
                                        position: 'relative'
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            height: '48px', // Fixed height to ensure all rows are equal size
                                            minHeight: '48px'
                                        }}>
                                            <span>{cell.value}</span>
                                            {cell.description && (
                                                <span style={{ fontSize: '0.7rem', fontWeight: 500, opacity: 0.8, marginTop: '2px' }}>
                                                    {cell.description}
                                                </span>
                                            )}
                                        </div>
                                        {cell.isBase && (
                                            <div style={{ position: 'absolute', top: -8, right: 0, background: '#3b82f6', color: 'white', fontSize: '0.75rem', padding: '2px 6px', borderRadius: '10px' }}>Paramètres Actuels</div>
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
