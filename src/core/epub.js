/**
 * Client-side EPUB cover embedding using fflate.
 * Mirrors taaghche.koplugin/_core/epub.lua:
 *   - Keeps `mimetype` first and stored (level: 0)
 *   - Parses JPEG SOF / PNG IHDR dimensions for full-screen SVG cover page
 *   - Adds EPUB 3 cover-image manifest item, EPUB 2 <meta name="cover">,
 *     spine item #1, and <guide> reference
 */
import { unzipSync, zipSync } from 'fflate';

const IMAGE_NAME = 'tq-cover';
const PAGE_NAME = 'tq-coverpage';

function xmlEscape(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function imageType(bytes) {
  if (!bytes || bytes.length < 8) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpeg' };
  }
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  return null;
}

export function imageSize(bytes) {
  if (!bytes || bytes.length < 4) return null;
  // PNG IHDR
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[12] === 0x49 && bytes[13] === 0x48 && bytes[14] === 0x44 && bytes[15] === 0x52
  ) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const w = dv.getUint32(16, false);
    const h = dv.getUint32(20, false);
    if (w > 0 && h > 0) return { width: w, height: h };
    return null;
  }
  // JPEG SOF markers
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    const n = bytes.length;
    while (i + 1 < n) {
      while (i < n && bytes[i] !== 0xff) i++;
      while (i < n && bytes[i] === 0xff) i++;
      if (i >= n) break;
      const marker = bytes[i++];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue;
      if (i + 1 >= n) break;
      const segLen = (bytes[i] << 8) | bytes[i + 1];
      if (segLen < 2 || i + segLen > n) break;
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof && segLen >= 7) {
        const h = (bytes[i + 3] << 8) | bytes[i + 4];
        const w = (bytes[i + 5] << 8) | bytes[i + 6];
        if (w > 0 && h > 0) return { width: w, height: h };
      }
      i += segLen;
    }
  }
  return null;
}

