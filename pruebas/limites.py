# Lo que pasa cuando algo va mal: sin red desde el arranque, versión nueva, cronómetro olvidado, sesión caducada, cambios a la vez
import asyncio, json, urllib.request, os, re, glob
from playwright.async_api import async_playwright
U='http://localhost:8080/?sw=1'; N='http://127.0.0.1:9100'; D=os.environ.get('WEB','prueba')
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},locale='es-ES',timezone_id='Europe/Madrid',has_touch=True); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        foto=lambda: pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg')
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Crear mi acceso').click()
        await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await pg.get_by_role('button',name='Empezar').click(); await pg.wait_for_selector('text=Foto de la tabla')
        await pg.wait_for_function("navigator.serviceWorker.ready.then(r=>!!r.active)"); await pg.reload(); await pg.wait_for_timeout(600); ve('manda el guardián sin conexión', await pg.evaluate("!!navigator.serviceWorker.controller"))
        # 1. abrir sin red
        await cx.set_offline(True); await pg.reload(); await pg.wait_for_selector('.menu',timeout=6000); ve('abre sin red',True)
        await foto(); await pg.wait_for_selector('text=Sin cobertura'); await pg.get_by_role('button',name='Ya he terminado').click(); await pg.wait_for_selector('.esfuerzo'); bx=await pg.locator('.esfuerzo').bounding_box(); await pg.mouse.click(bx['x']+bx['width']*.65,bx['y']+60); await pg.get_by_role('button',name='Guardar entreno').click(); await pg.wait_for_selector('.resumen'); ve('se guarda entero sin red', await pg.get_by_text('Lo analizo en cuanto haya cobertura').is_visible())
        await pg.reload(); await pg.wait_for_selector('.resumen'); ve('sigue ahí al reabrir sin red',True)
        await cx.set_offline(False); await pg.wait_for_selector('text=Buen día de empuje',timeout=25000); await pg.wait_for_timeout(600); d=pide('/_ver'); an=[v for v in d['visto'] if v['que']=='analizar']
        ve('primero lee y luego analiza', [v['que'] for v in d['visto']]==['leer','analizar'] and 'Press banca 4×8' in an[0]['texto']); ve('título de la lectura', d['T']['entrenos'][0]['titulo'] in ('Pecho y hombro','Fuerza')); print('  título:',d['T']['entrenos'][0]['titulo'],'· tabla:',an[0]['texto'].split('"tabla": ')[1][:90])
        # 2. cronómetro olvidado
        await pg.goto(U+'#/hoy/dia'); await pg.wait_for_timeout(300); await pg.get_by_role('button',name='Apuntar otro entreno').click(); await foto(); await pg.wait_for_selector('text=Fondos',timeout=15000); await pg.get_by_role('button',name='Empiezo a calentar').click(); await pg.wait_for_timeout(300); await pg.get_by_role('button',name='Empiezo la tabla').click(); await pg.wait_for_timeout(500)
        await pg.evaluate("""()=>new Promise(ok=>{const r=indexedDB.open('plan-de-salud');r.onsuccess=()=>{const t=r.result.transaction(['entrenos','cola'],'readwrite'),o=t.objectStore('entrenos'),q=o.getAll();q.onsuccess=()=>{for(const e of q.result)if(e.fase==='tabla'){e.empezado=new Date(Date.now()-6.2*36e5).toISOString();e.tabla_desde=new Date(Date.now()-6*36e5).toISOString();e._rev=(e._rev||0)+1;o.put(e);t.objectStore('cola').put({clave:'entrenos:'+e.id,orden:1,fallos:0})}};t.oncomplete=ok}})""")
        await pg.reload(); await pg.wait_for_timeout(700)
        for _ in range(60):
            if await pg.get_by_role('button',name='He terminado',exact=True).count(): break
            await pg.locator('.pie .boton.lleno,.pie .descanso button:has-text("Sigo ya")').click(); await pg.wait_for_timeout(120)
        ve('cronómetro de 6 h', '6:0' in await pg.locator('.crono b').inner_text()); await pg.get_by_role('button',name='He terminado',exact=True).click(); await pg.wait_for_timeout(300); ve('avisa y pone lo de siempre', await pg.get_by_text('El cronómetro se quedó en marcha').is_visible() and await pg.get_by_role('textbox',name='Minutos de tabla').input_value()=='50')
        await pg.goto(U+'#/hoy/dia'); await pg.wait_for_timeout(300)
        # 3. la sesión caduca con cosas pendientes
        await cx.set_offline(True); await pg.get_by_role('button',name='Peso y medidas').click(); await pg.wait_for_timeout(200); await pg.get_by_label('Peso (kg)').fill('79,2'); await pg.locator('.hoja').get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(300); pide('/_modo',{'caducada':True})
        await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('plan-sesion'));s.expires_at=1;localStorage.setItem('plan-sesion',JSON.stringify(s))}"); await pg.reload(); await pg.wait_for_timeout(600); ve('sin red y caducada, sigue dentro', await pg.locator('.menu').is_visible()); await cx.set_offline(False)
        await pg.wait_for_selector('.puerta',timeout=20000); ve('pide entrar otra vez',True); pide('/_modo',{'caducada':False}); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Entrar').click(); await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(1500); d=pide('/_ver'); ve('lo pendiente se sube al volver', [m['kg'] for m in d['T']['medidas']]==[79.2] and d['T']['perfil'][0]['peso_kg']==79.2)
        # 4. versión nueva
        f=D+'/sw.js'; s=open(f).read(); open(f,'w').write(re.sub(r'const V="[^"]+"','const V="plan-9.9.9-prueba"',s)); await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); await pg.wait_for_selector('text=Hay una versión nueva',timeout=9000); await pg.get_by_role('button',name='Actualizar').click(); await pg.wait_for_timeout(1500); ve('se actualiza de un toque', await pg.evaluate("caches.keys()")==['plan-9.9.9-prueba'])
        # 5. dos aparatos a la vez
        cx2=await b.new_context(viewport={'width':1100,'height':800},locale='es-ES'); p2=await cx2.new_page(); await p2.goto('http://localhost:8080/'); await p2.get_by_label('Correo').fill('prueba@ejemplo.es'); await p2.locator('input[name=password]').fill('una-clave-larga-1'); await p2.get_by_role('button',name='Entrar').click(); await p2.wait_for_selector('text=Tienes un entreno a medias',timeout=9000); ve('el ordenador ve lo del móvil',True)
        await p2.get_by_role('button',name='Seguir').click(); await p2.get_by_role('button',name='Corregir la tabla').click(); await p2.locator('.hoja[open]').get_by_role('button',name=__import__('re').compile('^Press banca')).click(); await p2.get_by_label('Kilos',exact=True).fill('70'); await p2.locator('.hoja[open]').get_by_role('button',name='Guardar').click(); await p2.wait_for_timeout(1200); await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(1500); await pg.goto(U+'#/entrenos'); await pg.wait_for_timeout(200); await pg.locator('a.aviso').first.click(); await pg.wait_for_timeout(400); ve('y el móvil, lo del ordenador', '70 kg' in await pg.locator('.tabla .fila-e',has_text='Press banca').inner_text())
        print('ERRORES',err[:8]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
