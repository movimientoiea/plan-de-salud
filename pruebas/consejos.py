# Lo que dicen las reglas: al mirar una dieta, tras entrenar y el domingo, y el freno de la IA. Todo inventado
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
MAGRA=dict(id=str(uuid.uuid4()),nombre='Con lagunas',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','dias':[0,1,2,3,4,5,6],'comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':None,'alimentos':[{'gr':200,'n':'Salmón'},{'gr':200,'n':'Patata'},{'gr':10,'n':'Aceite de oliva'}]}]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':None,'alimentos':[{'gr':240,'n':'Huevo'},{'gr':200,'n':'Calabacín'},{'gr':100,'n':'Arroz blanco'}]}]}]}])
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
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',permissions=['clipboard-read','clipboard-write'],timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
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
        # 1. Una dieta con lagunas: tres avisos, las preguntas y en qué se basa
        await con('comida',dietas=[MAGRA],q={'objetivo':'Perder grasa y ganar músculo','altura_cm':178,'sexo':'h','nacimiento':'1990-01-01'}); await a(f"comida/dieta/{MAGRA['id']}"); await pg.wait_for_selector('.veo'); V1=pg.locator('.veo'); t=T(await V1.locator('.consejos').first.inner_text()); await S('co1-dieta')
        ve('cómo la veo, tres como mucho', await V1.locator('.consejos').first.locator('li').count()==3 and 'Pregúntale:' in t, t); ve('sin decir que la cambia', 'La dieta la manda tu nutricionista' in T(await V1.inner_text()))
        await B(re.compile('^Copiar las')).click(); await pg.wait_for_timeout(300); c=await pg.evaluate('navigator.clipboard.readText()'); ve('las preguntas, para pegar', c.count('?')>=4 and c.startswith('- '), c); ve('sin nada suyo', 'Alex' not in c and '82' not in c, c)
        await B('Ver todo y en qué me baso').click(); await pg.wait_for_timeout(300); t=T(await H.inner_text()); await S('co2-todo'); ve('todo y las fuentes', 'En qué me baso' in t and await H.locator('a[href^=https]').count()>=2 and await H.locator('.consejos li').count()>3, t[-600:]); await H.get_by_role('button',name='Cerrar').click()
        ve('la dieta sigue igual', V()['dietas'][0]['menus']==MAGRA['menus'])
        await con('comida',dietas=[{**MAGRA,'creado':F(D(60))+'T10:00:00Z'}]); await a(f"comida/dieta/{MAGRA['id']}"); await pg.wait_for_selector('.veo'); ve('la que ya conoces, en una línea', await pg.locator('.veo .consejos').count()==0); await B(re.compile('^Cómo la veo')).click(); await pg.wait_for_timeout(300); await S('co6-corta'); ve('y a un toque, entera', await H.locator('.consejos li').count()>3 and await H.get_by_role('button',name=re.compile('^Copiar')).count()==1); await H.get_by_role('button',name='Cerrar').click()
        # 2. Tras entrenar, sin IA: las reglas aconsejan igual
        await con('entrenos',dietas=[DIETA],entrenos=ENT); u=ENT[-1]['id']; await a(f'entreno/{u}'); await pg.wait_for_selector('.veo'); t=T(await pg.locator('.veo').inner_text()); await S('co3-entreno'); ve('lo que yo miraría', 'Lo que yo miraría' in t and 'Copiar' not in t and 'Pregúntale' not in t, t)
        # 3. Pasado el 85 % del tope: lo dice, sin botón de repetir, y siguen las reglas
        pide('/_sembrar',{'gasto_ia':[dict(tarea='leer',modelo='claude-opus-5-6',entrada=1,salida=1,usd=18.0,creado=F(HOY)+'T10:00:00Z')]}); pide('/_poner',per(tope_ia_usd=20)); await a(f'entreno/{u}'); await B('Analizar este entreno').click(); await pg.wait_for_selector('text=lo guardo para leer tus fotos'); await S('co4-reserva'); ve('sin repetir en balde', await B('Volver a intentarlo').count()==0); ve('y las reglas siguen', await pg.locator('.veo').count()==1)
        # 4. El domingo, antes del informe
        dd=[dia(n,comidas={k:HE(300) for k in ('Desayuno','Comida','Merienda','Cena')},sueno=5.4,pasos=4000) for n in range(0,34)]
        await con('entrenos',dietas=[DIETA],dias=dd,entrenos=ENT); await a('progreso/semana',h=19); await pg.wait_for_timeout(600); t=await TT(); await S('co5-domingo'); ve('el domingo, sin gastar', 'Lo que yo miraría' in t and 'Duermes poco' in t, t[-1500:])
        # 5. La semana de otro mes no lleva consejos de hoy
        await a('progreso/semana/'+F(LU-dt.timedelta(days=21))); await pg.wait_for_timeout(500); ve('las viejas, sin consejo', await pg.locator('.veo').count()==0)
        ve('sin errores',not err,err[:3]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
