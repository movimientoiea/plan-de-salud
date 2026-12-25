# «Tu semana, viva»: la propuesta, hoy sí, hoy no, mover un entreno, malestar, el olvido de ayer y quien lee del plan. Todo inventado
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
def dia_x(d): return next((x for x in pide('/_ver')['T']['dias'] if x['fecha']==d.isoformat()),{})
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
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png'); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=lambda: pg.locator('.hoja[open]').last; V=lambda: pide('/_ver')['T']; k=0
        async def T(): return re.sub(r'[ \xa0]+',' ',await pg.locator('main').inner_text())
        async def a(h,r='/hoy/dia',d=HOY): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h))); await pg.goto(U+f'?v={k}#{r}'); await pg.wait_for_timeout(1200); return await T()
        async def con(h,r='/hoy/dia',d=HOY,perfil=None,nivel=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas','semanas'],'perfil':{'peso_kg':80,'dias_semana':4,'sesion_min':60,'cuidado':'','turnos':None,'frente':None,'fiestas':None,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat(),**(perfil or {})}}); pide('/_sembrar',{'dietas':[DIETA],**t})
            await pg.evaluate("async(n)=>{localStorage.setItem('plan-nivel',n??9);localStorage.removeItem('plan-semana-no');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos','dietas','semanas'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}",nivel)
            return await a(h,r,d)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        AV={'si':True,'antojo':{'si':True,'h':'17:30'},'noche':{'si':True,'h':'22:00'}}; TU={'si':True}; dia_=lambda h=0: next((d for d in V()['dias'] if d['fecha']==D(h)),{}); mesa=lambda: (V()['perfil'][0]['turnos'] or {}).get('mesa')
        L=dt.date(2027,2,8); DE=lambda i: L+dt.timedelta(days=i); LU=F(L); viejos=[ent(20),ent(22)]
        pl=lambda l=LU: next((s.get('plan') for s in V()['semanas'] if s['lunes']==l),None); filas=lambda: pg.locator('.de-semana button'); G=lambda n: H().get_by_role('group',name=n)
        async def pausa(n=450): await pg.wait_for_timeout(n)
        def sem(m,t='ooooodl',l=LU,meta=None,**k):
            T_={'o':'oficina','d':'dia','n':'noche','l':'libre'}; d=[{'m':x,'t':T_[y]} for x,y in zip(m,t)]
            for i,c in k.items(): d[int(i[1])].update(c)
            return [dict(id=str(uuid.uuid4()),lunes=l,plan={'meta':meta if meta is not None else sum(x>0 for x in m),'base':m,'d':d})]
        en=lambda i,**k: {**ent(0,**k),'fecha':F(DE(i))}; tu=dict(perfil={'turnos':TU})
        # 1. La propuesta, y retocarla
        t=await con(10,d=L,entrenos=viejos,**tu); ve('la ofrece en Hoy','Tu semana, lista' in t and 'Cuatro entrenos' in t,t[:1500]); ve('sin aceptar, Hoy sigue como siempre','Foto de la tabla' in t and await pg.locator('.semanita').count()==0); await S('p1-hoy')
        await B('Ver mi semana').click(); await pausa(); t=await T(); ve('siete días, con sus turnos',await filas().count()==7 and t.count('Oficina')==5 and t.count('Libre')==2 and t.count('60 min')==4 and 'Así está bien: 4 entrenos' in t,t); await S('p2-propuesta')
        await filas().nth(2).click(); await pausa(); await G('Turno').get_by_role('button',name='Sala de noche').click(); await pausa(700); await H().get_by_role('button',name='Listo').click(); await pausa(); t=await T(); ve('el turno nuevo la recoloca','Sala de noche' in t and 'Sales de noche y oficina' in t and t.count(' min')==4,t)
        await filas().nth(5).click(); await pausa(); await G('Turno').get_by_role('button',name='Sala de día').click(); await pausa(600); await G('Planes').get_by_role('button',name='Cena fuera').click(); await pausa(600); ve('sin entreno en día de sala',await G('Entreno, en minutos').get_by_role('button',name='No',exact=True).get_attribute('aria-pressed')=='true'); ve('la cena no va a la compra','Esa cena no entra en la compra' in await H().inner_text())
        for n in ('Copas','Comida fuera'): await G('Planes').get_by_role('button',name=n).click(); await pausa(600)
        p=lambda n: G('Planes').get_by_role('button',name=n).get_attribute('aria-pressed'); ve('comida, cena y copas a la vez',[await p(n) for n in ('Nada','Comida fuera','Cena fuera','Copas')]==['false','true','true','true'] and pl()['d'][5]['s']==['comida','cena','copas'] and 'Esa comida y esa cena no entran' in await H().inner_text(),pl()); await S('p3-dia')
        await G('Planes').get_by_role('button',name='Nada').click(); await pausa(600); ve('«Nada» las quita todas',await p('Nada')=='true' and not pl()['d'][5].get('s'),pl())
        for n in ('Cena fuera','Copas'): await G('Planes').get_by_role('button',name=n).click(); await pausa(600)
        await H().get_by_role('button',name='Listo').click(); await pausa()
        await filas().nth(0).click(); await pausa(); await G('Entreno, en minutos').get_by_role('button',name='45').click(); await pausa(700); g=[x.get('m') for x in pl()['d']]; ve('tocar los minutos fija los demás',g[0]==45 and sum(x>0 for x in g)==4 and pl().get('meta') is None,pl()); await H().get_by_role('button',name='Listo').click(); await pausa()
        await B('Así está bien: 4 entrenos').click(); await pausa(900); await pg.evaluate("location.hash='/hoy/dia'"); await pg.wait_for_timeout(300); t=await T(); g=pl(); ve('aceptada',g['meta']==4 and len(g['base'])==7 and all(x.get('t') for x in g['d']) and g['d'][5]['s']==['cena','copas'],g); ve('Hoy lo sabe',await pg.locator('.semanita').count()==1 and 'Hoy entrenas' in t and '¿Cuánto tiempo tienes?' in t and 'una serie menos' in t and '0 de 4 entrenos' in t,t); ve('y es muy corto',len(json.dumps(g))<700,len(json.dumps(g))); await S('p4-hoy')
        ve('un solo rojo',await pg.locator('main .boton.lleno').count()==1); ve('el turno se pone solo cada día',(t:=await a(10,d=DE(2))) and 'Noche de sala' in t or 'Sala de noche' in t,t[:300])
        t=await a(10,'/comida/mesa',L); ve('la mesa lee los mismos turnos','Sala de noche' in t.replace('sala de noche','Sala de noche') and 'Cena, fuera' in t,t)
        # 2. Hoy no
        S1=dict(semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0)],**tu); t=await con(17,d=DE(1),**S1); await pg.get_by_role('group',name='Minutos de hoy').get_by_role('button',name='30').click(); await pausa(700); ve('con 30 minutos cambia lo que haces','Un empuje, un tirón y una pierna' in await T() and pl()['d'][1]['m']==30)
        await S('p5a-hoy'); await B('Hoy no entreno').click(); await pausa(); u=await H().inner_text(); ve('propone el mejor hueco','El mejor hueco es el miércoles' in u and 'Dejarlo pasar' in u and '3 de 4' in u,u); await S('p5-hoy-no'); await G('Qué ha pasado').get_by_role('button',name='Sin tiempo').click(); await pausa(200); ve('con 30 puestos no ofrece 30','¿Y 30' not in await H().inner_text()); await B('Pasarlo al miércoles').click(); await pausa(800); t=await T(); g=pl(); ve('pasado, sin perder nada','Lo tienes el miércoles' in t and '1 de 4' in t and g['d'][1]['e']=='no' and g['d'][1]['p']=='tiempo' and g['d'][2]['m']==30 and g['meta']==4,[t,g]); await S('p6-pasado')
        await B('Deshacer').click(); await pausa(800); ve('y se deshace',pl()['d'][1].get('e') is None and not pl()['d'][2].get('m') and '¿Cuánto tiempo tienes?' in await T(),pl())
        t=await con(17,d=DE(1),**S1); await B('Hoy no entreno').click(); await pausa(); await G('Qué ha pasado').get_by_role('button',name='Sin tiempo').click(); await pausa(200); await H().get_by_role('button',name='¿Y 30 minutos?').click(); await pausa(700); ve('o 30 minutos, y cuenta igual',pl()['d'][1]['m']==30 and 'Hoy entrenas' in await T())
        await B('Hoy no entreno').click(); await pausa(); await G('Qué ha pasado').get_by_role('button',name='Cansado').click(); await pausa(200); await H().get_by_role('button',name=re.compile('^Dejarlo pasar')).click(); await pausa(700); t=await a(17,'/hoy/semana',DE(1)); ve('por cansancio el objetivo no baja','1 de 4 hecho' in t,t)
        t=await con(17,d=DE(1),**S1); await B('Hoy no entreno').click(); await pausa(); await G('Qué ha pasado').get_by_role('button',name='Me duele algo').click(); await pausa(200); u=await H().inner_text(); ve('si duele, ni lo mueve ni lo cuenta','no lo muevo' in u and 'baja a 3' in u and 'médico' in u and 'Pasarlo' not in u,u); await S('p7-duele'); await B('Vale, hoy descanso').click(); await pausa(800); t=await T(); ve('baja el objetivo','1 de 3' in t and dia_x(DE(1))['ajuste']['molesta']=='duele' and '¿Cómo va lo que te dolía' not in t,t)
        t=await a(9,d=DE(2)); ve('y al día siguiente pregunta','¿Cómo va lo que te dolía?' in t,t); t=await a(9,'/hoy/semana',DE(2)); ve('lo dice en la semana','1 de 3 hecho' in t and 'no cuenta en contra' in t,t)
        # 3. Malo
        t=await con(17,d=DE(1),**S1); await B('Ha cambiado algo hoy').click(); await pausa(); await B(re.compile('^Estoy malo')).click(); await pausa(800); t=await T(); ve('malo: descanso, sin paseos','Hoy, a descansar' in t and 'Cuídate' in t and '1 de 3' in t and 'Un paso' not in t,t); await S('p8-malo'); t=await a(17,d=DE(3)); ve('sigue hasta que lo diga, y baja otro','¿Cómo sigues?' in t and '1 de 2' in t,t); await B('Ya estoy bien').click(); await pausa(800); t=await T(); ve('bien: sin entreno puesto','Apuntado: hoy no' in t and '1 de 2' in t,t); t=await a(17,'/hoy/semana',DE(6)); ve('y el domingo vuelve a tocar','60 min' in t and '1 de 2' in t,t)
        # 4. Hoy sí
        t=await con(17,d=DE(2),semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0),en(1)],**tu); ve('no tocaba','Hoy no tocaba entrenar' in t and 'Foto de la tabla' not in t,t); await B('Hoy sí entreno').click(); await pausa(); u=await H().inner_text(); ve('adelantar o sumar','Adelanto el del jueves' in u and 'Es uno más' in u,u); await S('p9-si'); await H().get_by_role('button',name=re.compile('^Adelanto el del jueves')).click(); await pausa(800); g=pl(); ve('adelantado',g['d'][2]['m']==60 and g['d'][3]['m']==0 and 'Hoy entrenas' in await T(),g)
        t=await con(17,d=DE(2),semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0),en(1),en(2)],**tu); ve('hecho sin que tocara: lo pregunta','Hoy no tocaba, y lo has hecho' in t,t); await B('Decirlo').click(); await pausa(); await H().get_by_role('button',name=re.compile('^Es uno más')).click(); await pausa(800); t=await T(); ve('de regalo','no tocaba' not in t and '3 de 4' in t and pl()['d'][3]['m']==60,t)
        # 5. Ayer
        t=await con(9,d=DE(2),dias=[{**dia(),'fecha':F(DE(2)),**TOQUES}],**S1); ve('ayer sin apuntar: pregunta','¿Entrenaste ayer?' in t and 'Tenías 60 minutos' in t,t); await S('p10-ayer'); await pg.get_by_role('button',name='No',exact=True).click(); await pausa(); u=await H().inner_text(); ve('no: otro hueco, hoy incluido','El martes no fue' in u and 'hoy' in u and 'Estaba malo' in u,u); await H().get_by_role('button',name='Lo hago hoy').click(); await pausa(800); t=await T(); ve('pasado a hoy','Hoy entrenas' in t and '¿Entrenaste ayer?' not in t,t)
        t=await con(9,d=DE(2),**S1); await pg.get_by_role('button',name='Sí',exact=True).click(); await pausa(900); u=pg.url; e=next(x for x in V()['entrenos'] if x['fecha']==F(DE(1))); n=await pg.locator('main input[inputmode=numeric]').evaluate_all('l=>l.map(x=>+x.value)'); ve('sí: a cerrarlo, con lo previsto','/cerrar' in u and sum(n[:2])==60,[u,n])
        # 6. Los demás leen de aquí
        t=await con(17,d=DE(1),dias=[{**dia(),'fecha':F(DE(1)),**TOQUES,'pasos':2500}],**S1); ve('si vas a entrenar, no pide andar por pasos','Hoy entrenas' in t and 'Un paso' not in t,t); t=await con(17,d=DE(2),dias=[{**dia(),'fecha':F(DE(2)),**TOQUES,'pasos':2500}],semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0),en(1)],**tu); ve('si no toca, sí','Un paso y listo' in t,t)
        t=await con(12,d=DE(4),semanas=sem([60,60,0,60,0,0,0],_4={'s':'cena'}),entrenos=viejos+[en(0),en(1),en(3)],**tu); ve('hecha: semana hecha y la salida','Hoy tienes cena fuera' in t and '3 de 3' in t,t); await B('Me voy a salir').click(); await pausa(); ve('la salida ya viene puesta',await G('Qué plan tienes').get_by_role('button',name='Cena fuera').get_attribute('aria-pressed')=='true'); await H().get_by_role('button',name='Al final no salgo').click(); await pausa(700); ve('y si no sale, se quita del plan',not pl()['d'][4].get('s'),pl())
        t=await a(12,'/progreso/entreno',DE(4)); ve('el objetivo, el de esa semana','tres días' in t,t); t=await a(12,'/progreso/semana',DE(4)); ve('y en tu semana','de 3' in t,t)
        FI={'si':True,'nombre':'Fiesta','desde':F(DE(3)),'hasta':F(DE(5)),'dias':{F(DE(4)):'cena'}}; t=await con(12,'/hoy/semana',DE(1),semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0)],perfil={'turnos':TU,'fiestas':FI}); ve('la fiesta sale en la semana','con tus dos caprichos' in t,t)
        t=await con(12,'/hoy/semana',DE(1),entrenos=viejos); ve('sin turnos también vale','Oficina' not in t and 'Así está bien: 4 entrenos' in t and 'con tus turnos' not in t,t)
        # 7. El domingo
        t=await con(17,d=DE(6),semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0),en(1),en(3),en(6)],**tu); ve('el domingo por la tarde, la que viene','La semana que viene, lista' in t,t); await B('Ver mi semana').click(); await pausa(); t=await T(); ve('se abre en la que viene','La que viene' in t and 'lunes 15' in t.lower(),t); await B(re.compile('^Así está bien')).click(); await pausa(800); g=pl(F(DE(7))); ve('aceptada sin tocar esta',g['meta']==4 and pl()['meta']==4,g); ve('por la mañana, aún no','La semana que viene' not in await con(10,d=DE(6),semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos,**tu)); 
        t=await con(17,d=DE(1),entrenos=viejos,**tu); await B('Esta vez no').click(); await pausa(300); ve('se puede decir que no','Tu semana, lista' not in await T())
        ve('sin errores',not err,err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
