# La foto del cuadrante de turnos: se lee, se corrige y solo cuenta al decir que está bien. Todo inventado, y la IA, de mentira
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
        async def a(h,r='/hoy',d=HOY): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h))); await pg.goto(U+f'?v={k}#{r}'); await pg.wait_for_timeout(1200); return await T()
        async def con(h,r='/hoy',d=HOY,perfil=None,nivel=None,**t):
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
        # 3. El cuadrante
        FO=str(Path('pruebas/pizarra.jpg').resolve()); CU=dict(filas=[],mes='2027-02',noches=[3,14,18,25],dias=[11,20],libres=[],dudas=None)
        async def foto(): await pg.locator('main input[type=file]').first.set_input_files(FO); await pausa(1800); return re.sub(r'[ \xa0]+',' ',await T())
        ia(cuadrante=CU); t=await con(17,'/hoy/cuadrante',DE(1),**S1); ve('dice que no se guarda','no se guarda' in t and 'compañeros' in t,t); n0=len(pide('/_ver').get('fotos',[]) or []); t=await foto(); ve('lo enseña antes','cuatro noches y dos días de sala' in t and '¿Está bien?' in t and 'Febrero' in t and '3, 14, 18 y 25' in t,t); ve('sin guardar nada',d(3)['t']=='oficina' and len(pide('/_ver').get('fotos',[]) or [])==n0); await S('c3-cuadrante'); v=vis()[-1]; ve('una foto, y bien pedida',v['que']=='cuadrante' and v['imagenes']==1 and not v['mal'],v)
        ve('lo pasado no se toca',await pg.get_by_role('button',name=re.compile('^Miércoles 3')).is_disabled()); await pg.get_by_role('button',name=re.compile('^Domingo 14')).click(); await pausa(); await G('Turno de ese día').get_by_role('button',name='Libre').click(); await pausa(); t=await T(); ve('se corrige un día','tres noches' in t and '3, 18 y 25' in t,t)
        await B('Está bien',exact=True).click(); await pausa(1500); t=await T(); L2=F(L+dt.timedelta(days=7)); L3=F(L+dt.timedelta(days=14)); ve('puestos en sus semanas',d(3)['t']=='dia' and d(3,L2)['t']=='noche' and d(5,L2)['t']=='dia' and d(3,L3)['t']=='noche' and d(2,LU).get('t')=='oficina',V()['semanas']); ve('no mueve lo aceptado, y avisa',d(3)['m']==60 and 'tienes sala y entreno' in await pg.locator('.toast').inner_text()); ve('la semana que viene sigue sin aceptar',pl(L2).get('meta') is None)
        await B('Deshacer').click(); await pausa(1500); ve('se deshace entero',d(3)['t']=='oficina' and d(3,L2).get('t') is None,V()['semanas'])
        ia(cuadrante={**CU,'noches':[],'dias':[],'filas':['Persona A','Persona B']}); t=await a(17,'/hoy/cuadrante',DE(1)); t=await foto(); ve('varias filas: pregunta cuál','¿Cuál es tu fila?' in t and 'Persona B' in t,t); await S('c4-filas'); ia(cuadrante=CU); await B('Persona B').click(); await pausa(1600); ve('y lee esa','Su fila es: <nombre>Persona B' in vis()[-1]['texto'] and 'cuatro noches' in await T(),vis()[-1])
        ia(cuadrante={**CU,'mes':None}); t=await a(17,'/hoy/cuadrante',DE(1)); t=await foto(); ve('sin mes, lo dice','No he visto de qué mes es' in t,t); await B('El mes siguiente').click(); await pausa(); t=await T(); ve('y se cambia','Marzo' in t and '3, 14, 18 y 25' in t and 'No he visto' not in t,t)
        ia(ia='no_se_lee'); t=await a(17,'/hoy/cuadrante',DE(1)); t=await foto(); ve('si no es un cuadrante, lo dice','no veo ningún cuadrante' in t,t); ia(ia='bien')
        await B('Ponerlo yo, día a día').click(); await pausa(); await pg.get_by_role('button',name=re.compile('^Viernes 19')).click(); await pausa(); await G('Turno de ese día').get_by_role('button',name='Sala de noche').click(); await pausa(); await B('Guardar mis turnos').click(); await pausa(1200); ve('a mano, sin IA',d(4,L2)['t']=='noche',pl(L2))
        t=await con(17,'/hoy/cuadrante',DE(1),semanas=[],entrenos=viejos); ia(cuadrante=CU); await foto(); await B('Está bien',exact=True).click(); await pausa(1400); ve('enciende los turnos si no estaban',(V()['perfil'][0]['turnos'] or {}).get('si') is True)
        await cx.set_offline(True); await pg.evaluate("location.hash='#/hoy/cuadrante'"); await pausa(500); t=await foto(); ve('sin cobertura, lo dice','Sin cobertura' in t,t); await cx.set_offline(False)
        ve('nada se queda guardado','cuadrante' not in json.dumps(V()['semanas'])); ve('se apunta el gasto','cuadrante' in {x['tarea'] for x in V()['gasto_ia']})
        print('ERRORES',err); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
