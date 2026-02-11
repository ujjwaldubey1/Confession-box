/* ── Name Matching Utility ────────────────────────────────────────── */

/**
 * Normalize a name: lowercase, strip non-letter/space chars, collapse whitespace.
 * "  John-Doe  " → "john doe"
 */
export function normalizeName(str) {
    return str
        .toLowerCase()
        .replace(/[^a-z\s]/g, '')   // keep only letters and spaces
        .replace(/\s+/g, ' ')       // collapse multiple spaces
        .trim();
}

/**
 * Check if two names match after normalizing.
 */
export function namesMatch(stored, entered) {
    return normalizeName(stored) === normalizeName(entered);
}
