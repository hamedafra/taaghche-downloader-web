/**
 * Pure-JS Taaghche container decryption (byte-for-byte port of taaghche.koplugin).
 *
 * Stages:
 *   1. indexData (base64) -> AES-128-CBC(RECKEY, RECIV) + PKCS#7 -> 108-byte record
 *   2. record[92:108] -> AES-128-CBC(H1, IV1504) -> AES-128-CBC(key2, IV1504) -> 16-byte keystr
 *   3a. wire container (order/book downloadUrl): AES-128-ECB(keystr) + PKCS#7
 *   3b. app-cache container: ChaCha20(KS[0:32], KS[40:48], ctr=0) XOR -> AES-128-ECB(keystr) + PKCS#7
 *   order.key unwrap (free/purchased/samples without indexData):
 *     "!<b64>" -> AES-128-ECB with T["!"] (EPUB) and T["!pdf"] (PDF)
 *     "<b64>"  -> AES-128-ECB with T[""]
 */

/* ------------------------------------------------------------------ utils */

export function hexToBytes(hex) {
  const clean = hex.replace(/\s+/g, '');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

export function base64Decode(str) {
  const clean = String(str || '').replace(/\s+/g, '');
  if (!clean) return new Uint8Array(0);
  if (typeof atob === 'function') {
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Node.js fallback
  return new Uint8Array(Buffer.from(clean, 'base64'));
}

/* ------------------------------------------------------------------ SHA-1 */

function sha1Fallback(bytes) {
  const ml = bytes.length * 8;
  const padLen = ((56 - ((bytes.length + 1) % 64)) + 64) % 64;
  const padded = new Uint8Array(bytes.length + 1 + padLen + 8);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(ml / 0x100000000), false);
  view.setUint32(padded.length - 4, ml >>> 0, false);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;
  const w = new Uint32Array(80);
  const rotl = (n, s) => ((n << s) | (n >>> (32 - s))) >>> 0;

  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 80; i++) {
      w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let i = 0; i < 80; i++) {
      let f, k;
      if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
      else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
      else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
      else { f = b ^ c ^ d; k = 0xca62c1d6; }
      const temp = (rotl(a, 5) + f + e + k + w[i]) >>> 0;
      e = d; d = c; c = rotl(b, 30); b = a; a = temp;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }
  const digest = new Uint8Array(20);
  const dv = new DataView(digest.buffer);
  dv.setUint32(0, h0, false);
  dv.setUint32(4, h1, false);
  dv.setUint32(8, h2, false);
  dv.setUint32(12, h3, false);
  dv.setUint32(16, h4, false);
  return bytesToHex(digest);
}

export async function sha1Hex(str) {
  const bytes = new TextEncoder().encode(str);
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    try {
      const buf = await crypto.subtle.digest('SHA-1', bytes);
      return bytesToHex(new Uint8Array(buf));
    } catch {
      // fall through to pure JS
    }
  }
  return sha1Fallback(bytes);
}

/* ---------------------------------------------------------------- AES-128 */

const SBOX = new Uint8Array([
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16,
]);

const INV_SBOX = new Uint8Array(256);
for (let i = 0; i < 256; i++) INV_SBOX[SBOX[i]] = i;

const RCON = new Uint8Array([0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x1b, 0x36]);

function xtime(x) {
  return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff;
}

function mul(a, b) {
  let r = 0;
  let x = a;
  let y = b;
  while (y > 0) {
    if (y & 1) r ^= x;
    x = xtime(x);
    y >>>= 1;
  }
  return r;
}

// Precompute decryption T-tables (32-bit big-endian words)
const TD0 = new Uint32Array(256);
const TD1 = new Uint32Array(256);
const TD2 = new Uint32Array(256);
const TD3 = new Uint32Array(256);

for (let i = 0; i < 256; i++) {
  const s = INV_SBOX[i];
  const e = mul(s, 0x0e);
  const b = mul(s, 0x0b);
  const d = mul(s, 0x0d);
  const n = mul(s, 0x09);
  TD0[i] = ((e << 24) | (n << 16) | (d << 8) | b) >>> 0;
  TD1[i] = ((b << 24) | (e << 16) | (n << 8) | d) >>> 0;
  TD2[i] = ((d << 24) | (b << 16) | (e << 8) | n) >>> 0;
  TD3[i] = ((n << 24) | (d << 16) | (b << 8) | e) >>> 0;
}

// Precompute inverse MixColumns tables for key schedule inversion
const IMC0 = new Uint32Array(256);
const IMC1 = new Uint32Array(256);
const IMC2 = new Uint32Array(256);
const IMC3 = new Uint32Array(256);

