/* ── Storage Utility ─────────────────────────────────────────────── */

const CONFESSION_PREFIX = 'confession:';
const ANALYTICS_PREFIX = 'analytics:';
const GLOBAL_COUNT_KEY = 'globalConfessionCount';

export function saveConfession(id, data) {
    const confession = {
        ...data,
        createdAt: Date.now(),
        expiryDate: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
        response: null,
    };
    localStorage.setItem(CONFESSION_PREFIX + id, JSON.stringify(confession));

    // Increment global count
    const count = parseInt(localStorage.getItem(GLOBAL_COUNT_KEY) || '0', 10);
    localStorage.setItem(GLOBAL_COUNT_KEY, String(count + 1));

    // Initialize analytics
    const analytics = {
        viewCount: 0,
        nameAttempts: [],
        lastViewed: null,
    };
    localStorage.setItem(ANALYTICS_PREFIX + id, JSON.stringify(analytics));
}

export function getConfession(id) {
    const raw = localStorage.getItem(CONFESSION_PREFIX + id);
    if (!raw) return null;
    const data = JSON.parse(raw);
    // Check expiry
    if (data.expiryDate && Date.now() > data.expiryDate) {
        localStorage.removeItem(CONFESSION_PREFIX + id);
        localStorage.removeItem(ANALYTICS_PREFIX + id);
        return null;
    }
    return data;
}

/**
 * Restore confession from payload (e.g. decoded from URL hash when crush opens link).
 * Ensures analytics exist so incrementViews/saveResponse work.
 */
export function setConfessionFromPayload(id, payload) {
    const confession = {
        ...payload,
        response: payload.response ?? null,
    };
    localStorage.setItem(CONFESSION_PREFIX + id, JSON.stringify(confession));
    let analytics = getAnalytics(id);
    if (!analytics) {
        analytics = { viewCount: 0, nameAttempts: [], lastViewed: null };
        localStorage.setItem(ANALYTICS_PREFIX + id, JSON.stringify(analytics));
    }
}

export function saveResponse(id, answer) {
    const confession = getConfession(id);
    if (!confession) return false;
    confession.response = {
        answer,
        answeredAt: Date.now(),
    };
    localStorage.setItem(CONFESSION_PREFIX + id, JSON.stringify(confession));
    return true;
}

export function getAnalytics(id) {
    const raw = localStorage.getItem(ANALYTICS_PREFIX + id);
    if (!raw) return null;
    return JSON.parse(raw);
}

export function incrementViews(id) {
    const analytics = getAnalytics(id);
    if (!analytics) return;
    analytics.viewCount += 1;
    analytics.lastViewed = Date.now();
    localStorage.setItem(ANALYTICS_PREFIX + id, JSON.stringify(analytics));
}

export function addNameAttempt(id, name) {
    const analytics = getAnalytics(id);
    if (!analytics) return;
    analytics.nameAttempts.push(name);
    localStorage.setItem(ANALYTICS_PREFIX + id, JSON.stringify(analytics));
}

export function getGlobalCount() {
    return parseInt(localStorage.getItem(GLOBAL_COUNT_KEY) || '0', 10);
}
