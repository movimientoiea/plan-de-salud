import asyncio, json, shutil, urllib.request, uuid, datetime as dt, sys
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); hoy=dt.date.today(); al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':640,'alimentos':al('180|Boniato,210|Lomo de cerdo,170|Verdura variada')}]},
 {'nombre':'Snack','hora':'18:30','nota':'','opciones':[{'kcal':240,'alimentos':al('220|Skyr natural - La Huerta,90|Fresas')}]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':520,'alimentos':al('240|Bacalao,40|Pan integral,170|Verdura variada')}]}]}])
BD='''() => new Promise((ok) => { const r = indexedDB.open('plan-de-salud'); r.onsuccess = async () => { const d = r.result, sal = { version: d.version }; for (const s of d.objectStoreNames) sal[s] = await new Promise((f) => { const q = d.transaction(s).objectStore(s).getAll(); q.onsuccess = () => f(q.result) }); sal.fotos = (sal.fotos || []).map((x) => x?.size ?? x?.length ?? 1); d.close(); ok(sal) } })'''
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]')
        await pg.clock.set_system_time(dt.datetime.combine(hoy,dt.time(18,40)))
        # 1. La publicada, en uso
        await pg.goto(U+'?sw#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await pg.get_by_label('Altura (cm)').fill('178'); await B('Hombre').click(); await B('Empezar').click(); await pg.wait_for_timeout(500)
        ayer=hoy-dt.timedelta(days=1); pide('/_sembrar',{'dietas':[DIETA],'dias':[dict(id=str(uuid.uuid4()),fecha=ayer.isoformat(),menu='Todos los días',comidas={c:{'hecha':True,'op':0} for c in ('Comida','Snack','Cena')},extras=[],antojos=[],suplementos={})],'medidas':[dict(id=str(uuid.uuid4()),fecha=(hoy-dt.timedelta(days=9)).isoformat(),kg=81,cintura=84)]})
        await pg.goto(U+'?sw=1#/comida'); await pg.wait_for_timeout(1500); await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)"); await pg.reload(); await pg.wait_for_timeout(900); ve('la publicada va con su copia para abrirse sin red', await pg.evaluate('!!navigator.serviceWorker.controller'))
        async def come(): await pg.locator('.a-elegir .filas button, .la-que-toca .boton.texto').first.click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name='Hecha').click()
        await come(); await pg.wait_for_timeout(900)
        # 2. Se va la cobertura y sigue apuntando
        await pg.route(N+'/**',lambda r: r.abort()); await come(); await pg.wait_for_timeout(200)
        await pg.goto(U+'?sw=1#/hoy'); await pg.wait_for_timeout(300); await pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_timeout(1200); a=await pg.evaluate(BD); print('  antes:',a['version'],{k:len(v) for k,v in a.items() if isinstance(v,list)},[x['clave'].split(':')[0] for x in a['cola']])
        ve('hay cosas sin subir, con su foto', len(a['cola'])>=3 and len(a['fotos'])==1 and len(a['entrenos'])==1)
        # 3. Llega la versión nueva
        for x in Path('/tmp/sitio').iterdir(): shutil.rmtree(x) if x.is_dir() else x.unlink()
        shutil.copytree('/tmp/nueva','/tmp/sitio',dirs_exist_ok=True); await pg.goto(U+'?sw=1#/hoy'); await pg.reload(); await pg.wait_for_selector('text=Hay una versión nueva',timeout=15000); await S('x1-nueva'); ve('avisa de la versión nueva', True); await B('Actualizar').click(); await pg.wait_for_timeout(2500)
        d=await pg.evaluate(BD); print('  después:',d['version'],{k:len(v) for k,v in d.items() if isinstance(v,list)},[x['clave'].split(':')[0] for x in d['cola']])
        ve('la base del móvil pasa a la nueva', d['version']>=a['version'] and 'semanas' in d); ve('no se pierde nada', all(len(d[k])>=len(a[k]) for k in a if isinstance(a[k],list)), d); q=lambda z: {x['id']:x for x in z['dias']+z['entrenos']+z['medidas']+z['dietas']}; ve('y sigue igual', all({k:v for k,v in q(d)[i].items() if k in f}==f for i,f in q(a).items()))
        await pg.goto(U+'?sw=1#/yo'); await pg.wait_for_timeout(500); t=await pg.locator('main').inner_text(); v=json.loads(Path('package.json').read_text())['version']; ve('es la versión '+v, 'Aplomo '+v.removesuffix('.0') in t, t[-300:]); ve('sigue dentro', await pg.locator('.puerta').count()==0)
        await pg.goto(U+'?sw=1#/comida'); await pg.wait_for_timeout(400); h1=await pg.locator('main').inner_text(); ve('lo marcado hoy sigue contado', 'Te quedan 520' in h1, h1)
        await pg.goto(U+'?sw=1#/progreso/comida'); await pg.wait_for_timeout(400); t=await pg.locator('main').inner_text(); ve('cuenta los días apuntados antes', '1 de 1 día con todo el plan' in t.replace('\n',' '), t[:160]); await S('x2-comida')
        # 4. Vuelve la cobertura
        await pg.unroute(N+'/**'); await pg.evaluate("window.dispatchEvent(new Event('online'))"); await pg.wait_for_timeout(5000); T=pide('/_ver')['T']; dh=[x for x in T['dias'] if x['fecha']==hoy.isoformat()]
        ve('sube el día', len(dh)==1 and dh[0]['comidas']['Snack']['hecha'] and dh[0]['comidas']['Comida']['hecha'], dh); ve('sube el entreno con su foto', len(T['entrenos'])==1 and len(pide('/_ver')['fotos'])==1); ve('y se lee', T['entrenos'][0].get('lectura_estado')=='lista' or T['entrenos'][0].get('leida'), T['entrenos'][0].get('lectura_estado')); d=await pg.evaluate(BD); ve('no queda nada sin subir', len(d['cola'])==0, d['cola'])
        # 5. Sin red del todo
        await cx.set_offline(True); await pg.goto(U+'?sw=1#/hoy'); await pg.reload(); await pg.wait_for_timeout(900); ve('se abre sin red', await pg.locator('h1').count()==1); await S('x3-sin-red'); await cx.set_offline(False)
        print('ERRORES',[e for e in err if 'ERR_INTERNET' not in e and 'Failed to fetch' not in e][:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
