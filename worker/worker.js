/**
 * Stateless CORS proxy for Taaghche Downloader Web (Cloudflare Worker).
 *
 * Security:
 *   - Strictly allowlists Taaghche domains only (never an open proxy).
 *   - Stateless: never logs or stores credentials, sessions, or book data.
 *   - Sets Android app User-Agent so /v4/auth/login-with-password mints an
 *     Android session capable of receiving decryption indexData.
 *
 * Usage:
 *   https://<your-worker>.workers.dev/?url=https%3A%2F%2Fget.taaghche.com%2Fv2%2Fcategories
 */

const ALLOWED_ORIGINS = new Set([
  'https://hamedafra.github.io',
]);

const ALLOWED_HOST_SUFFIXES = [
  '.taaghche.com',
  '.taaghchecdn.com',
  '.taaghche.ir',
];
const ALLOWED_EXACT_HOSTS = new Set(['taaghche.com']);

const FORWARD_REQ_HEADERS = [
  'content-type',
  'accept',
  'range',
  'session',
  'x-app-name',
  'x-app-version',
  'x-app-version-name',
  'x-platform',
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function isAllowedHost(hostname) {
  const h = hostname.toLowerCase();
  if (ALLOWED_EXACT_HOSTS.has(h)) return true;
  return ALLOWED_HOST_SUFFIXES.some((s) => h.endsWith(s));
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Session, X-App-Name, X-App-Version, X-App-Version-Name, X-Platform, Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = isAllowedOrigin(origin);

    if (request.method === 'OPTIONS') {
      if (!allowedOrigin) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const reqUrl = new URL(request.url);
    const targetRaw = reqUrl.searchParams.get('url');

    if (!targetRaw) {
      return new Response(
        JSON.stringify({ ok: true, service: 'taaghche-downloader-proxy' }),
        {
          status: 200,
          headers: {
            ...(allowedOrigin ? corsHeaders(origin) : {}),
            'Content-Type': 'application/json',
          },
        },
      );
    }

    if (!allowedOrigin) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cors = corsHeaders(origin);

    let target;
    try {
      target = new URL(targetRaw);
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid target URL' }), {
        status: 400,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    if (target.protocol !== 'https:' || !isAllowedHost(target.hostname)) {
      return new Response(JSON.stringify({ error: 'Host not allowed' }), {
        status: 403,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    const upstreamHeaders = new Headers();
    upstreamHeaders.set('User-Agent', 'okhttp/4.11.0');
    for (const key of FORWARD_REQ_HEADERS) {
      const val = request.headers.get(key);
      if (val !== null) upstreamHeaders.set(key, val);
    }

    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
    const bodyBuf = hasBody ? await request.arrayBuffer() : undefined;
    if (bodyBuf) {
      upstreamHeaders.set('Content-Length', String(bodyBuf.byteLength));
    }
    const upstream = await fetch(target.toString(), {
      method: request.method,
      headers: upstreamHeaders,
      body: bodyBuf,
      redirect: 'follow',
    });

    const respHeaders = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(cors)) {
      respHeaders.set(k, v);
    }
    respHeaders.delete('set-cookie');

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: respHeaders,
    });
  },
};
