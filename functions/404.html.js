// Cloudflare Pages pretty-URLs 308-redirect /404.html to /404. After
// functions/404.js started returning that path with status 404, the 308
// became a redirect to an error page (Google Search Console: Redirect
// error). Serve the same not-found document at /404.html with 404 so the
// URL does not redirect. ASSETS.fetch does not invoke Functions.
export async function onRequest(context) {
  if (context.request.headers.get("x-ucplan-asset") === "1") {
    return new Response("Not found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-robots-tag": "noindex",
        "cache-control": "no-store",
      },
    });
  }
  var url = new URL(context.request.url);
  url.pathname = "/404";
  var asset = await context.env.ASSETS.fetch(new Request(url.toString(), {
    method: "GET",
    headers: { "x-ucplan-asset": "1" },
  }));
  var type = asset.headers.get("content-type") || "";
  if (asset.ok && type.indexOf("text/html") !== -1) {
    var headers = new Headers(asset.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.set("x-robots-tag", "noindex");
    headers.set("cache-control", "no-store");
    return new Response(asset.body, {
      status: 404,
      statusText: "Not Found",
      headers: headers,
    });
  }
  return new Response("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-robots-tag": "noindex",
      "cache-control": "no-store",
    },
  });
}
