import './styles/main.css';
import * as api from './core/api.js';
import * as config from './core/config.js';
import * as fmt from './core/format.js';
import { downloadBook, NotOwnedError } from './core/downloader.js';
import { icons } from './ui/icons.js';
import { WORKER_CODE } from './ui/workerSnippet.js';

/* ------------------------------------------------------------------- utils */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'info', duration = 4200) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.2s';
    setTimeout(() => el.remove(), 220);
  }, duration);
}

async function copyText(text, okMsg = 'کپی شد') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(okMsg, 'success', 2500);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(okMsg, 'success', 2500);
  }
}

/* ------------------------------------------------------------------- state */

const state = {
  // active view: 'preset' | 'categories' | 'category' | 'search' | 'library'
  view: 'preset',
  presetKey: 'new',
  activeCategory: null, // { id, title }
  searchTerm: '',
  searchSort: config.getSettings().searchSort ?? 0,
  browseOrder: config.getSettings().browseOrder ?? null,
  libraryTab: 'text',
  libraryStart: 0,

  loading: false,
  loadingMore: false,
  error: null,
  isCorsError: false,

  items: [],
  boxes: [],
  hasMore: false,
  nextOffset: null,

  categories: [],
  categoriesLoaded: false,
  categoryFilter: '',

  session: config.getSession(),
  settings: config.getSettings(),
  abortController: null,

  // modals
  modal: null, // null | { kind: 'book', item, details, loading, dlState, paymentUrl } | { kind: 'login', onAfter } | { kind: 'settings' } | { kind: 'lightbox', url, title }
};

/* ------------------------------------------------------------------- theme */

