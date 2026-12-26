const V="plan-2.34.2-53d5f4a932",A=["./","abrir-copia.html","app-XYIDH7DF.js","app.webmanifest","estilo-VP3FPWVM.css","icono-180.png","icono-192.png","icono-512-r.png","icono-512.png","letra/archivo.woff2","simbolo.svg","trozo-FEAFUTS5.js","trozo-KZCSGTPX.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='saltar')self.skipWaiting()});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Aplomo',{body:d.b||'',icon:'icono-192.png',tag:d.k||'plan',lang:'es',data:d.u||'#/hoy'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=String(e.notification.data||'#/hoy');e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus().catch(()=>{});c.postMessage({ir:u.slice(1)})}else await self.clients.openWindow(new URL('./'+u,self.registration.scope).href)}))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r)))});
