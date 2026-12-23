const V="plan-1.2.0-4189761591",A=["./","app-LRP3ON3W.js","app.webmanifest","estilo-WQOOESOZ.css","icono-180.png","icono-192.png","icono-512-r.png","icono-512.png","letra/barlow-400.woff2","letra/barlow-600.woff2","letra/barlow-700.woff2","letra/condensada-700.woff2","letra/kalam-400.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='saltar')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r)))});