for (let i = 0; i < 256; i++) {
  const e = mul(i, 0x0e);
  const b = mul(i, 0x0b);
  const d = mul(i, 0x0d);
  const n = mul(i, 0x09);
  IMC0[i] = ((e << 24) | (n << 16) | (d << 8) | b) >>> 0;
  IMC1[i] = ((b << 24) | (e << 16) | (n << 8) | d) >>> 0;
  IMC2[i] = ((d << 24) | (b << 16) | (e << 8) | n) >>> 0;
  IMC3[i] = ((n << 24) | (d << 16) | (b << 8) | e) >>> 0;
}

function expandKeyDec(key) {
  if (key.length !== 16) throw new Error('AES-128 requires a 16-byte key');
  const w = new Uint32Array(44);
  for (let i = 0; i < 4; i++) {
    w[i] = ((key[i * 4] << 24) | (key[i * 4 + 1] << 16) | (key[i * 4 + 2] << 8) | key[i * 4 + 3]) >>> 0;
  }
  for (let i = 4; i < 44; i++) {
    let t = w[i - 1];
    if ((i & 3) === 0) {
      t = (
        (SBOX[(t >>> 16) & 0xff] << 24) |
        (SBOX[(t >>> 8) & 0xff] << 16) |
        (SBOX[t & 0xff] << 8) |
        SBOX[(t >>> 24) & 0xff]
      ) >>> 0;
      t = (t ^ (RCON[(i >>> 2) - 1] << 24)) >>> 0;
    }
    w[i] = (w[i - 4] ^ t) >>> 0;
  }
  // Equivalent inverse cipher round keys
  const dw = new Uint32Array(44);
  for (let i = 0; i < 4; i++) {
    dw[i] = w[40 + i];
    dw[40 + i] = w[i];
  }
  for (let r = 1; r < 10; r++) {
    const src = (10 - r) * 4;
    const dst = r * 4;
    for (let j = 0; j < 4; j++) {
      const k = w[src + j];
      dw[dst + j] = (
        IMC0[(k >>> 24) & 0xff] ^
        IMC1[(k >>> 16) & 0xff] ^
        IMC2[(k >>> 8) & 0xff] ^
        IMC3[k & 0xff]
      ) >>> 0;
    }
  }
  return dw;
}

function decryptBlockWords(dw, s0, s1, s2, s3) {
  s0 ^= dw[0]; s1 ^= dw[1]; s2 ^= dw[2]; s3 ^= dw[3];
  let t0, t1, t2, t3;
  for (let r = 4; r < 40; r += 4) {
    t0 = TD0[(s0 >>> 24) & 0xff] ^ TD1[(s3 >>> 16) & 0xff] ^ TD2[(s2 >>> 8) & 0xff] ^ TD3[s1 & 0xff] ^ dw[r];
    t1 = TD0[(s1 >>> 24) & 0xff] ^ TD1[(s0 >>> 16) & 0xff] ^ TD2[(s3 >>> 8) & 0xff] ^ TD3[s2 & 0xff] ^ dw[r + 1];
    t2 = TD0[(s2 >>> 24) & 0xff] ^ TD1[(s1 >>> 16) & 0xff] ^ TD2[(s0 >>> 8) & 0xff] ^ TD3[s3 & 0xff] ^ dw[r + 2];
    t3 = TD0[(s3 >>> 24) & 0xff] ^ TD1[(s2 >>> 16) & 0xff] ^ TD2[(s1 >>> 8) & 0xff] ^ TD3[s0 & 0xff] ^ dw[r + 3];
    s0 = t0; s1 = t1; s2 = t2; s3 = t3;
  }
  const o0 = (((INV_SBOX[(s0 >>> 24) & 0xff] << 24) | (INV_SBOX[(s3 >>> 16) & 0xff] << 16) | (INV_SBOX[(s2 >>> 8) & 0xff] << 8) | INV_SBOX[s1 & 0xff]) ^ dw[40]) >>> 0;
  const o1 = (((INV_SBOX[(s1 >>> 24) & 0xff] << 24) | (INV_SBOX[(s0 >>> 16) & 0xff] << 16) | (INV_SBOX[(s3 >>> 8) & 0xff] << 8) | INV_SBOX[s2 & 0xff]) ^ dw[41]) >>> 0;
  const o2 = (((INV_SBOX[(s2 >>> 24) & 0xff] << 24) | (INV_SBOX[(s1 >>> 16) & 0xff] << 16) | (INV_SBOX[(s0 >>> 8) & 0xff] << 8) | INV_SBOX[s3 & 0xff]) ^ dw[42]) >>> 0;
  const o3 = (((INV_SBOX[(s3 >>> 24) & 0xff] << 24) | (INV_SBOX[(s2 >>> 16) & 0xff] << 16) | (INV_SBOX[(s1 >>> 8) & 0xff] << 8) | INV_SBOX[s0 & 0xff]) ^ dw[43]) >>> 0;
  return [o0, o1, o2, o3];
}

