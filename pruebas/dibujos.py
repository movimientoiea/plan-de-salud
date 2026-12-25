# Los dibujos: cuál es cada ejercicio, elegirlo, cambiarlo, buscarlo y olvidarlo. Todo inventado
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

ej=lambda n,kg,m,r='10',s=4,**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=m,dudoso=False,**k)
def ent(hace,ejs,e=8,fase='hecho',tipo='fuerza',i=None): return dict(id=i or str(uuid.uuid4()),fecha=F(HOY-dt.timedelta(days=hace)),fase=fase,titulo='Cuerpo entero',tipo=tipo,bloques=[{'nombre':'','formato':'','ejercicios':ejs}],calentamiento_min=10,tabla_min=50,esfuerzo=e if fase=='hecho' else None,peso_kg=82,kcal=300 if fase=='hecho' else None,leida=True,tiene_foto=False)
ID='11111111-2222-4333-8444-555555555555'; R=f'#/entreno/{ID}'
TABLA=lambda **k: [ej('Prensa',None,['cuádriceps']),ej('Remo',None,['espalda']),ej('Curl con mancuernas',None,['bíceps'],s=3),ej('Curl femoral',None,['femoral'],s=3),ej('Plancha',None,['abdomen'],r='40 s',s=3)]
ANTES=lambda **k: [ej('Prensa',140,['cuádriceps'],**k),ej('Remo',50,['espalda'],**k),ej('Curl con mancuernas',12,['bíceps'],s=3,**k)]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0
        async def con(e,ruta,cuidado=None):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias','medidas','entrenos','dietas']}); pide('/_poner',{'perfil':{'cuidado':cuidado or '','actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'entrenos':e}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','medidas','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1600); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        AV=lambda: pide('/_ver')['T']['ejercicios_avisos']; PF=lambda: pide('/_ver')['T']['perfil'][0].get('dibujos') or {}; H=pg.locator('.hoja[open]').last
        async def hasta(f,t=6):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        async def M(): return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        async def T(): return re.sub(r'\s+',' ',(await H.inner_text()).replace('\xa0',' '))
        T0=lambda: [ej('Prensa',None,['cuádriceps'],s=2),ej('Zancada',None,['cuádriceps'],r='12',s=1,peso=False),ej('Press marciano',None,['pecho'],r='10',s=1,peso=False),ej('Rodilla al pecho tumbado',None,['espalda'],r='30 s',s=1,peso=False)]
        await con([ent(0,T0(),fase='borrador',i=ID)],R); await pg.wait_for_selector('text=Cómo se hace cada uno'); t=await M(); ve('avisa de los que valen para varios, sin parar', 'Uno puede ser varios' in t and 'Puedes entrenar igual' in t, t[-400:]); await S('dj1-antes')
        await B(re.compile('^Cómo se hace cada uno')).click(); await pg.wait_for_timeout(400); t=await T(); await S('dj2-lista'); ve('la tabla con su dibujo o su duda', '¿Cuál es el tuyo?' in t and 'Búscalo en dos toques' in t and await H.locator('.mini svg').count()==2, t)
        # Elegir la zancada
        await H.get_by_role('button',name=re.compile('^\\? ?Zancada|Zancada')).click(); await pg.wait_for_timeout(400); t=await T(); await S('dj3-elige'); n=await H.locator('.dibujos li').count(); ve('enseña las que puede ser', n>=4 and 'En tu tabla pone «Zancada»' in t and 'Paso atrás' in t, (n,t)); await H.get_by_role('button',name=re.compile('Zancada hacia atrás|Zancada atrás')).first.click(); await pg.wait_for_timeout(500); t=await T(); await S('dj4-ver'); ve('elegida, la enseña con sus tres claves', await H.locator('.claves li').count()==3 and await H.locator('svg.dj').count()==1, t)
        ve('y lo recuerda en su cuenta', await hasta(lambda: list(PF().values())==[{'c':'zancada-atras','n':'Zancada'}]), PF()); ve('elegir por primera vez no es un fallo del catálogo', AV()==[])
        a=await H.locator('svg.dj').inner_html(); await pg.wait_for_timeout(500); b2=await H.locator('svg.dj').inner_html(); ve('se mueve', a!=b2); await H.get_by_role('button',name='Parar el dibujo').click(); await pg.wait_for_timeout(100); a=await H.locator('svg.dj').inner_html(); await pg.wait_for_timeout(400); ve('y se para', a==await H.locator('svg.dj').inner_html())
        # Cambiarla por otra de su familia y decir que uno está mal
        await H.get_by_role('button',name='No es este: cambiarlo').click(); await pg.wait_for_timeout(300); ve('la de ahora, marcada', await H.locator('.dibujos [aria-pressed=true]').count()<=1 and await H.locator('.dibujos li').count()>=3); await S('dj5-cambia'); await H.locator('.dibujos button:not([aria-pressed=true])').first.click(); await pg.wait_for_timeout(300); ve('cambiarla sí se apunta, sin kilos ni series', await hasta(lambda: len(AV())==1 and AV()[0]['tipo']=='cambiado' and AV()[0]['clave']=='zancada-atras' and AV()[0]['nombre']=='Zancada' and not set(AV()[0])&{'kg','series','reps','texto'}), AV())
        await B('Es este, pero está mal dibujado').click(); await B('No se entiende').click(); ve('dibujo mal, con un toque', await hasta(lambda: any(x['tipo']=='dibujo_mal' and x['motivo']=='confuso' for x in AV())), AV()); await pg.wait_for_timeout(300)
        # El que no conoce, en dos toques
        await H.get_by_role('button',name=re.compile('Press marciano')).click(); await pg.wait_for_timeout(300); await S('dj6-zona'); await B(re.compile('^Empujar')).click(); await pg.wait_for_timeout(200); await S('dj7-cosa'); await H.get_by_role('button',name='Mancuerna',exact=True).click(); await pg.wait_for_timeout(300); await S('dj8-halla'); ve('lo busca sin saber el nombre', await H.locator('.dibujos li').count()>=3); await B('Sigue sin estar').click(); ve('lo que falta se apunta', await hasta(lambda: any(x['tipo']=='no_esta' and x['zona']=='empuja' and x['cosa']=='mancuerna' for x in AV())), AV()); await pg.wait_for_timeout(300); ve('y no vuelve a preguntar', 'Sin dibujo por ahora' in await T()); await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(300); ve('ya no queda ninguno', 'Su dibujo y tres claves' in await M())
        # Entrenando
        await B('Empiezo a calentar').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(500); await S('dj9-ahora'); ve('junto al ejercicio de ahora', await pg.locator('.de-ahora svg.dj').count()==1); await B(re.compile('^Cómo se hace: Prensa')).click(); await pg.wait_for_timeout(400); await S('dj10-prensa'); ve('sus claves, sin salir', await H.locator('.claves li').count()==3 and await H.locator('h2').inner_text()=='Prensa'); await H.get_by_role('button',name='Cerrar').click()
        for _ in range(2): await B(re.compile('^Serie . hecha$')).click(); await B('Sigo ya').click()
        await B('Zancada hecha').click(); await B('Sigo ya').click(); await pg.wait_for_timeout(300); ve('sin dibujo, se entrena igual', await pg.locator('.actual h2').inner_text()=='Press marciano' and await pg.locator('.de-ahora,.cual').count()==0); await B(re.compile('^Press marciano hech')).click(); await B('Sigo ya').click(); await B(re.compile('^Cómo se hace: Rodilla')).click(); await pg.wait_for_timeout(300); ve('el aviso de seguridad, debajo de las claves', 'osteoporosis' in await T()); await H.get_by_role('button',name='Cerrar').click()
        ve('no toca los nombres de la tabla', [x['nombre'] for q in pide('/_ver')['T']['entrenos'][0]['bloques'] for x in q['ejercicios']]==['Prensa','Zancada','Press marciano','Rodilla al pecho tumbado'])
        # En Yo se ve y se borra
        await pg.goto(U+'#/yo'); await pg.wait_for_timeout(300); await pg.get_by_role('link',name=re.compile('Tus ejercicios')).click(); await pg.wait_for_timeout(500); t=await M(); await S('dj11-yo'); ve('lo que ha aprendido', 'Zancada' in t and 'Press marciano' in t and 'Sin dibujo por ahora' in t, t); await B('Olvidar Zancada').click(); ve('se olvida uno', await hasta(lambda: len(PF())==1)); await B('Deshacer').click(); ve('y se deshace', await hasta(lambda: len(PF())==2)); await B('Olvidarlos todos').click(); ve('o todos', await hasta(lambda: PF()=={})); await pg.wait_for_timeout(300); ve('vacío, lo explica', 'Aún nada' in await M())
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
