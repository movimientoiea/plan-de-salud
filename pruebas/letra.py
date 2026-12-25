# La letra: tres tamaños, que se recuerdan, y el del iPhone si no se elige. Todo inventado
import asyncio, json, urllib.request, uuid, datetime as dt, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2026,11,20)

MIDE="s=>parseFloat(getComputedStyle(document.querySelector(s)).fontSize)"
# Un iPhone de mentira que dice el tamaño de letra de sus Ajustes
def movil(px): return """(()=>{const s=CSS.supports.bind(CSS); CSS.supports=(...a)=>a[1]==='-apple-system-body'||s(...a); const g=window.getComputedStyle; window.getComputedStyle=(e,...a)=>e.tagName==='SPAN'&&e.parentElement===document.documentElement?{fontSize:(window.__px??%d)+'px'}:g(e,...a)})()"""%px
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); err=[]
        async def abre(px=None,nuevo=False):
            ua={'user_agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Mobile/15E148 Safari/604.1'} if px else {}
            cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',**ua); pg=await cx.new_page()
            if px: await cx.add_init_script(movil(px))
            pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None)
            await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if nuevo else '')); antes=await pg.evaluate(MIDE,'body'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
            if nuevo: await pg.get_by_role('button',name='Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await pg.get_by_role('button',name='Empezar').click()
            else: await pg.get_by_role('button',name='Entrar',exact=True).click()
            await pg.wait_for_selector('nav'); await pg.goto(U+'#/yo'); await pg.wait_for_timeout(400); return cx,pg,antes
        cx,pg,x=await abre(nuevo=True); B=lambda t,**k: pg.get_by_role('button',name=t,**k); H=pg.locator('.hoja[open]').last; T=lambda: pg.evaluate(MIDE,'body'); fila=lambda: pg.get_by_role('button',name=re.compile('^Letra')).inner_text()
        ve('de serie, normal',x==18 and 'Normal' in await fila())
        await B(re.compile('^Letra')).click(); await pg.wait_for_timeout(300); t=await H.inner_text(); ve('tres tamaños y sin hablar del iPhone',all(q in t for q in('Normal','Grande','Muy grande')) and 'Usar la de' not in t and 'sigue la de' not in t,t)
        ve('sale marcada la que hay',await H.locator('[aria-pressed=true]').inner_text()=='Aa\nNormal',await H.locator('[aria-pressed=true]').inner_text())
        await H.get_by_role('button',name='Muy grande').click(); ve('cambia al momento',await T()==24 and await H.locator('[aria-pressed=true]').count()==1); await pg.screenshot(path='/tmp/v/letra.png')
        await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(250); ve('Yo lo dice','Muy grande' in await fila()); await pg.reload(); ve('se recuerda desde el primer momento',await T()==24)
        await pg.wait_for_selector('nav'); ve('el menú crece y cabe',await pg.evaluate(MIDE,'.menu a')==15 and await pg.evaluate("[...document.querySelectorAll('.menu a')].every(a=>a.scrollWidth<=a.clientWidth+1)"))
        await pg.goto(U+'#/yo'); await B(re.compile('^Letra')).click(); await H.get_by_role('button',name='Grande',exact=True).click(); ve('grande',await T()==21); await H.get_by_role('button',name='Normal').click(); ve('y vuelta a normal',await T()==18 and await pg.evaluate("!document.documentElement.dataset.letra")); await H.get_by_role('button',name='Cerrar').click()
        await pg.evaluate("localStorage.setItem('plan-letra','cualquier-cosa')"); await pg.reload(); ve('si lo guardado no vale, normal',await T()==18)
        await pg.wait_for_selector('nav'); await pg.goto(U+'#/yo/guia/letra'); await B('Enséñamelo').click(); await pg.wait_for_timeout(700); ve('la guía señala su botón',await pg.locator('.senalado').inner_text() and 'Letra' in await pg.locator('.senalado').inner_text()); await cx.close()
        for px,tam in ((17,18),(16,18),(19,21),(21,21),(23,24),(28,24)):
            cx,pg,x=await abre(px); ve(f'iPhone con letra de {px}',x==tam,x)
            if px==21:
                t=await pg.get_by_role('button',name=re.compile('^Letra')).inner_text(); ve('Yo dice que es la del iPhone','Grande, como en tu iPhone' in t,t); B=lambda t,**k: pg.get_by_role('button',name=t,**k); H=pg.locator('.hoja[open]').last
                await B(re.compile('^Letra')).click(); await pg.wait_for_timeout(250); ve('lo explica','sigue la de tu iPhone' in await H.inner_text()); await H.get_by_role('button',name='Normal').click(); ve('manda lo que eliges',await pg.evaluate(MIDE,'body')==18)
                await H.get_by_role('button',name='Usar la de mi iPhone').click(); ve('y se puede volver a la suya',await pg.evaluate(MIDE,'body')==21 and await pg.evaluate("localStorage.getItem('plan-letra')")is None)
                await pg.evaluate("window.__px=28;document.dispatchEvent(new Event('visibilitychange'))"); ve('si la cambias en Ajustes, al volver cambia',await pg.evaluate(MIDE,'body')==24)
            await cx.close()
        err=[e for e in err if 'Failed to load resource' not in e]; ve('sin errores',not err,err[:3]); print('OK',ok,'MAL',len(mal),mal); await b.close()
asyncio.run(main())
