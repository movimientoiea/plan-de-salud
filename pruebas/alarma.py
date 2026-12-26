# El Reloj del iPhone: el atajo recibe los segundos que faltan, en la cocina y en el descanso; la guía; y fuera del iPhone no sale. Todo inventado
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
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2027,2,10); IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'; D=lambda h: F(HOY-dt.timedelta(days=h))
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
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',user_agent=IPHONE); pg=await cx.new_page(); pg.set_default_timeout(5000); pg.on('pageerror',lambda e: err.append(str(e)))
        await pg.add_init_script("window.__dicho=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak:u=>__dicho.push([u.lang,u.text]),cancel(){}}})")
        await pg.add_init_script("window.__va=[];addEventListener('click',e=>{const a=e.target.closest?.('a[href^=\\'shortcuts\\']');if(a){e.preventDefault();__va.push(a.href)}})")
        VA=lambda: pg.evaluate('__va.at(-1)??null'); SEG=lambda u: int(u.split('text=')[-1])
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
        # 1. Cocinando: primero la guía, y con el atajo hecho, los segundos de verdad
        await con(13,'/comida/cocina/Comida',entrenos=[ent(3)]); await limpia(); await pg.goto(U+'?v=c1#/comida/cocina/Comida'); await pg.wait_for_timeout(900); await B('Empezar a cocinar').click(); await pg.wait_for_timeout(300); ve('parado, no sale',await B('Que suene aunque cierre Aplomo').count()==0)
        await B('Poner el reloj').click(); await pg.wait_for_timeout(400); await S('al1-sin-atajo'); await B('Que suene aunque cierre Aplomo').click(); await pg.wait_for_timeout(500); t=await H().inner_text(); ve('la guía, con el nombre y los segundos',all(x in t for x in ('Atajos','Iniciar temporizador','Entrada del atajo','segundos','Reloj Aplomo')),t); await pg.screenshot(path='/tmp/v/al2-guia.png')
        ve('no pregunta antes de probar','¿Ha sonado' not in t); await H().get_by_role('link',name='Probar con 10 segundos').click(); await pg.wait_for_timeout(300); u=await VA(); ve('prueba con 10 segundos',u=='shortcuts://run-shortcut?name=Reloj%20Aplomo&input=text&text=10',u)
        await H().get_by_role('button',name='No',exact=True).click(); await pg.wait_for_timeout(300); t=await H().inner_text(); ve('si no suena, qué mirar','Al finalizar' in t and 'esas mayúsculas' in t,t); await pg.screenshot(path='/tmp/v/al3-no.png')
        await H().get_by_role('link',name='Probar con 10 segundos').click(); await pg.wait_for_timeout(300); await H().get_by_role('button',name='Sí',exact=True).click(); await pg.wait_for_timeout(500); ve('queda hecho',await pg.evaluate("localStorage.getItem('plan-reloj-iphone')")=='si'); await S('al4-con-atajo')
        q=await pg.evaluate("document.querySelector('[role=status]')?.innerText"); x=lambda s: int(s.split(':')[0])*60+int(s.split(':')[1]); cifra=re.search(r'\b(\d{1,2}:\d\d)\b',await T())[1]
        await pg.get_by_role('link',name='Al Reloj del iPhone').click(); await pg.wait_for_timeout(300); u=await VA(); ve('manda lo que falta para el siguiente paso',abs(SEG(u)-x(cifra))<=3,[u,cifra]); ve('y lo dice','Enviado al Reloj' in await T() and await pg.get_by_role('link',name='Al Reloj del iPhone').count()==0); await S('al5-enviado')
        await B('Ya está, siguiente').click(); await pg.wait_for_timeout(700); ve('en el paso siguiente, el botón vuelve',await pg.get_by_role('link',name='Al Reloj del iPhone').count()==1,await T()); await limpia()
        # 2. El descanso entre series
        tb=[ej('Prensa',None,s=3,m='cuádriceps'),ej('Remo',None,s=2)]; await con(20,f'/entreno/{ID}',entrenos=[ent(4,[ej('Prensa',140,m='cuádriceps',hecho=True)],7),ent(0,tb,fase='borrador',i=ID)]); await B('Empezar con estos pesos').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(500); await B('Serie 1 hecha').click(); await pg.wait_for_timeout(500); ve('mientras pregunta si se oye, no estorba',await pg.get_by_role('link',name='Al Reloj del iPhone').count()==0); await B('Sí').click(); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/v/al6-descanso.png')
        await pg.get_by_role('link',name='Al Reloj del iPhone').click(); await pg.wait_for_timeout(300); u=await VA(); ve('manda lo que queda de descanso',80<=SEG(u)<=90,u); await B('30 s más').click(); await pg.wait_for_timeout(400); ve('si se alarga, se puede volver a mandar',await pg.get_by_role('link',name='Al Reloj del iPhone').count()==1)
        # 3. Fuera del iPhone, nada. Y con el reloj del móvil atrasado semanas, el descanso no se cuelga (la pista llegó a pedir gigas de silencio)
        c2=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',storage_state=await cx.storage_state(indexed_db=True)); p2=await c2.new_page(); await p2.goto(U+f'#/entreno/{ID}'); await p2.wait_for_timeout(2500); t2=await p2.locator('main').inner_text(); ve('en otro móvil no sale','Reloj del iPhone' not in t2 and len(t2)>60,t2)
        print('ERRORES',err); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main()); raise SystemExit(1 if mal else 0)
