# Cualquier deporte: buscarlo, apuntarlo, que cuente como día o no, repetirlo, cambiarlo y quitarlo. Todo inventado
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
        P=lambda: [e for e in E() if e['tipo']=='deporte']; L=lambda n: H.get_by_role('button',name=n)
        pide('/_sembrar',{'entrenos':[ent(HOY-dt.timedelta(days=1)),ent(HOY-dt.timedelta(days=2),'Pierna')]}); await pg.goto(U+'?v=1#/hoy'); await pg.wait_for_timeout(1500)
        async def abre(): await B('Apuntar algo').click(); await pg.wait_for_timeout(250); await L(re.compile('^Un deporte')).click(); await pg.wait_for_timeout(350)
        # 1. Buscar y apuntar
        await abre(); ve('sale la lista por grupos', '¿Qué has hecho?' in await H.inner_text() and await H.locator('.grupos button').count()==10, await H.inner_text()); await S('d1-elige')
        bus=H.get_by_label('Busca un deporte'); await bus.fill('futbito'); await pg.wait_for_timeout(200); ve('entiende otros nombres', 'Fútbol sala' in await H.inner_text()); await S('d2-busca')
        await bus.fill('quidditch'); await pg.wait_for_timeout(200); ve('lo que no está se apunta igual', 'Apuntar «quidditch»' in await H.inner_text())
        await bus.fill('andar'); await pg.wait_for_timeout(200); ve('andar abre lo suyo', 'Salir a andar' in await H.inner_text())
        await bus.fill('futb'); await pg.wait_for_timeout(200); await H.locator('.filas button').first.click(); await pg.wait_for_timeout(300)
        t=await H.inner_text(); ve('sale con 60 minutos y normal', 'Llevarías 3 de 3' in t and 'kcal' in t, t); await S('d3-ficha')
        await L('45').click(); await L('Poner el resultado o una nota').click(); await L('Ganamos').click(); await H.get_by_label('Algo que contar').fill('Buen partido'); await L(re.compile('^Fuerte')).click(); await pg.wait_for_timeout(200); await H.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(1200)
        x=P(); ve('se guarda', len(x)==1 and x[0]['deporte']=='futbol' and x[0]['tabla_min']==45 and x[0]['esfuerzo']==8 and x[0]['cuenta'] is True and x[0]['nota']=='Ganamos. Buen partido' and x[0]['titulo']=='Fútbol' and abs(x[0]['kcal']-8.5*82*.75)<2, x)
        t=await H.inner_text(); ve('cuenta qué cambia', '3 de 3 días. De fuerza, 2' in t and '90 minutos más' in t and '90 de 150' in t and 'cintura para arriba' in t, t); await S('d4-apuntado'); ve('no gasta IA', not any(v for v in pide('/_ver')['visto'] if 'analizar' in json.dumps(v))); await L('Listo').click()
        # 2. Dos veces el mismo día: se pregunta
        await pg.wait_for_timeout(400); await abre(); ve('sale en los tuyos', 'Los tuyos' in await H.inner_text() and '45 min, fuerte, hoy' in await H.inner_text(), await H.inner_text()); await L(re.compile('^Apuntar Fútbol hoy')).click(); await pg.wait_for_timeout(300); ve('pregunta si es otro', '¿Es otro?' in await H.inner_text() and len(P())==1); await S('d5-repetido'); await H.get_by_role('button',name='No',exact=True).click(); await H.get_by_role('button',name='Cerrar').click()
        # 3. Lo suave no gasta día, y con distancia manda la velocidad
        await abre(); await H.get_by_label('Busca un deporte').fill('yoga'); await H.locator('.filas button').first.click(); await pg.wait_for_timeout(300); ve('el yoga no gasta día', 'Suma gasto y minutos' in await H.inner_text()); await H.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(900); t=await H.inner_text(); ve('y lo dice', 'Sigues en 3 de 3' in t and 'Va muy suave' in t, t); await L('Listo').click(); await pg.wait_for_timeout(300)
        await abre(); await H.get_by_label('Busca un deporte').fill('correr'); await H.locator('.filas button').first.click(); await L('Poner la distancia o una nota').click(); await H.get_by_label('Distancia').fill('10'); await pg.wait_for_timeout(200); ve('dice el ritmo por kilómetro', '6:00 por kilómetro' in await H.inner_text()); await S('d6-distancia')
        await L(re.compile('Cambiar el día')).click(); await pg.wait_for_timeout(250); await pg.locator('.hoja[open]').last.get_by_role('button',name='Ayer').click(); await pg.wait_for_timeout(300); await pg.locator('.hoja[open]').last.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(1000)
        c=[e for e in P() if e['deporte']=='correr']; ve('correr, ayer, con su distancia', len(c)==1 and c[0]['km']==10 and c[0]['fecha']==F(HOY-dt.timedelta(days=1)) and abs(c[0]['kcal']-8.3*82)<2, c); await H.get_by_role('button',name='Listo').click(); await pg.wait_for_timeout(300)
        # 4. En el resto de la app
        await pg.goto(U+'?v=1#/hoy/dia'); await pg.wait_for_timeout(700); t=await T(); ve('sale en Hoy', 'Hoy, fútbol' in t and 'fuerte' in t, t[-900:])
        await pg.goto(U+'?v=1#/entrenos'); await pg.wait_for_timeout(600); t=await T(); ve('en el mes, aparte lo que no cuenta', 'Cuatro entrenos' in t and 'con 1 rato de deporte' in t, t[:300]); await S('d7-mes')
        await pg.goto(U+f"?v=1#/entreno/{x[0]['id']}"); await pg.wait_for_timeout(500); t=await T(); ve('su ficha', '45 minutos, fuerte' in t and 'Cuenta como un día' in t and 'Ganamos' in t, t); await S('d8-guardado')
        await pg.get_by_role('button',name='Cambiarlo').click(); await pg.wait_for_timeout(400); ve('al cambiarlo sale lo que puso', await H.get_by_role('button',name='Ganamos').get_attribute('aria-pressed')=='true' and await H.get_by_label('Algo que contar').input_value()=='Buen partido'); await H.get_by_role('switch').click(); await H.get_by_role('button',name='Guardar el cambio').click(); await pg.wait_for_timeout(1000); ve('deja de contar', next(e for e in P() if e['id']==x[0]['id'])['cuenta'] is False and 'No gasta un día' in await T())
        await pg.goto(U+'?v=1#/progreso/semana'); await pg.wait_for_timeout(600); ve('nada de esto sale como paseo', 'paseo' not in (await T()).lower(), (await T())[:900])
        await pg.goto(U+f"?v=1#/entreno/{x[0]['id']}"); await pg.wait_for_timeout(400); await pg.get_by_role('button',name='Quitarlo').click(); await pg.wait_for_timeout(1000); ve('se quita', len(P())==2)
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
