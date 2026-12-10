import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { zipSync, unzipSync } from 'fflate';
import {
  hexToBytes, bytesToHex, sha1Hex,
  aesEcbDecrypt, aesCbcDecrypt, chacha20Xor, pkcs7Unpad,
  BUILD, keysFromOrderKey,
} from '../src/core/crypto.js';
import { addCoverToEpub, imageSize, hasCover } from '../src/core/epub.js';

let passed = 0;

// 1. SHA-1 known vector
assert.equal(await sha1Hex('abc'), 'a9993e364706816aba3e25717850c26c9cd0d89d');
assert.equal(await sha1Hex(''), 'da39a3ee5e6b4b0d3255bfef95601890afd80709');
passed += 2;

// 2. Test against taaghche-kindle vectors.txt if present
const vecPath = path.resolve(process.cwd(), '../taaghche-kindle/harnesses/lua/vectors.txt');
if (fs.existsSync(vecPath)) {
  const lines = fs.readFileSync(vecPath, 'utf8').trim().split('\n');
  for (const line of lines) {
    const parts = line.split('|');
    const kind = parts[0];
    if (kind === 'aes_ecb_dec') {
      const [, keyHex, ctHex, ptHex] = parts;
      const out = aesEcbDecrypt(hexToBytes(keyHex), hexToBytes(ctHex));
      assert.equal(bytesToHex(out), ptHex, 'aes_ecb_dec mismatch');
      passed++;
    } else if (kind === 'aes_cbc_dec') {
      const [, keyHex, ivHex, ctHex, ptHex] = parts;
      const out = aesCbcDecrypt(hexToBytes(keyHex), hexToBytes(ivHex), hexToBytes(ctHex));
      assert.equal(bytesToHex(out), ptHex, 'aes_cbc_dec mismatch');
      passed++;
    } else if (kind === 'chacha_xor') {
      const [, keyHex, nonceHex, dataHex, outHex] = parts;
      const out = chacha20Xor(hexToBytes(keyHex), hexToBytes(nonceHex), hexToBytes(dataHex));
      assert.equal(bytesToHex(out), outHex, 'chacha_xor mismatch');
      passed++;
    } else if (kind === 'chacha_ks') {
      const [, keyHex, nonceHex, lenStr, outHex] = parts;
      const zeros = new Uint8Array(parseInt(lenStr, 10));
      const out = chacha20Xor(hexToBytes(keyHex), hexToBytes(nonceHex), zeros);
      assert.equal(bytesToHex(out), outHex, 'chacha_ks mismatch');
      passed++;
    }
  }
}

// 3. order.key unwrapping (single-! gives 2 keys: EPUB + PDF; legacy gives 1; !! gives 0)
const sampleSingle = '!' + Buffer.alloc(16, 0x42).toString('base64');
assert.equal(keysFromOrderKey(sampleSingle).length, 2);
assert.equal(keysFromOrderKey('!!' + Buffer.alloc(16, 0x42).toString('base64')).length, 0);
assert.equal(keysFromOrderKey(Buffer.alloc(16, 0x42).toString('base64')).length, 1);
passed += 3;

// 4. PKCS#7 unpad validation
const padded = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 4, 4, 4, 4]);
assert.equal(pkcs7Unpad(padded).length, 12);
assert.equal(pkcs7Unpad(new Uint8Array(16)), null);
passed += 2;

// 5. EPUB cover injection (minimal synthetic EPUB + minimal PNG)
const enc = new TextEncoder();
const minimalEpub = zipSync({
  mimetype: [enc.encode('application/epub+zip'), { level: 0 }],
  'META-INF/container.xml': enc.encode(
    '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">' +
    '<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
  ),
  'OEBPS/content.opf': enc.encode(
    '<?xml version="1.0"?><package version="3.0"><metadata><dc:title>Test</dc:title></metadata>' +
    '<manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest>' +
    '<spine><itemref idref="ch1"/></spine></package>'
  ),
  'OEBPS/ch1.xhtml': enc.encode('<html xmlns="http://www.w3.org/1999/xhtml"><body>Hello</body></html>'),
});

// Minimal 600x900 PNG header bytes
const fakePng = new Uint8Array(32);
fakePng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
const dv = new DataView(fakePng.buffer);
dv.setUint32(16, 600, false);
dv.setUint32(20, 900, false);

assert.deepEqual(imageSize(fakePng), { width: 600, height: 900 });
const res = addCoverToEpub(minimalEpub, fakePng, 'تنگسیر & تست');
assert.equal(res.added, true, res.note);
const unpacked = unzipSync(res.bytes);
const opfAfter = new TextDecoder().decode(unpacked['OEBPS/content.opf']);
assert.equal(hasCover(opfAfter), true);
assert.ok(opfAfter.includes('href="tq-cover.png"'));
assert.ok(opfAfter.includes('<itemref idref="tq-coverpage"/>'));
const xhtml = new TextDecoder().decode(unpacked['OEBPS/tq-coverpage.xhtml']);
assert.ok(xhtml.includes('viewBox="0 0 600 900"'));
assert.ok(xhtml.includes('تنگسیر &amp; تست'));
// Verify mimetype is stored uncompressed at offset 30
const firstEntryName = new TextDecoder().decode(res.bytes.subarray(30, 38));
assert.equal(firstEntryName, 'mimetype');
passed += 7;

console.log(`All ${passed} crypto & EPUB tests passed!`);
