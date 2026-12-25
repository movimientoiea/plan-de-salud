# Cocinar lo que toca: «Cómo se prepara» con su reloj, la tanda de la semana, lo de mañana y las explicaciones de los números. Todo inventado
import asyncio, json, re, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,str(extra)[:900])
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2027,2,10); D=lambda h: F(HOY-dt.timedelta(days=h))
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
op=lambda k,t: {'kcal':k,'alimentos':al(t)}
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(620,'170|Contramuslo de pollo,180|Boniato,160|Brócoli,8|Aceite de oliva'),op(600,'200|Garbanzos cocidos,100|Espinacas,80|Zanahoria,8|Aceite de oliva')]},
 {'nombre':'Merienda','hora':'18:00','nota':'','opciones':[op(200,'120|Yogur +proteínas natural,150|Plátano')]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[op(480,'200|Merluza,200|Calabacín,60|Arroz integral (crudo)'),op(430,'120|Huevo,200|Calabacín,120|Tomate')]}]}])
def ronda(): return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':'ronda-de-prueba'},method='POST')).read())
ID='11111111-2222-4333-8444-555555555555'
ej=lambda n,kg,s=4,m='espalda',**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps='10',kg=kg,detalle='',musculos=[m],dudoso=False,**k)
def ent(hace,ejs=(),e=8,fase='hecho',tipo='fuerza',i=None): return dict(id=i or str(uuid.uuid4()),fecha=D(hace),fase=fase,titulo='Espalda',tipo=tipo,bloques=[{'nombre':'','formato':'','ejercicios':list(ejs)}] if ejs else [],calentamiento_min=10,tabla_min=30 if tipo=='andar' else 50,esfuerzo=(e if fase=='hecho' and tipo!='andar' else None),peso_kg=80,kcal=300 if fase=='hecho' else None,leida=True,tiene_foto=False)
COME={'Comida':{'hecha':True,'op':0,'n':{'kcal':1100,'p':60,'h':50,'g':20}},'Cena':{'hecha':True,'op':0,'n':{'kcal':600,'p':40,'h':40,'g':25}}}
def dia(hace=0,**k): return {**dict(id=str(uuid.uuid4()),fecha=D(hace),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
TOQUES=dict(sueno=7.5,energia=4,estres=2); CIERRE=dict(hambre=2)
async def main():
    pide('/_modo',{'dura':86400*3})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); err=[]
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',permissions=['camera']); pg=await cx.new_page(); pg.set_default_timeout(5000); pg.on('pageerror',lambda e: err.append(str(e)))
        await pg.add_init_script("window.__dicho=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak:u=>__dicho.push([u.lang,u.text]),cancel(){}}})")
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=lambda: pg.locator('.hoja[open]').last; V=lambda: pide('/_ver')['T']; k=0
        async def T(): return re.sub(r'[ \xa0]+',' ',await pg.locator('main').inner_text())
        async def a(h,r='/hoy/dia',d=HOY): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h))); await pg.goto(U+f'?v={k}#{r}'); await pg.wait_for_timeout(1200); return await T()
        async def con(h,r='/hoy/dia',d=HOY,perfil=None,nivel=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas'],'perfil':{'peso_kg':80,'cuidado':'','turnos':None,'frente':None,'fiestas':None,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat(),**(perfil or {})}}); pide('/_sembrar',{'dietas':[DIETA],**t})
            await pg.evaluate("async(n)=>{n?localStorage.setItem('plan-nivel',n):localStorage.removeItem('plan-nivel');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}",nivel)
            return await a(h,r,d)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        AV={'si':True,'antojo':{'si':True,'h':'17:30'},'noche':{'si':True,'h':'22:00'}}; TU={'si':True}; dia_=lambda h=0: next((d for d in V()['dias'] if d['fecha']==D(h)),{}); mesa=lambda: (V()['perfil'][0]['turnos'] or {}).get('mesa')
        L=lambda: pg.evaluate("Object.fromEntries(Object.entries(localStorage).filter(([k])=>/^plan-(cocina|tanda|manana)/.test(k)))")
        async def limpia(): await pg.evaluate("Object.keys(localStorage).filter(k=>/^plan-(cocina|tanda|manana)/.test(k)).forEach(k=>localStorage.removeItem(k))")
        # 1. La fila en la comida, y la receta
        t=await con(13,'/comida',entrenos=[ent(3)]); await pg.locator('.la-que-toca .boton.texto').first.click(); await pg.wait_for_timeout(400); t=re.sub(r'\s+',' ',await H().inner_text()); ve('la comida dice cómo se prepara','Cómo se prepara' in t and 'minutos' in t and 'tuyos' in t,t); ve('con sus tres números, tocables',await H().locator('.tercios button').count()==3); await S('c1-plato')
        await H().locator('.tercios button').first.click(); await pg.wait_for_timeout(300); t=await H().inner_text(); ve('se toca la proteína y se explica','La proteína' in t and 'En este plato' in t and 'contramuslo' in t.lower() or 'muslo' in t.lower(),t); await S('c2-explica'); await H().get_by_role('button',name='Vale').click(); await pg.wait_for_timeout(300)
        await H().get_by_role('link',name=re.compile('Cómo se prepara')).click(); await pg.wait_for_timeout(500); t=await T(); ve('la receta: tiempos, línea, sabor y pasos',all(x in t for x in ('Listo en','Tuyos','Cuándo va cada cosa','Dale sabor','Paso a paso','El aceite, donde se nota','74 °C dentro','El fallo de siempre')),t); ve('sin microondas',not re.search('microondas',t.split('En la nevera')[0],re.I),t); await S('c3-receta')
        await B('Hacerlo en el horno').first.click(); await pg.wait_for_timeout(300); ve('cambia de aparato y lo recuerda','Horno' in json.loads((await L())['plan-cocina-gustos'])['con'].values(),await L()); sab=pg.get_by_role('group',name='Sabor').get_by_role('button'); await sab.nth(1).click(); await pg.wait_for_timeout(200); ve('el sabor elegido queda marcado',await sab.nth(1).get_attribute('aria-pressed')=='true' or await sab.nth(0).get_attribute('aria-pressed')=='true')
        await limpia(); await B('Táper').click(); await pg.wait_for_timeout(200); ve('el táper lleva sus reglas','antes de dos horas' in await T(),await T())
        # 2. El reloj: sigue aunque salgas, y acaba en la mesa
        base=dt.datetime.combine(HOY,dt.time(13)); t=await a(13,'/comida/cocina/Comida'); await B('Empezar a cocinar').click(); await pg.wait_for_timeout(300); t=await T(); ve('empieza por preparar, sin correr','Prepara' in t and 'sin empezar' in t,t); await S('c4-fuegos'); await B('Poner el reloj').click(); await pg.wait_for_timeout(300)
        await pg.clock.set_system_time(base+dt.timedelta(minutes=6,seconds=30)); await pg.wait_for_timeout(700); t=await T(); ve('a los seis minutos va por la air fryer o el horno',re.search('6 de [0-9]+ min',t) and any(y in t for y in ('Air fryer','Horno','Sartén')) and 'Parar el reloj' in t,t); await S('c5-fuegos')
        await pg.goto(U+'?z=1#/hoy/dia'); await pg.wait_for_timeout(600); await pg.clock.set_system_time(base+dt.timedelta(minutes=9,seconds=30)); await pg.goto(U+'?z=2#/comida/cocina/Comida'); await pg.wait_for_timeout(900); t=await T(); ve('al volver, el reloj no se ha perdido','9 de ' in t and 'Parar el reloj' in t,t)
        await B('Parar el reloj').click(); await pg.clock.set_system_time(base+dt.timedelta(minutes=20)); await pg.wait_for_timeout(700); ve('parado, no corre','9 de ' in await T() and 'en pausa' in await T(),await T())
        for _ in range(12):
            if 'A la mesa' in await T(): break
            await B('Ya está, siguiente').click(); await pg.wait_for_timeout(150)
        t=await T(); ve('acaba en la mesa','A la mesa' in t,t); await S('c6-mesa'); await B('Hecha',exact=True).click(); await pg.wait_for_timeout(700); d=dia_(); ve('se marca hecha y se olvida el reloj',d.get('comidas',{}).get('Comida',{}).get('hecha') and 'plan-cocina' not in await L(),[d,await L()])
        t=await a(13,'/comida/cocina/Nada'); ve('una comida que no existe no rompe','no está en tu día' in t,t)
        # 3. La tanda
        await limpia(); t=await con(11,'/comida/tanda',entrenos=[ent(3)]); ve('la tanda sale de la semana',all(x in t for x in ('Un rato hoy','Al horno','Horno','Guiso','Una tanda no llega a siete días')),t); ve('los nombres, sin crudo ni cocido','(crudo)' not in t and 'cocidos (' not in t,t); ve('congela lo que no llega','Congela' in t,t); await S('c7-tanda')
        await pg.get_by_role('button',name=re.compile('^Al horno')).click(); await pg.wait_for_timeout(300); t=await T(); ve('se marca','Empezada el' in t and (await L()).get('plan-tanda'),t); t=await a(11,'/comida/cocina/Comida'); ve('y esa comida se abre con la base hecha',await pg.get_by_role('button',name='Base hecha').get_attribute('aria-pressed')=='true',t)
        t=await a(11,'/comida/tanda',HOY+dt.timedelta(days=2)); ve('dos días después sigue marcada','Empezada el' in t and await pg.get_by_role('button',name=re.compile('^Al horno.*hecho')).count()==1,t); t=await a(11,'/comida/tanda',HOY+dt.timedelta(days=8)); ve('a la semana se olvida','Un rato hoy' in t,t)
        # 4. Para mañana
        COMI={'Comida':{'hecha':True,'op':1,'n':COME['Comida']['n']},'Cena':{'hecha':True,'op':1,'n':COME['Cena']['n']}}; await limpia(); t=await con(17,dias=[dia(0,comidas=COMI)],entrenos=[ent(3)]); ve('por la tarde aún no','Para mañana, a la nevera' not in t); t=await a(21); ve('por la noche, qué sacar','Para mañana, a la nevera' in t,repr(t)); f=pg.get_by_role('button',name=re.compile('Para mañana, a la nevera'))
        if await f.count(): await f.click(); await pg.wait_for_timeout(300)
        t=await T(); ve('con sus gramos y para qué comida','Merluza, 200 g' in t or 'Contramuslo' in t or 'Muslo' in t,t); await S('c8-manana'); await pg.locator('.manana').get_by_role('button',name='Listo').click(); await pg.wait_for_timeout(400); ve('listo, y no insiste','Para mañana, a la nevera' not in await T(),await T()); t=await a(22); ve('ni al volver','Para mañana, a la nevera' not in t)
        FI={'si':True,'nombre':'Fiesta','desde':D(1),'hasta':F(HOY+dt.timedelta(days=1)),'dias':{F(HOY):'cena'}}; await limpia(); t=await con(21,perfil={'fiestas':FI},entrenos=[ent(3)]); ve('en una fiesta, callado','Para mañana, a la nevera' not in t)
        # 5. Las explicaciones
        t=await con(13,'/comida',entrenos=[ent(3)]); await pg.locator('.macros3 button').nth(2).click(); await pg.wait_for_timeout(300); t=await H().inner_text(); ve('la grasa del día','La grasa' in t and 'En tu día' in t,t); await H().get_by_role('button',name='Ver todas las explicaciones').click(); await pg.wait_for_timeout(500); t=await T(); ve('todas juntas',all(x in t for x in ('Qué quiere decir','La báscula','Lo que se oye')),t); await S('c9-aprende')
        for i in range(await pg.locator('main .filas button').count()): await pg.locator('main .filas button').nth(i).click(); await pg.wait_for_timeout(80); x=await H().inner_text(); ve(f'texto {i}',len(x)>120 and 'undefined' not in x,x); await H().get_by_role('button',name='Vale').click(); await pg.wait_for_timeout(80)
        ve('sin errores',not err,err); print(f'{ok} bien, {len(mal)} mal'); await b.close()
asyncio.run(main())
