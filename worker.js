// Assets-only Workers still need a tiny entry so Preview URLs can serve
// 404.html. `wrangler preview` currently ignores assets.not_found_handling
// on Workers with no `main`, and answers missing paths with plain "Not found".
// Production `wrangler deploy` already honors 404-page; this keeps Previews
// aligned with that behavior.

const PRODUCTION_HOSTS = new Set(["cowcowwow.kr", "www.cowcowwow.kr"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const asset = await env.ASSETS.fetch(request);
    const response =
      asset.status === 404 ? await notFound(env, url) : asset;
    return withPreviewRobots(url, response);
  },
};

async function notFound(env, url) {
  const page = await env.ASSETS.fetch(new URL("/404.html", url.origin));
  if (!page.ok) {
    return new Response("Not found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const headers = new Headers(page.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  return new Response(page.body, { status: 404, headers });
}

function withPreviewRobots(url, response) {
  if (PRODUCTION_HOSTS.has(url.hostname)) return response;
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
