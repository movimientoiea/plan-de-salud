# Serie a serie: un toque por serie, el descanso, otro ejercicio antes y lo que cuenta para la próxima vez. Todo inventado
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
        fila=lambda t: pg.locator('.actual').get_by_text(t); MU=lambda ms: pg.clock.run_for(ms)
        def en(): return [x for x in pide('/_ver')['T']['entrenos'] if x['id']==ID][0]
        J=lambda: [x for q in en()['bloques'] for x in q['ejercicios']]
        async def hasta(f,t=6):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        async def M(): return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        T=lambda: [ej('Prensa',None,['cuádriceps'],s=3),ej('Remo',None,['espalda'],r='12-10',s=2),ej('Plancha',None,['abdomen'],r='40 s',s=2),ej('Dominadas',None,['espalda'],r='máx',s=2,peso=False),ej('Bandas',None,['hombros'],s=None,r='15',peso=False)]
        A=lambda: [ej('Prensa',140,['cuádriceps'],s=3,hecho=True),ej('Remo',50,['espalda'],r='12-10',s=2,hecho=True)]
        await con([ent(4,A(),7),ent(0,T(),fase='borrador',i=ID)],R); await B('Empezar con estos pesos').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(400); t=await M(); await S('s1-serie')
        ve('la primera serie, con sus kilos y repeticiones', await pg.get_by_role('textbox',name='Kilos de Prensa').input_value()=='142,5' and '10 repeticiones' in t and await B('Serie 1 hecha').is_visible(), t[:300]); ve('tres discos', await pg.locator('.discos li').count()==3 and 'la de ahora' in (await pg.locator('.discos .es').text_content()))
        # Un toque
        await B('Serie 1 hecha').click(); ve('un toque la apunta', await hasta(lambda: J()[0].get('hechas')==[{'kg':142.5,'r':10}] and not J()[0]['hecho']), J()[0]); await pg.wait_for_timeout(300); t=await M(); await S('s2-descanso'); ve('y empieza el descanso', 'Descansa. Luego, la serie 2 de 3' in t and re.search('1:(30|2\\d)',t) and await B('Serie 2 hecha').count()==0, t[-300:])
        await B('30 s más').click(); await pg.wait_for_timeout(300); t=await M(); ve('se alarga', re.search('(2:00|1:5\\d)',t), t[-120:]); await B('Sigo ya').click(); ve('se salta', await B('Serie 2 hecha').is_visible() and await pg.locator('.descanso').count()==0)
        # Lo que salió de verdad
        await B('Una repetición menos').click(); await B('Una repetición menos').click(); await pg.wait_for_timeout(150); ve('las repeticiones se cambian', '8 repeticiones' in await M()); await B('Serie 2 hecha').click(); ve('y se guardan', await hasta(lambda: J()[0]['hechas'][1]=={'kg':142.5,'r':8}))
        await pg.reload(); await pg.wait_for_timeout(1200); t=await M(); ve('al volver a abrir, el descanso sigue', 'Descansa. Luego, la serie 3 de 3' in t, t[-200:]); await B('Sigo ya').click(); await pg.wait_for_timeout(200); ve('la siguiente vuelve a las que tocan', '10 repeticiones' in await M())
        # Corregir y quitar una hecha
        H=pg.locator('.hoja[open]').last; await B(re.compile('^Serie 2, hecha')).click(); await pg.wait_for_timeout(400); await S('s3-corregir'); await H.get_by_role('button',name='Una repetición más').click(); await H.get_by_label('Kilos').fill('135'); await H.get_by_role('button',name='Listo').click(); ve('una hecha se corrige', await hasta(lambda: J()[0]['hechas'][1]=={'kg':135,'r':9}), J()[0]['hechas'])
        await B(re.compile('^Serie 1, hecha')).click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name='Quitar esta serie').click(); ve('o se quita', await hasta(lambda: len(J()[0]['hechas'])==1)); await pg.wait_for_timeout(300)
        await B('Serie 2 hecha').click(); await B('Sigo ya').click(); await B('Serie 3 hecha').click(); ve('la última lo acaba', await hasta(lambda: J()[0]['hecho'] and J()[0]['kg']==142.5)); await pg.wait_for_timeout(300); t=await M(); await S('s4-siguiente'); ve('y dice el siguiente', 'Descansa. Luego, remo' in t and '135 kg × 9, 142,5 kg × 10 y 142,5 kg × 10' in t, t[-500:])
        await B('Deshacer').click(); ve('se puede deshacer', await hasta(lambda: not J()[0]['hecho'] and len(J()[0]['hechas'])==2)); await pg.wait_for_timeout(300); await B('Serie 3 hecha').click(); await hasta(lambda: J()[0]['hecho']); await B('Sigo ya').click(); await pg.wait_for_timeout(200)
        # Ocupado: otro antes
        ve('dos repeticiones distintas, una por serie', '12 repeticiones' in await M()); await B('Hacer otro antes').click(); await pg.wait_for_timeout(300); await S('s5-otro'); await H.get_by_role('button',name=re.compile('^Dominadas')).click(); await pg.wait_for_timeout(300); t=await M(); ve('se hace otro antes', await pg.locator('.actual h2').inner_text()=='Dominadas' and '– repeticiones' in t, t[:300]); ve('sin kilos si no los lleva', await pg.get_by_role('textbox',name=re.compile('Kilos de')).count()==0)
        await B('Una repetición más').click(); await B('Una repetición menos').click(); await B('Serie 1 hecha').click(); ve('al fallo, las que salgan', await hasta(lambda: J()[3]['hechas']==[{'kg':None,'r':9}]), J()[3]); await B('Sigo ya').click(); await pg.wait_for_timeout(200); ve('y propone las de antes', '9 repeticiones' in await M()); await B('Serie 2 hecha').click(); await B('Sigo ya').click(); await pg.wait_for_timeout(300); ve('luego sigue por donde iba', await pg.locator('.actual h2').inner_text()=='Remo')
        # El descanso que tú elijas
        await B('Cambiar el descanso').click(); await pg.wait_for_timeout(300); await S('s6-cuanto'); await H.get_by_role('button',name='1:00').click(); await H.get_by_role('button',name='Listo').click(); await B('Serie 1 hecha').click(); await pg.wait_for_timeout(300); t=await M(); ve('el que elijas, desde la siguiente', re.search('(1:00|0:5\\d)',t), t[-150:]); await pg.wait_for_timeout(300); await pg.evaluate("()=>{const p=JSON.parse(localStorage['plan-pausa']);localStorage['plan-pausa']=JSON.stringify({...p,ini:p.ini-50000,hasta:Date.now()+2500})}"); await pg.reload(); await pg.wait_for_timeout(900); ve('al acabar', await B('Sigo ya').count()==1); await pg.wait_for_timeout(3500); ve('vuelve el botón solo', await B('Serie 2 hecha').is_visible() and await pg.locator('.descanso').count()==0)
        await B('Serie 2 hecha').click(); await B('Sigo ya').click(); await pg.wait_for_timeout(200); t=await M(); ve('por tiempo, sin repeticiones', await pg.locator('.actual h2').inner_text()=='Plancha' and 'repeticiones' not in t.split('Plancha')[1][:120]); await B('Serie 1 hecha').click(); ve('se marca sin contarlas', await hasta(lambda: J()[2]['hechas']==[{'kg':None,'r':None}]))
        # Acabar antes de tiempo
        await B('Ya he terminado: pongo los minutos').click(); await pg.wait_for_timeout(500); await pg.get_by_role('slider').first.focus(); await pg.keyboard.press('ArrowRight'); await B('Guardar entreno').click(); ve('lo que quedó a medias cuenta lo hecho', await hasta(lambda: en()['fase']=='hecho' and J()[2]['hecho'] and J()[2]['series']==1 and J()[2]['corta'] and not J()[4].get('hecho')), J()[2]); await pg.wait_for_timeout(800); t=await M(); await S('s7-ficha'); ve('en la ficha, lo que salió', '12 y 10' in t and '9 y 9' in t, t[-700:])
        ve('no queda nada en marcha', await pg.evaluate("()=>localStorage['plan-pausa']??localStorage['plan-primero']??null") in (None,'null'))
        await B('Repetir hoy').click(); await pg.wait_for_timeout(700); l=[x for q in [e for e in pide('/_ver')['T']['entrenos'] if e['fase']=='borrador'][-1]['bloques'] for x in q['ejercicios']]; ve('repetir empieza limpio y entero', all(not x.get('hechas') and not x.get('hecho') for x in l) and l[2]['series']==2, l)
        # La subida de la próxima vez
        def conH(r): a=A(); a[0]['hechas']=[{'kg':140,'r':n} for n in r]; return a
        t=await con([ent(3,conH([10,10,9]),7),ent(0,T(),fase='borrador',i=ID)],R); ve('si no salieron todas, no sube', 'Igual: aún no salen todas' in t and 'Sube: te guardaste tres' in t, t[:500]); t=await con([ent(3,conH([10,10,10]),7),ent(0,T(),fase='borrador',i=ID)],R); ve('si salieron, sube', 'aún no salen' not in t and '142,5 kg' in t, t[:400])
        # Con el reloj de un bloque, como siempre
        e=ent(0,T()[:2],fase='tabla',i=ID); e['tabla_desde']=dt.datetime.combine(HOY,dt.time(20,20)).astimezone().isoformat(); e['empezado']=e['tabla_desde']; e['bloques'][0]['formato']='EMOM 10'; t=await con([e],R); ve('en un EMOM no hay series sueltas', await pg.locator('.discos').count()==0 and await B('Bloque hecho').is_visible(), t[-300:])
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
