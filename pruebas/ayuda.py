# La ayuda, el botón rodeado, lo nuevo y los primeros pasos. Todo inventado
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
NUEVO=re.search(r"t: '([^']+)'.*va: \['[^']*', '([^']*)'\]",Path('src/lib/novedades.js').read_text().split('NOVEDADES = [')[1].split('\n')[1]).groups() # el título de lo último y el botón que enseña
DIETA=dict(id=str(uuid.uuid4()),nombre='Dieta de prueba',desde='2026-11-01',hasta=None,activa=True,suplementos=[],capturas=0,leida=True,menus=[dict(nombre='Todos los días',comidas=[dict(nombre=n,hora=h,nota='',opciones=[dict(kcal=600,alimentos=[dict(n='Pechuga de pollo',gr=180),dict(n='Arroz integral (crudo)',gr=70),dict(n='Calabacín',gr=200)])]) for n,h in (('Comida','14:30'),('Cena','21:30'))])])

ej=lambda n,kg,m,r='10',s=4,**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=m,dudoso=False,**k)
def ent(hace,ejs,e=8,fase='hecho',tipo='fuerza',i=None): return dict(id=i or str(uuid.uuid4()),fecha=F(HOY-dt.timedelta(days=hace)),fase=fase,titulo='Cuerpo entero',tipo=tipo,bloques=[{'nombre':'','formato':'','ejercicios':ejs}],calentamiento_min=10,tabla_min=50,esfuerzo=e if fase=='hecho' else None,peso_kg=82,kcal=300 if fase=='hecho' else None,leida=True,tiene_foto=False)
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(900); k=0
        async def con(e,ruta,cuidado=None,dieta=None):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias','medidas','entrenos','dietas']}); pide('/_poner',{'perfil':{'cuidado':cuidado or '','actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'entrenos':e,'dietas':dieta or []}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','medidas','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1600); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        H=pg.locator('.hoja[open]').last; A=pg.locator('.ayuda'); L=lambda t,**k: H.get_by_role('button',name=t,**k)
        async def M(): return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        async def T(): return re.sub(r'\s+',' ',(await H.inner_text()).replace('\xa0',' '))
        async def dime(q): await H.get_by_label('Dilo como te salga').fill(q); await pg.wait_for_timeout(120); return await T()
        pausa=lambda n=400: pg.wait_for_timeout(n)
        # 1. El primer día: una sola cosa y la lista de la semana
        t=await M(); await S('ay1-primero'); ve('el primer día, una cosa', 'Empezamos' in t and 'Empieza por una foto' in t and 'Tu primera semana' in t and 'Mete tu dieta' in t and await pg.locator('.esfera').count()==0 and await pg.locator('main .boton.lleno').count()==1, t[:400])
        ve('sin contarle lo nuevo a quien empieza', 'Qué ha cambiado' not in t and await pg.evaluate("localStorage.getItem('plan-version-vista')") is not None)
        await B('Apuntar algo').click(); await pausa(); ve('el «+» también el primer día', 'Peso y medidas' in await T()); await L('Cerrar').click(); await pausa()
        # 2. Ayuda en todas partes
        for r in ['hoy','entrenos','entrenos/tablas','comida','progreso','yo/salud','yo/guias','hoy/semana']:
            await pg.goto(U+'?v=0#/'+r); await pausa(300); ve('Ayuda en '+r, await A.count()==1, await A.count())
        await pg.goto(U+'?v=0#/hoy'); await pausa(); await A.click(); await pausa(); t=await T(); await S('ay2-hoja'); ve('la hoja', '¿Qué quieres hacer?' in t and 'En esta pantalla' in t and 'Algo falla o falta' in t, t)
        t=await dime('he comido una pizza'); await S('ay3-busca'); ve('entiende la calle', 'Saber qué lleva un plato' in t and 'En esta pantalla' not in t, t)
        t=await dime('me duele el pecho'); await S('ay4-urgente'); ve('lo urgente, delante', '112' in t and '¿Es algo de esto?' not in t and await H.locator('a[href="tel:112"]').count()==1, t)
        t=await dime('no quiero vivir'); ve('y el 024', await H.locator('a[href="tel:024"]').count()==1, t)
        t=await dime('capital de francia'); ve('lo que no sabe, lo dice', 'Eso no lo tengo' in t, t)
        t=await dime('ganas de fumar'); ve('la de un programa apagado, no sale', 'Tengo ganas de fumar' not in t, t)
        # 3. La guía y el botón rodeado
        await dime('me he pesado'); await H.get_by_role('link',name='Apuntar mi peso').click(); await pausa(); t=await M(); await S('ay5-guia'); ve('la guía', 'Apuntar mi peso o mi cintura' in t and 'Peso y medidas' in t and await H.count()==0, t)
        await B('Enséñamelo').click(); await pausa(900); d=pg.locator('.dedo'); await S('ay6-senala'); ve('rodea el «+»', 'Apuntar algo' in (await pg.locator('.senalado').inner_text()+(await pg.locator('.senalado').get_attribute('aria-label') or '')) and 'Peso y medidas' in await d.inner_text(), pg.url)
        await pg.locator('.senalado').click(); await pausa(); ve('al tocarlo se quita y se abre', await d.count()==0 and await pg.locator('.senalado').count()==0 and 'Peso y medidas' in await T()); await L('Cerrar').click(); await pausa()
        await pg.goto(U+'?v=0#/yo/guia/salud'); await pausa(); await B('Enséñamelo').click(); await pausa(1600); ve('sin botón que rodear, cuenta los pasos', 'Sigue la guía' in await d.inner_text()); await B('Entendido').click(); await pausa(); ve('y se quita', await d.count()==0)
        await pg.goto(U+'?v=0#/yo/guia/comi'); await pausa(); await B('Enséñamelo').click(); await pausa(1800); ve('si hoy no está ese botón, lo dice', 'no sale ese botón' in await d.inner_text()); await pg.goto(U+'?v=0#/yo'); await pausa(); ve('al irte, se quita', await d.count()==0)
        await pg.goto(U+'?v=0#/yo/guia/avisos'); await pausa(); await B('Enséñamelo').click(); await pausa(900); ve('en Yo', 'Avisos' in await pg.locator('.senalado').inner_text()); await pg.goto(U+'?v=0#/yo/guia/nada'); await pausa(); ve('una guía que no existe', 'ya no está' in await M())
        await pg.goto(U+'?v=0#/yo/guia/peso'); await pausa(); await pg.get_by_role('button',name='No',exact=True).click(); await pausa(); await B('Contarlo').click(); await pausa(); ve('si no sirve, se cuenta', '¿Qué mejorarías?' in await T()); await L('Cerrar').click()
        await A.click(); await pausa(); await L('Algo falla o falta').click(); await pausa(); ve('de Ayuda a proponer', '¿Qué mejorarías?' in await T() and await pg.locator('.hoja[open]').count()==1); await L('Cerrar').click(); await pausa()
        await pg.goto(U+'?v=0#/yo/guias'); await pausa(); await S('ay7-guias'); ve('todas las guías', await pg.locator('main .filas a').count()>=33, await pg.locator('main .filas a').count()); await pg.goto(U+'?v=0#/yo/palabras'); await pausa(); await S('ay8-palabras'); ve('las palabras', 'Repetición' in await M())
        # 4. El icono, en iPhone y en otro
        await pg.goto(U+'?v=0#/yo/icono'); await pausa(); t=await M(); ve('el icono', 'Chrome' in t or 'Safari' in t); 
        if 'Safari' not in t: await B('Tengo un iPhone').click(); await pausa()
        await S('ay9-icono'); ve('los pasos de Safari', 'Abrir como app web' in await M()); await B('Ya está').click(); await pausa(); ve('y no vuelve a salir', 'Ponla en tu pantalla' not in await M())
        # 5. Quien ya la usaba: lo nuevo, una vez
        await pg.evaluate("localStorage.removeItem('plan-version-vista');localStorage.removeItem('plan-primeros')")
        t=await con([ent(n,[ej('Prensa',100,['cuádriceps'])]) for n in (2,4,9)],'#/hoy',dieta=[DIETA]); await S('ay10-nuevo'); ve('a quien ya la usa, sin primeros pasos', 'Tu primera semana' not in t, t); ve('lo nuevo espera a lo que sí corre', 'a la nevera' not in t or NUEVO[0] not in t, t)
        if await B('Listo').count(): await B('Listo').click(); await pausa(3500); t=await M()
        for q in ('Listo','Esta vez no'):
            if await B(q).count(): await B(q).click(); await pausa(3500)
        t=await M()
        x=B(re.compile('^Qué ha cambiado')); 
        if await x.count(): await x.click(); await pausa()
        await B('Enséñamelo').click(); await pausa(900); ve('y se lo enseña', NUEVO[1] in await pg.locator('.senalado').evaluate("e=>e.innerText+' '+(e.getAttribute('aria-label')??'')")); await B('Entendido').click(); await pg.goto(U+'?v=90#/hoy'); await pausa(900); ve('una sola vez', NUEVO[0] not in await M())
        await pg.goto(U+'?v=0#/yo/novedades'); await pausa(); await S('ay11-novedades'); ve('todo lo nuevo', await pg.locator('.nuevo li').count()>=5)
        # 6. La primera semana se marca sola y se quita
        await pg.evaluate("localStorage.setItem('plan-primeros','1')"); t=await con([ent(1,[ej('Prensa',100,['cuádriceps'])])],'#/hoy'); ve('en Hoy, solo el paso siguiente', 'Tu primera semana, 1 de 5' in t and 'Ya me apaño' not in t, t); await pg.locator('.una-linea').click(); await pausa(); t=await M(); ve('se marca sola', await pg.locator('.primeros .si').count()==1 and 'Tu primera semana' in t, t); await S('ay12-semana')
        await B('Ya me apaño, quítala').click(); await pausa(); ve('se quita', await pg.locator('.primeros').count()==0); await pg.goto(U+'?v=91#/hoy'); await pausa(900); ve('y no vuelve', await pg.locator('.primeros').count()==0)
        # 7. Vacías
        await con([],'#/entrenos'); await S('ay13-vacia'); ve('lo vacío enseña', await pg.locator('.ejemplo').count()==1)
        print('ERRORES',err); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
