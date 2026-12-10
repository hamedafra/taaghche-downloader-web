/**
 * Complete client-side book download, decryption, EPUB cover injection, and browser save.
 */
import * as api from './api.js';
import { getSession, getSettings } from './config.js';
import {
  recordFromBlob, keystrFromRecord, keysFromOrderKey,
  decodeContainer, hasValidMagic,
} from './crypto.js';
import { addCoverToEpub } from './epub.js';
import { fullFile, sampleFileType, safeFilename } from './format.js';

export class NotOwnedError extends Error {
  constructor(paymentUrl, title) {
    super(`«${title}» در کتابخانه‌ی شما نیست و باید ابتدا خریداری شود.`);
    this.name = 'NotOwnedError';
    this.paymentUrl = paymentUrl;
  }
}

function triggerBrowserDownload(bytes, filename, ext) {
  const mime = ext === 'pdf' ? 'application/pdf' : 'application/epub+zip';
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Download & decrypt one book cleanly in the browser.
 * @param {object} book normalized/raw book details
 * @param {object} offer { kind, orderType }
 * @param {object} callbacks { onStage, onProgress, signal }
 */
export async function downloadBook(book, offer, { onStage, onProgress, signal } = {}) {
  const sess = getSession();
  if (!sess || !sess.session) {
    throw new api.ApiError('برای دانلود کتاب ابتدا وارد حساب طاقچه شوید.', { authExpired: true });
  }

  const isPreview = offer.orderType === api.ORDER.PREVIEW;
  onStage?.('در حال ثبت درخواست دریافت از طاقچه…');

  const order = await api.orderBook(sess.session, book.id, offer.orderType, signal);

  if (!order.downloadUrl) {
    if (order.paymentUrl) {
      throw new NotOwnedError(order.paymentUrl, book.title);
    }
    if (order.serverMessage) {
      throw new Error(`پیام سرور طاقچه: ${order.serverMessage}`);
    }
    throw new Error('لینک دانلودی از سرور دریافت نشد (ممکن است این کتاب صوتی باشد یا در اشتراک شما در دسترس نباشد).');
  }

  // 1. Derive decryption key(s) before spending bandwidth
  let keyCandidates = [];
  if (order.indexData) {
    const record = recordFromBlob(order.indexData);
    if (!record) throw new Error('دیکود indexData ناموفق بود.');
    const keystr = keystrFromRecord(record);
    if (!keystr) throw new Error('استخراج کلید رمزگشایی ناموفق بود.');
    keyCandidates = [keystr];
  } else if (order.key && !order.key.startsWith('!!')) {
    keyCandidates = keysFromOrderKey(order.key);
  } else if (!isPreview) {
    throw new Error('کلید رمزگشایی (indexData) دریافت نشد. یک‌بار خارج شوید و دوباره وارد شوید.');
  }

  // 2. Determine expected size for progress bar & integrity check
  const rawFiles = book.raw?.files || book.files || [];
  const wantType = isPreview ? sampleFileType({ files: rawFiles }) : fullFile({ ...book.raw, files: rawFiles }).type;
  const expectedSize =
    rawFiles.find((f) => f.type === order.type)?.size ||
    rawFiles.find((f) => f.type === wantType)?.size ||
    0;

  // 3. Stream encrypted container
  onStage?.('در حال دانلود فایل کتاب…');
  const encrypted = await api.downloadBytes(order.downloadUrl, {
    signal,
    onProgress: (received, total) => {
      const denom = total || expectedSize;
      onProgress?.(received, denom);
    },
  });

  // 4. Sniff plaintext or decrypt locally
  onStage?.('در حال رمزگشایی فایل در مرورگر…');
  let plain = null;
  const plainMagic = hasValidMagic(encrypted);
  if (plainMagic) {
    plain = encrypted;
  } else if (keyCandidates.length === 0) {
    throw new Error('فایل رمزنگاری شده است و کلید رمزگشایی پیدا نشد.');
  } else {
    for (const keystr of keyCandidates) {
      const dec = decodeContainer(encrypted, keystr);
      if (dec) {
        plain = dec;
        break;
      }
    }
    if (!plain) {
      throw new Error('رمزگشایی فایل ناموفق بود (فرمت یا کلید سازگار نبود).');
    }
  }

  // 5. Final extension from decrypted magic
  const detectedExt = hasValidMagic(plain) || (order.type === 1 ? 'pdf' : 'epub');
  let finalBytes = plain;
  let coverAdded = false;

  // 6. Embed full-screen cover into full EPUBs
  const settings = getSettings();
  if (detectedExt === 'epub' && !isPreview && settings.embedCover && book.cover) {
    onStage?.('در حال افزودن تصویر جلد به EPUB…');
    const coverBytes = await api.fetchCoverBytes(book.cover, signal);
    if (coverBytes) {
      const res = addCoverToEpub(plain, coverBytes, book.title);
      finalBytes = res.bytes;
      coverAdded = res.added;
    }
  }

  // 7. Trigger browser save
  const filename = safeFilename(book.title, book.author, detectedExt, isPreview);
  triggerBrowserDownload(finalBytes, filename, detectedExt);

  return {
    filename,
    ext: detectedExt,
    bytes: finalBytes.length,
    coverAdded,
  };
}
