# Tercera tanda: respirar con la plomada, el día en que se sale de noche y el banco de sueño, la previsión del antojo y la semana en la mesa con su compra. Todo inventado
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
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(700,'200|Salmón,200|Patata'),op(650,'150|Pechuga de pollo,100|Garbanzos cocidos'),op(640,'180|Ternera magra,60|Arroz integral (crudo)')]},
 {'nombre':'Merienda','hora':'18:00','nota':'','opciones':[op(200,'120|Yogur +proteínas natural,150|Plátano')]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[op(500,'200|Merluza,200|Calabacín'),op(480,'120|Huevo,200|Calabacín')]}]}])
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
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',permissions=['camera']); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e)))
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
        # 1. Respira
        t=await con(17,dias=[dia(0,sueno=7,energia=3,estres=4)],entrenos=[ent(3)]); ve('con estrés, lo ofrece','Hoy traes estrés' in t,t[:900]); await S('m1-hoy'); await B('Respirar').click(); await pg.wait_for_timeout(400); t=await T(); ve('tres duraciones','1 minuto' in t and 'Si te mareas' in t,t); ve('sin menú que distraiga',await pg.locator('.menu').count()==0); await S('m2-respira')
        await B('1 minuto').click(); await B('Empezar').click(); await pg.wait_for_timeout(500); t=await T(); ve('empieza cogiendo aire','Coge aire' in t and 'Terminar' in t,t)
        base=dt.datetime.combine(HOY,dt.time(17)); await pg.clock.set_system_time(base+dt.timedelta(seconds=9)); await pg.wait_for_timeout(400); ve('y lo suelta despacio','Suéltalo despacio' in await T(),await T()); await pg.clock.set_system_time(base+dt.timedelta(seconds=75)); await pg.wait_for_timeout(500); t=await T(); ve('acaba solo','Un minuto para ti' in t,t)
        await B('Seguir con el día').click(); await pg.wait_for_timeout(500); ve('hoy ya no insiste','Hoy traes estrés' not in await T())
        await pg.evaluate("localStorage.removeItem('plan-respira')"); t=await con(17,dias=[dia(0,sueno=7,energia=3,estres=2)],entrenos=[ent(3)]); ve('sin estrés, no lo ofrece','Hoy traes estrés' not in t)
        FI={'si':True,'nombre':'Fiesta','desde':D(1),'hasta':F(HOY+dt.timedelta(days=1)),'dias':{F(HOY):'cena'}}; t=await con(17,perfil={'fiestas':FI},dias=[dia(0,sueno=7,energia=3,estres=5)],entrenos=[ent(3)]); ve('ni en una fiesta','Hoy traes estrés' not in t)
        t=await con(17,entrenos=[ent(3)]); await B('Tengo antojo').click(); await H().get_by_role('button',name='Dulce').click(); await H().get_by_role('button',name='Respirar con la plomada').click(); await pg.wait_for_timeout(500); ve('también desde el antojo, y lo apunta','Respira' in await T() and len(dia_()['antojos'])==1,dia_())
        # 2. Sales de noche y el banco
        no=dict(perfil={'turnos':TU},entrenos=[ent(7)]); t=await con(10,dias=[dia(1,turno='noche'),dia(0,turno='oficina',sueno=4.5,energia=3,estres=2)],**no); ve('el día entero, sin acostarse',all(x in t for x in ('Al salir, café y ducha','antes de las 16:00','90 minutos: en pie a las 17:30','Una serie menos','A la cama, a tu hora')),t[:1500]); ve('sin avisos en el móvil, la alarma','Pon la alarma del móvil a las 17:30' in t); await S('m3-noche')
        t=await con(18,dias=[dia(1,turno='noche'),dia(0,sueno=4.5,energia=3,estres=2)],**no); ve('después, pregunta la siesta','¿Cuánto ha sido la siesta?' in t,t[:1500]); await pg.get_by_role('group',name='Cuánto ha sido la siesta').get_by_role('button',name='90').click(); await pg.wait_for_timeout(500); t=await T(); ve('se guarda y suma en Hoy',dia_()['ajuste']['siesta']['min']==90 and '6 h' in t and '¿Cuánto ha sido' not in t,t[:700])
        t=await a(18,'/progreso/sueno'); ve('el banco: sala y siesta','4 h 30' in t and '1 h 30' in t and '6 horas de 7' in t and 'Te falta 1.' in t and 'Con rayas' in t,t); await S('m4-banco')
        t=await con(18,'/progreso/sueno',dias=[dia(0,sueno=8),dia(1,sueno=7)]); ve('quien va al día, sin deuda','Vas al día' in t and '15 horas de 14' in t and 'Con rayas' not in t,t); t=await con(18,'/progreso/sueno'); ve('vacío, sin susto','aún no hay horas' in t,t)
        # 3. La previsión: 40 días, con antojo a las 22 los que se duerme poco
        an=lambda h,q='dulce': [{'h':h,'que':q,'fin':'paso'}]; l=[dia(h,sueno=5.5 if h%2 else 7.5,energia=3,estres=4 if h%4==1 else 2,antojos=an('22:10') if h%2 and h%7 else []) for h in range(1,41)]
        poco=dia(0,sueno=5.5,energia=3,estres=2); t=await con(17,'/comida/prevision',dias=l+[poco]); ve('dice la hora y por qué','Antojo probable a las 22' in t and 'menos de 6 horas y media' in t and 'parecidos a este' in t,t); ve('y qué dejar a mano, de su dieta','Déjate a mano la merienda' in t and 'yogur' in t,t); ve('sin avisos encendidos, no ofrece avisar','Avísame' not in t); await S('m5-prevision')
        t=await a(17); ve('sale en Hoy y en Comida','Antojo probable a las 22' in t and 'Antojo probable a las 22' in await a(17,'/comida')); t=await con(17,'/comida/prevision',dias=l+[dia(0,sueno=8,energia=4,estres=2)]); ve('un día bueno, tranquilo','Hoy pinta tranquilo' in t,t)
        t=await con(17,'/comida/prevision',dias=l[:10]); ve('con pocos días, lo dice','Aún no sé bastante' in t and '28' in t,t); t=await con(17,'/comida/prevision',perfil={'fiestas':FI},dias=l+[poco]); ve('de fiesta, calla','no te hago previsión' in t,t)
        t=await con(17,'/progreso/aprendido',dias=l+[poco]); ve('lo aprendido, con sus cuentas','Si duermes 7 horas' in t and 'frente a' in t and 'no una prueba' in t,t); await S('m6-aprendido'); await B(re.compile('^Olvidar: Si duermes')).click(); await pg.wait_for_timeout(300); ve('se olvida','Si duermes 7 horas' not in await T()); await B('Deshacer').click(); await pg.wait_for_timeout(300); ve('y se deshace','Si duermes 7 horas' in await T())
        # 4. La semana en la mesa
        t=await con(10,'/comida/mesa',perfil={'turnos':TU},dias=[dia(0)]); ve('siete días propuestos',await pg.locator('main .filas button').count()==7 and 'Te propongo' in t,t); ve('sin repetir seguido','Salmón' in t and 'Pechuga de pollo' in t and 'Ternera' in t); ve('proponer no guarda nada',not mesa()); await S('m7-mesa')
        await B('Me vale').click(); await pg.wait_for_timeout(500); g=mesa(); ve('decidida y muy corta',len(g)==7 and len(json.dumps(g))<600 and 'Decidida' in await T(),g); ve('y no toca los días',not any(d['comidas'] for d in V()['dias']))
        J=F(HOY+dt.timedelta(days=1)); await pg.locator('main .filas button').nth(1).click(); await pg.wait_for_timeout(350); await H().get_by_role('button',name='Sala de día').click(); await pg.wait_for_timeout(500); g=mesa(); u=await H().inner_text(); ve('en la sala, algo que viaje',g[J]['t']=='dia' and g[J]['o'][0]!='0' and 'en táper' in u,(g,u)); await S('m8-dia'); await H().get_by_role('button',name=re.compile('^Ternera')).click(); await pg.wait_for_timeout(400); ve('se cambia la opción',mesa()[J]['o'][0]=='2',mesa()); await H().get_by_role('button',name='Listo').click()
        t=await a(10,'/hoy/dia',HOY+dt.timedelta(days=1)); ve('al llegar el día, el turno se pone solo','Día de sala' in t or 'Sala de día' in t,t[:400]); t=await a(10,'/comida',HOY+dt.timedelta(days=1)); ve('y la opción es la decidida',re.search(r'Ternera magra[^\n]*\n?[^\n]*',t) and '1.320' in t.replace('\n',' ') or '640' in t,t[:900])
        t=await a(10,'/comida/compra'); ve('la compra, por pasillos',all(x in t for x in ('Fruta y verdura','Carnicería','Pescadería','Frío','Despensa')) and '1,4 kg' in t and 'media docena' in t and 'bote de 400 g' in t and '0 de' in t,t); await S('m9-compra')
        await B(re.compile('^Calabacín')).click(); await pg.wait_for_timeout(200); ve('lo cogido se marca','1 de' in await T()); t=await a(10,'/comida/compra'); ve('y se queda','1 de' in t); await B('Desmarcar todo').click()
        await a(10,'/comida/mesa'); await B('Empezar de cero').click(); await pg.wait_for_timeout(400); ve('se quita entera',not mesa() and V()['perfil'][0]['turnos'].get('si')); t=await a(10,'/comida/mesa',HOY+dt.timedelta(days=0)); await B('Me vale').click(); await pg.wait_for_timeout(400); t=await a(10,'/comida/mesa',HOY+dt.timedelta(days=2)); ve('dos días después, hasta dónde llega','Decidida hasta el' in t,t[:300])
        # 5. Los avisos pedidos solo para hoy. Con la hora de verdad
        ya=dt.datetime.now(); h=(ya-dt.timedelta(minutes=2)).strftime('%H:%M'); lejos='00:01' if ya.hour>2 else '23:50'; H0=F(ya.date())
        def pon(aj,antojo=True):
            pide('/_poner',{'limpia':['dias','avisos_hechos','avisos'],'perfil':{'turnos':None,'fiestas':None,'frente':None,'regla':None,'avisos':{'si':True,'antojo':{'si':antojo,'h':h if antojo=='ya' else lejos},'semana':{'si':False},'paso':{'si':True,'h':h}}}}); pide('/_sembrar',{'dias':[{**dia(),'fecha':H0,'ajuste':aj}]}); ronda(); return sorted(x['que'] for x in pide('/_ver')['T']['avisos_hechos'])
        if ya.hour or ya.minute>4:
            ve('sin pedir nada, solo el paso',pon({})==['paso']); ve('el de la siesta sale a su hora',pon({'siesta':{'fin':h}})==['paso','siesta']); ve('y el del antojo, aunque el de siempre esté apagado',pon({'antojo':h},False)==['antojo','paso']); ve('va en lugar del de siempre',pon({'antojo':lejos},'ya')==['paso']); q=pon({'siesta':{'fin':h},'antojo':h}); ve('como mucho dos con recomendación',q==['antojo','siesta'],q)
        ve('sin errores',not err,err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