function applyTheme() {
  const pref = state.settings.theme || 'auto';
  const dark = pref === 'dark' || (pref === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

function toggleTheme() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  state.settings = config.saveSettings({ theme: isDark ? 'light' : 'dark' });
  applyTheme();
  render();
}

/* -------------------------------------------------------------- data fetch */

function cancelPendingFetch() {
  if (state.abortController) {
    state.abortController.abort();
    state.abortController = null;
  }
}

async function loadBrowse(filters, { append = false } = {}) {
  if (!append) {
    cancelPendingFetch();
    state.loading = true;
    state.error = null;
    state.isCorsError = false;
    state.items = [];
    state.boxes = [];
    state.hasMore = false;
    state.nextOffset = null;
    render();
  } else {
    state.loadingMore = true;
    render();
  }

  const ac = new AbortController();
  state.abortController = ac;

  try {
    const offset = append ? (state.nextOffset || '0-0-16-16') : '0-0-16-16';
    const res = await api.browse(filters, offset, state.browseOrder, ac.signal);
    const page = fmt.fromBrowse(res);

    if (append) {
      state.items = [...state.items, ...page.items];
      state.boxes = [...state.boxes, ...page.boxes];
    } else {
      state.items = page.items;
      state.boxes = page.boxes;
    }
    state.hasMore = page.hasMore;
    state.nextOffset = page.nextOffset;
  } catch (err) {
    if (err?.name === 'AbortError') return;
    state.error = err.message || 'خطا در دریافت اطلاعات.';
    state.isCorsError = Boolean(err.isCors);
  } finally {
    state.loading = false;
    state.loadingMore = false;
    render();
  }
}

async function loadSearch({ append = false } = {}) {
  const term = state.searchTerm.trim();
  if (!term) return;

  if (!append) {
    cancelPendingFetch();
    state.loading = true;
    state.error = null;
    state.isCorsError = false;
    state.items = [];
    state.boxes = [];
    state.hasMore = false;
    state.nextOffset = null;
    render();
  } else {
    state.loadingMore = true;
    render();
  }

  const ac = new AbortController();
  state.abortController = ac;

  try {
    const res = await api.search(term, state.searchSort, append ? state.nextOffset : null, ac.signal);
    const page = fmt.fromSearch(res);
    state.items = append ? [...state.items, ...page.items] : page.items;
    state.hasMore = page.hasMore;
    state.nextOffset = page.nextOffset;
  } catch (err) {
    if (err?.name === 'AbortError') return;
    state.error = err.message || 'خطا در جستجو.';
    state.isCorsError = Boolean(err.isCors);
  } finally {
    state.loading = false;
    state.loadingMore = false;
    render();
  }
}

async function loadCategories(force = false) {
  cancelPendingFetch();
  state.error = null;
  state.isCorsError = false;

  if (!force) {
    const cached = config.getCachedCategories(false);
    if (cached && cached.length > 0) {
      state.categories = fmt.buildCategoryTree(cached);
      state.categoriesLoaded = true;
      state.loading = false;
      render();
      return;
    }
  }

  state.loading = true;
  render();
  const ac = new AbortController();
  state.abortController = ac;

  try {
    const res = await api.categories(ac.signal);
    const raw = res?.categories || [];
    config.saveCachedCategories(raw);
    state.categories = fmt.buildCategoryTree(raw);
    state.categoriesLoaded = true;
    if (force) showToast(`دسته‌بندی‌ها بروزرسانی شد (${fmt.faDigits(state.categories.length)} دسته)`, 'success');
  } catch (err) {
    if (err?.name === 'AbortError') return;
    const stale = config.getCachedCategories(true);
    if (stale && stale.length > 0) {
      state.categories = fmt.buildCategoryTree(stale);
      state.categoriesLoaded = true;
      showToast('نمایش دسته‌بندی‌های ذخیره‌شده (آفلاین)', 'info');
    } else {
      state.error = err.message || 'دریافت دسته‌بندی‌ها ناموفق بود.';
      state.isCorsError = Boolean(err.isCors);
    }
  } finally {
    state.loading = false;
    render();
  }
}

async function loadLibrary({ append = false } = {}) {
  if (!state.session) {
    state.items = [];
    state.hasMore = false;
    state.loading = false;
    state.error = null;
    render();
    return;
  }

  if (!append) {
    cancelPendingFetch();
    state.loading = true;
    state.error = null;
    state.isCorsError = false;
    state.items = [];
    state.libraryStart = 0;
    state.hasMore = false;
    render();
  } else {
    state.loadingMore = true;
    render();
  }

  const tab = api.MYLIB_TABS.find((t) => t.key === state.libraryTab) || api.MYLIB_TABS[0];
  const ac = new AbortController();
  state.abortController = ac;

  try {
    const lib = await api.myLibrary(state.session.session, state.libraryStart, api.MYLIB_PAGE, tab, ac.signal);
    const rows = lib?.books || [];
    const ids = rows.map((r) => r.book || r.id).filter(Boolean);

    let fullItems = [];
    if (ids.length > 0) {
      const statusMap = new Map(rows.map((r) => [Number(r.book || r.id), r.status]));
      const detailList = await api.bookList(ids, ac.signal);
      const byId = new Map((Array.isArray(detailList) ? detailList : []).map((b) => [Number(b.id), b]));
      for (const id of ids) {
        const raw = byId.get(Number(id)) || { id };
        const norm = fmt.normalizeBook({ ...raw, status: statusMap.get(Number(id)) });
        if (norm) fullItems.push(norm);
      }
    }

    state.items = append ? [...state.items, ...fullItems] : fullItems;
    state.libraryStart += rows.length;
    state.hasMore = rows.length >= api.MYLIB_PAGE;
  } catch (err) {
    if (err?.name === 'AbortError') return;
    if (err.authExpired) {
      config.clearSession();
      state.session = null;
      showToast('نشست کاربری منقضی شد. لطفاً دوباره وارد شوید.', 'error');
      openLoginModal(() => loadLibrary());
    } else {
      state.error = err.message || 'خطا در دریافت کتاب‌های من.';
      state.isCorsError = Boolean(err.isCors);
    }
  } finally {
    state.loading = false;
    state.loadingMore = false;
    render();
  }
}

/* --------------------------------------------------------------- navigation */

function navigatePreset(key) {
  const preset = api.BROWSE_PRESETS.find((p) => p.key === key) || api.BROWSE_PRESETS[0];
  state.view = 'preset';
  state.presetKey = preset.key;
  state.activeCategory = null;
  loadBrowse(preset.filters);
}

function navigateCategories() {
  state.view = 'categories';
  state.activeCategory = null;
  loadCategories(false);
}

function navigateCategory(cat) {
  state.view = 'category';
  state.activeCategory = cat;
  const filters = {
    list: [
      { type: api.FILTER_TYPE.category, value: cat.id },
      { type: api.FILTER_TYPE.bookType, value: 0 },
      { type: api.FILTER_TYPE.target, value: 0 },
    ],
  };
  loadBrowse(filters);
}

function navigateSearch(term) {
  const q = String(term || '').trim();
  if (!q) return;
  state.view = 'search';
  state.searchTerm = q;
  state.activeCategory = null;
  loadSearch();
}

function navigateLibrary(tabKey = state.libraryTab) {
  state.view = 'library';
  state.libraryTab = tabKey;
  state.activeCategory = null;
  if (!state.session) {
    render();
    openLoginModal(() => loadLibrary());
    return;
  }
  loadLibrary();
}

function reloadCurrentView({ append = false } = {}) {
  if (state.view === 'preset') {
    const preset = api.BROWSE_PRESETS.find((p) => p.key === state.presetKey) || api.BROWSE_PRESETS[0];
    loadBrowse(preset.filters, { append });
  } else if (state.view === 'category' && state.activeCategory) {
    loadBrowse({
      list: [
        { type: api.FILTER_TYPE.category, value: state.activeCategory.id },
        { type: api.FILTER_TYPE.bookType, value: 0 },
        { type: api.FILTER_TYPE.target, value: 0 },
      ],
    }, { append });
  } else if (state.view === 'search') {
    loadSearch({ append });
  } else if (state.view === 'library') {
    loadLibrary({ append });
  } else if (state.view === 'categories') {
    loadCategories(true);
  }
}

/* --------------------------------------------------------------- modals */

async function openBookModal(item) {
  const ac = new AbortController();
  state.modal = {
    kind: 'book',
    item,
    details: item.raw?.description ? item.raw : null,
    loading: true,
    error: null,
    fetchAbort: ac,
    dlAbort: null,
    dlState: null, // { stage, received, total }
    paymentUrl: null,
  };
  renderModal();

  try {
    const res = await api.bookDetails(item.id, ac.signal);
    const bookObj = res?.book || res;
    if (state.modal?.kind === 'book' && state.modal.item.id === item.id) {
      state.modal.details = bookObj;
      state.modal.loading = false;
      renderModal();
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
    if (state.modal?.kind === 'book' && state.modal.item.id === item.id) {
      state.modal.loading = false;
      state.modal.error = err.message;
      renderModal();
    }
  }
}

function openLoginModal(onAfter = null) {
  state.modal = { kind: 'login', onAfter, busy: false, error: null, showPass: false };
  renderModal();
  setTimeout(() => document.getElementById('login-contact')?.focus(), 50);
}

function openSettingsModal() {
  state.modal = {
    kind: 'settings',
    proxyDraft: state.settings.proxyUrl || '',
    testStatus: null, // { type: 'ok' | 'err' | 'busy', text }
  };
  renderModal();
}

function openLightbox(url, title) {
  state.modal = { kind: 'lightbox', url, title, prev: state.modal };
  renderModal();
}

function closeModal() {
  if (!state.modal) return;
  if (state.modal.kind === 'lightbox' && state.modal.prev) {
    state.modal = state.modal.prev;
    renderModal();
    return;
  }
  state.modal.fetchAbort?.abort();
  state.modal.dlAbort?.abort();
  state.modal = null;
  renderModal();
}

async function handleOfferDownload(offer) {
  if (state.modal?.kind !== 'book') return;

  if (!state.session) {
    const currentItem = state.modal.item;
    openLoginModal(() => {
      openBookModal(currentItem);
    });
    return;
  }

  const m = state.modal;
  const rawBook = m.details || m.item.raw || {};
  const bookPayload = {
    id: rawBook.id || m.item.id,
    title: rawBook.title || m.item.title,
    author: fmt.formatAuthors(rawBook.authors, 4) || m.item.author,
    cover: rawBook.coverUri || m.item.cover,
    raw: rawBook,
  };

  m.dlAbort?.abort();
  const dlAc = new AbortController();
  m.dlAbort = dlAc;
  m.paymentUrl = null;
  m.dlState = { stage: 'در حال آماده‌سازی…', received: 0, total: 0 };
  renderModal();

  try {
    const res = await downloadBook(bookPayload, offer, {
      signal: dlAc.signal,
      onStage: (stage) => {
        if (state.modal === m) {
          m.dlState = { ...(m.dlState || {}), stage };
          updateProgressDom();
        }
      },
      onProgress: (received, total) => {
        if (state.modal === m) {
          m.dlState = { ...(m.dlState || {}), received, total };
          updateProgressDom();
        }
      },
    });
    if (state.modal === m) {
      m.dlState = null;
      m.dlAbort = null;
      renderModal();
    }
    const coverInfo = res.ext === 'epub' && res.coverAdded ? ' (همراه با جلد تمام‌صفحه)' : '';
    showToast(`«${res.filename}» دانلود شد${coverInfo}`, 'success', 5500);
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (state.modal === m) {
        m.dlState = null;
        m.dlAbort = null;
        renderModal();
      }
      showToast('دانلود لغو شد.', 'info', 2500);
      return;
    }
    if (state.modal === m) {
      m.dlState = null;
      m.dlAbort = null;
    }
    if (err instanceof NotOwnedError) {
      if (state.modal === m) {
        m.paymentUrl = err.paymentUrl;
        renderModal();
      }
      return;
    }
    if (err?.authExpired) {
      config.clearSession();
      state.session = null;
      render();
      showToast('نشست کاربری منقضی شده است. دوباره وارد شوید.', 'error');
      openLoginModal();
      return;
    }
    if (state.modal === m) renderModal();
    showToast(err?.message || 'دانلود ناموفق بود.', 'error', 6000);
  }
}

function updateProgressDom() {
  const m = state.modal;
  if (!m || m.kind !== 'book' || !m.dlState) return;
  const stageEl = document.getElementById('dl-stage');
  const pctEl = document.getElementById('dl-pct');
  const fillEl = document.getElementById('dl-fill');
  if (!stageEl || !fillEl) {
    renderModal();
    return;
  }
  const { stage, received = 0, total = 0 } = m.dlState;
  stageEl.textContent = stage;
  if (total > 0) {
    const pct = Math.min(100, Math.round((received / total) * 100));
    pctEl.textContent = `${fmt.faDigits(pct)}٪ (${fmt.formatBytes(received)} / ${fmt.formatBytes(total)})`;
    fillEl.style.width = `${pct}%`;
  } else if (received > 0) {
    pctEl.textContent = fmt.formatBytes(received);
    fillEl.style.width = '65%';
  } else {
    pctEl.textContent = '';
    fillEl.style.width = '20%';
  }
}

/* --------------------------------------------------------------- rendering */

function renderBookCard(book) {
  const format = fmt.formatLabel(book.raw || book);
  const priceText = fmt.formatPrice(book.price);
  const isFree = book.price !== null && book.price <= 0;
  const ratingHtml = book.rating && book.rating > 0
    ? `<span class="book-rating">${icons.star(13)} ${fmt.faDigits(book.rating.toFixed(1))}</span>`
    : '';

  return `
    <article class="book-card" data-book-id="${book.id}" tabindex="0" role="button" aria-label="${esc(book.title)}">
      <div class="book-cover-wrap">
        <img class="book-cover" src="${esc(book.cover)}" alt="${esc(book.title)}" loading="lazy" decoding="async" />
        <div class="book-badges">
          ${book.subscription ? `<span class="badge-pill badge-infinity">${icons.infinity(12)} بی‌نهایت</span>` : '<span></span>'}
          <span class="badge-pill badge-format">${esc(format)}</span>
        </div>
      </div>
      <div class="book-body">
        <h3 class="book-title">${esc(book.title)}</h3>
        ${book.author ? `<p class="book-author">${esc(book.author)}</p>` : ''}
        <div class="book-footer">
          <span class="book-price ${isFree ? 'free' : ''}">${esc(priceText || '—')}</span>
          ${ratingHtml}
        </div>
      </div>
    </article>
  `;
}

function renderSkeletons(count = 12) {
  let html = '<div class="book-grid">';
  for (let i = 0; i < count; i++) {
    html += `
      <div class="skeleton-card">
        <div class="skeleton-box skeleton-cover"></div>
        <div class="skeleton-lines">
          <div class="skeleton-box skeleton-line" style="width: 85%"></div>
          <div class="skeleton-box skeleton-line" style="width: 60%"></div>
          <div class="skeleton-box skeleton-line" style="width: 45%; margin-top: 6px"></div>
        </div>
      </div>
    `;
  }
  return html + '</div>';
}

function renderHeader() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const proxyMissing = config.needsProxy();
  const userName = state.session?.user?.nickName || state.session?.user?.firstName || state.session?.user?.phoneNumber || 'حساب من';

  return `
    <header class="header">
      <div class="header-inner">
        <button class="brand" id="btn-home" title="صفحه اصلی">
          <span class="brand-mark">${icons.bookLogo(20)}</span>
          <span class="brand-text">
            <span class="brand-title">طاقچه دانلودر</span>
            <span class="brand-sub">دریافت مستقیم EPUB و PDF</span>
          </span>
        </button>

        <form class="search-form" id="search-form" role="search">
          <button type="submit" class="search-icon-btn" aria-label="جستجو">${icons.search(18)}</button>
          <input
            type="text"
            id="search-input"
            class="search-input"
            placeholder="جستجوی کتاب، نویسنده یا موضوع… (کلید /)"
            value="${esc(state.searchTerm)}"
            autocomplete="off"
          />
          ${state.searchTerm ? `<button type="button" class="search-clear-btn" id="btn-clear-search" aria-label="پاک کردن">${icons.close(14)}</button>` : ''}
        </form>

        <div class="header-actions">
          <button class="icon-btn" id="btn-theme" title="${isDark ? 'حالت روشن' : 'حالت تیره'}" aria-label="تغییر پوسته">
            ${isDark ? icons.sun(18) : icons.moon(18)}
          </button>
          <button class="icon-btn" id="btn-settings" title="تنظیمات و پراکسی" aria-label="تنظیمات">
            ${icons.settings(18)}
            ${proxyMissing ? '<span class="status-dot" title="نیاز به تنظیم پراکسی"></span>' : ''}
          </button>
          ${state.session
            ? `<button class="account-btn signed-in" id="btn-account" title="خروج از حساب کاربری">
                 ${icons.user(17)}
                 <span class="account-label">${esc(userName)}</span>
               </button>`
            : `<button class="account-btn" id="btn-account" title="ورود به حساب طاقچه">
                 ${icons.user(17)}
                 <span class="account-label">ورود به طاقچه</span>
               </button>`}
        </div>
      </div>

      <nav class="subnav" aria-label="بخش‌ها">
        <div class="subnav-inner">
          ${api.BROWSE_PRESETS.map((p) => `
            <button class="nav-pill ${state.view === 'preset' && state.presetKey === p.key ? 'active' : ''}" data-preset="${p.key}">
              ${esc(p.title)}
            </button>
          `).join('')}
          <button class="nav-pill ${state.view === 'categories' || state.view === 'category' ? 'active' : ''}" id="nav-categories">
            ${icons.grid(15)} دسته‌بندی‌ها
          </button>
          <span class="nav-divider"></span>
          <button class="nav-pill ${state.view === 'library' ? 'active' : ''}" id="nav-library">
            ${icons.library(15)} کتاب‌های من
          </button>
        </div>
      </nav>
    </header>
  `;
}

