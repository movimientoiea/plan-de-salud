import asyncio, json, urllib.request, uuid, datetime as dt, sys, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None,b=N): return json.loads(urllib.request.urlopen(urllib.request.Request(b+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
def ronda(clave='ronda-de-prueba'):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':clave},method='POST')).read())
    except urllib.error.HTTPError as e: return e.code
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); hoy=dt.date.today(); lunes=hoy-dt.timedelta(days=hoy.weekday()); ant=lunes-dt.timedelta(days=7)
F=lambda d: d.isoformat()
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':640,'alimentos':al('180|Boniato,210|Lomo de cerdo,170|Verdura variada')}]},
 {'nombre':'Snack','hora':'18:30','nota':'','opciones':[{'kcal':240,'alimentos':al('220|Skyr natural - La Huerta,90|Fresas')}]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':520,'alimentos':al('240|Bacalao,40|Pan integral,170|Verdura variada')}]}]}])
n={'Comida':dict(kcal=640,p=62,h=48,g=12,falta=0),'Snack':dict(kcal=240,p=24,h=22,g=4,falta=0),'Cena':dict(kcal=520,p=54,h=30,g=14,falta=0)}
def dia(f,hechas=('Comida','Snack','Cena'),libre=None,**k): return dict(id=str(uuid.uuid4()),fecha=F(f),menu='Todos los días',comidas={c:{'hecha':True,'op':0,'libre':c==libre,'n':n[c]} for c in hechas},**{'extras':[],'antojos':[],'suplementos':{},**k})
ent=lambda f,t,m=50,e=7: dict(id=str(uuid.uuid4()),fecha=F(f),fase='hecho',titulo=t,tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'nombre':'Remo','series':4,'reps':'10','kg':40,'musculos':['espalda']}]}],calentamiento_min=10,tabla_min=m,esfuerzo=e,peso_kg=80,kcal=290,leida=True,tiene_foto=False)
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); await cx.grant_permissions(['notifications'],origin=U[:-1]); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]'); reloj=lambda d,h,m=0: pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h,m)))
        iph=pide('/_ver',b='http://127.0.0.1:9300')
        await pg.add_init_script("""(() => { let s = null; const f = (e) => ({ endpoint: e, toJSON: () => ({ endpoint: e, keys: { p256dh: '%s', auth: '%s' } }), unsubscribe: async () => { s = null; localStorage.removeItem('_s'); return true } }); const g = localStorage.getItem('_s'); if (g) s = f(g); PushManager.prototype.getSubscription = async () => s; PushManager.prototype.subscribe = async (o) => { window._sub = o; s = f('http://127.0.0.1:9300/iphone'); localStorage.setItem('_s', s.endpoint); return s } })()""" % (iph['p256dh'],iph['auth']))
        await reloj(hoy,15,20); await pg.goto(U+'?sw#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=Unos datos'); await pg.get_by_label('Peso (kg)').fill('80'); await pg.get_by_label('Altura (cm)').fill('178'); await B('Hombre').click(); await B('Empezar').click(); await pg.wait_for_timeout(500)
        # 0. Vacía
        await pg.goto(U+'?sw#/progreso'); await pg.wait_for_timeout(300); ve('entra en la semana', 'Tu semana' in await pg.locator('h1').inner_text(), await pg.locator('h1').inner_text()); await S('w0-vacia'); await pg.goto(U+'?sw#/progreso/comida'); await pg.wait_for_timeout(200); ve('comida vacía', await pg.get_by_text('Marca tus comidas').is_visible())
        # 1. Datos de la semana anterior y de esta
        D=lambda i: ant+dt.timedelta(days=i)
        dd=[dia(D(0),sueno=7,pasos=8200,agua=2,hambre=2,energia=4,animo=4,antojos=[{'h':'19:10','que':'dulce','fin':'plan'}]),dia(D(1),sueno=5.5,pasos=6100,hambre=4,energia=2,antojos=[{'h':'19:40','que':'patatas','fin':'comi'},{'h':'20:15','que':'dulce','fin':'paso'}],extras=[{'n':'Bolsa de patatas','cuanto':'1 bolsa','kcal':520,'p':6,'h':50,'g':33}]),dia(D(2),sueno=7.5,hambre=3,energia=3),dia(D(4),hechas=('Comida','Snack')),dia(D(5),libre='Cena',extras=[{'n':'Cerveza','cuanto':'1 tercio','kcal':140,'p':1,'h':11,'g':0}])]
        if hoy>lunes: dd.append(dia(lunes))
        pide('/_sembrar',{'dietas':[DIETA],'dias':dd,'entrenos':[ent(D(0),'Espalda y bíceps'),ent(D(2),'Pierna',55,8),ent(D(4),'Pecho y hombro',45,9)],'medidas':[dict(id=str(uuid.uuid4()),fecha=F(ant-dt.timedelta(days=3)),kg=81,cintura=84),dict(id=str(uuid.uuid4()),fecha=F(D(4)),kg=80.4,cintura=83.5)]})
        await pg.goto(U+'?sw=1#/hoy'); await pg.wait_for_timeout(1500)
        # 2. La semana pasada
        toca=hoy.weekday()<3; ve('Hoy ofrece la semana pasada, de lunes a miércoles', (await pg.get_by_text('Tu semana pasada').count()>0)==toca)
        await pg.goto(U+f'?sw=1#/progreso/semana/{F(ant)}'); await pg.wait_for_timeout(300); h1=await pg.locator('h1').inner_text(); ve('titular con el peso y los entrenos', h1=='0,6 kg menos y 3 entrenos', h1); ve('lee la semana sola', await pg.get_by_text('Leyendo tu semana').is_visible()); await S('w1-leyendo'); await pg.wait_for_selector('.informe',timeout=20000); t=await pg.locator('main').inner_text(); await S('w2-informe',full_page=True)
        for x in ['3 de 3','5 días apuntados','4 enteros','Media de tus 3 días enteros','2 de 3','−0,6 kg','−0,5 cm','Lo que te frena','Tómate el snack a las 18:30','6,7 h']: ve('dice '+x, x in t, t[:900] if x in ('4 enteros','6,7 h') else '')
        ve('calorías de los días que se saben', '1.573' in t and 'de 1.400' in t, re.findall(r'Calorías al día.*?\n.*?\n.*?\n',t))
        v=pide('/_ver'); x=[y for y in v['visto'] if y['que']=='semana']; ve('una sola petición, bien hecha', len(x)==1 and not x[0]['mal'] and x[0]['effort']=='medium', x[0]['mal'] if x else x); j=x[0]['texto']; print('  largo de lo que lee la IA:',len(j)); Path('/tmp/semana-ia.txt').write_text(j)
        ve('la IA recibe los días, los antojos y las tablas', all(k in j for k in ['"hora": "19:40"','comió otra cosa','Remo 4×10 con 40 kg','sin apuntar','Bolsa de patatas (520 kcal)','comida_libre'])); s=v['T']['semanas']; ve('se guarda una vez', len(s)==1 and s[0]['informe_estado']=='lista' and s[0]['lunes']==F(ant), [y.get('informe_estado') for y in s])
        await pg.goto(U+'?sw=1#/hoy'); await pg.wait_for_timeout(400); await pg.goto(U+f'?sw=1#/progreso/semana/{F(ant)}'); await pg.wait_for_timeout(600); ve('no la pide otra vez', len([y for y in pide('/_ver')['visto'] if y['que']=='semana'])==1)
        await B('Semana anterior').click(); await pg.wait_for_timeout(200); ve('la de antes, solo con medidas', '81' in await pg.locator('main').inner_text()); await B('Semana siguiente').click(); await B('Semana siguiente').click(); await pg.wait_for_timeout(200); ve('vuelve a esta', 'Esta semana' in await pg.locator('main').inner_text() and await B('Semana siguiente').is_disabled()); await S('w3-esta',full_page=True)
        # 3. La comida en Progreso
        await B('Comida').first.click(); await pg.wait_for_timeout(300); t=await pg.locator('main').inner_text(); ve('días con todo el plan', f"{4+(hoy>lunes)} días con todo el plan" in t, t[:200]); ve('hora de los antojos', 'De 18 a 20' in t and 'De 20 a 22' in t); ve('lo que se cuela', 'Bolsa de patatas' in t and '520 kcal' in t); await S('w4-comida',full_page=True)
        # 4. Cerrar el día
        await reloj(hoy,21,40); await pg.goto(U+'?sw=2#/hoy'); await pg.wait_for_timeout(500); await S('w5-noche',full_page=True); await B('Cerrar el día').click(); await pg.wait_for_timeout(350); await H.get_by_role('group',name=re.compile('^Hambre')).get_by_role('button',name='4').click(); await H.get_by_role('group',name=re.compile('^Energía')).get_by_role('button',name='2').click(); await B('Más sueño de anoche').click(); await B('Menos sueño de anoche').click(); await B('Más agua').click(); await B('Más agua').click(); await H.get_by_label('Pasos').fill('9.240'); await H.get_by_label('¿Algo que contar?').fill('Comida de empresa'); await S('w6-cierre'); await H.get_by_role('button',name='Cerrar el día').click(); await pg.wait_for_timeout(1200)
        d=[y for y in pide('/_ver')['T']['dias'] if y['fecha']==F(hoy)][0]; ve('guarda el cierre', (d['hambre'],d['energia'],d['sueno'],d['agua'],d['pasos'],d['nota'],d.get('animo'))==(4,2,7,2.5,9240,'Comida de empresa',None) or (d['hambre'],d['energia'],d['agua'],d['pasos'])==(4,2,2.5,9240), {k:d.get(k) for k in ['hambre','energia','sueno','agua','pasos','nota','animo']}); ve('ya no lo pide', await B('Cerrar el día').count()==0)
        await reloj(hoy+dt.timedelta(days=1),9,0); await pg.goto(U+'?sw=3#/hoy'); await pg.wait_for_timeout(500); ve('ayer cerrado: no insiste', await pg.get_by_text('Ayer se quedó').count()==0); await reloj(hoy+dt.timedelta(days=2),9,0); await pg.goto(U+'?sw=4#/hoy/cierre'); await pg.wait_for_timeout(500); ve('un aviso abre el cierre', await H.get_by_role('heading',name='Cierra el día').is_visible()); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); ve('y al cerrarlo vuelve a Hoy', pg.url.endswith('#/hoy'), pg.url)
        await pg.goto(U+'?sw=4#/hoy/antojo'); await pg.wait_for_timeout(500); ve('otro abre el antojo', await H.get_by_text('¿Qué te pide el cuerpo?').is_visible()); await pg.keyboard.press('Escape'); await pg.goto(U+'?sw=4#/hoy/medirse'); await pg.wait_for_timeout(500); ve('y otro, las medidas', await H.get_by_role('heading',name='Peso y cintura').is_visible()); await pg.keyboard.press('Escape')
        # 5. Los avisos
        await reloj(hoy,12,0); await pg.goto(U+'?sw=5#/yo'); await pg.wait_for_timeout(600); ve('dice que se abre sin cobertura', 'sin cobertura' in await pg.locator('main').inner_text()); await B(re.compile('^Avisos')).click(); await pg.wait_for_timeout(400); await S('w7-avisos'); await B('Encender los avisos').click(); await pg.wait_for_selector('text=Te acabo de mandar uno',timeout=10000); await pg.wait_for_timeout(600); await S('w8-avisos-si')
        l=pide('/_ver',b='http://127.0.0.1:9300')['llegan']; ve('llega el de prueba, cifrado y firmado', len(l)==1 and l[0].get('firma') and l[0]['m']['t']=='Avisos encendidos' and l[0]['enc']=='aes128gcm' and l[0]['aud']=='http://127.0.0.1:9300' and l[0]['sub'].startswith('https://') and 0<l[0]['dura']<86400, l); ve('la app usa la clave del servidor', await pg.evaluate("btoa(String.fromCharCode(...window._sub.applicationServerKey)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')")==l[0]['k'])
        T=pide('/_ver')['T']; a=T['perfil'][0]['avisos']; ve('guarda las horas', a['si'] and a['noche']['h']=='22:00' and a['medirse']['d']==(D(4).weekday()+1)%7, a); ve('un aparato', len(T['avisos'])==1)
        await H.get_by_label('Hora de «Cerrar el día»').fill('22:30'); await H.get_by_role('checkbox',name=re.compile('Medirte')).click(); await pg.wait_for_timeout(1000); a=pide('/_ver')['T']['perfil'][0]['avisos']; ve('cambia la hora y quita uno', a['noche']['h']=='22:30' and not a['medirse']['si'], a); await pg.keyboard.press('Escape')
        # La ronda, con la hora de verdad: pongo los avisos en el momento
        ya=dt.datetime.now(dt.timezone.utc).astimezone(__import__('zoneinfo').ZoneInfo('Europe/Madrid')); hm=lambda m: (ya-dt.timedelta(minutes=m)).strftime('%H:%M'); uid=T['perfil'][0]['user_id']; dsem=(ya.weekday()+1)%7
        def pon(**k): 
            r=urllib.request.Request(N+f'/rest/v1/perfil?user_id=eq.{uid}',data=json.dumps({'avisos':{'si':True,**k}}).encode(),headers={'authorization':'Bearer servicio'},method='PATCH'); urllib.request.urlopen(r).read()
        if ya.hour*60+ya.minute>60:
            ve('sin la clave no hay ronda', ronda('otra')==401); pon(antojo={'si':True,'h':hm(3)},noche={'si':True,'h':hm(2)},medirse={'si':True,'h':hm(1),'d':dsem}); r=ronda(); l=pide('/_ver',b='http://127.0.0.1:9300')['llegan'][1:]; por={y['m']['k']:y['m'] for y in l}
            ve('avisa del antojo con lo que hay en su plan', 'antojo' in por and 'skyr natural y fresas' in por['antojo']['b'] and por['antojo']['u']=='#/hoy/antojo', (r,l)); ve('la noche no: el día ya está cerrado', 'noche' not in por); hace=(ya.date()-D(4)).days; ve('medirse, solo si hace más de 5 días', ('medirse' in por)==(hace>5), (hace,list(por)))
            k=len(l); ronda(); ve('no repite', len(pide('/_ver',b='http://127.0.0.1:9300')['llegan'])-1==k); pide('/_ver')
            pon(antojo={'si':False,'h':hm(3)}); 
            r=urllib.request.Request(N+f'/rest/v1/avisos?user_id=eq.{uid}',data=json.dumps({'endpoint':'http://127.0.0.1:9300/baja'}).encode(),headers={'authorization':'Bearer servicio'},method='PATCH'); urllib.request.urlopen(r).read(); r=urllib.request.Request(N+f'/rest/v1/avisos_hechos?user_id=eq.{uid}',headers={'authorization':'Bearer servicio'},method='DELETE'); urllib.request.urlopen(r).read(); pon(antojo={'si':True,'h':hm(3)}); ronda(); ve('un aparato dado de baja se olvida', len(pide('/_ver')['T']['avisos'])==0)
        # El móvil recibe y abre
        cdp=await cx.new_cdp_session(pg); await cdp.send('ServiceWorker.enable'); sw=cx.service_workers[0] if cx.service_workers else await cx.wait_for_event('serviceworker'); reg=[]; cdp.on('ServiceWorker.workerRegistrationUpdated',lambda e: reg.extend(e['registrations'])); await cdp.send('ServiceWorker.disable'); await cdp.send('ServiceWorker.enable'); await pg.wait_for_timeout(300)
        await cdp.send('ServiceWorker.deliverPushMessage',{'origin':U,'registrationId':reg[0]['registrationId'],'data':json.dumps({'t':'Cierra el día en 15 segundos','b':'Prueba','u':'#/hoy/cierre','k':'noche'})}); await pg.wait_for_timeout(500); av=await sw.evaluate("self.registration.getNotifications().then(l => l.map(n => [n.title, n.body, n.tag, n.data]))"); ve('se pinta el aviso', ['Cierra el día en 15 segundos','Prueba','noche','#/hoy/cierre'] in av, av)
        await pg.goto(U+'?sw=6#/yo'); await pg.wait_for_timeout(500); await sw.evaluate("self.registration.getNotifications().then(l => { const n = l.find(x => x.tag === 'noche'); self.dispatchEvent(new NotificationEvent('notificationclick', { notification: n })) })"); await pg.wait_for_timeout(900); ve('al tocarlo, abre lo que toca', '/hoy' in pg.url, pg.url)
        print('ERRORES',[e for e in err if 'Failed to load resource' not in e][:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
