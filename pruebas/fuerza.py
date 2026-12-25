# Mejora 7: con qué kilos probar hoy y las series de cada músculo. Todo inventado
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
        fila=lambda n: pg.locator('.probar li').filter(has_text=n)
        async def txt(n): return re.sub(r'\s+',' ',(await fila(n).inner_text()).replace('\xa0',' '))
        # 1. Te guardaste tres: sube
        t=await con([ent(3,ANTES(),7),ent(10,[ej('Curl femoral',40,['femoral'],s=3)],9),ent(0,TABLA(),fase='borrador',i=ID)],R)
        ve('sube lo que se puede', '142,5 kg' in await txt('Prensa') and 'Sube: te guardaste tres' in await txt('Prensa') and '52,5 kg' in await txt('Remo'), t[:400]); ve('las mancuernas, de kilo en kilo', '13 kg' in await txt('mancuernas')); ve('repite si te guardaste una', '40 kg' in await txt('femoral') and 'Repite: te guardaste una' in await txt('femoral')); ve('la plancha va sin kilos: aquí no pinta nada', 'Sin kilos de otras veces' not in t, t[:600])
        ve('las series, con las de hoy', re.search(r'Espalda 8',t) and re.search(r'Femoral 3',t), t[:900]); ve('dice qué se queda corto', 'Se queda corto el femoral. La próxima vez, tres series más.' in t, t[-300:]); ve('y que mande el médico', 'mandan tu médico o tu fisio' in t); await S('f1-probar')
        await B('Empezar con estos pesos').click(); await pg.wait_for_timeout(900); e=[x for x in pide('/_ver')['T']['entrenos'] if x['id']==ID][0]; l=e['bloques'][0]['ejercicios']; ve('guarda esos kilos y empieza', e['fase']=='calentando' and [x['kg'] for x in l]==[142.5,52.5,13,40,None], (e['fase'],[x['kg'] for x in l])); await S('f2-empieza')
        # Lo que no llegas a hacer no cuenta
        await B('Empiezo la tabla').click(); await pg.wait_for_timeout(300); [await pg.get_by_role('button',name=re.compile('^(Serie . hecha|Sigo ya)$')).click() for _ in range(7)]; await pg.wait_for_timeout(300); await B('Ya he terminado').click(); await pg.wait_for_timeout(500); await pg.get_by_role('slider').first.focus(); await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(200); await B('Guardar entreno').click(); await pg.wait_for_timeout(1000)
        l=[x for x in pide('/_ver')['T']['entrenos'] if x['id']==ID][0]['bloques'][0]['ejercicios']; ve('los kilos que no llegaste a hacer no quedan', [x['kg'] for x in l]==[142.5,None,None,None,None], [x['kg'] for x in l])
        # 2. Lo que tienes apuntado manda
        t=await con([ent(3,ANTES(),6),ent(0,TABLA(),fase='borrador',i=ID)],R,'Me operaron de la rodilla'); ve('con la rodilla apuntada, la prensa no sube', '140 kg' in await txt('Prensa') and 'Igual: cuida la rodilla' in await txt('Prensa'), t[:300]); ve('y el remo sí', '52,5 kg' in await txt('Remo') and 'ibas con margen' in await txt('Remo')); ve('ni pide más series de pierna', 'corto el cuádriceps' not in t and 'corto el femoral' not in t, t[-300:]); await S('f3-cuidado')
        t=await con([ent(3,ANTES(),6),ent(0,TABLA(),fase='borrador',i=ID)],R,'Tomo una medicación nueva'); ve('si no sabe de qué parte es, no sube nada', 'Sube' not in t and t.count('Igual: tienes algo apuntado')==3, t[:300])
        con_mas=TABLA(); con_mas[0]['kg']=160; con_mas[1]['kg']=45
        t=await con([ent(3,ANTES(),6),ent(0,con_mas,fase='borrador',i=ID)],R,'rodilla'); ve('si la tabla pide más donde hay que cuidar, no', '140 kg' in await txt('Prensa') and 'No subas: cuida la rodilla' in await txt('Prensa')); ve('en lo demás, manda la tabla', '45 kg' in await txt('Remo') and 'Lo pone tu tabla' in await txt('Remo'))
        # 3. Cuando no se sube
        t=await con([ent(30,ANTES(),6),ent(0,TABLA(),fase='borrador',i=ID)],R); ve('después de un parón, igual', 'Sube' not in t and 'más de tres semanas' in t)
        t=await con([ent(3,ANTES(),10),ent(0,TABLA(),fase='borrador',i=ID)],R); ve('al límite, repite', t.count('Repite: fue al límite')==3)
        t=await con([ent(3,ANTES(),6,tipo='circuito'),ent(0,TABLA(),fase='borrador',i=ID)],R); ve('de un circuito no se saca nada', 'Sube' not in t and 'Igual que la última vez' in t)
        t=await con([ent(3,ANTES(r='6'),6),ent(0,TABLA(),fase='borrador',i=ID)],R); ve('con más repeticiones, igual', 'Sube' not in t and 'son más repeticiones' in t)
        medio=ANTES(); medio[0]['hecho']=True
        t=await con([ent(3,medio,7),ent(0,TABLA(),fase='borrador',i=ID)],R); ve('lo que no marcaste no cuenta', await pg.locator('.probar li').count()==1 and 'remo' in t.split('Sin kilos')[1][:60], t[:300])
        # 4. Sin nada con que comparar, como siempre
        t=await con([ent(0,TABLA(),fase='borrador',i=ID)],R); ve('sin historial, la tabla de siempre', 'Qué probar hoy' not in t and await B('Empiezo a calentar').is_visible() and await pg.locator('.tabla li').count()==5, t[:200])
        t=await con([ent(3,ANTES(),7),ent(0,TABLA()+[ej('Press francés',None,['tríceps'])],fase='borrador',i=ID)],R); ve('lo que no tiene kilos, aparte', 'Sin kilos de otras veces: curl femoral y press francés.' in t, t[:600])
        dud=TABLA(); dud[0]['dudoso']=True
        t=await con([ent(3,ANTES(),7),ent(0,dud,fase='borrador',i=ID)],R); ve('con algo mal leído, primero se corrige', 'Qué probar hoy' not in t and 'No lo tengo claro' in t)
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