export function hasCover(opf) {
  if (typeof opf !== 'string') return false;
  return /properties\s*=\s*["'][^"']*cover-image/i.test(opf) ||
    /<meta[^>]*name\s*=\s*["']cover["']/i.test(opf);
}

export function coverPage(title, ext, dims) {
  const safeTitle = xmlEscape(title || 'جلد');
  const imgHref = `${IMAGE_NAME}.${ext || 'jpeg'}`;
  if (dims && dims.width > 0 && dims.height > 0) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" dir="rtl" lang="fa">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<title>${safeTitle}</title>
<style type="text/css">
@page { margin: 0; padding: 0; }
html, body { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
div { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
svg { display: block; width: 100%; height: 100%; }
</style>
</head>
<body>
<div>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="100%" height="100%" viewBox="0 0 ${dims.width} ${dims.height}" preserveAspectRatio="xMidYMid meet">
<image width="${dims.width}" height="${dims.height}" xlink:href="${imgHref}"/>
</svg>
</div>
</body>
</html>
`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" dir="rtl" lang="fa">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<title>${safeTitle}</title>
<style type="text/css">
@page { margin: 0; padding: 0; }
html, body { margin: 0; padding: 0; width: 100%; height: 100%; text-align: center; }
img { width: 100%; height: 100%; max-width: 100%; max-height: 100%; object-fit: contain; }
</style>
</head>
<body><img src="${imgHref}" alt="${safeTitle}"/></body>
</html>
`;
}

export function patchOPF(opf, mediaType, title, ext) {
  if (typeof opf !== 'string' || !opf) return null;
  if (hasCover(opf)) return null;

  const imageHref = `${IMAGE_NAME}.${ext || 'jpeg'}`;
  const pageHref = `${PAGE_NAME}.xhtml`;
  const safeTitle = xmlEscape(title || 'جلد');

  // 1. manifest
  const manifestClose = opf.search(/<\/manifest>/i);
  if (manifestClose < 0) return null;
  const manifestItems =
    `\n    <item id="${IMAGE_NAME}" href="${imageHref}" media-type="${mediaType}" properties="cover-image"/>` +
    `\n    <item id="${PAGE_NAME}" href="${pageHref}" media-type="application/xhtml+xml"/>`;
  opf = opf.slice(0, manifestClose) + manifestItems + opf.slice(manifestClose);

  // 2. metadata (EPUB 2)
  const metaClose = opf.search(/<\/metadata>/i);
  if (metaClose >= 0) {
    opf = opf.slice(0, metaClose) + `\n    <meta name="cover" content="${IMAGE_NAME}"/>` + opf.slice(metaClose);
  }

  // 3. spine (first item)
  const spineMatch = opf.match(/<spine[^>]*>/i);
  if (spineMatch) {
    const idx = spineMatch.index + spineMatch[0].length;
    opf = opf.slice(0, idx) + `\n    <itemref idref="${PAGE_NAME}"/>` + opf.slice(idx);
  }

  // 4. guide
  const reference = `\n    <reference type="cover" title="${safeTitle}" href="${pageHref}"/>\n  `;
  const emptyGuide = opf.match(/<guide\s*\/>/i);
  if (emptyGuide) {
    opf = opf.slice(0, emptyGuide.index) + `<guide>${reference}</guide>` + opf.slice(emptyGuide.index + emptyGuide[0].length);
  } else {
    const guideClose = opf.search(/<\/guide>/i);
    if (guideClose >= 0) {
      opf = opf.slice(0, guideClose) + reference + opf.slice(guideClose);
    } else {
      const pkgClose = opf.search(/<\/package>/i);
      if (pkgClose >= 0) {
        opf = opf.slice(0, pkgClose) + `<guide>${reference}</guide>\n` + opf.slice(pkgClose);
      }
    }
  }
  return opf;
}

/**
 * Returns { bytes, added, note }. Never throws — returns original bytes on failure.
 */
export function addCoverToEpub(epubBytes, coverBytes, title) {
  try {
    const info = imageType(coverBytes);
    if (!info) return { bytes: epubBytes, added: false, note: 'invalid image' };

    const files = unzipSync(epubBytes);
    const containerBytes = files['META-INF/container.xml'];
    if (!containerBytes) return { bytes: epubBytes, added: false, note: 'no container.xml' };

    const dec = new TextDecoder('utf-8');
    const enc = new TextEncoder();
    const containerXml = dec.decode(containerBytes);
    const m = containerXml.match(/full-path\s*=\s*"([^"]+)"/i);
    const opfPath = m && m[1];
    if (!opfPath || !files[opfPath]) return { bytes: epubBytes, added: false, note: 'no OPF' };

    const opfText = dec.decode(files[opfPath]);
    if (hasCover(opfText)) return { bytes: epubBytes, added: false, note: 'already has cover' };

    const patched = patchOPF(opfText, info.mime, title, info.ext);
    if (!patched) return { bytes: epubBytes, added: false, note: 'OPF patch failed' };

    const slash = opfPath.lastIndexOf('/');
    const prefix = slash >= 0 ? opfPath.slice(0, slash + 1) : '';
    const dims = imageSize(coverBytes);

    // Rebuild object ensuring `mimetype` is strictly first and uncompressed (level: 0)
    const outFiles = {};
    if (files['mimetype']) {
      outFiles['mimetype'] = [files['mimetype'], { level: 0 }];
    }
    for (const [name, content] of Object.entries(files)) {
      if (name === 'mimetype') continue;
      if (name === opfPath) {
        outFiles[name] = [enc.encode(patched), { level: 6 }];
      } else {
        outFiles[name] = [content, { level: 6 }];
      }
    }
    outFiles[`${prefix}${IMAGE_NAME}.${info.ext}`] = [coverBytes, { level: 0 }];
    outFiles[`${prefix}${PAGE_NAME}.xhtml`] = [enc.encode(coverPage(title, info.ext, dims)), { level: 6 }];

    const zipped = zipSync(outFiles);
    return { bytes: zipped, added: true, note: 'added' };
  } catch (err) {
    return { bytes: epubBytes, added: false, note: String(err?.message || err) };
  }
}
