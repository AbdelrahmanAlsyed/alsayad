// يحفظ كل ملفات السبورة على الجهاز من أول فتحة
const C='sabora-doha-f176626e',FILES=["./", "app.css", "app.js", "app.png", "board.jpg", "f/KaTeX_AMS-Regular.woff2", "f/KaTeX_Main-Regular.woff2", "f/KaTeX_Math-Italic.woff2", "f/KaTeX_Size1-Regular.woff2", "f/KaTeX_Size2-Regular.woff2", "f/KaTeX_Size3-Regular.woff2", "f/KaTeX_Size4-Regular.woff2", "f/cairo.woff", "f/hand.woff", "f/pag.woff", "f/pagi.woff", "f/rakkas.woff", "f/ruqaa.woff", "f/ruqaab.woff", "f/tajawal.woff", "fonts.css", "icon-192.png", "icon-512.png", "katex.css", "katex.min.js", "manifest.webmanifest", "questions.js", "sig.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sabora-doha-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(h=>h||fetch(r)))});
