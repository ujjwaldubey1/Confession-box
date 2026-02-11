/* ── ID Generator ────────────────────────────────────────────────── */
import { nanoid } from 'nanoid';

export function generateId() {
    return 'conf_' + nanoid(10);
}
