# Mis tablas y el reloj: guardar la que repites, montar una, empezarla con los kilos de la última vez, rondas, cada minuto, por tiempo y superserie. Todo inventado
import asyncio, json, re, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2026,12,23)
BL=[{'nombre':'','formato':'','ejercicios':[{'nombre':'Remo con mancuerna','series':3,'reps':'12','kg':14,'detalle':'','musculos':['espalda'],'peso':True,'opcion':None,'dudoso':False}]}]
def ent(f,t='Espalda',**k): return {**dict(id=str(uuid.uuid4()),fecha=F(f),titulo=t,tipo='fuerza',bloques=BL,calentamiento_min=10,tabla_min=40,esfuerzo=7,kcal=300,peso_kg=80,tiene_foto=False,fase='hecho',lectura_estado='lista',analisis_estado='lista',analisis={'valoracion':'Bien.','siguiente':'Pierna.','comer':'Algo.','aviso':None,'titular':'Bien'}),**k}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; T=lambda: pg.locator('main').inner_text()
        E=lambda: [e for e in pide('/_ver')['T']['entrenos'] if not e.get('borrado')]; P=lambda: [e for e in E() if e['tipo']=='andar']
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        L=lambda n,**k: H.get_by_role('button',name=n,**k); TB=lambda: [t for t in pide('/_ver')['T']['tablas'] if not t.get('borrado')]; ult=lambda: E()[-1]
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        ej=lambda n,s=3,r='10',kg=None,m='espalda',**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=[m],peso=bool(kg),dudoso=False,**k)
        espalda=lambda kg,**k: [dict(nombre='',formato='',ejercicios=[ej('Remo con barra',4,'8',kg,hecho=True,visto=True,ojo='Cuidado con la zona',**k),ej('Jalón al pecho',3,'12',45,hecho=True)])]
        circ=[dict(nombre='',formato='AMRAP 12 min',salio=dict(tipo='rondas',n=6,min=12),ejercicios=[ej('Flexiones',None,'10',m='pecho',hecho=True),ej('Escaladores',None,'20',m='abdomen',hecho=True)])]
        pide('/_sembrar',{'entrenos':[ent(HOY-dt.timedelta(days=9),'Espalda del lunes',bloques=espalda(50)),ent(HOY-dt.timedelta(days=2),'Espalda del lunes',bloques=espalda(55)),ent(HOY-dt.timedelta(days=4),'Circuito',tipo='circuito',bloques=circ)]})
        await pg.goto(U+'?v=1#/entrenos'); await pg.wait_for_timeout(1500)
        # 1. La que repites
        await pg.get_by_role('link',name=re.compile('^Mis tablas')).click(); await pg.wait_for_timeout(400); t=await T(); ve('ofrece guardar la repetida','Espalda del lunes' in t and 'La has repetido' in t and 'Circuito' not in t,t); await S('tb1-vacia')
        await B('Guardarla').click(); await pg.wait_for_timeout(900); x=TB(); ve('se guarda limpia',len(x)==1 and x[0]['nombre']=='Espalda del lunes' and not any(k in j for b in x[0]['bloques'] for j in b['ejercicios'] for k in ('hecho','visto','puesto')) and x[0]['bloques'][0]['ejercicios'][0]['ojo'],x)
        t=await T(); ve('sale en la lista, con la última vez','2 ejercicios. La última' in t and 'La has repetido' not in t,t); await S('tb2-lista')
        # 2. Empezarla: los kilos, los de la última vez
        n=len(E()); await B('Empezar Espalda del lunes').click(); await pg.wait_for_timeout(1200); x=ult(); j=x['bloques'][0]['ejercicios']; ve('empieza con los kilos de la última vez',len(E())==n+1 and x['titulo']=='Espalda del lunes' and x['fase']=='borrador' and j[0]['kg']==55 and not j[0].get('hecho') and x['fecha']==F(HOY),x); ve('no gasta IA',not pide('/_ver')['visto']); ve('el aviso vuelve a salir','Ojo con un ejercicio' in await T())
        await B('Quitar este entreno').click(); await pg.wait_for_timeout(500)
        # 3. Montar una nueva
        await pg.goto(U+'?v=2#/entrenos/tablas'); await pg.wait_for_timeout(900); await B('Montar una nueva').click(); await pg.wait_for_timeout(400); ve('sin nada no deja guardar basura',len(TB())==1)
        nom=pg.get_by_label('Nombre'); await nom.fill('Rápido en casa'); await nom.blur(); await B('Añadir el primer ejercicio').click(); await pg.wait_for_timeout(300); t=await H.inner_text(); ve('salen los que ya conoces','Remo con barra' in t and 'Flexiones' in t,t); await S('tb3-anadir')
        await H.get_by_label('Busca un ejercicio').fill('flex'); await pg.wait_for_timeout(200); await L(re.compile('^Flexiones')).click(); await pg.wait_for_timeout(300)
        await B('Añadir ejercicio').click(); await H.get_by_label('Busca un ejercicio').fill('sentadilla con salto'); await L(re.compile('^Añadir «sentadilla')).click(); await pg.wait_for_timeout(300); await H.get_by_label('Repeticiones').fill('15'); await L('Guardar',exact=True).click(); await pg.wait_for_timeout(400)
        await B('Poner un reloj').click(); await pg.wait_for_timeout(300); await L('Rondas',exact=True).click(); await L('Añadir 1 minutos de duración').click(); await S('tb4-reloj'); await L('Guardar',exact=True).click(); await pg.wait_for_timeout(900)
        x=[q for q in TB() if q['nombre']=='Rápido en casa']; ve('la nueva se guarda',len(x)==1 and [j['nombre'] for j in x[0]['bloques'][0]['ejercicios']]==['Flexiones','Sentadilla con salto'] and x[0]['bloques'][0]['reloj']=={'tipo':'rondas','min':13},x); await S('tb5-nueva')
        # 4. Rondas, con reloj
        await B('Empezar esta tabla').click(); await pg.wait_for_timeout(700); await B('Empiezo a calentar').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(400); t=await T(); ve('sale el reloj del bloque, dicho una vez',t.count('Todas las rondas que salgan, 13 minutos')==1 and await B('Bloque hecho').count()==1 and await pg.locator('.actual').count()==0,t); await S('tb6-antes')
        await B('Empezar el reloj').click(); await pg.wait_for_timeout(400); t=await T(); ve('prepárate','Prepárate' in t,t); await S('tb7-prepara')
        ahora={'t':dt.datetime.combine(HOY,dt.time(17,0))}
        async def salta(s): ahora['t']=dt.datetime.fromtimestamp(await pg.evaluate('Date.now()')/1000)+dt.timedelta(seconds=s); await pg.clock.set_system_time(ahora['t']); await pg.wait_for_timeout(500)
        ahora['t']=dt.datetime.fromtimestamp(await pg.evaluate('Date.now()')/1000); await salta(12); t=await T(); ve('cuenta atrás','Quedan' in t and '12:5' in t,t)
        for _ in range(3): await B('Ronda hecha').click()
        await B('Quitar una ronda').click(); await pg.wait_for_timeout(200); ve('lleva 2 rondas','2 rondas' in (await T()).replace('\n',' ')); await S('tb8-corre')
        await pg.reload(); await pg.wait_for_timeout(1500); t=(await T()).replace('\n',' '); ve('sobrevive a cerrar la app','2 rondas' in t and 'Quedan' in t,t)
        await B('Parar').click(); a=await pg.locator('.cuenta-atras b').inner_text(); await salta(60); ve('parado no corre',a==await pg.locator('.cuenta-atras b').inner_text() and 'Parado' in await T()); await B('Seguir').click(); await salta(900); t=(await T()); ve('acaba solo','Tiempo' in t and '13:00' in t,t); await S('tb9-fin')
        await B('Añadir una ronda').click(); await B('Bloque hecho').click(); await pg.wait_for_timeout(900); x=ult(); ve('guarda las rondas y marca todo',x['bloques'][0]['salio']=={'tipo':'rondas','n':3,'min':13} and all(j['hecho'] for j in x['bloques'][0]['ejercicios']),x['bloques']); t=await T(); ve('se ve lo que salió','3 rondas.' in t and await B('He terminado').count()==1,t)
        await B('Deshacer').click(); await pg.wait_for_timeout(700); ve('se deshace',not ult()['bloques'][0].get('salio') and not any(j.get('hecho') for j in ult()['bloques'][0]['ejercicios'])); await B('Bloque hecho').click(); await pg.wait_for_timeout(300)
        # 5. La última vez, en una repetida
        await pg.goto(U+'?v=3#/entreno/'+[e for e in E() if e['titulo']=='Circuito'][0]['id']); await pg.wait_for_timeout(1000); ve('en la ficha, las rondas','6 rondas.' in await T()); await B('Guardar en mis tablas').click(); await pg.wait_for_timeout(300); await S('tb10-guardar'); await L('Guardar',exact=True).click(); await pg.wait_for_timeout(800); ve('guardada desde la ficha',any(q['nombre']=='Circuito' and not q['bloques'][0].get('salio') for q in TB()),TB())
        await B('Repetir hoy').click(); await pg.wait_for_timeout(900); ve('repetir no arrastra las rondas',not ult()['bloques'][0].get('salio')); await B('Empiezo a calentar').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(400); ve('dice la última vez','6 rondas' in await T(),await T())
        # 6. Cambiar el reloj en marcha del entreno: superserie
        await B('Cambiar el reloj').click(); await pg.wait_for_timeout(300); await L('Superserie',exact=True).click(); await L('Quitar 1 vueltas de vueltas').click(); await L('Quitar 1 vueltas de vueltas').click(); await L('Guardar',exact=True).click(); await pg.wait_for_timeout(500); t=await T(); ve('en superserie sigue el ejercicio en grande','Superserie, 2 vueltas' in t and await pg.locator('.actual').count()==1,t); await S('tb11-super')
        await B('Empezar el reloj').click(); await B('Vuelta hecha').click(); await pg.wait_for_timeout(300); ve('descansa','Descansa. Luego, la 2 de 2' in await T()); await pg.evaluate("document.querySelector('.toast')?.style.setProperty('display','none')"); await pg.wait_for_timeout(400); await S('tb12-descansa'); await salta(95); ve('avisa de que toca','Toca otra vez' in await T(),await T()); await B('Vuelta hecha').click(); await pg.wait_for_timeout(300); ve('al acabar, el bloque entero',await B('Bloque hecho').count()==1); await B('Bloque hecho').click(); await pg.wait_for_timeout(600); ve('marcado',all(j['hecho'] for j in ult()['bloques'][0]['ejercicios']))
        # 7. El reloj suelto y sus pitidos
        await pg.goto(U+'?v=4#/entrenos/reloj'); await pg.wait_for_timeout(900); await S('tb13-suelto'); await pg.evaluate("window.pistas=[];const o=URL.createObjectURL;URL.createObjectURL=(b)=>{pistas.push(b);return o.call(URL,b)};localStorage.setItem('plan-sonido','{\"entreno\":{\"oido\":true}}');0"); await B('Empezar el reloj').click(); ahora['t']=dt.datetime.fromtimestamp(await pg.evaluate('Date.now()')/1000); await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(11200)
        # La pista: dónde suena, en segundos, y cuánto dura cada pitido
        LEE="async()=>{const l=pistas.filter(b=>b.size>60000).at(-1);if(!l)return[];const u=new Uint8Array(await l.arrayBuffer()).subarray(44),r=[];let a=-1,z=0;for(let i=0;i<u.length;i++)if(Math.abs(u[i]-128)>3){if(a<0||i-z>400){if(a>=0)r.push([a,z]);a=i}z=i}if(a>=0)r.push([a,z]);return r.map(([a,z])=>[Math.round(a/800)/10,Math.round((z-a)/800)/10])}"
        pi=await pg.evaluate(LEE); ve('tres cortos y uno largo, a su hora, y así hasta el final',len(pi)==44 and [d for _,d in pi[:4]]==[.1,.1,.1,.5] and all(abs(x-y)<.6 for (x,_),y in zip(pi,[7,8,9,10,67,68,69,70])),pi[:9]); ve('primer minuto','Minuto 1 de 10' in await T(),await T())
        await B('Quitar el sonido').click(); await salta(45); await pg.wait_for_timeout(6000); ve('callado',await pg.evaluate('navigator.mediaSession.metadata===null')); await B('Volver a cero').click(); await pg.wait_for_timeout(200); await B('Por tiempo',exact=True).click(); await B('Empezar el reloj').click(); await salta(30); await B('Acabado').click(); await pg.wait_for_timeout(300); ve('por tiempo','Lo has acabado en' in await T(),await T())
        # 8. Desde el «+» de Hoy, y quitarla
        await pg.goto(U+'?v=5#/hoy/dia'); await pg.goto(U+'?v=5#/hoy'); await pg.wait_for_timeout(1000)
        for e in [e for e in E() if e['fase']!='hecho']: pide('/_poner',{'limpia':['entrenos']}); break
        await pg.goto(U+'?v=6#/entrenos/tablas'); await pg.wait_for_timeout(900); await pg.get_by_role('link',name=re.compile('^Circuito')).click(); await pg.wait_for_timeout(400); await B('Quitar esta tabla').click(); await pg.wait_for_timeout(700); ve('se quita',not any(q['nombre']=='Circuito' for q in TB())); await B('Deshacer').click(); await pg.wait_for_timeout(700); ve('y vuelve',any(q['nombre']=='Circuito' for q in TB()))
        ve('sin errores',not err,err); print(f'OK {ok}, MAL {len(mal)}',mal); await b.close()
asyncio.run(main())
