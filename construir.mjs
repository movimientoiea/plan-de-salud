import { build } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'

const PRUEBA = process.env.PRUEBA, sal = process.env.SALIDA || 'docs'
const NUBE = PRUEBA || 'https://xtacczduaqpzizlrerxa.supabase.co', CLAVE = 'sb_publishable_3pz-nuQZN1iXpt1yYHtxRA_Lr2TC1oV'
const version = JSON.parse(readFileSync('package.json')).version
rmSync(sal, { recursive: true, force: true }); mkdirSync(sal, { recursive: true })
cpSync('publico', sal, { recursive: true })
const r = await build({
  entryPoints: { app: 'src/main.jsx', estilo: 'src/app.css' }, bundle: true, splitting: true, chunkNames: 'trozo-[hash]', minify: true, format: 'esm', target: ['es2022', 'safari17'], outdir: sal, entryNames: '[name]-[hash]', write: true, metafile: true,
  jsx: 'automatic', jsxImportSource: 'preact', external: ['letra/*'], legalComments: 'none', logLevel: 'warning', define: { __NUBE__: JSON.stringify(NUBE), __CLAVE__: JSON.stringify(CLAVE), __VERSION__: JSON.stringify(version) },
})
const sale = Object.keys(r.metafile.outputs).map((f) => relative(sal, f)), js = sale.find((f) => /^app-.*\.js$/.test(f)), css = sale.find((f) => f.endsWith('.css'))
const csp = `default-src 'self'; connect-src 'self' ${NUBE}; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'`
// La imagen de arranque de cada iPhone, de día y de noche: [ancho, alto, densidad]
const arranque = [[375, 667, 2], [414, 896, 2], [375, 812, 3], [414, 896, 3], [390, 844, 3], [393, 852, 3], [402, 874, 3], [420, 912, 3], [428, 926, 3], [430, 932, 3], [440, 956, 3]].flatMap(([w, h, d]) => [['light', ''], ['dark', '-noche']].map(([t, x]) => `<link rel="apple-touch-startup-image" href="arranque/${w * d}x${h * d}${x}.png" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${d}) and (orientation:portrait) and (prefers-color-scheme:${t})">`)).join('\n')
writeFileSync(join(sal, 'index.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Aplomo</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="format-detection" content="telephone=no">
<meta name="theme-color" media="(prefers-color-scheme:light)" content="#e6eaea"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="#111415">
<meta name="apple-mobile-web-app-title" content="Aplomo"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icono-180.png"><link rel="icon" type="image/svg+xml" href="simbolo.svg">${arranque}
<link rel="preload" href="letra/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${css}">
</head><body><div id="app"></div><noscript>Esta app necesita JavaScript.</noscript><script type="module" src="${js}"></script></body></html>
`)
writeFileSync(join(sal, 'app.webmanifest'), JSON.stringify({ id: './', name: 'Aplomo', short_name: 'Aplomo', description: 'Sabes qué toca ahora.', lang: 'es', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#e6eaea', theme_color: '#e6eaea', icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icono-512-r.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }))
writeFileSync(join(sal, '.nojekyll'), '')
// La página suelta que abre una copia sin la app: todo dentro de un archivo, para dejarlo en Drive
const suelta = (await build({ entryPoints: ['src/abrir.js'], bundle: true, minify: true, format: 'iife', target: ['es2022', 'safari17'], write: false, legalComments: 'none', logLevel: 'warning' })).outputFiles[0].text
writeFileSync(join(sal, 'abrir-copia.html'), readFileSync('src/abrir.html', 'utf8').replace('/*CODIGO*/', () => suelta.replace(/<\/script/gi, '<\\/script')))
const lista = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? lista(p) : [relative(sal, p)] })
const archivos = lista(sal).filter((f) => f !== '.nojekyll' && f !== 'sw.js' && !f.startsWith('arranque') && !f.endsWith('.txt'))
const marca = createHash('sha256'); for (const f of archivos.sort()) marca.update(f).update(readFileSync(join(sal, f)))
writeFileSync(join(sal, 'sw.js'), `const V=${JSON.stringify(`plan-${version}-${marca.digest('hex').slice(0, 10)}`)},A=${JSON.stringify(['./', ...archivos.filter((f) => f !== 'index.html')])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='saltar')self.skipWaiting()});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Aplomo',{body:d.b||'',icon:'icono-192.png',tag:d.k||'plan',lang:'es',data:d.u||'#/hoy'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=String(e.notification.data||'#/hoy');e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus().catch(()=>{});c.postMessage({ir:u.slice(1)})}else await self.clients.openWindow(new URL('./'+u,self.registration.scope).href)}))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}))||fetch(r)))});
`)
const peso = lista(sal).map((f) => [f, statSync(join(sal, f)).size]); console.log(peso.map(([f, n]) => `${String((n / 1024).toFixed(1)).padStart(7)} KB  ${f}`).join('\n')); console.log('Total', (peso.reduce((s, x) => s + x[1], 0) / 1024).toFixed(0), 'KB · versión', version)