export function aesEcbDecrypt(key, data) {
  if (data.length === 0 || (data.length & 15) !== 0) {
    throw new Error(`AES-ECB input length (${data.length}) must be a non-zero multiple of 16`);
  }
  const dw = expandKeyDec(key);
  const out = new Uint8Array(data.length);
  const inView = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const outView = new DataView(out.buffer);
  for (let off = 0; off < data.length; off += 16) {
    const [o0, o1, o2, o3] = decryptBlockWords(
      dw,
      inView.getUint32(off, false),
      inView.getUint32(off + 4, false),
      inView.getUint32(off + 8, false),
      inView.getUint32(off + 12, false),
    );
    outView.setUint32(off, o0, false);
    outView.setUint32(off + 4, o1, false);
    outView.setUint32(off + 8, o2, false);
    outView.setUint32(off + 12, o3, false);
  }
  return out;
}

export function aesCbcDecrypt(key, iv, data) {
  if (iv.length !== 16) throw new Error('AES-CBC requires a 16-byte IV');
  if (data.length === 0 || (data.length & 15) !== 0) {
    throw new Error(`AES-CBC input length (${data.length}) must be a non-zero multiple of 16`);
  }
  const dw = expandKeyDec(key);
  const out = new Uint8Array(data.length);
  const inView = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const outView = new DataView(out.buffer);
  const ivView = new DataView(iv.buffer, iv.byteOffset, 16);
  let p0 = ivView.getUint32(0, false);
  let p1 = ivView.getUint32(4, false);
  let p2 = ivView.getUint32(8, false);
  let p3 = ivView.getUint32(12, false);

  for (let off = 0; off < data.length; off += 16) {
    const c0 = inView.getUint32(off, false);
    const c1 = inView.getUint32(off + 4, false);
    const c2 = inView.getUint32(off + 8, false);
    const c3 = inView.getUint32(off + 12, false);
    const [o0, o1, o2, o3] = decryptBlockWords(dw, c0, c1, c2, c3);
    outView.setUint32(off, (o0 ^ p0) >>> 0, false);
    outView.setUint32(off + 4, (o1 ^ p1) >>> 0, false);
    outView.setUint32(off + 8, (o2 ^ p2) >>> 0, false);
    outView.setUint32(off + 12, (o3 ^ p3) >>> 0, false);
    p0 = c0; p1 = c1; p2 = c2; p3 = c3;
  }
  return out;
}

export function pkcs7Unpad(data) {
  if (!data || data.length === 0 || (data.length & 15) !== 0) return null;
  const pad = data[data.length - 1];
  if (pad < 1 || pad > 16 || pad > data.length) return null;
  for (let i = data.length - pad; i < data.length; i++) {
    if (data[i] !== pad) return null;
  }
  return data.subarray(0, data.length - pad);
}

/* --------------------------------------------------------------- ChaCha20 */

function rotl32(v, n) {
  return ((v << n) | (v >>> (32 - n))) >>> 0;
}

function qr(w, a, b, c, d) {
  w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl32(w[d] ^ w[a], 16);
  w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl32(w[b] ^ w[c], 12);
  w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl32(w[d] ^ w[a], 8);
  w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl32(w[b] ^ w[c], 7);
}

/**
 * Bernstein/DJB ChaCha20: 32-byte key, 8-byte nonce, 64-bit LE counter.
 */