function renderProxyBanner() {
  if (!config.needsProxy()) return '';
  return `
    <div class="setup-banner">
      <div class="setup-banner-info">
        <div class="setup-banner-icon">${icons.cloud(20)}</div>
        <div>
          <h3>تنظیم پراکسی Cloudflare Worker برای اتصال از GitHub Pages</h3>
          <p>
            سرورهای طاقچه درخواست مستقیم از دامنه‌ی <code>github.io</code> را به‌خاطر CORS مسدود می‌کنند.
            کافی است در ۱ دقیقه یک Worker رایگان روی Cloudflare بسازید و آدرسش را در تنظیمات وارد کنید (تمام رمزگشایی همچنان سمت مرورگر انجام می‌شود).
          </p>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-banner-settings">
        ${icons.settings(15)} تنظیم Worker و راهنما
      </button>
    </div>
  `;
}

function renderCategoriesView() {
  const q = state.categoryFilter.trim();
  const filtered = q
    ? state.categories
        .map((cat) => {
          const matchParent = cat.title.includes(q);
          const matchingKids = (cat.children || []).filter((c) => c.title.includes(q));
          if (matchParent) return cat;
          if (matchingKids.length > 0) return { ...cat, children: matchingKids };
          return null;
        })
        .filter(Boolean)
    : state.categories;

  return `
    <div class="toolbar">
      <div class="toolbar-title-group">
        <h1 class="page-title">دسته‌بندی‌های طاقچه</h1>
        <span class="page-badge">${fmt.faDigits(state.categories.length)} دسته‌ی اصلی</span>
      </div>
      <div class="toolbar-controls">
        <button class="btn btn-secondary btn-sm" id="btn-refresh-cats">
          ${icons.refresh(15)} بروزرسانی از طاقچه
        </button>
      </div>
    </div>

    <div class="cat-search-bar">
      <input
        type="text"
        id="cat-filter-input"
        class="text-input"
        placeholder="فیلتر سریع در دسته‌بندی‌ها…"
        value="${esc(state.categoryFilter)}"
      />
    </div>

    ${state.loading ? renderSkeletons(6) : filtered.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">${icons.grid(24)}</div>
        <h3>دسته‌بندی‌ای پیدا نشد</h3>
        <p>${esc(state.error || 'عبارت دیگری را امتحان کنید یا دوباره بروزرسانی کنید.')}</p>
        <button class="btn btn-primary" id="btn-retry-view">تلاش مجدد</button>
      </div>
    ` : `
      <div class="cat-grid">
        ${filtered.map((cat) => `
          <section class="cat-card">
            <div class="cat-card-header">
              <button class="cat-parent-btn" data-cat-id="${cat.id}" data-cat-title="${esc(cat.title)}">
                ${esc(cat.title)}
                ${icons.chevronLeft(15)}
              </button>
              ${cat.children.length > 0 ? `<span class="cat-count">${fmt.faDigits(cat.children.length)} زیردسته</span>` : ''}
            </div>
            ${cat.children.length > 0 ? `
              <div class="cat-children">
                <button class="cat-chip" data-cat-id="${cat.id}" data-cat-title="${esc(cat.title)}" style="font-weight:700; color: var(--accent);">
                  همه‌ی کتاب‌ها
                </button>
                ${cat.children.map((ch) => `
                  <button class="cat-chip" data-cat-id="${ch.id}" data-cat-title="${esc(ch.title)}">
                    ${esc(ch.title)}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </section>
        `).join('')}
      </div>
    `}
  `;
}

function renderMainContent() {
  if (state.view === 'categories') {
    return renderCategoriesView();
  }

  let title = '';
  if (state.view === 'preset') {
    const p = api.BROWSE_PRESETS.find((x) => x.key === state.presetKey);
    title = p ? p.title : 'کتاب‌ها';
  } else if (state.view === 'category') {
    title = state.activeCategory?.title || 'دسته‌بندی';
  } else if (state.view === 'search') {
    title = `نتایج جستجو برای «${state.searchTerm}»`;
  } else if (state.view === 'library') {
    title = 'کتاب‌های من';
  }

  const showBrowseOrder = state.view === 'preset' || state.view === 'category';
  const showSearchSort = state.view === 'search';

  let bodyHtml = '';

  if (state.view === 'library' && !state.session) {
    bodyHtml = `
      <div class="empty-state">
        <div class="empty-icon">${icons.user(24)}</div>
        <h3>وارد حساب طاقچه نشده‌اید</h3>
        <p>برای مشاهده‌ی کتاب‌های خریداری‌شده، اشتراک بی‌نهایت و نشان‌شده‌ها وارد حساب طاقچه‌ی خودتان شوید.</p>
        <button class="btn btn-primary" id="btn-empty-login">ورود به حساب طاقچه</button>
      </div>
    `;
  } else if (state.loading) {
    bodyHtml = renderSkeletons(12);
  } else if (state.error) {
    bodyHtml = `
      <div class="empty-state">
        <div class="empty-icon">${icons.cloud(24)}</div>
        <h3>خطا در دریافت اطلاعات</h3>
        <p>${esc(state.error)}</p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-retry-view">تلاش مجدد</button>
          ${state.isCorsError ? `<button class="btn btn-secondary" id="btn-error-settings">تنظیم Cloudflare Worker</button>` : ''}
        </div>
      </div>
    `;
  } else if (state.boxes.length === 0 && state.items.length === 0) {
    bodyHtml = `
      <div class="empty-state">
        <div class="empty-icon">${icons.bookOpen(24)}</div>
        <h3>کتابی پیدا نشد</h3>
        <p>در این بخش کتابی برای نمایش وجود ندارد.</p>
      </div>
    `;
  } else {
    if (state.boxes.length > 0) {
      bodyHtml += state.boxes.map((box) => `
        <section class="shelf-section">
          ${box.title ? `<div class="shelf-header"><h2 class="shelf-title">${esc(box.title)}</h2></div>` : ''}
          <div class="book-grid">${box.items.map(renderBookCard).join('')}</div>
        </section>
      `).join('');
    }
    if (state.items.length > 0) {
      bodyHtml += `<div class="book-grid">${state.items.map(renderBookCard).join('')}</div>`;
    }
    if (state.hasMore) {
      bodyHtml += `
        <div class="load-more-wrap">
          <button class="btn btn-secondary" id="btn-load-more" ${state.loadingMore ? 'disabled' : ''}>
            ${state.loadingMore ? 'در حال بارگذاری…' : 'بارگذاری کتاب‌های بیشتر'}
          </button>
        </div>
      `;
    }
  }

  return `
    <div class="toolbar">
      <div class="toolbar-title-group">
        ${state.view === 'category' ? `<button class="btn btn-secondary btn-sm" id="btn-back-cats">دسته‌بندی‌ها</button>` : ''}
        <h1 class="page-title">${esc(title)}</h1>
        ${!state.loading && state.items.length > 0 ? `<span class="page-badge">${fmt.faDigits(state.items.length)} کتاب</span>` : ''}
      </div>

      <div class="toolbar-controls">
        ${showBrowseOrder ? `
          <label class="select-wrap">
            <span>مرتب‌سازی:</span>
            <select class="select" id="select-browse-order">
              ${api.BROWSE_ORDER.map((o) => `
                <option value="${o.id === null ? '' : o.id}" ${state.browseOrder === o.id ? 'selected' : ''}>${esc(o.label)}</option>
              `).join('')}
            </select>
          </label>
        ` : ''}
        ${showSearchSort ? `
          <label class="select-wrap">
            <span>مرتب‌سازی:</span>
            <select class="select" id="select-search-sort">
              ${api.SEARCH_SORT.map((o) => `
                <option value="${o.id}" ${state.searchSort === o.id ? 'selected' : ''}>${esc(o.label)}</option>
              `).join('')}
            </select>
          </label>
        ` : ''}
      </div>
    </div>

    ${state.view === 'library' && state.session ? `
      <div class="tabs-bar" role="tablist">
        ${api.MYLIB_TABS.map((t) => `
          <button class="tab-btn ${state.libraryTab === t.key ? 'active' : ''}" data-lib-tab="${t.key}" role="tab">
            ${esc(t.title)}
          </button>
        `).join('')}
      </div>
    ` : ''}

    ${bodyHtml}
  `;
}

/* ----------------------------------------------------------- modal renders */

function renderBookModal(m) {
  const raw = m.details || m.item.raw || {};
  const title = raw.title || m.item.title || '';
  const subtitle = raw.subtitle || m.item.subtitle || '';
  const cover = raw.coverUri || m.item.cover || api.coverUrl(m.item.id);
  const authors = Array.isArray(raw.authors) && raw.authors.length > 0 ? raw.authors : (m.item.authors || []);
  const publisher = raw.publisher || m.item.publisher || '';
  const year = raw.persianShortDate || raw.publishDate || '';
  const pages = Number(raw.numberOfPages || m.item.pages || 0);
  const rating = Number(raw.rating || m.item.rating || 0);
  const rateCounts = Number(raw.rateCounts || m.item.rateCounts || 0);
  const isbn = raw.ISBN || '';
  const format = fmt.formatLabel(raw);
  const fullInfo = fmt.fullFile(raw);
  const sizeStr = fullInfo.size ? fmt.formatBytes(fullInfo.size) : '';
  const durationStr = fmt.isAudioBook(raw) ? fmt.formatDuration(raw.sumDurationSeconds) : '';
  const price = raw.price !== undefined ? Number(raw.price) : m.item.price;
  const beforeOff = raw.beforeOffPrice !== undefined ? Number(raw.beforeOffPrice) : m.item.beforeOff;
  const offText = raw.offText || m.item.offText || '';
  const offers = m.details ? fmt.getOffers(raw) : [];
  const paragraphs = fmt.stripHtmlToSafeParagraphs(raw.description || '');
  const otherId = raw.correspondingBookId && raw.correspondingBookId !== 0 ? raw.correspondingBookId : null;
  const otherLabel = (raw.correspondingBooks || []).find((c) => c?.title)?.title ||
    (fmt.isAudioBook(raw) ? 'مشاهده‌ی نسخه‌ی الکترونیکی' : 'مشاهده‌ی نسخه‌ی صوتی');

  const metaPills = [];
  if (publisher) metaPills.push(`<span class="meta-pill">${esc(publisher)}${year && String(year) !== '0' ? ` · ${esc(year)}` : ''}</span>`);
  if (pages > 0) metaPills.push(`<span class="meta-pill">${fmt.faDigits(pages)} صفحه</span>`);
  if (rating > 0) {
    metaPills.push(`<span class="meta-pill">${icons.star(13)} ${fmt.faDigits(rating.toFixed(1))}${rateCounts > 0 ? ` (${fmt.faDigits(rateCounts)})` : ''}</span>`);
  }
  if (durationStr) metaPills.push(`<span class="meta-pill">${esc(durationStr)}</span>`);
  if (sizeStr) metaPills.push(`<span class="meta-pill">${esc(sizeStr)}</span>`);
  if (format) metaPills.push(`<span class="meta-pill" dir="ltr">${esc(format)}</span>`);
  if (isbn) {
    metaPills.push(`<button class="meta-pill clickable" id="btn-copy-isbn" data-isbn="${esc(isbn)}" title="کپی شابک" dir="ltr">${icons.copy(13)} ISBN ${esc(isbn)}</button>`);
  }

  return `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-header">
          <h2>مشخصات کتاب</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${icons.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="detail-hero">
            <button class="detail-cover-btn ${fmt.isAudioBook(raw) ? 'audio-cover' : ''}" id="btn-zoom-cover" title="مشاهده‌ی جلد تمام‌صفحه">
              <img src="${esc(cover)}" alt="${esc(title)}" />
            </button>

            <div class="detail-info">
              <h1>${esc(title)}</h1>
              ${subtitle ? `<p class="detail-subtitle">${esc(subtitle)}</p>` : ''}

              ${authors.length > 0 ? `
                <div class="author-chips">
                  ${authors.slice(0, 6).map((a) => {
                    const name = `${a.firstName || ''} ${a.lastName || ''}`.replace(/\s+/g, ' ').trim();
                    const role = { 2: 'مترجم', 3: 'ویراستار', 4: 'گوینده' }[a.type];
                    if (!name) return '';
                    return `<button class="author-chip" data-author-search="${esc(name)}" title="جستجوی آثار این نویسنده">
                      ${icons.search(12)} ${esc(role ? `${name} (${role})` : name)}
                    </button>`;
                  }).join('')}
                </div>
              ` : ''}

              <div class="meta-pills">${metaPills.join('')}</div>

              ${price !== null && price !== undefined ? `
                <div class="price-block">
                  <span class="price-current ${price <= 0 ? 'free' : ''}">${esc(fmt.formatPrice(price))}</span>
                  ${beforeOff && beforeOff > price ? `<span class="price-before">${esc(fmt.formatPrice(beforeOff))}</span>` : ''}
                  ${offText ? `<span class="price-off">${esc(offText)}</span>` : ''}
                </div>
              ` : ''}

              ${m.loading ? `
                <div style="font-size:13px; color:var(--text-muted); margin-top:8px;">در حال دریافت اطلاعات کامل و گزینه‌های دانلود…</div>
              ` : fmt.isAudioBook(raw) ? `
                <div class="notice-box" style="margin-top:8px; margin-bottom:10px;">
                  <span>این عنوان <b>کتاب صوتی</b> است. دانلود مستقیم در حال حاضر فقط برای کتاب‌های متنی (<b>EPUB</b> و <b>PDF</b>) پشتیبانی می‌شود.</span>
                </div>
                ${otherId ? `
                  <div class="offer-actions">
                    <button class="btn btn-primary" id="btn-other-edition" data-other-id="${otherId}" data-other-audio="false">
                      ${icons.swap(15)} مشاهده و دانلود نسخه‌ی الکترونیکی
                    </button>
                  </div>
                ` : ''}
              ` : `
                <div class="offer-actions">
                  ${offers.map((offer, idx) => {
                    const cls = offer.kind === 'borrow'
                      ? 'btn-infinity'
                      : offer.primary ? 'btn-primary' : 'btn-secondary';
                    return `<button class="btn ${cls}" data-offer-idx="${idx}" ${m.dlState ? 'disabled' : ''}>
                      ${icons.download(16)} ${esc(offer.label)}
                    </button>`;
                  }).join('')}
                  ${otherId ? `
                    <button class="btn btn-secondary" id="btn-other-edition" data-other-id="${otherId}" data-other-audio="${!fmt.isAudioBook(raw)}">
                      ${icons.swap(15)} ${esc(otherLabel)}
                    </button>
                  ` : ''}
                </div>
              `}

              ${m.dlState ? `
                <div class="progress-card">
                  <div class="progress-top">
                    <span id="dl-stage">${esc(m.dlState.stage)}</span>
                    <span id="dl-pct" style="font-size:12px; color:var(--text-secondary);"></span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" id="dl-fill" style="width: 20%"></div>
                  </div>
                  <div style="margin-top:10px; text-align:left;">
                    <button class="btn btn-danger btn-sm" id="btn-cancel-dl">لغو دانلود</button>
                  </div>
                </div>
              ` : ''}

              ${m.paymentUrl ? `
                <div class="payment-card">
                  <div>
                    <strong>این کتاب هنوز خریداری نشده است.</strong>
                    <div style="color:var(--text-secondary); margin-top:2px;">ابتدا کتاب را در سایت طاقچه خریداری کنید و سپس اینجا دانلود نمایید.</div>
                  </div>
                  <a class="btn btn-primary btn-sm" href="${esc(m.paymentUrl)}" target="_blank" rel="noopener noreferrer">
                    ${icons.external(14)} خرید در طاقچه
                  </a>
                </div>
              ` : ''}
            </div>
          </div>

          ${paragraphs.length > 0 ? `
            <div class="detail-description">
              <h3>معرفی کتاب</h3>
              ${paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderLoginModal(m) {
  return `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal modal-sm" role="dialog" aria-modal="true" aria-label="ورود به حساب طاقچه">
        <div class="modal-header">
          <h2>ورود به حساب طاقچه</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${icons.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="notice-box">
            ${icons.shield(18)}
            <span>اطلاعات ورود شما فقط در <code>localStorage</code> مرورگر خودتان ذخیره می‌شود و مستقیم به سرور طاقچه (از مسیر اندروید برای دریافت کلید رمزگشایی) ارسال می‌گردد.</span>
          </div>

          ${m.error ? `<div class="notice-box error">${esc(m.error)}</div>` : ''}

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-contact">شماره موبایل یا ایمیل</label>
              <input type="text" id="login-contact" class="text-input ltr" placeholder="09123456789 یا email@example.com" required autocomplete="username" />
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">رمز عبور</label>
              <div class="input-wrap">
                <input type="${m.showPass ? 'text' : 'password'}" id="login-password" class="text-input ltr" placeholder="••••••••" required autocomplete="current-password" style="padding-left:40px;" />
                <button type="button" class="input-eye-btn" id="btn-toggle-pass" aria-label="نمایش رمز">
                  ${m.showPass ? icons.eyeOff(16) : icons.eye(16)}
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%;" ${m.busy ? 'disabled' : ''}>
              ${m.busy ? 'در حال ورود…' : 'ورود به حساب کاربری'}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderSettingsModal(m) {
  const isLocal = config.isLocalOrigin();
  return `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal modal-md" role="dialog" aria-modal="true" aria-label="تنظیمات">
        <div class="modal-header">
          <h2>تنظیمات و اتصال</h2>
          <button class="icon-btn" id="btn-close-modal" aria-label="بستن">${icons.close(18)}</button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label class="form-label" for="settings-proxy">آدرس پراکسی Cloudflare Worker</label>
            <div style="display:flex; gap:8px;">
              <input
                type="url"
                id="settings-proxy"
                class="text-input ltr"
                placeholder="https://taaghche-proxy.yourname.workers.dev"
                value="${esc(m.proxyDraft)}"
              />
              <button type="button" class="btn btn-secondary" id="btn-test-proxy" ${m.testStatus?.type === 'busy' ? 'disabled' : ''}>
                ${m.testStatus?.type === 'busy' ? 'تست…' : 'تست اتصال'}
              </button>
            </div>
            <div class="form-hint">
              ${isLocal
                ? 'شما روی <code>localhost</code> هستید؛ بدون پراکسی هم اتصال مستقیم به API طاقچه کار می‌کند، اما برای دانلود با جلد کامل EPUB استفاده از Worker توصیه می‌شود.'
                : 'روی GitHub Pages برای عبور از محدودیت CORS طاقچه، آدرس Cloudflare Worker خودتان را وارد کنید.'}
            </div>
            ${m.testStatus && m.testStatus.type !== 'busy' ? `
              <div class="notice-box ${m.testStatus.type === 'ok' ? 'success' : 'error'}" style="margin-top:10px; margin-bottom:0;">
                ${esc(m.testStatus.text)}
              </div>
            ` : ''}
          </div>

          <div class="toggle-row">
            <div>
              <strong>افزودن خودکار جلد تمام‌صفحه به EPUB</strong>
              <span>جلد کتاب را به‌صورت صفحه‌ی اول تمام‌صفحه داخل فایل EPUB قرار می‌دهد.</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-embed-cover" ${state.settings.embedCover ? 'checked' : ''} />
              <span class="switch-slider"></span>
            </label>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-save-settings">ذخیره تنظیمات</button>
            <button type="button" class="btn btn-secondary" id="btn-clear-cache">پاک‌سازی کش دسته‌بندی‌ها</button>
            ${state.session ? `<button type="button" class="btn btn-danger" id="btn-settings-logout" style="margin-right:auto;">${icons.logout(15)} خروج از حساب</button>` : ''}
          </div>

          <details class="worker-guide" ${config.needsProxy() ? 'open' : ''}>
            <summary>راهنمای ۱ دقیقه‌ای ساخت Cloudflare Worker رایگان (۱۰۰ هزار درخواست روزانه)</summary>
            <ol>
              <li>وارد <a href="https://dash.cloudflare.com" target="_blank" rel="noopener noreferrer">داشبورد Cloudflare</a> شوید و از منو به <b>Workers &amp; Pages ← Create ← Create Worker</b> بروید.</li>
              <li>کد زیر را کپی کنید، جایگزین کد پیش‌فرض کنید و روی <b>Deploy</b> بزنید.</li>
              <li>آدرس ساخته‌شده (مثلاً <code>https://taaghche-proxy.xxx.workers.dev</code>) را در کادر بالا وارد و ذخیره کنید.</li>
            </ol>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-worker">
              ${icons.copy(14)} کپی کد worker.js
            </button>
            <pre class="code-preview"><code>${esc(WORKER_CODE)}</code></pre>
          </details>
        </div>
      </div>
    </div>
  `;
}

function renderLightboxModal(m) {
  return `
    <div class="modal-backdrop" id="modal-backdrop" style="cursor:zoom-out;">
      <img class="lightbox-img" src="${esc(m.url)}" alt="${esc(m.title)}" />
    </div>
  `;
}

function renderModal() {
  let root = document.getElementById('modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'modal-root';
    document.body.appendChild(root);
  }
  if (!state.modal) {
    root.innerHTML = '';
    document.body.style.overflow = '';
    return;
  }
  document.body.style.overflow = 'hidden';

  if (state.modal.kind === 'book') root.innerHTML = renderBookModal(state.modal);
  else if (state.modal.kind === 'login') root.innerHTML = renderLoginModal(state.modal);
  else if (state.modal.kind === 'settings') root.innerHTML = renderSettingsModal(state.modal);
  else if (state.modal.kind === 'lightbox') root.innerHTML = renderLightboxModal(state.modal);

  bindModalEvents();
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderHeader()}
    <main class="main">
      ${renderProxyBanner()}
      ${renderMainContent()}
    </main>
    <footer class="footer">
      ساخته‌شده بر پایه‌ی
      <a href="https://github.com/hamedafra/taaghche-downloader" target="_blank" rel="noopener noreferrer">پلاگین طاقچه برای KOReader</a>
      · تمام رمزگشایی و ساخت EPUB به‌صورت محلی در مرورگر انجام می‌شود ·
      <a href="https://github.com/hamedafra/taaghche-downloader-web" target="_blank" rel="noopener noreferrer">کد منبع در GitHub</a>
    </footer>
  `;
  bindMainEvents();
  renderModal();
}

/* ----------------------------------------------------------- event binding */

function findBookById(id) {
  const numId = Number(id);
  for (const b of state.items) {
    if (b.id === numId) return b;
  }
  for (const box of state.boxes) {
    for (const b of box.items) {
      if (b.id === numId) return b;
    }
  }
  return null;
}

function bindMainEvents() {
  document.getElementById('btn-home')?.addEventListener('click', () => navigatePreset('new'));
  document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-settings')?.addEventListener('click', openSettingsModal);
  document.getElementById('btn-banner-settings')?.addEventListener('click', openSettingsModal);
  document.getElementById('btn-error-settings')?.addEventListener('click', openSettingsModal);

  document.getElementById('btn-account')?.addEventListener('click', () => {
    if (state.session) {
      if (confirm('از حساب طاقچه خارج شوید؟')) {
        config.clearSession();
        state.session = null;
        showToast('از حساب کاربری خارج شدید.', 'info');
        if (state.view === 'library') render();
        else render();
      }
    } else {
      openLoginModal(() => {
        if (state.view === 'library') loadLibrary();
      });
    }
  });

  document.getElementById('search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('search-input')?.value || '';
    navigateSearch(val);
  });

  document.getElementById('btn-clear-search')?.addEventListener('click', () => {
    state.searchTerm = '';
    if (state.view === 'search') navigatePreset('new');
    else render();
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => navigatePreset(btn.dataset.preset));
  });

  document.getElementById('nav-categories')?.addEventListener('click', navigateCategories);
  document.getElementById('nav-library')?.addEventListener('click', () => navigateLibrary());
  document.getElementById('btn-back-cats')?.addEventListener('click', navigateCategories);
  document.getElementById('btn-refresh-cats')?.addEventListener('click', () => loadCategories(true));
  document.getElementById('btn-retry-view')?.addEventListener('click', () => reloadCurrentView());
  document.getElementById('btn-empty-login')?.addEventListener('click', () => openLoginModal(() => loadLibrary()));

  document.getElementById('cat-filter-input')?.addEventListener('input', (e) => {
    state.categoryFilter = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = document.getElementById('cat-filter-input');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(pos, pos);
    }
  });

  document.querySelectorAll('[data-cat-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateCategory({ id: Number(btn.dataset.catId), title: btn.dataset.catTitle });
    });
  });

  document.querySelectorAll('[data-lib-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigateLibrary(btn.dataset.libTab));
  });

  document.getElementById('select-browse-order')?.addEventListener('change', (e) => {
    const val = e.target.value === '' ? null : Number(e.target.value);
    state.browseOrder = val;
    state.settings = config.saveSettings({ browseOrder: val });
    reloadCurrentView();
  });

  document.getElementById('select-search-sort')?.addEventListener('change', (e) => {
    const val = Number(e.target.value);
    state.searchSort = val;
    state.settings = config.saveSettings({ searchSort: val });
    reloadCurrentView();
  });

  document.getElementById('btn-load-more')?.addEventListener('click', () => {
    reloadCurrentView({ append: true });
  });

  document.querySelectorAll('.book-card[data-book-id]').forEach((card) => {
    const open = () => {
      const book = findBookById(card.dataset.bookId);
      if (book) openBookModal(book);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function bindModalEvents() {
  const backdrop = document.getElementById('modal-backdrop');
  if (!backdrop) return;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || state.modal?.kind === 'lightbox') {
      closeModal();
    }
  });
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);

  if (state.modal?.kind === 'book') {
    const m = state.modal;
    const raw = m.details || m.item.raw || {};
    const offers = m.details ? fmt.getOffers(raw) : [];

    document.getElementById('btn-zoom-cover')?.addEventListener('click', () => {
      openLightbox(raw.coverUri || m.item.cover, raw.title || m.item.title);
    });

    document.getElementById('btn-copy-isbn')?.addEventListener('click', (e) => {
      copyText(e.currentTarget.dataset.isbn, 'شابک (ISBN) کپی شد');
    });

    document.querySelectorAll('[data-author-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.authorSearch;
        closeModal();
        navigateSearch(name);
      });
    });

    document.querySelectorAll('[data-offer-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const offer = offers[Number(btn.dataset.offerIdx)];
        if (offer) handleOfferDownload(offer);
      });
    });

    document.getElementById('btn-cancel-dl')?.addEventListener('click', () => {
      m.dlAbort?.abort();
    });

    document.getElementById('btn-other-edition')?.addEventListener('click', (e) => {
      const otherId = Number(e.currentTarget.dataset.otherId);
      const isAudio = e.currentTarget.dataset.otherAudio === 'true';
      openBookModal({
        id: otherId,
        title: raw.title || m.item.title,
        cover: api.coverUrl(otherId, isAudio),
      });
    });
  } else if (state.modal?.kind === 'login') {
    const m = state.modal;
    document.getElementById('btn-toggle-pass')?.addEventListener('click', () => {
      const contactVal = document.getElementById('login-contact')?.value || '';
      const passVal = document.getElementById('login-password')?.value || '';
      m.showPass = !m.showPass;
      renderModal();
      const cEl = document.getElementById('login-contact');
      const pEl = document.getElementById('login-password');
      if (cEl) cEl.value = contactVal;
      if (pEl) pEl.value = passVal;
    });

    document.getElementById('login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const contact = document.getElementById('login-contact')?.value.trim() || '';
      const password = document.getElementById('login-password')?.value || '';
      if (!contact || !password) return;

      m.busy = true;
      m.error = null;
      renderModal();
      const cEl = document.getElementById('login-contact');
      const pEl = document.getElementById('login-password');
      if (cEl) cEl.value = contact;
      if (pEl) pEl.value = password;

      try {
        const info = await api.login(contact, password);
        config.saveSession(info);
        state.session = info;
        const onAfter = m.onAfter;
        closeModal();
        render();
        showToast('با موفقیت وارد حساب طاقچه شدید.', 'success');
        if (typeof onAfter === 'function') onAfter();
      } catch (err) {
        m.busy = false;
        m.error = err?.message || 'ورود ناموفق بود.';
        renderModal();
        const cEl2 = document.getElementById('login-contact');
        const pEl2 = document.getElementById('login-password');
        if (cEl2) cEl2.value = contact;
        if (pEl2) pEl2.value = password;
      }
    });
  } else if (state.modal?.kind === 'settings') {
    const m = state.modal;

    document.getElementById('settings-proxy')?.addEventListener('input', (e) => {
      m.proxyDraft = e.target.value;
    });

    document.getElementById('btn-test-proxy')?.addEventListener('click', async () => {
      const url = config.normalizeProxyUrl(document.getElementById('settings-proxy')?.value || '');
      m.proxyDraft = url;
      m.testStatus = { type: 'busy', text: 'در حال تست…' };
      renderModal();
      try {
        const count = await api.testProxyConnection(url);
        m.testStatus = {
          type: 'ok',
          text: `اتصال برقرار شد! (${fmt.faDigits(count)} دسته‌بندی از طاقچه دریافت شد)`,
        };
      } catch (err) {
        m.testStatus = { type: 'err', text: err?.message || 'اتصال ناموفق بود.' };
      }
      renderModal();
    });

    document.getElementById('btn-save-settings')?.addEventListener('click', () => {
      const proxyUrl = config.normalizeProxyUrl(document.getElementById('settings-proxy')?.value || '');
      const embedCover = Boolean(document.getElementById('toggle-embed-cover')?.checked);
      state.settings = config.saveSettings({ proxyUrl, embedCover });
      closeModal();
      showToast('تنظیمات ذخیره شد.', 'success');
      reloadCurrentView();
    });

    document.getElementById('btn-clear-cache')?.addEventListener('click', () => {
      config.clearCaches();
      state.categories = [];
      state.categoriesLoaded = false;
      showToast('کش دسته‌بندی‌ها پاک شد.', 'info');
    });

    document.getElementById('btn-settings-logout')?.addEventListener('click', () => {
      config.clearSession();
      state.session = null;
      closeModal();
      render();
      showToast('از حساب کاربری خارج شدید.', 'info');
    });

    document.getElementById('btn-copy-worker')?.addEventListener('click', () => {
      copyText(WORKER_CODE, 'کد worker.js در کلیپ‌بورد کپی شد');
    });
  }
}

/* ------------------------------------------------------------------- init */

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.modal) {
    closeModal();
  } else if (e.key === '/' && !state.modal && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault();
    document.getElementById('search-input')?.focus();
  }
});

// Pick up ?proxy=... on initial load if present
config.getEffectiveProxyUrl();
state.settings = config.getSettings();
applyTheme();
render();
navigatePreset('new');
