/**
 * Formatting, book normalization, category tree sorting, and offer helpers.
 */
import { coverUrl, ORDER } from './api.js';

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function faDigits(v) {
  return String(v ?? '').replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function groupDigits(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return '';
  const neg = num < 0 ? '-' : '';
  const intStr = Math.trunc(Math.abs(num)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return neg + faDigits(intStr);
}

export function formatPrice(n) {
  if (n === null || n === undefined || n === '') return '';
  const num = Number(n);
  if (!Number.isFinite(num)) return '';
  if (num <= 0) return 'رایگان';
  return `${groupDigits(num)} تومان`;
}

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1024 * 1024) {
    return `${faDigits((n / (1024 * 1024)).toFixed(1))} مگابایت`;
  }
  return `${faDigits(Math.max(1, Math.round(n / 1024)))} کیلوبایت`;
}

export function formatDuration(seconds) {
  const d = Number(seconds);
  if (!Number.isFinite(d) || d <= 0) return '';
  const h = Math.floor(d / 3600);
  const m = Math.floor((d % 3600) / 60);
  if (h > 0) return `${faDigits(h)} ساعت و ${faDigits(m)} دقیقه`;
  return `${faDigits(m)} دقیقه`;
}

const AUTHOR_ROLES = { 2: 'مترجم', 3: 'ویراستار', 4: 'گوینده' };

export function formatAuthors(authors, limit = 3) {
  if (!Array.isArray(authors)) return '';
  const out = [];
  for (let i = 0; i < authors.length; i++) {
    if (i >= limit) {
      out.push(`+${faDigits(authors.length - limit)}`);
      break;
    }
    const a = authors[i];
    const name = `${a?.firstName || ''} ${a?.lastName || ''}`.replace(/\s+/g, ' ').trim();
    if (!name) continue;
    const role = AUTHOR_ROLES[a?.type];
    out.push(role ? `${name} (${role})` : name);
  }
  return out.join(' · ');
}

export function isAudioBook(book) {
  return Boolean(book && (book.type === 'Audio' || book.bookType === 'Audio' || book.productClass === 2));
}

const SAMPLE_TYPES = new Set([2, 4]);

export function hasSample(book) {
  return Array.isArray(book?.files) && book.files.some((f) => SAMPLE_TYPES.has(f?.type));
}

export function sampleFileType(book) {
  const found = (book?.files || []).find((f) => SAMPLE_TYPES.has(f?.type));
  return found ? found.type : null;
}

export function fullFile(book) {
  const files = book?.files || [];
  const wanted = isAudioBook(book) ? 6 : (book?.hasEpub ? 3 : 1);
  const exact = files.find((f) => f?.type === wanted);
  if (exact) return { type: exact.type, size: exact.size || 0 };
  const fallback = files.find((f) => !SAMPLE_TYPES.has(f?.type) && f?.type !== 12);
  if (fallback) return { type: fallback.type, size: fallback.size || 0 };
  return { type: null, size: 0 };
}

export function formatLabel(book) {
  if (isAudioBook(book)) return 'صوتی';
  const parts = [];
  if (book?.hasEpub) parts.push('EPUB');
  if (book?.hasPdf) parts.push('PDF');
  return parts.length ? parts.join(' · ') : 'کتاب';
}

export function getOffers(book) {
  if (!book) return [];
  const offers = [];
  const audio = isAudioBook(book);
  const price = Number(book.price) || 0;

  if (book.subscriptionAvailable) {
    offers.push({
      kind: 'borrow',
      label: 'دریافت رایگان از بی‌نهایت',
      orderType: ORDER.BORROW,
      primary: true,
    });
  }

  offers.push({
    kind: 'full',
    label: price <= 0
      ? (audio ? 'دریافت رایگان صوتی' : 'دریافت رایگان کتاب')
      : (audio ? 'دانلود / خرید صوتی' : 'دانلود / خرید کتاب'),
    orderType: ORDER.FULL,
    primary: !book.subscriptionAvailable,
  });

  if (hasSample(book)) {
    offers.push({
      kind: 'preview',
      label: audio ? 'دریافت نمونه‌ی رایگان' : 'دانلود نمونه‌ی رایگان',
      orderType: ORDER.PREVIEW,
      primary: false,
    });
  }
  return offers;
}

