const API_HOST = "us.i.posthog.com";
const ASSET_HOST = "us-assets.i.posthog.com";

async function retrieveAsset(request, pathname, ctx) {
  const cache = caches.default;
  const cacheKey = new Request(`https://${ASSET_HOST}${pathname}`, request);
  let response = await cache.match(cacheKey);
  if (!response) {
    response = await fetch(`https://${ASSET_HOST}${pathname}`);
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
  }
  return response;
}

async function forwardRequest(request, pathWithParams) {
  const originHeaders = new Headers(request.headers);
  originHeaders.delete("cookie");
  const auth = originHeaders.get("authorization");
  if (auth && !/^Bearer\s/i.test(auth)) originHeaders.delete("authorization");
  // GeoIP가 Cloudflare 위치로 잡히지 않도록 원 요청 IP를 전달한다.
  originHeaders.set("X-Forwarded-For", request.headers.get("CF-Connecting-IP") || "");
  const originRequest = new Request(`https://${API_HOST}${pathWithParams}`, {
    method: request.method,
    headers: originHeaders,
    body: request.body,
    redirect: request.redirect,
  });
  return fetch(originRequest);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathWithParams = url.pathname + url.search;
    if (url.pathname.startsWith("/static/") || url.pathname.startsWith("/array/")) {
      return retrieveAsset(request, pathWithParams, ctx);
    }
    return forwardRequest(request, pathWithParams);
  },
};
