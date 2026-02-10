/* ============================================================
   Sidebar — All client inputs for Détails Client &
   Coût de Vie et Revenus Retraite
   ============================================================ */

import React, { useState } from 'react';
import { ChevronDown, User, DollarSign } from 'lucide-react';
import type { AllInputs } from '../types';
import { formatCurrency } from '../utils/format';

interface SidebarProps {
    inputs: AllInputs;
    onChange: (inputs: AllInputs) => void;
}

/* Helper: controlled number input that stores raw string while editing */
function NumInput({
    label,
    value,
    onChange,
    accent,
    suffix,
    step,
    min,
    max,
}: {
    label: string;
    value: number;
    onChange: (v: number) => void;
    accent?: string;
    suffix?: string;
    step?: number;
    min?: number;
    max?: number;
}) {
    const [raw, setRaw] = useState<string | null>(null);

    const display = raw !== null ? raw : String(value);

    return (
        <div className="input-group">
            <label>{label}{suffix ? ` (${suffix})` : ''}</label>
            <input
                type="number"
                className={accent ? `accent-${accent}` : ''}
                value={display}
                step={step ?? 1}
                min={min}
                max={max}
                onChange={(e) => {
                    setRaw(e.target.value);
                    const v = parseFloat(e.target.value);
                    if (!isNaN(v)) onChange(v);
                }}
                onBlur={() => setRaw(null)}
            />
        </div>
    );
}

