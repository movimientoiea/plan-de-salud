# El cambio que fortalece: cómo ha respondido la zona, y subir, quedarse o bajar poco a poco
import asyncio, json, urllib.request, uuid, sys, datetime as dt, re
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
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,color_scheme='dark' if 'oscuro' in sys.argv else 'light',locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]; pg.set_default_timeout(8000)
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0
        async def con(e,ruta,cuidado=None):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias','medidas','entrenos','dietas']}); pide('/_poner',{'perfil':{'cuidado':cuidado or '','actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'entrenos':e}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','medidas','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1600); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        fila=lambda n: pg.locator('.probar li').filter(has_text=n)
        async def txt(n): return re.sub(r'\s+',' ',(await fila(n).inner_text()).replace('\xa0',' '))
        C='Me torcí la muñeca derecha: sin apoyar todo el peso.'; Z='la muñeca'
        cam=dict(nombre='Curl de muñeca con goma',series=3,reps='10',detalle='Lento',musculos=['bíceps'],peso=False,para='Fortalece el antebrazo, que sujeta la muñeca')
        hoyT=lambda: ent(0,[ej('Flexiones',None,['pecho'],r='20',s=3,ojo='Apoyas todo el peso en la muñeca.',cambio=cam),ej('Sentadilla',None,['cuádriceps'])],fase='borrador',i=ID)
        def hizo(hace,reps,r=None): x=ent(hace,[ej('Curl de muñeca con goma',None,['bíceps'],r=reps,s=3,hecho=True,para='x')]); x['respuesta']={Z:{'r':r,'dia':F(HOY-dt.timedelta(days=hace-1))}} if r else None; return x
        E=lambda i: next(e for e in pide('/_ver')['T']['entrenos'] if e['id']==i); J=lambda: E(ID)['bloques'][0]['ejercicios']
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        cambia=lambda: pg.get_by_role('button',name=re.compile('^Cambiar por curl de muñeca'))
        # La primera vez: lo que propone la lectura y para qué sirve
        t=await con([hoyT()],R,C); ve('dice qué fortalece','Fortalece el antebrazo, que sujeta la muñeca.' in t and '3×10' in t,t[:300]); ve('sin entrenos antes, no pregunta','¿Cómo' not in t)
        # Una semana bien: sube, y se guarda subido
        await con([hoyT(),hizo(9,'10','bien'),hizo(2,'10','bien')],R,C); t=await pg.locator('.choques').inner_text(); ve('una semana bien: sube','3×12' in t and 'Sube un poco' in t,t); await S('r1-sube'); await cambia().click(); ve('y se guarda así',await hasta(lambda: J()[0]['reps']=='12' and J()[0]['para'] and 'por' not in J()[0])); await pg.get_by_role('button',name=re.compile('^Volver a flexiones')).click(); ve('volver lo deja limpio',await hasta(lambda: J()[0]['nombre']=='Flexiones' and not J()[0].get('para')))
        # Sin contestar no sube; al contestar bien, sí
        u=hizo(2,'10'); t=await con([hoyT(),hizo(9,'10','bien'),u],R,C); ve('pregunta por la zona','¿Cómo ha ido la muñeca desde el último entreno?' in t,t[:300]); ve('sin contestar, igual','Igual que la última vez' in t); await S('r2-pregunta'); await B('Igual o mejor').click(); ve('se apunta',await hasta(lambda: E(u['id'])['respuesta'][Z]['r']=='bien')); await pg.wait_for_timeout(300); t=await pg.locator('main').inner_text(); ve('y entonces sube','Sube un poco' in t and '¿Cómo ha ido' not in t)
        await B('Deshacer').click(); ve('deshacer',await hasta(lambda: not E(u['id'])['respuesta'])); await pg.wait_for_timeout(300)
        # Más dolor: baja
        await B('Más dolor').click(); await pg.wait_for_timeout(400); t=await pg.locator('.choques').inner_text(); ve('si sentó mal, baja','3×8' in t and 'Baja un poco' in t,t)
        # Hinchada: hoy no se carga, y no se propone cambio
        u=hizo(1,'10'); await con([hoyT(),u],R,C); await B('Hinchada').click(); await pg.wait_for_timeout(500); t=await pg.locator('main').inner_text(); ve('hinchada: avisa y dice cuándo ir al médico','hoy no le metas carga' in t and 've hoy al médico' in t); c=await pg.locator('.choques').inner_text(); ve('hinchada: sin cambio, solo quitarlo','hoy mejor no' in c and 'Cambiar por' not in c and 'Sentadilla' not in c,c); await S('r3-hinchada')
        await B(re.compile('^Dejarlo como está')).click(); ve('dejarlo respeta la tabla',await hasta(lambda: J()[0]['visto'] and J()[0]['ojo'].startswith('Apoyas') and 'hoyNo' not in J()[0])); await B('Deshacer').click(); await pg.wait_for_timeout(500)
        await B('Quitarlo por hoy').click(); ve('quitarlo',await hasta(lambda: [x['nombre'] for x in J()]==['Sentadilla']))
        # Al día siguiente se vuelve a preguntar, sin borrar cómo sentó; y tres veces mal, a que lo vean
        u=hizo(4,'10','hinchada'); t=await con([hoyT(),u],R,C); ve('otro día, pregunta cómo está','¿Cómo tienes hoy la muñeca?' in t); await B('Igual o mejor').click(); ve('sin borrar lo de antes',await hasta(lambda: E(u['id'])['respuesta'][Z]=={'r':'hinchada','luego':'bien','dia':F(HOY)})); t=await pg.locator('.choques').inner_text(); ve('y el refuerzo baja','3×8' in t,t)
        l=[hizo(5,'10','mal'),hizo(3,'10','mal'),hizo(1,'10','mal')]; [x['respuesta'][Z].update(luego='mal',dia=F(HOY)) for x in l]; t=await con([hoyT()]+l,R,C); ve('tres seguidas mal: fisio o médico','Toca que lo vea un fisio o tu médico' in t)
        # Sin nada que cuidar, ni pregunta
        t=await con([hoyT(),hizo(1,'10')],R,''); ve('sin nada que cuidar, no pregunta','¿Cómo' not in t); ve('no se sale',await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
