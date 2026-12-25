# Mejora 4: el semáforo del domingo y lo que gastas de verdad. Todo inventado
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
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); DOM=dt.date(2026,11,22); LUN=DOM-dt.timedelta(days=6); INI=DOM-dt.timedelta(days=34)
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':1100,'alimentos':al('200|Boniato,250|Lomo de cerdo')}]},{'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':900,'alimentos':al('240|Bacalao,90|Pan integral')}]}]}])
n=dict(Comida=dict(kcal=1100,p=90,h=90,g=40,falta=0),Cena=dict(kcal=900,p=80,h=70,g=30,falta=0))
def dias(faltan=(),libres=()): return [dict(id=str(uuid.uuid4()),fecha=F(INI+dt.timedelta(days=i)),menu='Todos los días',comidas={c:{'hecha':True,'op':0,'libre':i in libres and c=='Cena','n':n[c]} for c in n},extras=[],antojos=[],suplementos={}) for i in range(35) if i not in faltan]
baile=[.2,-.2,0]
def pesos(porsemana,cint=-.5,cada=(0,2,4)): return [dict(id=str(uuid.uuid4()),fecha=F(INI+dt.timedelta(days=7*s+d)),kg=round(84+porsemana*(7*s+d)/7+baile[k],2),**({'cintura':90+cint*s} if d==4 else {})) for s in range(5) for k,d in enumerate(cada)]
def entrenos(sube): return [dict(id=str(uuid.uuid4()),fecha=F(LUN+dt.timedelta(days=d)),fase='hecho',titulo='Pierna',tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'nombre':'Prensa','series':4,'reps':r,'kg':kg,'musculos':['cuádriceps']}]}],calentamiento_min=10,tabla_min=50,esfuerzo=8,peso_kg=82,kcal=300,leida=True,tiene_foto=False) for d,kg,r in ((-5,100,'10'),(2,100+sube,'10'))]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0
        async def con(d,m,e,ruta='#/progreso/semana'):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias','medidas','entrenos','dietas']}); pide('/_sembrar',{'dietas':[DIETA],'dias':d,'medidas':m,'entrenos':e}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','medidas','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1600); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        # 1. Todo a plomo: 0,3 kg menos por semana comiendo 2.000. El gasto de verdad es 2.330
        t=await con(dias(faltan=(3,11),libres=(5,)),pesos(-.3),entrenos(2.5)); h=await pg.locator('h1').inner_text(); ve('titular del domingo', h=='Bajas grasa y mantienes músculo', h); ve('las tres, a plomo', t.count('a plomo')==3 and '−0,5 cm' in t and '+2,5 kg' in t and '−0,3 kg' in t, t[:500]); await S('d1-a-plomo')
        m=re.search(r'Lo que gastas de verdad ([\d.]+) kcal al día Entre ([\d.]+) y ([\d.]+)',t); ve('dice el gasto', bool(m), t[:900])
        if m: g,lo,hi=[int(x.replace('.','')) for x in m.groups()]; print('  gasto',g,lo,hi); ve('y acierta, con su margen', abs(g-2330)<=60 and lo<2330<hi and hi-lo<=600, (g,lo,hi))
        ve('no toca la dieta', 'No cambia tu plan' in t); ve('el peso es la media', 'Tu media, frente a la semana anterior' in t)
        # 2. Pocos datos: no se inventa nada
        t=await con(dias(faltan=range(0,30,2)),pesos(-.3),entrenos(2.5)); ve('faltan días de comida: no lo sabe', 'Todavía no lo sé' in t and 'kcal al día' not in t, t[:700]); await S('d2-no-lo-se')
        t=await con(dias(),pesos(-.3)[-4:],entrenos(2.5)); ve('pocas pesadas: no lo sabe', 'Todavía no lo sé' in t and 'Llevas 4 pesadas' in t, t[:700])
        # 3. Algo se va de su sitio
        t=await con(dias(),pesos(-1.1),entrenos(2.5)); ve('demasiado deprisa', 'Vas demasiado deprisa' in t and 'nutricionista' in t and 'deprisa' in t, t[:500]); await S('d3-deprisa')
        t=await con(dias(),pesos(-.3),entrenos(-10)); ve('la fuerza baja, y dice en qué', 'Te ha bajado la fuerza' in t and 'en prensa' in t and '−10 kg' in t, t[:500])
        t=await con(dias(),pesos(.6,cint=1),entrenos(0)); ve('sube, sin alarmas ni recortes', 'Esta semana has subido' in t and 'agua' in t and not re.search('compens|menos cena|come menos|ayun',t), t[:500]); ve('un gasto imposible no se dice', 'no me cuadran' in t and 'kcal al día' not in t, t[:700]); await S('d4-sube')
        # 4. Entre semana no sale; la semana pasada, sí
        await pg.clock.set_system_time(dt.datetime.combine(DOM+dt.timedelta(days=2),dt.time(10,0))); t=await con(dias(),pesos(-.3),entrenos(2.5)); ve('un martes, la semana de siempre', 'a plomo' not in t and 'Lo que gastas de verdad' in t, t[:300]); t=await con(dias(),pesos(-.3),entrenos(2.5),f'#/progreso/semana/{F(LUN)}'); ve('la semana cerrada lo guarda', t.count('a plomo')==3, t[:400])
        # 5. Sin medidas no aparece
        t=await con(dias(),[],entrenos(2.5),f'#/progreso/semana/{F(LUN)}'); ve('sin medidas, ni semáforo ni gasto', 'a plomo' not in t and 'gastas de verdad' not in t, t[:300])
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