export default function Sidebar({ inputs, onChange }: SidebarProps) {
    const [openSections, setOpenSections] = useState({ client: true, coutDeVie: true });

    const toggleSection = (key: 'client' | 'coutDeVie') => {
        setOpenSections((s) => ({ ...s, [key]: !s[key] }));
    };

    /* Updaters */
    const updateClient = (patch: Partial<typeof inputs.client>) =>
        onChange({ ...inputs, client: { ...inputs.client, ...patch } });
    const updateCDV = (patch: Partial<typeof inputs.coutDeVie>) =>
        onChange({ ...inputs, coutDeVie: { ...inputs.coutDeVie, ...patch } });
    const updateRentes = (patch: Partial<typeof inputs.rentes>) =>
        onChange({ ...inputs, rentes: { ...inputs.rentes, ...patch } });

    const totalPlacements = inputs.client.soldeComptant + inputs.client.soldeCELI + inputs.client.soldeREER;
    const dureeRetraite = inputs.client.ageFinRetraite - inputs.client.ageDebutRetraite;
    const duree2 = Math.max(0, dureeRetraite - inputs.coutDeVie.duree1);

    return (
        <aside className="sidebar">
            {/* Header */}
            <div className="sidebar-header">
                <h1>Planning Décaissement Retraite</h1>
                <div className="subtitle">Outil de planification financière</div>
            </div>

            {/* ── SECTION 1: Détails Client ──────────────────────── */}
            <div className="sidebar-section">
                <div
                    className="sidebar-section-header"
                    onClick={() => toggleSection('client')}
                >
                    <h2><User size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Détails Client</h2>
                    <ChevronDown className={`chevron ${openSections.client ? 'open' : ''}`} />
                </div>

                {openSections.client && (
                    <div className="sidebar-section-body">
                        {/* Nom */}
                        <div className="input-group">
                            <label>Nom du client</label>
                            <input
                                type="text"
                                value={inputs.client.nomClient}
                                onChange={(e) => updateClient({ nomClient: e.target.value })}
                                placeholder="M. / Mme"
                            />
                        </div>

                        {/* Âges */}
                        <div className="input-row">
                            <NumInput
                                label="Âge début retraite"
                                suffix="ans"
                                value={inputs.client.ageDebutRetraite}
                                onChange={(v) => updateClient({ ageDebutRetraite: v })}
                                accent="age"
                                min={50}
                                max={80}
                            />
                            <NumInput
                                label="Âge fin retraite"
                                suffix="ans"
                                value={inputs.client.ageFinRetraite}
                                onChange={(v) => updateClient({ ageFinRetraite: v })}
                                accent="age"
                                min={70}
                                max={105}
                            />
                        </div>

                        <div className="sidebar-separator" />

                        {/* Soldes */}
                        <NumInput
                            label="Solde Comptant"
                            suffix="$"
                            value={inputs.client.soldeComptant}
                            onChange={(v) => updateClient({ soldeComptant: v })}
                            accent="balance-green"
                            step={1000}
                            min={0}
                        />
                        <NumInput
                            label="Solde CELI"
                            suffix="$"
                            value={inputs.client.soldeCELI}
                            onChange={(v) => updateClient({ soldeCELI: v })}
                            accent="balance-blue"
                            step={1000}
                            min={0}
                        />
                        <NumInput
                            label="Solde REER/FERR"
                            suffix="$"
                            value={inputs.client.soldeREER}
                            onChange={(v) => updateClient({ soldeREER: v })}
                            accent="balance-green"
                            step={1000}
                            min={0}
                        />

                        <div className="sidebar-total">
                            <span className="label">Total placements</span>
                            <span className="value">{formatCurrency(totalPlacements)}</span>
                        </div>

                        <div className="sidebar-separator" />

                        {/* Taux */}
                        <NumInput
                            label="Taux rendement futur — Placements VMD"
                            suffix="%"
                            value={inputs.client.tauxRendementVMD * 100}
                            onChange={(v) => updateClient({ tauxRendementVMD: v / 100 })}
                            accent="rate"
                            step={0.25}
                            min={0}
                            max={20}
                        />

                        <NumInput
                            label="Taux impôt sur retraits REER/FERR"
                            suffix="%"
                            value={inputs.client.tauxImposition * 100}
                            onChange={(v) => updateClient({ tauxImposition: v / 100 })}
                            accent="tax"
                            step={1}
                            min={0}
                            max={60}
                        />

                        <div className="sidebar-separator" />

                        {/* Revenu imposable minimum */}
                        <NumInput
                            label="Revenu imposable minimum à atteindre"
                            suffix="$"
                            value={inputs.client.revenuImposableMin}
                            onChange={(v) => updateClient({ revenuImposableMin: v })}
                            accent="income-min"
                            step={1000}
                            min={0}
                        />
                        <NumInput
                            label="Taux d'indexation rev. imp. min."
                            suffix="%"
                            value={inputs.client.revenuImposableMinIndexation * 100}
                            onChange={(v) => updateClient({ revenuImposableMinIndexation: v / 100 })}
                            accent="rate"
                            step={0.25}
                            min={0}
                            max={10}
                        />
                    </div>
                )}
            </div>

            {/* ── SECTION 2: Coût de Vie et Revenus Retraite ─────── */}
            <div className="sidebar-section">
                <div
                    className="sidebar-section-header"
                    onClick={() => toggleSection('coutDeVie')}
                >
                    <h2><DollarSign size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Coût de Vie et Revenus</h2>
                    <ChevronDown className={`chevron ${openSections.coutDeVie ? 'open' : ''}`} />
                </div>

                {openSections.coutDeVie && (
                    <div className="sidebar-section-body">
                        {/* Période 1 */}
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#f87171', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Première période
                        </div>
                        <NumInput
                            label="Coût de vie annuel net"
                            suffix="$"
                            value={inputs.coutDeVie.coutDeVie1}
                            onChange={(v) => updateCDV({ coutDeVie1: v })}
                            accent="cost1"
                            step={1000}
                            min={0}
                        />
                        <div className="input-row">
                            <NumInput
                                label="Taux d'indexation"
                                suffix="%"
                                value={inputs.coutDeVie.indexation1 * 100}
                                onChange={(v) => updateCDV({ indexation1: v / 100 })}
                                accent="rate"
                                step={0.25}
                            />
                            <NumInput
                                label="Durée"
                                suffix="ans"
                                value={inputs.coutDeVie.duree1}
                                onChange={(v) => updateCDV({ duree1: v })}
                                accent="cost1"
                                min={1}
                                max={50}
                            />
                        </div>

                        <div className="sidebar-separator" />

                        {/* Période restante */}
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#fb923c', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Période restante ({duree2} ans)
                        </div>
                        <NumInput
                            label="Coût de vie annuel net"
                            suffix="$"
                            value={inputs.coutDeVie.coutDeVie2}
                            onChange={(v) => updateCDV({ coutDeVie2: v })}
                            accent="cost2"
                            step={1000}
                            min={0}
                        />
                        <NumInput
                            label="Taux d'indexation"
                            suffix="%"
                            value={inputs.coutDeVie.indexation2 * 100}
                            onChange={(v) => updateCDV({ indexation2: v / 100 })}
                            accent="rate"
                            step={0.25}
                        />

                        <div className="sidebar-separator" />

                        {/* RRQ */}
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#2dd4bf', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Rentes RRQ
                        </div>
                        <NumInput
                            label="Rentes RRQ annuelles brutes"
                            suffix="$"
                            value={inputs.rentes.rrqAnnuel}
                            onChange={(v) => updateRentes({ rrqAnnuel: v })}
                            accent="rrq"
                            step={100}
                            min={0}
                        />
                        <div className="input-row">
                            <NumInput
                                label="Indexation"
                                suffix="%"
                                value={inputs.rentes.rrqIndexation * 100}
                                onChange={(v) => updateRentes({ rrqIndexation: v / 100 })}
                                accent="rate"
                                step={0.25}
                            />
                            <NumInput
                                label="Âge début"
                                suffix="ans"
                                value={inputs.rentes.rrqAgeDebut}
                                onChange={(v) => updateRentes({ rrqAgeDebut: v })}
                                accent="age"
                                min={60}
                                max={70}
                            />
                        </div>

                        <div className="sidebar-separator" />

                        {/* PSV */}
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Rentes PSV
                        </div>
                        <NumInput
                            label="Rentes PSV annuelles brutes"
                            suffix="$"
                            value={inputs.rentes.psvAnnuel}
                            onChange={(v) => updateRentes({ psvAnnuel: v })}
                            accent="psv"
                            step={100}
                            min={0}
                        />
                        <div className="input-row">
                            <NumInput
                                label="Indexation"
                                suffix="%"
                                value={inputs.rentes.psvIndexation * 100}
                                onChange={(v) => updateRentes({ psvIndexation: v / 100 })}
                                accent="rate"
                                step={0.25}
                            />
                            <NumInput
                                label="Âge début"
                                suffix="ans"
                                value={inputs.rentes.psvAgeDebut}
                                onChange={(v) => updateRentes({ psvAgeDebut: v })}
                                accent="age"
                                min={60}
                                max={70}
                            />
                        </div>

                        <div className="sidebar-separator" />

                        {/* Pension */}
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#f472b6', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Rentes Pension
                        </div>
                        <NumInput
                            label="Rentes Pension annuelles brutes"
                            suffix="$"
                            value={inputs.rentes.pensionAnnuel}
                            onChange={(v) => updateRentes({ pensionAnnuel: v })}
                            accent="pension"
                            step={1000}
                            min={0}
                        />
                        <div className="input-row">
                            <NumInput
                                label="Indexation"
                                suffix="%"
                                value={inputs.rentes.pensionIndexation * 100}
                                onChange={(v) => updateRentes({ pensionIndexation: v / 100 })}
                                accent="rate"
                                step={0.25}
                            />
                            <NumInput
                                label="Âge début"
                                suffix="ans"
                                value={inputs.rentes.pensionAgeDebut}
                                onChange={(v) => updateRentes({ pensionAgeDebut: v })}
                                accent="age"
                                min={50}
                                max={75}
                            />
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
