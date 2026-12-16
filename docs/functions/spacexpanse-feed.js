// Optional Cloudflare Pages route. The origin and path are fixed.
export async function onRequestGet() {
  const upstream = await fetch('https://spacexpanse.substack.com/feed', {
    headers: {Accept:'application/rss+xml, application/xml, text/xml'},
    cf:{cacheEverything:true,cacheTtl:900}
  });
  if(!upstream.ok) return new Response(null,{status:502});
  return new Response(upstream.body,{headers:{
    'Content-Type':'application/rss+xml; charset=utf-8',
    'Cache-Control':'public, max-age=900',
    'Content-Security-Policy':"default-src 'none'; sandbox",
    'X-Content-Type-Options':'nosniff'
  }});
}
