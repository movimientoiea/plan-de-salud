# La tabla del gimnasio: sin kilos donde no los hay, elegir una de las opciones y los metros en máquina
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
ej=lambda n,r,s=None,kg=None,peso=False,op=None,d=False,m='cardio': dict(nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=[m],peso=peso,opcion=op,dudoso=d)
LEE=dict(titulo='Circuito largo',tipo='circuito',dudas=None,bloques=[dict(nombre='Circuito largo',formato='',ejercicios=[ej('Flexiones','40',op=1,m='pecho'),ej('Escaladores','60',op=1),ej('Saltos al cajón','30',op=1),ej('Carrera','400 m'),ej('Sentadilla','50',m='cuádriceps'),ej('Carrera','1.200 m'),ej('Swing / Peso muerto','20',peso=True,m='glúteo'),ej('Press militar','8',4,peso=True,m='hombros'),ej('Bandas','15',d=True,m='hombros'),ej('Bandas','15',d=True,m='hombros')])])
async def main():
    pide('/_modo',{'dura':86400,'tabla':LEE})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; M=lambda: pg.locator('main').inner_text(); E=lambda: [e for e in pide('/_ver')['T']['entrenos'] if not e.get('borrado')][-1]; J=lambda: [x for q in E()['bloques'] for x in q['ejercicios']]
        async def hasta(f,t=10):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        await pg.clock.set_system_time(dt.datetime.combine(dt.date.today(),dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_selector('text=Empieza por una foto')
        await pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_selector('.elige',timeout=15000); await pg.wait_for_timeout(400); await S('t1-tabla',full_page=True)
        ve('las peticiones cumplen', all(not v['mal'] for v in pide('/_ver')['visto']), pide('/_ver')['visto'][-1]['mal'])
        L=pg.locator('.elige'); ve('cuatro sitios donde elegir', await L.count()==4, await L.count()); t=await L.nth(0).inner_text(); ve('salen todas las opciones', all(x in t for x in ('Flexiones','Escaladores','Saltos al cajón','60')), t)
        t=re.sub(r'\s+',' ',await L.nth(1).inner_text()); ve('los metros, también en máquina', '¿En qué haces los 400 m? Remo 400 m Ski 400 m Bici 800 m Carrera 400 m' in t, t); t=re.sub(r'\s+',' ',await L.nth(2).inner_text()); ve('la bici, el doble', 'Remo 1.200 m Ski 1.200 m Bici 2.400 m Carrera 1.200 m' in t, t)
        ve('dos opciones en un nombre se separan', 'Swing' in await L.nth(3).inner_text() and 'Peso muerto' in await L.nth(3).inner_text()); ve('el título no se repite', (await M()).count('Circuito largo')==1); ve('la duda repetida sale una vez', (await M()).count('No lo tengo claro')==1 and 'Sale 2 veces' in await M())
        # Elegir, cambiar de idea y seguir
        await L.nth(0).get_by_role('button',name=re.compile('^Escaladores')).click(); ve('queda solo la elegida', await hasta(lambda: J()[0]['nombre']=='Escaladores' and J()[0]['reps']=='60')); await pg.wait_for_timeout(300); t=await M(); ve('y las demás no están', 'Flexiones' not in t and 'Saltos al cajón' not in t)
        ve('sin kilos si no los lleva', await pg.get_by_role('textbox',name=re.compile('Kilos de')).count()==0); await S('t2-elegida',full_page=True)
        await B('Hoy lo hago con kilos').click(); ve('y con un toque, con kilos', await pg.get_by_role('textbox',name='Kilos de Escaladores').is_visible()); await pg.get_by_role('textbox',name='Kilos de Escaladores').fill('5'); await pg.wait_for_timeout(1500); ve('no se borra mientras escribes', await pg.get_by_role('textbox',name='Kilos de Escaladores').input_value()=='5'); await pg.keyboard.press('Tab'); ve('se guardan', await hasta(lambda: J()[0]['kg']==5))
        await B('Elegir otra').click(); ve('vuelven a salir todas', 'Saltos al cajón' in await M()); await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Flexiones')).click(); ve('y se cambia', await hasta(lambda: J()[0]['nombre']=='Flexiones' and not J()[0].get('kg')))
        await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Ski')).click(); ve('cada tramo, por separado', await hasta(lambda: J()[1]['nombre']=='Ski' and not J()[3].get('elegida'))); await B(re.compile('Cambiar Ski por otra')).click(); await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Bici')).click(); ve('también desde su fila', await hasta(lambda: J()[1]['nombre']=='Bici' and J()[1]['reps']=='800 m'))
        # Con el cronómetro en marcha
        await B('Empiezo a calentar').click(); await B('Empiezo la tabla').click(); await B('Flexiones hechas').click(); await B('Bici hecha').click(); await pg.wait_for_timeout(300); t=await M(); ve('la sentadilla de cincuenta, sin kilos', 'Hoy lo hago con kilos' in t); await B('Sentadilla hecha').click(); await pg.wait_for_timeout(300); ve('si falta elegir, lo pide', await B('Elige cuál haces').is_disabled())
        # Cerrar sin haber elegido todo
        await B('Ya he terminado: pongo los minutos').click(); await pg.wait_for_selector('.esfuerzo'); bx=await pg.locator('.esfuerzo').bounding_box(); await pg.touchscreen.tap(bx['x']+bx['width']*.89,bx['y']+bx['height']*.44); await pg.wait_for_timeout(300); await S('t3-cerrar',full_page=True); ve('no se guarda sin elegir', await B('Elige cuál hiciste').is_disabled() and await pg.locator('.elige').count()==2)
        await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Remo')).click(); await pg.wait_for_timeout(200); await pg.locator('.elige').nth(0).get_by_role('button',name=re.compile('^Swing')).click(); await B('Guardar entreno').click(); await pg.wait_for_selector('.resumen'); ve('guardado', await hasta(lambda: E()['fase']=='hecho' and [x['nombre'] for x in J()][:5]==['Flexiones','Bici','Sentadilla','Remo','Swing'] and J()[3]['hecho']), [x['nombre'] for x in J()]); await pg.wait_for_selector('text=Buen día de empuje',timeout=15000); await S('t4-hecho',full_page=True)
        # Leer otra vez una foto, y arreglar de una vez las dudas repetidas
        await pg.goto(U+'#/hoy/dia'); await pg.wait_for_timeout(300); o=B('Apuntar otro entreno'); (await o.count()) and await o.click(); await pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_selector('.elige',timeout=15000); await pg.wait_for_timeout(300)
        await B('Corregir la tabla').click(); await pg.wait_for_timeout(300); await S('t5-corregir'); await H.get_by_role('button',name=re.compile('^Quitar Press militar')).click(); ve('quitar, de un toque', await hasta(lambda: 'Press militar' not in [x['nombre'] for x in J()])); await H.get_by_role('button',name=re.compile('^Bandas')).first.click(); await pg.wait_for_timeout(200); await S('t6-editor'); await H.get_by_label('Ejercicio',exact=True).fill('Face pull'); await H.get_by_role('button',name='Guardar').click(); ve('una duda repetida se arregla una vez', await hasta(lambda: [x['nombre'] for x in J()].count('Face pull')==2 and not any(x['dudoso'] for x in J()))); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await B('Leer la foto otra vez').click(); ve('se lee otra vez', await hasta(lambda: 'Press militar' in [x['nombre'] for x in J()])); await pg.wait_for_timeout(500); await B('Deshacer').click(); ve('y se puede volver atrás', await hasta(lambda: 'Face pull' in [x['nombre'] for x in J()]), [x['nombre'] for x in J()])
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
