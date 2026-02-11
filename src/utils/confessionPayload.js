/**
 * Encode confession for URL hash (base64url) so the crush can open the link
 * and the app can load the confession without needing the creator's localStorage.
 */
export function encodeConfessionPayload(confession) {
    const json = JSON.stringify(confession);
    const base64 = btoa(unescape(encodeURIComponent(json)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeConfessionPayload(hash) {
    if (!hash || typeof hash !== 'string') return null;
    try {
        let base64 = hash.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4;
        if (pad) base64 += '===='.slice(0, 4 - pad);
        const json = decodeURIComponent(escape(atob(base64)));
        return JSON.parse(json);
    } catch {
        return null;
    }
}
