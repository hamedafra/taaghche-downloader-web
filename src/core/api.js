/**
 * Taaghche API client for browser (direct on localhost, or via Cloudflare Worker CORS proxy).
 */
import { sha1Hex } from './crypto.js';
import { getEffectiveProxyUrl, isLocalOrigin } from './config.js';

export const GW = 'https://gw.taaghche.com';
export const GET = 'https://get.taaghche.com';
export const IMG = 'https://img.taaghche.com';
export const TRACKING_DATA = '110160240';

export const ORDER = {
  PREVIEW: 0,
  FULL: 1,
  BORROW: 2,
};

export const FILTER_TYPE = {
  category: 1,
  author: 2,
  publisher: 3,
  collection: 20,
  bookType: 21,
  target: 50,
};

export const BROWSE_ORDER = [
  { id: null, label: 'پیش‌فرض' },
  { id: 1, label: 'داغ‌ترین‌ها' },
  { id: 2, label: 'الفبایی' },
  { id: 5, label: 'تازه‌ها' },
  { id: 7, label: 'بیشترین دریافت' },
  { id: 8, label: 'ارزان‌ترین' },
  { id: 11, label: 'گران‌ترین' },
];

export const SEARCH_SORT = [
  { id: 0, label: 'مرتبط‌ترین' },
  { id: 1, label: 'پرفروش‌ترین' },
  { id: 2, label: 'کوتاه‌ترین' },
  { id: 3, label: 'ارزان‌ترین' },
  { id: 4, label: 'جدیدترین' },
  { id: 5, label: 'محبوب‌ترین' },
];

export const BROWSE_PRESETS = [
  { key: 'new', title: 'کتاب‌های تازه', filters: { slug: 'landing/کتاب-های-تازه' } },
  { key: 'ebook', title: 'کتاب‌های الکترونیکی', filters: { list: [{ type: 21, value: 0 }, { type: 50, value: 0 }] } },
  { key: 'infinity', title: 'بی‌نهایت پیشنهادی', filters: { list: [{ type: 20, value: 7769 }, { type: 50, value: 2 }] } },
  { key: 'free', title: 'کتاب‌های رایگان', filters: { slug: 'category/کتاب-رایگان' } },
];

export const MYLIB_TABS = [
  { key: 'text', title: 'کتاب الکترونیکی', type: 'text', bookmarked: false, borrowed: false },
  { key: 'subscriptions', title: 'اشتراک بی‌نهایت', type: null, bookmarked: false, borrowed: true },
  { key: 'bookmarks', title: 'نشان‌شده‌ها', type: null, bookmarked: true, borrowed: false },
  { key: 'audio', title: 'کتاب صوتی', type: 'audio', bookmarked: false, borrowed: false },
];

export const MYLIB_PAGE = 24;

export function coverUrl(id, audio = false) {
  return `${IMG}/${audio ? 'audio' : 'front'}Cover/${id}.jpg`;
}

function appHeaders(session) {
  const h = {
    'X-App-Name': 'android-taaghche',
    'X-App-Version': '1015',
    'X-App-Version-Name': '10.1.5',
    'X-Platform': 'mobile',
  };
  if (session) h['Session'] = session;
  return h;
}

export function resolveFetchUrl(targetUrl, overrideProxy) {
  const proxy = overrideProxy !== undefined ? overrideProxy : getEffectiveProxyUrl();
  if (proxy) {
    return `${proxy}?url=${encodeURIComponent(targetUrl)}`;
  }
  return targetUrl;
}

