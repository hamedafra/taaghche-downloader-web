/**
 * Persistent app configuration, session, and category cache (localStorage).
 */

/**
 * Default Cloudflare Worker CORS proxy URL.
 * Users can override this in Settings with their own Cloudflare Worker.
 */
export const DEFAULT_PROXY_URL = 'https://taaghche-downloader-proxy.taaghche-web.workers.dev';

const KEYS = {
  session: 'tq_web_session',
  settings: 'tq_web_settings',
  categories: 'tq_web_categories_v1',
};

const CAT_TTL_MS = 24 * 60 * 60 * 1000;

export function isLocalOrigin() {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

export function normalizeProxyUrl(url) {
  const s = String(url || '').trim();
  if (!s) return '';
  return s.replace(/\/+$/, '');
}

export function getSettings() {
  const defaults = {
    proxyUrl: DEFAULT_PROXY_URL,
    embedCover: true,
    theme: 'auto', // 'light' | 'dark' | 'auto'
    searchSort: 0,
    browseOrder: null,
  };
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      proxyUrl: parsed.proxyUrl !== undefined ? normalizeProxyUrl(parsed.proxyUrl) : DEFAULT_PROXY_URL,
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  if (patch.proxyUrl !== undefined) {
    next.proxyUrl = normalizeProxyUrl(patch.proxyUrl);
  }
  localStorage.setItem(KEYS.settings, JSON.stringify(next));
  return next;
}

export function getEffectiveProxyUrl() {
  // Allow passing ?proxy=https://... in URL once to configure easily
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('proxy');
    if (fromQuery) {
      const cleaned = normalizeProxyUrl(fromQuery);
      saveSettings({ proxyUrl: cleaned });
      params.delete('proxy');
      const qs = params.toString();
      window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
      return cleaned;
    }
  }
  return getSettings().proxyUrl || DEFAULT_PROXY_URL;
}

export function needsProxy() {
  return !isLocalOrigin() && !getEffectiveProxyUrl();
}

export function getSession() {
  try {
    const raw = localStorage.getItem(KEYS.session);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.session ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(info) {
  localStorage.setItem(KEYS.session, JSON.stringify(info));
}

export function clearSession() {
  localStorage.removeItem(KEYS.session);
}

export function getCachedCategories(allowStale = false) {
  try {
    const raw = localStorage.getItem(KEYS.categories);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.categories)) return null;
    if (!allowStale && Date.now() - (parsed.savedAt || 0) > CAT_TTL_MS) return null;
    return parsed.categories;
  } catch {
    return null;
  }
}

export function saveCachedCategories(categories) {
  try {
    localStorage.setItem(KEYS.categories, JSON.stringify({
      savedAt: Date.now(),
      categories,
    }));
  } catch {
    // ignore quota errors
  }
}

export function clearCaches() {
  localStorage.removeItem(KEYS.categories);
}
