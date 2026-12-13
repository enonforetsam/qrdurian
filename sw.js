// Only cache this release's public application files. Never cache a design URL,
// document, redirect, API response, authorization header or third-party request.
const release = "qrd-studio-20261213-2";
// Pages redirects /index.html to /. A cached redirect cannot satisfy a
// navigation, so cache the canonical page and map both paths to that key.
const files = ["./","manifest.json","editor.css","content.css","themes.css","batch.css","library.css",
  "tools.css","connected.css","studio-art.js","tools.js","connected.js","collection.js","illustrations.js",
  "durian.svg","fruit.svg","icon-192.png","icon-512.png","apple-touch-icon.png",
  ...["qr-code-styling.js","lucide.min.js","jsQR.js","pdf.js","pdf.worker.js",
    "urbanist.woff2","open-sans.woff2","space-mono.woff2","caveat.woff2","bebas-neue.woff2","playfair-display.woff2"].map(f=>"vendor/"+f)];
const urls = new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener("install", e=>e.waitUntil((async()=>{
  const cache=await caches.open(release);
  await cache.addAll([...urls].map(url=>new Request(url,{cache:"reload"})));
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith("qrd-studio-") && key!==release) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET" || r.headers.has("Authorization")) return;
  const url=new URL(r.url);
  if(url.origin!==location.origin) return;
  url.search=""; url.hash="";
  const entry=url.href===new URL("index.html",self.registration.scope).href?self.registration.scope:url.href;
  if(!urls.has(entry)) return;
  e.respondWith(caches.open(release).then(async cache=>await cache.match(entry)||fetch(r)));
});