export class ApiError extends Error {
  constructor(message, { status = 0, isCors = false, authExpired = false, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isCors = isCors;
    this.authExpired = authExpired;
    this.data = data;
  }
}

async function requestJson(url, { method = 'GET', body = null, session = null, signal = null, overrideProxy } = {}) {
  const headers = appHeaders(session);
  const init = { method, headers, signal };
  if (body !== null) {
    headers['Content-Type'] = 'application/json; charset=UTF-8';
    init.body = JSON.stringify(body);
  }
  const fetchUrl = resolveFetchUrl(url, overrideProxy);

  let resp;
  try {
    resp = await fetch(fetchUrl, init);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    const proxy = overrideProxy !== undefined ? overrideProxy : getEffectiveProxyUrl();
    const likelyCors = !proxy && !isLocalOrigin();
    throw new ApiError(
      likelyCors
        ? 'درخواست به‌خاطر محدودیت CORS مسدود شد. لطفاً در تنظیمات آدرس Cloudflare Worker را وارد کنید.'
        : 'خطا در اتصال به سرور طاقچه. اتصال اینترنت یا آدرس پراکسی را بررسی کنید.',
      { isCors: likelyCors },
    );
  }

  let parsed = null;
  const text = await resp.text();
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (resp.status === 401) {
    const msg = (parsed && (parsed.message || parsed.errorMessage)) || 'نشست کاربری منقضی شده است. دوباره وارد شوید.';
    throw new ApiError(msg, { status: 401, authExpired: true, data: parsed });
  }
  if (!resp.ok) {
    const msg = (parsed && (parsed.message || parsed.errorMessage)) || `خطای سرور (HTTP ${resp.status})`;
    throw new ApiError(msg, { status: resp.status, data: parsed });
  }
  if (parsed === null) {
    throw new ApiError('پاسخ خالی از سرور دریافت شد.', { status: resp.status });
  }
  return parsed;
}

/* ------------------------------------------------------------------- auth */

export async function login(contact, password) {
  const body = {
    contact: contact.trim(),
    password: await sha1Hex(password),
    plainPassword: password,
  };
  const o = await requestJson(`${GW}/v4/auth/login-with-password`, { method: 'POST', body });
  const info = o?.sessionInfo;
  if (!info || !info.session) {
    throw new ApiError(o?.message || o?.errorMessage || 'ورود ناموفق بود. نام کاربری یا رمز عبور را بررسی کنید.');
  }
  return {
    session: info.session,
    account_id: o.account?.id ?? null,
    user: o.user || null,
    expiration: info.expirationDate || null,
  };
}

export async function me(session) {
  const o = await requestJson(`${GW}/v4/profile/me`, { method: 'POST', body: {}, session });
  if (o?.error || o?.status === 1) {
    throw new ApiError(o?.message || o?.errorMessage || 'نشست نامعتبر است.', { authExpired: true });
  }
  return o;
}

/* --------------------------------------------------------- search & browse */

export async function search(term, sort = 0, offset = null, signal = null) {
  const params = new URLSearchParams();
  params.set('term', term);
  if (sort !== null && sort !== undefined) params.set('sort', String(sort));
  if (offset) params.set('offset', String(offset));
  return requestJson(`${GET}/v3/search?${params.toString()}`, { signal });
}

export async function browse(filters, offset = '0-0-16-16', order = null, signal = null) {
  const params = new URLSearchParams();
  params.set('filters', JSON.stringify(filters));
  params.set('offset', offset || '0-0-16-16');
  params.set('trackingData', TRACKING_DATA);
  if (order !== null && order !== undefined) params.set('order', String(order));
  return requestJson(`${GET}/v2/everything?${params.toString()}`, { signal });
}

export async function categories(signal = null) {
  return requestJson(`${GET}/v2/categories`, { signal });
}

export async function bookDetails(id, signal = null) {
  return requestJson(`${GET}/v2/book/${encodeURIComponent(id)}`, { signal });
}

export async function testProxyConnection(proxyUrl) {
  const o = await requestJson(`${GET}/v2/categories`, { overrideProxy: proxyUrl });
  return Array.isArray(o?.categories) ? o.categories.length : 0;
}

/* ---------------------------------------------------------------- library */

export async function myLibrary(session, start = 0, size = MYLIB_PAGE, tab = MYLIB_TABS[0], signal = null) {
  const body = {
    start,
    size,
    type: tab.type,
    bookmarked: tab.bookmarked,
    borrowed: tab.borrowed,
  };
  return requestJson(`${GW}/mybook/PostSslService.svc/v2/GetMyLibrary`, {
    method: 'POST',
    body,
    session,
    signal,
  });
}

export async function bookList(ids, signal = null) {
  if (!ids || ids.length === 0) return [];
  return requestJson(`${GET}/v2/book/list`, { method: 'POST', body: ids, signal });
}

/* ------------------------------------------------------------------ order */

export async function orderBook(session, bookId, orderType = ORDER.BORROW, signal = null) {
  const body = {
    bookId: Number(bookId),
    foreign: false,
    fromHiddenShelf: false,
    refId: 'Library',
    suppressIab: false,
    themeId: 2,
    type: orderType,
    session: '',
  };
  const o = await requestJson(`${GW}/mybook/v2/order/book`, {
    method: 'POST',
    body,
    session,
    signal,
  });
  if (o?.error || o?.status === 1) {
    throw new ApiError(o?.message || o?.errorMessage || `خطا در سفارش کتاب (${o?.status})`);
  }

  let indexData = '';
  let serverMessage = o.message || o.errorMessage || '';
  for (const n of o?.systemNotifications || []) {
    const ad = n?.additionalData;
    if (typeof ad === 'string' && ad.startsWith('{')) {
      try {
        const parsed = JSON.parse(ad);
        if (parsed && parsed.indexData !== undefined && parsed.indexData !== null) {
          indexData = String(parsed.indexData);
          continue;
        }
        if (!serverMessage && (parsed?.message || parsed?.text)) {
          serverMessage = String(parsed.message || parsed.text);
        }
      } catch {
        // ignore malformed notification
      }
    } else if (!serverMessage && typeof ad === 'string' && ad.trim()) {
      serverMessage = ad.trim();
    }
    if (!serverMessage && (n?.message || n?.title)) {
      serverMessage = String(n.message || n.title);
    }
  }

  return {
    id: o.id,
    downloadUrl: o.downloadUrl || null,
    filePath: o.filePath || null,
    key: o.key || '',
    paymentUrl: o.paymentUrl || null,
    serverMessage,
    type: o.type,
    orderType,
    isSubscription: o.isSubscription,
    indexData,
  };
}

/* --------------------------------------------------------------- download */

export async function downloadBytes(url, { onProgress, signal } = {}) {
  const fetchUrl = resolveFetchUrl(url);
  let resp;
  try {
    resp = await fetch(fetchUrl, { method: 'GET', signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError('دانلود فایل با خطای شبکه یا CORS مواجه شد. در تنظیمات از Cloudflare Worker استفاده کنید.');
  }
  if (!resp.ok) {
    throw new ApiError(`خطا در دانلود فایل (HTTP ${resp.status})`, { status: resp.status });
  }

  const total = Number(resp.headers.get('content-length')) || 0;
  if (!resp.body || typeof resp.body.getReader !== 'function') {
    const buf = new Uint8Array(await resp.arrayBuffer());
    onProgress?.(buf.length, total || buf.length);
    return buf;
  }

  const reader = resp.body.getReader();
  const chunks = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.(received, total);
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  return merged;
}

export async function fetchCoverBytes(url, signal = null) {
  if (!url) return null;
  try {
    const resp = await fetch(resolveFetchUrl(url), { method: 'GET', signal });
    if (!resp.ok) return null;
    return new Uint8Array(await resp.arrayBuffer());
  } catch {
    return null;
  }
}