export function chacha20Xor(key, nonce, data, ctrLo = 0, ctrHi = 0) {
  if (key.length !== 32 || nonce.length !== 8) {
    throw new Error('ChaCha20 requires a 32-byte key and an 8-byte nonce');
  }
  const kv = new DataView(key.buffer, key.byteOffset, 32);
  const nv = new DataView(nonce.buffer, nonce.byteOffset, 8);
  const state = new Uint32Array(16);
  state[0] = 0x61707865;
  state[1] = 0x3320646e;
  state[2] = 0x79622d32;
  state[3] = 0x6b206574;
  for (let i = 0; i < 8; i++) state[4 + i] = kv.getUint32(i * 4, true);
  state[12] = ctrLo >>> 0;
  state[13] = ctrHi >>> 0;
  state[14] = nv.getUint32(0, true);
  state[15] = nv.getUint32(4, true);

  const out = new Uint8Array(data.length);
  const work = new Uint32Array(16);
  const blockBytes = new Uint8Array(64);
  const blockView = new DataView(blockBytes.buffer);

  for (let off = 0; off < data.length; off += 64) {
    work.set(state);
    for (let r = 0; r < 10; r++) {
      qr(work, 0, 4, 8, 12); qr(work, 1, 5, 9, 13); qr(work, 2, 6, 10, 14); qr(work, 3, 7, 11, 15);
      qr(work, 0, 5, 10, 15); qr(work, 1, 6, 11, 12); qr(work, 2, 7, 8, 13); qr(work, 3, 4, 9, 14);
    }
    for (let i = 0; i < 16; i++) {
      blockView.setUint32(i * 4, (work[i] + state[i]) >>> 0, true);
    }
    const end = Math.min(64, data.length - off);
    for (let i = 0; i < end; i++) {
      out[off + i] = data[off + i] ^ blockBytes[i];
    }
    state[12] = (state[12] + 1) >>> 0;
    if (state[12] === 0) state[13] = (state[13] + 1) >>> 0;
  }
  return out;
}

/* --------------------------------------------------------- Taaghche build */

export const BUILD = {
  ks: hexToBytes(
    '6db77e1243aaa628428b08fc0c0981fe2' +
    '0ccf3a803815ed371d1ab1374d78434b' +
    '9e493f5b2b02862a2ac8ff3bb083266' +
    '653067b520be1cb69db9f27b2bf33510'
  ),
  h1: hexToBytes('dbb6f452f4f9d382916188d852d33431'),
  iv1504: hexToBytes('62e02cac036c656e767ef545a577725d'),
  reckey: hexToBytes('e414a44ca793726dea18f79d1c90844e'),
  reciv: hexToBytes('e681f1980b0038f38a1b1aa3811dbeb5'),
  t: {
    '!!': hexToBytes('e1e5c0d20e243effaed28353b79a1776'),
    '!': hexToBytes('9e06870900ca6da9199bea747f5f1ab2'),
    '!pdf': hexToBytes('24fd23d8b333eb2f0c0d509133dcb244'),
    '': hexToBytes('21402324255e262a5157455254595549'),
  },
};

export function hasValidMagic(bytes) {
  if (!bytes || bytes.length < 5) return false;
  // ZIP / EPUB: PK\x03\x04
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return 'epub';
  // PDF: %PDF-
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) return 'pdf';
  return null;
}

export function recordFromBlob(blob) {
  if (typeof blob !== 'string' || !blob.trim()) return null;
  const raw = base64Decode(blob);
  if (raw.length === 0 || (raw.length & 15) !== 0) return null;
  const dec = aesCbcDecrypt(BUILD.reckey, BUILD.reciv, raw);
  return pkcs7Unpad(dec);
}

export function keystrFromRecord(record) {
  if (!record || record.length < 108) return null;
  const key2 = record.subarray(28, 44);
  const data1 = record.subarray(92, 108);
  const cand1 = aesCbcDecrypt(BUILD.h1, BUILD.iv1504, data1);
  return aesCbcDecrypt(key2, BUILD.iv1504, cand1);
}

export function keysFromOrderKey(orderKey) {
  if (typeof orderKey !== 'string' || !orderKey || orderKey.startsWith('!!')) return [];
  const keys = [];
  if (orderKey.startsWith('!')) {
    const k16 = base64Decode(orderKey.slice(1));
    if (k16.length !== 16) return [];
    keys.push(aesEcbDecrypt(BUILD.t['!'], k16));
    keys.push(aesEcbDecrypt(BUILD.t['!pdf'], k16));
  } else {
    const k16 = base64Decode(orderKey);
    if (k16.length !== 16) return [];
    keys.push(aesEcbDecrypt(BUILD.t[''], k16));
  }
  return keys;
}

export function decodeWire(data, keystr) {
  if (!data || data.length === 0 || (data.length & 15) !== 0) return null;
  const dec = aesEcbDecrypt(keystr, data);
  return pkcs7Unpad(dec);
}

export function decodeCache(data, keystr) {
  if (!data || data.length === 0 || (data.length & 15) !== 0) return null;
  const mid = chacha20Xor(BUILD.ks.subarray(0, 32), BUILD.ks.subarray(40, 48), data);
  const dec = aesEcbDecrypt(keystr, mid);
  return pkcs7Unpad(dec);
}

export function decodeContainer(data, keystr) {
  try {
    const wire = decodeWire(data, keystr);
    if (wire && hasValidMagic(wire)) return wire;
  } catch {
    // try cache form
  }
  try {
    const cache = decodeCache(data, keystr);
    if (cache && hasValidMagic(cache)) return cache;
  } catch {
    // fall through
  }
  return null;
}
