const V="plan-1.8.0-48968f9d9b",A=["./","abrir-copia.html","app-3QRRBO7H.js","app.webmanifest","estilo-KUZCIZCB.css","icono-180.png","icono-192.png","icono-512-r.png","icono-512.png","letra/barlow-400.woff2","letra/barlow-600.woff2","letra/barlow-700.woff2","letra/condensada-700.woff2","letra/kalam-400.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='saltar')self.skipWaiting()});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Plan de salud',{body:d.b||'',icon:'icono-192.png',tag:d.k||'plan',lang:'es',data:d.u||'#/hoy'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=String(e.notification.data||'#/hoy');e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus().catch(()=>{});c.postMessage({ir:u.slice(1)})}else await self.clients.openWindow(new URL('./'+u,self.registration.scope).href)}))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r)))});
