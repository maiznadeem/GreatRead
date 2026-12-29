// Cloudflare Worker on api.greatread.himaiz.com: the zone's WAF runs before it, then it forwards every request
// unchanged to the Cloud Run service, adding the shared secret the API requires and the visitor's address.
// Bodies stream through (Stripe webhooks keep their exact bytes) and WebSocket upgrades pass through.
// Each request is logged as one JSON line (OracleVMOps LOGGING.md) and carries the visitor's CF-Ray to the API as
// X-CF-Ray, which the API logs as `ray`, so one ray finds the request at the edge and at the API.

// The first path segment only (`/get/*`): the full path can carry ids and tokens.
const routeOf = (pathname) => {
    const first = pathname.split('/')[1];
    return first ? `/${first}/*` : '/';
};

const ROBOTS = 'User-agent: *\nDisallow: /\n';

export default {
    async fetch(request, env) {
        const started = Date.now();
        const url = new URL(request.url);
        const ray = request.headers.get('cf-ray') ?? '';
        const headers = new Headers(request.headers);
        for (const name of ['host', 'x-origin-auth', 'x-client-ip', 'x-forwarded-host', 'x-forwarded-proto', 'x-cf-ray']) headers.delete(name);
        headers.set('x-origin-auth', env.ORIGIN_AUTH);
        headers.set('x-client-ip', request.headers.get('cf-connecting-ip') ?? '');
        headers.set('x-forwarded-host', url.host);
        headers.set('x-forwarded-proto', 'https');
        // Cloudflare gives this Worker's call to the origin a new CF-Ray, so the visitor's ray travels as X-CF-Ray.
        headers.set('x-cf-ray', ray);

        // Copy the fixed origin and set only path and query. Resolving the path as a relative URL would let a
        // path like "//evil.example/x" send the request (and the secret) to another host.
        const target = new URL(env.ORIGIN);
        target.pathname = url.pathname;
        target.search = url.search;

        const line = (level, status, extra) => console.log(JSON.stringify({
            time: new Date().toISOString(), level, app: 'greatread', part: 'edge', event: 'request', ray,
            msg: 'forwarded to origin', method: request.method, route: routeOf(url.pathname), status,
            ms: Date.now() - started, ...extra,
        }));

        // The API has nothing to crawl. Answering here keeps crawlers, and the zone's managed robots.txt refresh,
        // from waking a cold Cloud Run instance just to get a 404.
        if (url.pathname === '/robots.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
            line('debug', 200, { msg: 'answered at edge' });
            return new Response(request.method === 'GET' ? ROBOTS : null, {
                headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' },
            });
        }

        try {
            const response = await fetch(target, {
                method: request.method,
                headers,
                body: request.body,
                redirect: 'manual',
            });
            const quiet = request.method === 'OPTIONS' || (request.method === 'GET' && url.pathname === '/');
            line(response.status >= 500 ? 'error' : quiet ? 'debug' : 'info', response.status);
            return response;
        } catch (err) {
            line('error', 502, { event: 'exception', msg: 'origin unreachable', error: err?.name ?? 'Error' });
            throw err;
        }
    },
};
