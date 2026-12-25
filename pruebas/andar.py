# Salir a andar, y dos cosas en un mismo día: cuentan las dos, y el paseo no gasta un día de entreno. Todo inventado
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
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; T=lambda: pg.locator('main').inner_text()
        E=lambda: [e for e in pide('/_ver')['T']['entrenos'] if not e.get('borrado')]; P=lambda: [e for e in E() if e['tipo']=='andar']
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        medio=ent(HOY,'Pierna',fase='tabla',esfuerzo=None,kcal=None); pide('/_sembrar',{'entrenos':[ent(HOY-dt.timedelta(days=1)),medio]}); await pg.goto(U+'?v=1#/hoy/dia'); await pg.wait_for_timeout(1500)
        # 1. Con una tabla a medias también se puede
        ve('hay una tabla a medias', 'Tienes un entreno a medias' in await T()); await B('Salir a andar').click(); await pg.wait_for_timeout(300); ve('pide el ritmo antes de guardar', await H.get_by_role('button',name='Elige el ritmo').is_disabled()); await S('a1-hoja')
        await H.get_by_role('button',name='45 min').click(); await H.get_by_role('group',name='Ritmo').get_by_role('button').nth(1).click(); await pg.wait_for_timeout(200); ve('dice las calorías', 'kcal' in await H.inner_text()); await H.get_by_role('button',name='Guardar el paseo').click(); await pg.wait_for_timeout(1500)
        x=P(); ve('se guarda', len(x)==1 and x[0]['tabla_min']==45 and x[0]['esfuerzo']==4 and x[0]['fase']=='hecho' and x[0]['kcal']>0, x); ve('y la tabla sigue a medias', 'Tienes un entreno a medias' in await T()); ve('no gasta IA', not any(v for v in pide('/_ver')['visto'] if 'analizar' in json.dumps(v)))
        t=await T(); ve('sale en Hoy', 'Hoy, paseo' in t, t[-700:]); ve('no cuenta como día de entreno', '1 de 3' in (await pg.locator('.esfera').get_attribute('aria-label')), await pg.locator('.esfera').get_attribute('aria-label'))
        # 2. Dos en un día
        pide('/_poner',{'limpia':['entrenos']}); hoy1=ent(HOY); paseo=ent(HOY,'',tipo='andar',bloques=[],calentamiento_min=0,tabla_min=45,esfuerzo=4,kcal=160); ayer=ent(HOY-dt.timedelta(days=1)); solo=ent(HOY-dt.timedelta(days=3),'',tipo='andar',bloques=[],calentamiento_min=0,tabla_min=30,esfuerzo=2,kcal=70)
        cx2=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',storage_state=await cx.storage_state()); pide('/_sembrar',{'entrenos':[hoy1,paseo,ayer,solo]}); pg=await cx2.new_page(); pg.on('pageerror',lambda e: err.append(str(e))); H=pg.locator('.hoja[open]').last
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'?v=2#/hoy/dia'); await pg.wait_for_timeout(2000); t=await T(); ve('Hoy enseña los dos', 'Hoy, espalda' in t and 'Hoy, paseo' in t, t[-700:]); await S('a2-hoy')
        await pg.goto(U+'?v=2#/entrenos'); await pg.wait_for_timeout(600); t=await T(); ve('el mes cuenta entrenos y paseos aparte', await pg.locator('h1').inner_text()=='Dos entrenos' and 'con 2 paseos' in t and '175 minutos' in t, t[:300]); await S('a3-mes')
        D=pg.locator('.mes .varios'); ve('el día con dos lo dice', await D.count()==1 and '1 entreno y 1 paseo' in await D.get_attribute('aria-label'), await D.count()); await D.click(); await pg.wait_for_timeout(300); ve('y al tocarlo salen los dos', await H.locator('.filas li').count()==2); await S('a4-dia')
        await H.get_by_role('link',name=re.compile('Paseo')).click(); await pg.wait_for_timeout(600); t=await T(); ve('la ficha del paseo', '45 minutos' in t and 'Cambiarlo' in t and await pg.locator('.hoja[open]').count()==0, t[:400]); await S('a5-ficha')
        await pg.get_by_role('button',name='Cambiarlo').click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name='60 min').click(); await H.get_by_role('button',name='Guardar el cambio').click(); await pg.wait_for_timeout(1200); ve('se cambia', any(e['tabla_min']==60 for e in P()))
        await pg.goto(U+'?v=2#/progreso/entreno'); await pg.wait_for_timeout(600); ve('en Progreso, solo los entrenos', '2 entrenos en diez semanas' in await T() and await pg.locator('.pilas .peso').count()==2, (await T())[:300])
        await pg.goto(U+'?v=2#/progreso/semana'); await pg.wait_for_timeout(700); t=await T(); ve('la semana dice lo andado', 'Andar' in t, t[:900]); await S('a6-semana')
        await pg.goto(U+f"?v=2#/entreno/{paseo['id']}"); await pg.wait_for_timeout(500); await pg.get_by_role('button',name='Quitar este paseo').click(); await pg.wait_for_timeout(1200); ve('se quita', len(P())==1)
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
