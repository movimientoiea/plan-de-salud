# «+» en todas las secciones y el antojo en dos toques. Todo inventado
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
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat()
HOY=DOM=dt.date(2026,11,22); D=lambda n: HOY-dt.timedelta(days=n); LU=HOY-dt.timedelta(days=HOY.weekday())
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
op=lambda k,t: {'kcal':k,'alimentos':al(t)}
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Desayuno','hora':'08:30','nota':'','opciones':[op(320,'60|Pan integral,120|Huevo,10|Aceite de oliva')]},
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(700,'200|Salmón,200|Patata,10|Aceite de oliva'),op(650,'150|Pechuga de pollo,100|Garbanzos cocidos,150|Tomate'),op(640,'180|Ternera magra,60|Arroz integral (crudo)')]},
 {'nombre':'Merienda','hora':'18:00','nota':'','opciones':[op(200,'120|Yogur +proteínas natural,150|Plátano')]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[op(500,'200|Merluza,200|Calabacín'),op(480,'120|Huevo,200|Calabacín')]}]}])
def dia(n=0,**k): return {**dict(id=str(uuid.uuid4()),fecha=F(D(n)),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
HE=lambda k: {'hecha':True,'op':0,'n':{'kcal':k,'p':25,'h':30,'g':12}}
def ent(n,titulo,*ejs): return dict(id=str(uuid.uuid4()),fecha=F(D(n)),fase='hecho',titulo=titulo,tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'k':str(i),'nombre':a,'series':4,'reps':'10','kg':kg,'musculos':['espalda'],'hecho':True} for i,(a,kg) in enumerate(ejs)]}],calentamiento_min=10,tabla_min=50,esfuerzo=7,peso_kg=80,kcal=300,leida=True,tiene_foto=False)
ENT=[ent(56-7*i,'Pecho y espalda' if i%2 else 'Cuerpo entero',('Press banca',[40,40,42.5,45,45,50,47.5,48][i]),('Remo con barra',30),('Burpees',None),(['Prensa inclinada a una pierna','Jalón al pecho','Curl con mancuernas','Plancha lateral'][i%4],[90,45,10,None][i%4])) for i in range(8)]
COMPRA={'l':[{'t':'Café','c':1},{'t':'Papel de cocina y servilletas'},{'t':'Fresas','y':F(HOY)}],'casa':['aceite de oliva']}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png'); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0; T=lambda t: re.sub(r'\s+',' ',t.replace('\xa0',' '))
        per=lambda **q: {'perfil':{'compra':None,'turnos':None,'fiestas':None,'frente':None,'cuidado':'','dias_semana':3,**q,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}
        async def con(r,h=14,q=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas']}); pide('/_poner',per(**(q or {}))); pide('/_sembrar',t); await pg.evaluate("async()=>{localStorage.removeItem('plan-cogido');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}"); return await a(r,h)
        async def a(r,h=14,dia=0): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(HOY+dt.timedelta(days=dia),dt.time(h))); await pg.goto(U+f'?v={k}#/{r}'); await pg.wait_for_timeout(1500); return await TT()
        async def TT(): return T(await pg.locator('main').inner_text())
        HE1=pg.get_by_role('button',name='Hecha',exact=True)
        V=lambda: pide('/_ver')['T']; H=pg.locator('dialog[open]'); h1=lambda: pg.locator('h1').inner_text(); dia_=lambda: next((x for x in V()['dias'] if x['fecha']==F(HOY)),{'comidas':{}}); C=lambda: V()['perfil'][0].get('compra') or {'l':[],'casa':[]}
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                if f(): return True
                await pg.wait_for_timeout(200)
            return False
        hecha=lambda n: bool(dia_()['comidas'].get(n,{}).get('hecha'))
        MAS=lambda: B('Apuntar algo'); base=dict(dietas=[DIETA],dias=[dia(comidas={'Desayuno':HE(320),'Comida':HE(700)})],entrenos=ENT); ANT=lambda: dia_().get('antojos') or []
        # 1. Está en las cinco secciones y en ninguna otra
        for r in ('hoy','entrenos','comida','progreso','yo'): await con(r,17,**base); await S('m0-'+r); ve(f'«+» en {r}', await MAS().count()==1); c=await MAS().bounding_box(); ve(f'y mide lo que un dedo en {r}', c and c['width']>=56 and c['height']>=56, c)
        for r in ('comida/compra','comida/dietas','progreso/cuerpo','yo/avisos','entrenos/tablas'): await a(r,17); ve(f'no estorba en {r}', await MAS().count()==0)
        # 2. Dos toques: «+» y lo que te pide el cuerpo
        for r in ('entrenos','comida','progreso','yo','hoy'):
            await a(r,17); await MAS().click(); await H.get_by_role('button',name='Dulce').click(); await pg.wait_for_timeout(300); t=T(await H.inner_text()); ve(f'la salida, en dos toques desde {r}', await H.count()==1 and 'Adelanta la merienda' in t and await H.get_by_role('button',name='Dulce').get_attribute('aria-pressed')=='true', t[:300]); ve(f'sin salir de {r}', pg.url.endswith('#/'+r), pg.url)
            if r=='progreso': await S('m2-salida')
            await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(250); ve(f'mirar no apunta nada en {r}', ANT()==[], ANT())
        await a('yo',17); await MAS().click(); await S('m1-mas'); await H.get_by_role('button',name='Salado').click(); await pg.wait_for_timeout(200); await H.get_by_role('button',name='Me aburro').click(); ve('se puede cambiar dentro','no es hambre' in await H.inner_text()); await H.get_by_role('button',name='Dame 15 minutos').click(); ve('corre el cuarto de hora', await hasta(lambda: len(ANT())==1 and ANT()[0]['que']=='aburrido'), ANT()); ve('y sigues donde estabas', pg.url.endswith('#/yo') and await H.count()==0)
        await con('progreso',17,**base); await MAS().click(); await H.get_by_role('button',name='Dulce').click(); await H.get_by_role('button',name=re.compile('^Me la tomo')).click(); ve('la merienda, hecha desde Progreso', await hasta(lambda: hecha('Merienda') and ANT()[0]['fin']=='plan'), dia_())
        await con('entrenos',17,**base); await MAS().click(); await H.get_by_role('button',name='Dulce').click(); await H.get_by_role('button',name='Ya he comido algo').click(); await pg.wait_for_timeout(300); ve('si ya has comido, se apunta ahí mismo', await H.get_by_role('heading',name='Me he salido del plan').count()==1)
        # 3. Lo demás se abre en Hoy, y al cerrar no se vuelve a abrir solo
        for n,x in (('Un entreno, escrito o dictado','Escribe o dicta tu tabla'),('Un deporte',''),('Salir a andar','Salir a andar'),('Me voy a salir','Me voy a salir'),('Peso y medidas','Tus medidas')):
            await a('yo',17); await MAS().click(); await H.get_by_role('button',name=n).click(); await pg.wait_for_timeout(600); ve(f'{n}: se abre', await H.count()==1 and (not x or await H.get_attribute('aria-label')==x), pg.url); await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(400); ve(f'{n}: se cierra', await H.count()==0 and pg.url.endswith('#/hoy'), pg.url)
        await a('entrenos',17); await MAS().click(); await H.get_by_role('button',name='Un entreno, escrito o dictado').click(); await pg.wait_for_timeout(500); await H.locator('textarea').fill('Sentadilla 4x10 con 40 kg'); await H.locator('form button[type=submit]').first.click(); await pg.wait_for_timeout(900); ve('escribir un entreno lleva al entreno, no a Hoy', '#/entreno/' in pg.url, pg.url)
        # 4. En Comida no te ofrece ir a Comida; sin dieta, no hay antojo
        await con('comida',17,**base); await MAS().click(); t=await H.inner_text(); ve('en Comida, sin «Lo que voy a comer»','Lo que voy a comer' not in t and 'Peso y medidas' in t, t); await H.get_by_role('button',name='Cerrar').click()
        await con('progreso',17,entrenos=ENT); await MAS().click(); t=await H.inner_text(); ve('sin dieta, sin antojo','antojo' not in t.lower() and 'Foto de la tabla' in t, t)
        # 5. Al final de la página no tapa nada, y con el teclado tampoco
        for r in ('yo','entrenos','comida'):
            await con(r,17,**base); await pg.evaluate('scrollTo(0,document.body.scrollHeight)'); await pg.wait_for_timeout(300); x=await pg.evaluate("()=>{const f=document.querySelector('.flota').getBoundingClientRect(),l=[...document.querySelector('main').children].filter(e=>e.getBoundingClientRect().height&&getComputedStyle(e).position!=='absolute').at(-1).getBoundingClientRect();return [l.bottom,f.top]}"); ve(f'al final de {r} no tapa', x[0]<=x[1]+1, x)
        t=await con('entrenos/ejercicios'); ve('sin entrenos, lo explica','primer entreno' in t,t)
        ve('sin errores',not err,err[:3]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
