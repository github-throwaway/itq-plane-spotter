// Minimal CORS proxy for ITQ Plane Spotter, deployed as a Cloudflare Worker.
//
// Usage: GET https://<worker>.workers.dev/?url=<encoded target URL>
//
// Only the upstream hosts the dashboard needs are allowed, and only browser
// requests from the allowed origins get CORS headers, so the proxy can't be
// used as a general-purpose open proxy.

const ALLOWED_HOSTS = new Set([
  'data-cloud.flightradar24.com',
  'data-live.flightradar24.com',
  'api.flightradar24.com',
  'api.planespotters.net',
  'atis.guru',
]);

const ALLOWED_ORIGINS = [
  'https://github-throwaway.github.io',
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  'null', // index.html opened directly from disk (file://)
];

const UPSTREAM_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  Accept: 'application/json, text/html;q=0.9, */*;q=0.8',
};

const PLANESPOTTERS_USER_AGENT =
  'ITQ-Plane-Spotter/1.0 (+https://github.com/github-throwaway/itq-plane-spotter)';

function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.some((o) => (typeof o === 'string' ? o === origin : o.test(origin)));
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function reply(status, message, origin) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json', ...(origin ? corsHeaders(origin) : {}) },
  });
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin');
    if (origin !== null && !isAllowedOrigin(origin)) {
      return reply(403, 'Origin not allowed');
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: origin ? corsHeaders(origin) : {} });
    }
    if (request.method !== 'GET') {
      return reply(405, 'Method not allowed', origin);
    }

    let target;
    try {
      target = new URL(new URL(request.url).searchParams.get('url') || '');
    } catch {
      return reply(400, 'Missing or invalid ?url= parameter', origin);
    }
    if (target.protocol !== 'https:' || !ALLOWED_HOSTS.has(target.hostname)) {
      return reply(403, `Host not allowed: ${target.hostname}`, origin);
    }

    // Planespotters rejects anonymous server-side clients; it wants a User-Agent
    // with a contact URL (https://www.planespotters.net/photo/api).
    const headers = target.hostname === 'api.planespotters.net'
      ? { ...UPSTREAM_HEADERS, 'User-Agent': PLANESPOTTERS_USER_AGENT }
      : UPSTREAM_HEADERS;

    let upstream;
    try {
      upstream = await fetch(target.toString(), { headers, redirect: 'follow' });
    } catch (err) {
      return reply(502, `Upstream fetch failed: ${err.message}`, origin);
    }

    const responseHeaders = new Headers(origin ? corsHeaders(origin) : {});
    responseHeaders.set('Content-Type', upstream.headers.get('Content-Type') || 'text/plain');
    responseHeaders.set('Cache-Control', 'no-store');
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  },
};
