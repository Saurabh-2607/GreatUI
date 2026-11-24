import { createFileRoute } from "@tanstack/react-router";

async function proxyPostHog(request: Request, splat: string) {
  const url = new URL(request.url);
  const path = splat || "";
  const isAsset = path.startsWith("static/") || path.startsWith("array/");
  const targetOrigin = isAsset
    ? "https://us-assets.i.posthog.com"
    : "https://us.i.posthog.com";

  const targetUrl = `${targetOrigin}/${path}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");

  const init: RequestInit = {
    method: request.method,
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(targetUrl, init);
  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export const Route = createFileRoute("/ingest/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
      POST: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
      PUT: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
      PATCH: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
      DELETE: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
      OPTIONS: async ({ request, params }) =>
        proxyPostHog(request, params._splat || ""),
    },
  },
});
