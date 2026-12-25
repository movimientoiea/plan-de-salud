# Segunda tanda: la barra, el entrenador que habla y su carta, el entreno a tu medida, «Tú, contra ti» y la cámara con silueta. Todo inventado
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
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':1100,'alimentos':al('200|Boniato,250|Lomo de cerdo')}]},{'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':600,'alimentos':al('200|Salmón,200|Patata')}]}]}])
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
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',permissions=['camera']); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e)))
        await pg.add_init_script("window.__dicho=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak:u=>__dicho.push([u.lang,u.text]),cancel(){}}})")
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=lambda: pg.locator('.hoja[open]').last; V=lambda: pide('/_ver')['T']; k=0
        async def T(): return re.sub(r'[ \xa0]+',' ',await pg.locator('main').inner_text())
        async def a(h,r='/hoy/dia',d=HOY): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h))); await pg.goto(U+f'?v={k}#{r}'); await pg.wait_for_timeout(1200); return await T()
        async def con(h,r='/hoy/dia',d=HOY,perfil=None,nivel=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas'],'perfil':{'peso_kg':80,'cuidado':'','turnos':None,'frente':None,'fiestas':None,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat(),**(perfil or {})}}); pide('/_sembrar',{'dietas':[DIETA],**t})
            await pg.evaluate("async(n)=>{n?localStorage.setItem('plan-nivel',n):localStorage.removeItem('plan-nivel');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}",nivel)
            return await a(h,r,d)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=Unos datos'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        # 1. La barra
        t=await con(17,'/progreso/barra'); ve('sin nada, cero y sin susto','0 kilos' in t and 'por cargar' in t and 'nivel 1' in t.lower(),t)
        # Lunes: toques, comida, 7.000 pasos. Martes: en blanco. Miércoles: toques y entreno, doble
        t=await con(17,'/progreso/barra',dias=[dia(2,pasos=7100,comidas=COME,**TOQUES),dia(0,**TOQUES)],entrenos=[ent(0)]); ve('las cuentas: 20, el cierre y 25 por dos','75 kilos' in t and '+50 kilos' in t and 'vale el doble' in t and 'Te faltan 225' in t,t); ve('un comodín gastado','queda un comodín' in t,t); await S('b1-barra')
        ex=dict(extras=[{'n':'Tarta','kcal':1500,'p':5,'h':90,'g':40}]); t=await con(17,'/progreso/barra',dias=[dia(0,comidas=COME)]); u=await con(17,'/progreso/barra',dias=[dia(0,comidas=COME,**ex)]); ve('un exceso apuntado vale lo mismo','10 kilos' in t and '10 kilos' in u,u)
        t=await con(17,'/progreso/barra',entrenos=[ent(0,tipo='andar')],dias=[dia(0,pasos=10100)]); ve('el paseo suma por sus pasos, no como entreno',re.search(r'\n?15 kilos',t) and '10.000 pasos' in t,t)
        # Dos semanas enteras: sube de nivel, con reto
        l=[dia(h,pasos=10500,comidas=COME,**TOQUES,**CIERRE) for h in range(3,17)]; es=[ent(h) for h in (4,6,8,11,13,15)]
        t=await con(17,nivel=1,dias=l,entrenos=es); ve('Hoy celebra el nivel','Has subido al nivel' in t and 'Tu barra' in t,t[:900]); await B('Verlo').click(); await pg.wait_for_timeout(500); t=await T(); ve('la pantalla del nivel','Has levantado' in t and 'reto de esta semana' in t,t); ve('sin nada en rojo en el disco',await pg.locator('.esfera .s-rojo,.esfera .f-rojo').count()==0); await pg.wait_for_timeout(1500); await S('b2-nivel'); await B(re.compile('^Empezar el nivel')).click(); await pg.wait_for_timeout(300); await S('b3-reto'); t=await a(17); ve('y no se repite','Has subido al nivel' not in t); tot=await a(17,'/progreso/barra'); n=int(re.search(r'Llevas ([\d.]+) en total',tot)[1].replace('.','')); ve('las dos semanas: 14 días de 30, seis entrenos y sus premios',n>=14*30+6*20+20,n)
        t=await con(17,nivel=1,perfil={'fiestas':{'si':True,'nombre':'Fiesta','desde':D(1),'hasta':F(HOY+dt.timedelta(days=1)),'dias':{F(HOY):'cena'}}},dias=l,entrenos=es); ve('de fiesta no hay entrenador','Tu entrenador' not in t,t[:500])
        # 2. El entrenador
        t=await con(17,dias=[dia(0,sueno=4,energia=3,estres=2)],entrenos=[ent(3)]); ve('con poco sueño, suave','Tu entrenador, suave' in t and 'Has dormido poco' in t,t[:900]); await B('Escuchar').click(); await pg.wait_for_timeout(300); d=await pg.evaluate('__dicho'); ve('lo lee en español','es-ES'==d[-1][0] and 'Has dormido poco' in d[-1][1] and await B('Parar').count()==1,d)
        t=await con(17,dias=[dia(0,**TOQUES)],entrenos=[ent(3,[ej('Remo',50)])]); ve('fresco: aprieta con tu dato','exigente' in t and '50 kilos en remo' in t and '52,5' in t,t[:900]); await pg.locator('.entrenador').evaluate("e=>e.scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/v/b4-entrenador.png')
        t=await con(17,perfil={'cuidado':'La espalda'},dias=[dia(0,**TOQUES)],entrenos=[ent(3,[ej('Remo',50)])]); ve('con lo que cuidas no pide más','52,5' not in t and 'Con lo que cuidas' in t,t[:900])
        t=await con(17,entrenos=[ent(3)]); ve('sin tres toques, normal','Tu entrenador, normal' in t,t[:600]); t=await con(17,entrenos=[ent(0),ent(3)]); ve('hecho','Tu entrenador, hecho' in t,t[:600]); t=await con(17); ve('sin entrenos, callado','Tu entrenador' not in t)
        # 3. La carta: el domingo desde las doce y el lunes
        DOM=HOY+dt.timedelta(days=4); sem=dict(dias=[dia(2,comidas=COME,extras=[{'n':'Tarta','kcal':900,'p':5,'h':90,'g':40}]),dia(1,comidas=COME),dia(0,comidas=COME)],entrenos=[ent(1),ent(0)])
        t=await con(10,d=DOM,**sem); ve('el domingo por la mañana, no','Carta de tu entrenador' not in t); t=await a(13,d=DOM); ve('desde las doce, sí','Carta de tu entrenador' in t,t); await pg.get_by_text('Carta de tu entrenador').click(); await pg.wait_for_timeout(600); t=await T(); ve('cuenta la vuelta','has vuelto' in t and 'El lunes te pasaste' in t and 'El martes ya estabas' in t and 'una sola cosa' in t,t); await S('b5-carta'); await B('Escuchar').click(); await pg.wait_for_timeout(300); d=await pg.evaluate('__dicho'); ve('y se escucha entera','una sola cosa' in d[-1][1],d[-1]); t=await a(9,d=DOM+dt.timedelta(days=2)); ve('el martes ya no','Carta de tu entrenador' not in t)
        # 4. Entreno a tu medida
        R=f'/entreno/{ID}'; TAB=lambda: ent(0,[ej('Remo',None),ej('Jalón',None,3),ej('Curl',None,2,'bíceps')],fase='borrador',i=ID); ANT=lambda h=3: ent(h,[ej('Remo',50),ej('Jalón',40,3),ej('Curl',12,2,'bíceps')]); J=lambda i=ID: [(x['series'],x['kg'],x.get('de_tabla')) for x in next(e for e in V()['entrenos'] if e['id']==i)['bloques'][0]['ejercicios']]
        t=await con(17,R,dias=[dia(0,sueno=4,energia=2,estres=3)],entrenos=[TAB(),ANT()]); ve('día flojo: lo dice','Hoy, un punto menos' in t and 'Has dormido 4 horas' in t and 'sin subir' in t,t); await S('b6-flojo'); await B('Empezar así').click(); await pg.wait_for_timeout(1200); ve('una serie menos, nunca menos de dos, y mismos kilos',J()==[(3,50,4),(2,40,3),(2,12,None)],J())
        # Al siguiente, esa serie de menos no frena
        otro='22222222-2222-4333-8444-555555555555'; x=ent(3,[ej('Remo',50,3,de_tabla=4)]); t=await con(17,f'/entreno/{otro}',dias=[dia(0,sueno=7,energia=3,estres=2)],entrenos=[{**TAB(),'id':otro},x]); ve('no frena la siguiente subida','52,5' in t and 'más series' not in t,t)
        await con(17,R,dias=[dia(0,sueno=4,energia=2,estres=3)],entrenos=[TAB(),ANT()]); await B('La tabla entera').click(); await pg.wait_for_timeout(1200); ve('la tabla entera respeta todo',J()==[(4,52.5,None),(3,42.5,None),(2,13,None)],J())
        t=await con(17,R,dias=[dia(0,**TOQUES)],entrenos=[TAB(),ANT()]); ve('día fresco: a por marca','Hoy, a por marca' in t and 'remo: 52,5' in t,t); await S('b7-marca'); await B('Los kilos de siempre').click(); await pg.wait_for_timeout(1200); ve('o los de siempre',[x[1] for x in J()]==[50,40,12],J())
        t=await con(17,R,dias=[dia(0,sueno=7,energia=3,estres=2)],entrenos=[TAB(),ANT()]); ve('día normal: como siempre','punto menos' not in t and 'a por marca' not in t and 'Empezar con estos pesos' in t,t)
        t=await con(17,R,perfil={'cuidado':'La espalda'},dias=[dia(0,**TOQUES)],entrenos=[TAB(),ANT()]); ve('sin marca donde cuidas','remo: 52,5' not in t,t)
        # 5. Tú, contra ti
        t=await con(17,'/progreso/antes',dias=[dia(5,**TOQUES)]); ve('aún no hay con qué comparar','Podrás desde el' in t,t)
        dd=[dia(h,comidas=COME,pasos=8400,sueno=6.5) for h in range(0,14)]+[dia(h,comidas=COME,pasos=6300,sueno=7) for h in range(28,42)]; ee=[ent(h,[ej('Remo',60)]) for h in (1,3,5,8,10,12)]+[ent(h,[ej('Remo',50)]) for h in (29,31,33,36)]
        t=await con(17,'/progreso/antes',dias=dd,entrenos=ee); ve('las filas y sus dos lados',all(x in t for x in ('60 kg','50 kg','8.400','6.300','6 h 30','7 h','Ganas en tres de cinco','El sueño, lo siguiente')),t); ve('ni peso ni medidas','cintura' not in t.lower() and 'Peso' not in t); await S('b8-antes'); await B('Los primeros días').click(); await pg.wait_for_timeout(300); ve('desde el principio','60 kg' in await T())
        # 6. La cámara con silueta
        await a(17,'/progreso/fotos'); await B('Hacerlas con la silueta').click(); await pg.wait_for_timeout(2500); t=await H().inner_text(); ve('empieza por el frente','Frente, 1 de 3' in t and 'la IA no la ve' in t,t); ve('la silueta está encima',await H().locator('.silueta').count()==1); await B('Foto en 10 segundos').click(); await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/v/b9-camara.png'); ve('cuenta atrás',await H().get_by_role('timer').count()==1); await B('Guardar',exact=True).wait_for(timeout=20000); await B('Guardar',exact=True).click(); await pg.wait_for_timeout(2500); t=await H().inner_text(); f=[x for x in V().get('retratos',[]) if not x.get('borrado')]; ve('se guarda y pasa al perfil','Perfil, 2 de 3' in t and len(f)==1 and f[0]['pose']=='frente' and round(f[0]['ancho']/f[0]['alto'],2)==.75,[t,f]); await B('Saltar esta').click(); await pg.wait_for_timeout(600); await B('Saltar esta').click(); await pg.wait_for_timeout(500); ve('al acabar se cierra',await pg.locator('.hoja[open]').count()==0); ve('y la cámara se apaga',await pg.locator('video').count()==0)
        await B('Hacerlas con la silueta').click(); await pg.wait_for_timeout(1500); ve('la última, tenue debajo',await H().locator('.fantasma').count()==1); await pg.screenshot(path='/tmp/v/b10-fantasma.png'); ve('la IA no ve ninguna',not any('foto' in json.dumps(v)[:200] and v.get('que')=='retrato' for v in pide('/_ver').get('visto',[])))
        await pg.keyboard.press('Escape'); await pg.evaluate("void(navigator.mediaDevices.getUserMedia=()=>Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'})))"); await pg.wait_for_timeout(500); await B('Hacerlas con la silueta').click(); await pg.wait_for_timeout(700); ve('sin permiso, lo explica','Privacidad y seguridad' in await H().inner_text())
        print('ERRORES',err[:6]); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
