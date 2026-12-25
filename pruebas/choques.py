# Lo que choca con lo que cuidas: el aviso antes de entrenar, el cambio de un toque y volver atrás
import asyncio, json, re, sys, urllib.request, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True)
CUIDA='Me torcí la muñeca derecha: nada de apoyar todo el peso en ella.'
ej=lambda n,r,s=None,kg=None,peso=False,op=None,d=False,m='pecho': dict(nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=[m],peso=peso,opcion=op,dudoso=d)
cam=lambda n,r,s=None,det='',peso=True,m='pecho': dict(nombre=n,series=s,reps=r,detalle=det,musculos=[m],peso=peso,para='')
TABLA=dict(titulo='Empuje y abdomen',tipo='mixto',dudas=None,bloques=[dict(nombre='A',formato='3 rondas',ejercicios=[ej('Flexiones','15'),ej('Remo con mancuerna','10',3,20,True,m='espalda'),ej('Flexiones','15'),ej('Flexiones','25'),ej('Burpees','12',op=1,m='cardio'),ej('Comba','60 s',op=1,m='cardio'),ej('Pino','20 s',m='hombros'),ej('Carrera','400 m',m='cardio')])],
  choques=[dict(nombre='flexiones',reps='15',por='Apoyas todo el peso en la muñeca.',cambio=cam('Aperturas en máquina','12',3,'Agarre suave')),dict(nombre='Burpees',reps='12',por='Caes sobre las manos en cada repetición.',cambio=cam('Bici','60 s',peso=False,m='cardio')),dict(nombre='Pino',reps='20 s',por='Todo tu peso va a las manos.',cambio=None),dict(nombre='Remo',reps='400 m',por='Tiras con la muñeca en cada palada.',cambio=None),dict(nombre='',reps='',por='sobra',cambio=None)])
