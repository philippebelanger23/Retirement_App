/* ============================================================
   Formatting Utilities — Québec-style currency & percent
   ============================================================ */

/**
 * Format a number as Québec-style currency: "55 000 $"
 */
export function formatCurrency(value: number, decimals = 0): string {
    const abs = Math.abs(value);
    const formatted = abs.toLocaleString('fr-CA', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
    const sign = value < 0 ? '-' : '';
    return `${sign}${formatted} $`;
}

/**
 * Format a number as a percentage: "5,00 %"
 */
export function formatPercent(value: number, decimals = 2): string {
    return `${(value * 100).toLocaleString('fr-CA', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    })} %`;
}

/**
 * Parse a currency string back to a number.
 * Handles "100 000 $" → 100000, also handles commas as decimal.
 */
export function parseCurrency(str: string): number {
    const cleaned = str
        .replace(/\$/g, '')
        .replace(/\s/g, '')
        .replace(/,/g, '.')
        .trim();
    const val = parseFloat(cleaned);
    return isNaN(val) ? 0 : val;
}

/**
 * Parse a percent string back to a decimal.
 * "5,00 %" → 0.05
 */
export function parsePercent(str: string): number {
    const cleaned = str
        .replace(/%/g, '')
        .replace(/\s/g, '')
        .replace(/,/g, '.')
        .trim();
    const val = parseFloat(cleaned);
    return isNaN(val) ? 0 : val / 100;
}
