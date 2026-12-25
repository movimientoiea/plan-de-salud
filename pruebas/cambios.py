# «Ha cambiado algo hoy»: cada imprevisto, tocando o dictado, y varias salidas el mismo día. Todo inventado, y la IA, de mentira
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
        ia=lambda **m: pide('/_modo',m); nada=dict(turnos=[],salidas=[],entrenos=[],dormido=None,malo=False,duele=False,duda=None); vis=lambda: [x for x in pide('/_ver')['visto'] if x['que'] in ('imprevisto','cuadrante')]
        async def abre(): await B('Ha cambiado algo hoy').click(); await pausa()
        async def dicta(t,**r):
            ia(imprevisto={**nada,**r}); await abre(); await B('Mejor te lo dicto').click(); await pausa(200); await pg.get_by_label('¿Qué ha pasado?').fill(t); await B('Enviar').click(); await pausa(1300); return re.sub(r'[ \xa0]+',' ',await H().inner_text())
        d=lambda i,l=LU: ((pl(l) or {}).get('d') or [{}]*7)[i]
        S1=dict(semanas=sem([60,60,0,60,0,0,60]),entrenos=viejos+[en(0)],**tu)
        # 1. Tocando
        t=await con(17,d=DE(1),**S1); await abre(); u=await H().inner_text(); ve('una sola hoja con todo',all(x in u for x in ['¿Qué ha cambiado?','El entreno','El turno','La comida','La noche','Estoy malo','Mejor te lo dicto']),u); await S('c1-hoja')
        await H().get_by_role('button',name=re.compile('^El entreno')).click(); await pausa(200); await G('Cuánto tiempo tienes').get_by_role('button',name='45').click(); await pausa(700); ve('más corto',d(1)['m']==45); await B('Deshacer').click(); await pausa(700); ve('y se deshace',d(1)['m']==60)
        await abre(); await H().get_by_role('button',name=re.compile('^El entreno')).click(); await pausa(200); await B('Hoy no entreno').last.click(); await pausa(300); ve('o ninguno, con su hueco','El mejor hueco es el' in await H().inner_text()); await B('Cerrar').click(); await pausa()
        await abre(); await H().get_by_role('button',name=re.compile('^El turno')).click(); await pausa(200); await G('Turno de hoy').get_by_role('button',name='Sala de día').click(); await pausa(700); u=await H().inner_text(); ve('sala de día con entreno: ofrece pasarlo','con la sala es mucho' in u and 'Pasar el entreno a otro día' in u,u); ve('el turno queda en el día',dia_(-0) is not None and next(x for x in V()['dias'] if x['fecha']==F(DE(1)))['turno']=='dia'); await B('Pasar el entreno a otro día').click(); await pausa(300); ve('y lo pasa','El mejor hueco es el' in await H().inner_text()); await B('Cerrar').click(); await pausa()
        t=await con(17,d=DE(1),**S1); await abre(); await H().get_by_role('button',name=re.compile('^La comida')).click(); await pausa(200); await H().get_by_role('button',name=re.compile('^No llego')).click(); await pausa(200); u=await H().inner_text(); ve('tarde: ni saltársela ni recortar','entera y sin saltártela' in u,u); await B('Vale').click(); await pausa()
        await abre(); await H().get_by_role('button',name=re.compile('^La comida')).click(); await pausa(200); await H().get_by_role('button',name=re.compile('^Como o ceno fuera')).click(); await pausa(500); ve('fuera: abre Me voy a salir','Me voy a salir' in await H().inner_text()); await B('Cerrar').click(); await pausa()
        await abre(); await H().get_by_role('button',name=re.compile('^La noche')).click(); await pausa(200); await G('Horas dormidas').get_by_role('button',name='4').click(); await pausa(600); u=await H().inner_text(); ve('dormido poco: más corto y sin subir kilos','sin subir kilos' in u and 'Entreno más corto' in u,u); await H().get_by_role('button',name=re.compile('^Entreno más corto')).click(); await pausa(700); x=next(x for x in V()['dias'] if x['fecha']==F(DE(1))); ve('queda apuntado',x['sueno']==4 and d(1)['m']==45)
        await abre(); await H().get_by_role('button',name=re.compile('^Estoy malo')).click(); await pausa(700); ve('malo','Hoy, a descansar' in await T()); await B('Deshacer').click(); await pausa(700); ve('malo, deshecho','Hoy, a descansar' not in await T())
        # 2. Dictado
        t=await con(17,d=DE(1),**S1); antes=json.dumps(pl()); u=await dicta('Hoy doblo turno y no me da tiempo a entrenar',turnos=[{'dia':F(DE(1)),'turno':'noche'}],entrenos=[{'dia':F(DE(1)),'hace':'no','minutos':None,'a':None,'motivo':'tiempo'}])
        ve('dice todo lo que cambia','Esto cambia' in u and '«Hoy doblo turno' in u and 'Hoy, sala de noche' in u and 'Del martes al' in u and 'en táper' in u and 'siesta' in u,u); ve('y no guarda nada sin el sí',json.dumps(pl())==antes); await S('c2-dictado')
        v=vis()[-1]; ve('a la IA va solo lo justo',not v['mal'] and 'entreno de 60 minutos' in v['texto'] and '(hoy)' in v['texto'] and '80' not in v['texto'] and 'Salm' not in v['texto'],v)
        await B('Sí, cámbialo').click(); await pausa(1200); g=d(1); x=next(x for x in V()['dias'] if x['fecha']==F(DE(1))); ve('cambia turno y entreno a la vez',g['t']=='noche' and g['e']=='no' and g['p']=='tiempo' and x['turno']=='noche' and pl()['d'][(dt.date.fromisoformat(g['a'])-L).days]['m']>0,pl()); ve('el que recibe no es el día en que sale, si hay otro mejor',g['a']!=F(DE(2)),g)
        await B('Deshacer').click(); await pausa(1200); g=d(1); x=next(x for x in V()['dias'] if x['fecha']==F(DE(1))); ve('todo vuelve atrás',g.get('e') is None and g['t']=='oficina' and x['turno']!='noche',[g,x['turno']])
        t=await con(17,d=DE(1),**S1); u=await dicta('Hoy no entreno y ceno fuera',salidas=[{'dia':F(DE(1)),'que':x,'si':True} for x in ('copas','cena')],entrenos=[{'dia':F(DE(1)),'hace':'no','minutos':None,'a':F(DE(2)),'motivo':None}]); ve('el día que dice, si vale','Del martes al miércoles' in u,u); await H().get_by_role('checkbox',name=re.compile('^Entreno')).click(); await B('Sí, cámbialo').click(); await pausa(900); ve('lo que se desmarca no cambia, y las dos salidas entran',d(1)['s']==['cena','copas'] and d(1).get('e') is None,d(1))
        t=await con(17,d=DE(1),semanas=sem([60,60,0,60,0,0,60],_1={'s':'cena'}),entrenos=viejos+[en(0)],dias=[{**dia(0),"fecha":F(DE(1))}|dict(sueno=7,energia=3,estres=2,ajuste={'salida':{'que':'cena','cuanto':1,'kcal':700,'ya':0}})],**tu); ve('lo que ya estaba puesto se conserva','Hoy sales: cena fuera' in t,t); u=await dicta('Y luego copas',salidas=[{'dia':F(DE(1)),'que':'copas','si':True}]); ve('se suma a la que había','Hoy, cena fuera y copas' in u,[pl(),vis()[-1]['texto']]); await B('Sí, cámbialo').click(); await pausa(900); s=lambda: next(x for x in V()['dias'] if x['fecha']==F(DE(1)))['ajuste']['salida']; ve('y la cuenta de hoy, también',s()['kcal']==1150 and s()['que']==['cena','copas'] and 'Hoy sales: cena fuera y copas' in await T(),s())
        await B('Deshacer').click(); await pausa(900); ve('deshecho, vuelve la de antes',s()['kcal']==700 and d(1)['s'] in ('cena',['cena']),[s(),d(1)]); await dicta('Al final no ceno fuera',salidas=[{'dia':F(DE(1)),'que':'cena','si':False}]); await B('Sí, cámbialo').click(); await pausa(900); ve('y se quita',s() is None and not d(1).get('s'),[s(),d(1)])
        t=await con(17,d=DE(1),**S1); u=await dicta('Me duele el hombro',duele=True); ve('dolor: descanso y sin contar','No te cuenta en contra' in u and 'médico' in u and ' al ' not in u.split('Entreno')[1][:12],u); await B('Sí, cámbialo').click(); await pausa(900); x=next(x for x in V()['dias'] if x['fecha']==F(DE(1))); ve('baja el objetivo','de 3 ' in await T() and x['ajuste']['molesta']=='duele',x)
        t=await con(17,d=DE(1),**S1); u=await dicta('Tengo fiebre',malo=True); await B('Sí, cámbialo').click(); await pausa(900); ve('malo, dictado','Hoy, a descansar' in await T())
        t=await con(17,d=DE(1),**S1); u=await dicta('El jueves me ponen de sala de día',turnos=[{'dia':F(DE(3)),'turno':'dia'}]); ve('el turno que pisa un entreno lo mueve','El jueves, sala de día' in u and 'Del jueves al' in u,u)
        await B('Decirlo de otra manera').click(); await pausa(200); ia(imprevisto={**nada,'duda':'¿Qué día es?'}); await pg.get_by_label('¿Qué ha pasado?').fill('eso'); await B('Enviar').click(); await pausa(1200); ve('si no lo entiende, pregunta','¿Qué día es?' in await H().inner_text())
        ia(imprevisto={**nada,'turnos':[{'dia':'2027-02-01','turno':'noche'},{'dia':'2028-01-01','turno':'dia'},{'dia':'mañana','turno':'dia'}],'entrenos':[{'dia':F(DE(0)),'hace':'no','minutos':None,'a':None,'motivo':None}]}); await B('Enviar').click(); await pausa(1200); ve('fechas de fuera o ya hechas, no valen','No veo nada que cambiar' in await H().inner_text(),await H().inner_text()); await B('Cerrar').click(); await pausa()
        ia(ia='sin_saldo'); await abre(); await B('Mejor te lo dicto').click(); await pg.get_by_label('¿Qué ha pasado?').fill('hola'); await B('Enviar').click(); await pausa(1200); ve('sin crédito, lo dice','crédito' in await H().inner_text()); ia(ia='bien'); await B('Cerrar').click(); await pausa()
        t=await con(17,d=DE(1),entrenos=viejos,**tu); u=await dicta('Hoy no entreno',entrenos=[{'dia':F(DE(1)),'hace':'no','minutos':None,'a':None,'motivo':None}]); ve('también sin la semana aceptada','Del martes al' in u,u); await B('Sí, cámbialo').click(); await pausa(900); g=pl(); ve('y deja quietos los demás',g.get('meta') is None and not g['d'][1]['m'] and sum(x['m']>0 for x in g['d'])==4,g)
        ve('lo dictado no se queda guardado','doblo' not in json.dumps(V())); ve('se apunta el gasto','imprevisto' in {x['tarea'] for x in V()['gasto_ia']})
        print('ERRORES',err); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