async def main():
    pide('/_modo',{'dura':86400,'tabla':TABLA}); a=sys.argv; osc='oscuro' in a
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':int(a[1]) if len(a)>1 and a[1].isdigit() else 390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if osc else 'light'); pg=await cx.new_page(); err=[]; pg.set_default_timeout(8000)
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); S=lambda n,**k: pg.screenshot(path=f"/tmp/v/{n}{'-noche' if osc else ''}.png",**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); M=lambda: pg.locator('main').inner_text(); E=lambda: [e for e in pide('/_ver')['T']['entrenos'] if not e.get('borrado')][-1]; J=lambda: [x for q in E()['bloques'] for x in q['ejercicios']]; C=pg.locator('.choques'); nombres=lambda: [x['nombre'] for x in J()]
        async def hasta(f,t=10):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        ancho=lambda: pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
        await pg.clock.set_system_time(dt.datetime.combine(dt.date.today(),dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_selector('text=Empieza por una foto')
        foto=lambda: pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg'); visto=lambda: [v for v in pide('/_ver')['visto'] if v['que']=='leer'][-1]
        # Sin nada que cuidar, ni se manda ni se avisa, aunque la lectura traiga avisos
        await foto(); await pg.wait_for_selector('.elige',timeout=15000); await pg.wait_for_timeout(400); ve('sin nada que cuidar, no avisa', await C.count()==0 and not any(x.get('ojo') for x in J()), [await C.count(),[(x['nombre'],x.get('ojo')) for x in J()], E()['lectura'].get('choques')]); v=visto(); ve('ni se manda nada', '«cuidado»' not in v['texto'] and v['effort']=='low'); ve('las peticiones cumplen', not v['mal'], v['mal'])
        await B('Quitar este entreno').click(); await pg.wait_for_selector('.acciones'); await pg.wait_for_timeout(400); await pg.goto(U+'#/yo'); await pg.wait_for_timeout(900); await pg.get_by_role('button',name=re.compile('^Tus datos y tu objetivo')).click(); await pg.get_by_label('¿Algo que deba tener en cuenta?').fill(CUIDA); await B('Guardar',exact=True).evaluate('b=>b.click()'); await pg.wait_for_timeout(1200)
        await pg.goto(U+'#/hoy'); await pg.wait_for_timeout(300); await foto(); await pg.wait_for_selector('.choques',timeout=15000); await pg.wait_for_timeout(400); v=visto(); ve('se manda lo que cuida', CUIDA in v['texto'] and v['effort']=='medium' and not v['mal'], v)
        await S('c1-aviso',full_page=True); await S('c1-pantalla'); t=re.sub(r'\s+',' ',await C.inner_text())
        ve('avisa una vez de cada uno', 'Ojo con dos ejercicios' in t and 'Flexiones 15 y 25' in t and t.count('Apoyas todo el peso')==1 and (await M()).count('Apoyas todo el peso')==1 and t.count('Todo tu peso va')==1, t); ve('la tabla está intacta', nombres()[:4]==['Flexiones','Remo con mancuerna','Flexiones','Flexiones']); ve('el remo de fuerza no se confunde con la máquina', not J()[1].get('ojo')); ve('sin cambio claro, lo dice', 'pregúntale a tu entrenador' in t)
        ve('en las opciones también avisa', await pg.locator('.elige small').count()==2 and 'Tiras con la muñeca' in await pg.locator('.elige').nth(1).inner_text()); ve('no se sale', await ancho())
        # Otras repeticiones: el cambio lleva las de esa fila
        await C.get_by_role('button',name=re.compile('^Cambiar por aperturas en máquina')).click(); ve('se cambian todas de una vez', await hasta(lambda: nombres()[:4]==['Aperturas en máquina','Remo con mancuerna','Aperturas en máquina','Aperturas en máquina']), nombres()); x=J()[0]; ve('y guarda el de la tabla', x['antes']['nombre']=='Flexiones' and x['reps']=='12' and x['series']==3 and x['detalle']=='Agarre suave' and not x['ojo'])
        await B('Deshacer').click(); ve('deshacer', await hasta(lambda: nombres()[0]=='Flexiones' and J()[0]['ojo'])); await C.get_by_role('button',name=re.compile('^Cambiar por aperturas en máquina')).click(); await hasta(lambda: nombres()[0]!='Flexiones')
        ve('cada una con sus repeticiones', [J()[i]['reps'] for i in (0,2,3)]==['12','12','25'])
        await B(re.compile('Dejarlo como está.*Pino')).click(); ve('dejarlo también vale', await hasta(lambda: J()[5]['visto'] and J()[5]['nombre']=='Pino')); await pg.wait_for_timeout(300); ve('y el aviso se va', await C.count()==0)
        # Una opción que choca: se avisa al elegirla
        await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Burpees')).click(); await pg.wait_for_selector('.choques'); ve('al elegir una que choca', 'Ojo con un ejercicio' in await C.inner_text()); await C.get_by_role('button',name=re.compile('^Cambiar por bici')).click(); ve('cambiada', await hasta(lambda: J()[4]['nombre']=='Bici' and J()[4]['antes']['nombre']=='Burpees')); await pg.wait_for_timeout(300); await S('c2-cambiada',full_page=True)
        await B(re.compile('^Volver a burpees')).click(); ve('volver, desde la fila', await hasta(lambda: J()[4]['nombre']=='Burpees' and not J()[4]['antes'] and J()[4]['visto'])); ve('sin repetir el aviso', await C.count()==0)
        await B(re.compile('Cambiar Burpees por otra')).click(); await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Comba')).click(); ve('otra opción, sin aviso pegado', await hasta(lambda: J()[4]['nombre']=='Comba' and not J()[4]['ojo'] and not J()[4]['visto'])); await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Ski')).click(); await hasta(lambda: J()[6]['nombre']=='Ski')
        # Con la tabla en marcha
        await B('Empiezo a calentar').click(); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(300); await B('Volver a flexiones',exact=True).click(); ve('volver, en marcha', await hasta(lambda: J()[0]['nombre']=='Flexiones')); await S('c3-marcha',full_page=True); await B('Cambiar por aperturas en máquina').click(); ve('y cambiar otra vez', await hasta(lambda: J()[0]['nombre']=='Aperturas en máquina' and J()[0]['antes']['nombre']=='Flexiones')); ve('no se sale en marcha', await ancho())
        await pg.goto(U+'#/hoy'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(800); ve('sigue ahí al volver a abrir', J()[0]['nombre']=='Aperturas en máquina')
        # Sin decidir antes, el aviso sale en su ejercicio al llegar. Y con otro nombre puesto a mano, se va
        await pg.goto(U+'#/entreno/'+E()['id']); await pg.wait_for_timeout(400); await B('Quitar este entreno').click(); await pg.wait_for_selector('.acciones'); await foto(); await pg.wait_for_selector('.choques',timeout=15000)
        await B('Corregir la tabla').click(); await pg.locator('.hoja[open]').get_by_role('button',name=re.compile('^Pino')).first.click(); await pg.locator('.hoja[open]').get_by_label('Ejercicio',exact=True).fill('Elevaciones laterales'); await pg.locator('.hoja[open]').get_by_role('button',name='Guardar').click(); ve('con otro nombre, sin aviso', await hasta(lambda: J()[-2]['nombre']=='Elevaciones laterales' and not J()[-2]['ojo'])); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await B('Empiezo a calentar').click(); await pg.wait_for_timeout(200); ve('calentando, sigue arriba', await C.count()==1); await B('Empiezo la tabla').click(); await pg.wait_for_timeout(300); ve('y en marcha, en su ejercicio', await C.count()==0 and 'Apoyas todo el peso' in await pg.locator('.actual').inner_text()); await pg.locator('.actual').scroll_into_view_if_needed(); await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(200); await S('c4-en-marcha')
        await pg.locator('.actual').get_by_role('button',name=re.compile('^Cambiar por aperturas')).click(); ve('y se cambia ahí', await hasta(lambda: J()[0]['nombre']=='Aperturas en máquina'))
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