export function normalizeBook(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id ?? raw.bookId ?? raw.book;
  if (!id) return null;
  const audio = isAudioBook(raw);
  const num = (v) => (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

  return {
    id: Number(id),
    title: raw.title || raw.name || `کتاب ${id}`,
    subtitle: raw.subtitle || '',
    author: formatAuthors(raw.authors),
    authors: Array.isArray(raw.authors) ? raw.authors : [],
    publisher: raw.publisher || '',
    cover: raw.coverUri || coverUrl(id, audio),
    price: num(raw.price),
    beforeOff: num(raw.beforeOffPrice),
    offText: raw.offText || '',
    rating: num(raw.rating),
    rateCounts: num(raw.rateCounts),
    pages: num(raw.numberOfPages),
    subscription: Boolean(raw.subscriptionAvailable),
    hasEpub: Boolean(raw.hasEpub),
    hasPdf: Boolean(raw.hasPdf),
    audio,
    status: raw.status || null,
    raw,
  };
}

export function fromSearch(o) {
  const ti = o?.tabItems || {};
  const items = (ti.items || []).map(normalizeBook).filter(Boolean);
  return {
    items,
    hasMore: ti.hasMore === true,
    nextOffset: ti.nextOffset || null,
  };
}

export function fromBrowse(o) {
  if (!o || typeof o !== 'object') return { items: [], boxes: [], hasMore: false, nextOffset: null };
  const items = (o.bookList?.books || []).map(normalizeBook).filter(Boolean);
  const boxes = [];
  for (const box of o.boxes || []) {
    const books = (box?.bookData?.books || []).map(normalizeBook).filter(Boolean);
    if (books.length > 0) {
      boxes.push({ title: box.title || '', items: books });
    }
  }
  return {
    items,
    boxes,
    hasMore: o.hasMore === true,
    nextOffset: o.nextOffset || null,
    title: o.title || '',
  };
}

/**
 * Exact Persian alphabetical tree builder matching taaghche.koplugin/_part/browse.lua.
 */
const FA_ALPHABET = [
  'آ', 'ا', 'أ', 'إ', 'ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'ح', 'خ',
  'د', 'ذ', 'ر', 'ز', 'ژ', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع',
  'غ', 'ف', 'ق', 'ک', 'ك', 'گ', 'ل', 'م', 'ن', 'و', 'ؤ', 'ه',
  'ة', 'ی', 'ي', 'ئ',
];
const FA_RANK = new Map(FA_ALPHABET.map((ch, idx) => [ch, String.fromCharCode(65 + idx)]));
FA_RANK.set('\u200c', ' ');

function faSortKey(str) {
  let out = '';
  for (const ch of String(str || '')) {
    out += FA_RANK.get(ch) || ch;
  }
  return out;
}

export function buildCategoryTree(rawCategories) {
  if (!Array.isArray(rawCategories)) return [];
  const byParent = new Map();
  for (const c of rawCategories) {
    if (!c || !c.id || !c.title || !c.slug || c.shouldUnlink === true || c.parent === null || c.parent === undefined) {
      continue;
    }
    const list = byParent.get(c.parent) || [];
    list.push(c);
    byParent.set(c.parent, list);
  }

  const build = (parentId, seen) => {
    const list = byParent.get(parentId);
    if (!list) return [];
    const nodes = [];
    for (const c of list) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      nodes.push({
        id: c.id,
        title: c.title,
        slug: c.slug,
        children: build(c.id, seen),
        _sort: faSortKey(c.title),
      });
    }
    nodes.sort((a, b) => (a._sort === b._sort ? a.id - b.id : a._sort < b._sort ? -1 : 1));
    return nodes;
  };
  return build(0, new Set());
}

export function safeFilename(title, author, ext, isPreview = false) {
  const cleanPart = (s) => String(s || '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const t = cleanPart(title) || 'book';
  const a = cleanPart(author);
  const base = a ? `${t} - ${a}` : t;
  const suffix = isPreview ? ' (نمونه)' : '';
  return `${base.slice(0, 140)}${suffix}.${ext}`;
}

export function stripHtmlToSafeParagraphs(html) {
  if (!html || typeof html !== 'string') return [];
  const tmp = document.createElement('div');
  tmp.innerHTML = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n\n');
  const text = (tmp.textContent || tmp.innerText || '').replace(/\r/g, '');
  return text
    .split(/\n{2,}/)
    .map((p) => p.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean);
}
