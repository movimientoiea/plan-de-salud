# El día de lo que apuntas: se pone solo por la foto, y se cambia antes y después de guardar
import asyncio, json, re, sys, urllib.request, uuid, datetime as dt
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); hoy=dt.date.today(); D=lambda n: hoy-dt.timedelta(days=n); F=lambda d: d.isoformat(); al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':n,'hora':h,'nota':'','opciones':[{'kcal':k,'alimentos':al('200|Ternera magra,170|Verdura variada')}]} for n,h,k in (('Comida','14:30',640),('Cena','21:30',520))]}])
def conDia(d,ruta):
    im=Image.open('pruebas/pizarra.jpg').convert('RGB'); x=im.getexif(); x[0x0132]=d.strftime('%Y:%m:%d')+' 19:40:00'; im.save(ruta,exif=x); return ruta
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; M=lambda: pg.locator('main').inner_text(); tabla=lambda t: pide('/_ver')['T'][t]
        async def hasta(f,t=10):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        async def pasa(n):
            await B(re.compile('Cambiar el día$')).last.click(); await H.get_by_role('button',name=n,exact=True).click(); await pg.wait_for_timeout(400)
        ent=lambda: [e for e in tabla('entrenos') if not e.get('borrado')]; dia=lambda d: next((y for y in tabla('dias') if y['fecha']==F(d)),{})
        await pg.clock.set_system_time(dt.datetime.combine(hoy,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_selector('text=Empieza por una foto')
        pide('/_sembrar',{'dietas':[DIETA],'medidas':[dict(id=str(uuid.uuid4()),fecha=F(D(9)),kg=83,cintura=90),dict(id=str(uuid.uuid4()),fecha=F(D(2)),kg=82.4)]}); await pg.reload(); await pg.wait_for_timeout(1500)
        # 1. El entreno de ayer, con una foto de la fototeca
        async def sube(r): await pg.evaluate("location.hash='/hoy/dia'"); await pg.wait_for_timeout(300); await pg.locator('.acciones input[type=file]').first.set_input_files(r)
        await sube(conDia(D(1),'/tmp/v/ayer.jpg')); await pg.wait_for_selector('text=Press banca',timeout=15000)
        ve('la foto de ayer va a ayer', ent()[0]['fecha']==F(D(1)), ent()[0]['fecha']); t=await M(); ve('y se ve el día', 'Ayer, ' in t, t[:200]); ve('sin cronómetro, porque ya pasó', 'Empiezo a calentar' not in t and 'Ya está hecho: pongo los minutos' in t, t[-300:]); await S('d1-ayer',full_page=True)
        await pasa('Hoy'); ve('se puede pasar a hoy', await hasta(lambda: ent()[0]['fecha']==F(hoy))); ve('y entonces sí hay cronómetro', 'calentar' in (await M()).lower() or 'Empezar con estos pesos' in await M()); await B('Deshacer').click(); ve('deshacer lo devuelve a ayer', await hasta(lambda: ent()[0]['fecha']==F(D(1))))
        await B(re.compile('Cambiar el día$')).click(); await pg.wait_for_timeout(300); await S('d2-hoja'); ve('un día que aún no ha llegado, no', await H.locator('input[type=date]').get_attribute('max')==F(hoy)); await H.locator('input[type=date]').fill(F(D(5))); await H.get_by_role('button',name=re.compile('^Pasarlo al')).click(); ve('y a cualquier otro día', await hasta(lambda: ent()[0]['fecha']==F(D(5))))
        # 2. Al ponerle los minutos, y ya guardado
        await B('Ya está hecho: pongo los minutos').click(); await pg.wait_for_selector('.esfuerzo'); await pasa('Ayer'); ve('al cerrarlo también se cambia', 'Ayer, ' in await M()); bx=await pg.locator('.esfuerzo').bounding_box(); await pg.touchscreen.tap(bx['x']+bx['width']*.89,bx['y']+bx['height']*.44); await pg.wait_for_timeout(200); await S('d3-cerrar',full_page=True); await B('Guardar entreno').click(); await pg.wait_for_selector('.resumen'); ve('guarda el día elegido', await hasta(lambda: ent()[0]['fase']=='hecho' and ent()[0]['fecha']==F(D(1))), ent()[0]['fecha'])
        await pg.wait_for_selector('text=Buen día de empuje',timeout=15000); n=len(pide('/_ver')['visto']); await S('d4-hecho',full_page=True); await pasa('Hoy'); await hasta(lambda: ent()[0]['fecha']==F(hoy)); await pasa('Ayer'); ve('hecho, se pasa de día', await hasta(lambda: ent()[0]['fecha']==F(D(1)))); ve('sin gastar IA', len(pide('/_ver')['visto'])==n); await pg.goto(U+'#/hoy/dia'); await pg.wait_for_timeout(400); ve('Hoy no lo cuenta como de hoy', 'Hoy, hecho' not in await M())
        await sube('pruebas/pizarra.jpg'); await pg.wait_for_selector('text=/Leyendo tu tabla|Quitar este entreno/'); ve('una foto sin fecha es de hoy', await hasta(lambda: sorted(e['fecha'] for e in ent())==[F(D(1)),F(hoy)])); await B('Quitar este entreno').click(); await pg.wait_for_timeout(500)
        await sube(conDia(D(200),'/tmp/v/vieja.jpg')); await pg.wait_for_selector('text=/Leyendo tu tabla|Quitar este entreno/'); ve('una foto muy vieja también', await hasta(lambda: sorted(e['fecha'] for e in ent())==[F(D(1)),F(hoy)])); await B('Quitar este entreno').click(); await pg.wait_for_timeout(500)
        # 3. El plato: sale de las cuentas de un día y entra en las del otro
        pl=lambda: [x for x in tabla('platos') if not x['borrado']]; await pg.goto(U+'#/comida'); await pg.wait_for_timeout(300); await pg.locator('main label.boton',has_text='Foto').locator('input').first.set_input_files([conDia(D(1),'/tmp/v/cena.jpg')]); await pg.wait_for_selector('text=¿Qué has comido?'); ve('la foto de la cena de ayer va a ayer', await hasta(lambda: pl()[0]['fecha']==F(D(1)))); await S('d5-plato',full_page=True)
        await B('Calcular',exact=True).click(); await pg.wait_for_selector('.lineas',timeout=20000); await B('Cena',exact=True).click(); await pg.wait_for_timeout(200); await S('d6-cuenta',full_page=True); await B('Apuntar en la cena').click(); ve('apuntado en ayer', await hasta(lambda: dia(D(1))['comidas']['Cena']['platos']==[pl()[0]['id']])); await pg.wait_for_timeout(300); await S('d7-apuntado',full_page=True)
        await pasa('Hoy'); ve('pasa a hoy, a la misma comida', await hasta(lambda: dia(hoy)['comidas']['Cena']['platos']==[pl()[0]['id']] and not dia(D(1))['comidas']['Cena']['hecha']), (dia(hoy),dia(D(1)))); await B('Deshacer').click(); ve('y se deshace', await hasta(lambda: dia(D(1))['comidas']['Cena']['hecha'] and not dia(hoy)['comidas']['Cena']['hecha']))
        x=dia(D(3)); pide('/_sembrar',{'dias':[dict(id=str(uuid.uuid4()),fecha=F(D(3)),menu='Todos los días',comidas={'Cena':{'hecha':True,'op':0,'libre':False,'n':dict(kcal=520,p=40,h=20,g=20,falta=0)}},extras=[],antojos=[],suplementos={})]}); await pg.reload(); await pg.wait_for_timeout(1500); await B(re.compile('Cambiar el día$')).click(); await H.locator('input[type=date]').fill(F(D(3))); await H.get_by_role('button',name=re.compile('^Pasarlo al')).click()
        ve('si esa comida ya estaba hecha, no la pisa: entra de más', await hasta(lambda: dia(D(3))['comidas']['Cena']['n']['kcal']==520 and len(dia(D(3))['extras'])==1 and not dia(D(1))['comidas']['Cena']['hecha']), dia(D(3)))
        # 4. Las medidas ya guardadas
        md=lambda: {m['fecha']:m for m in tabla('medidas') if not m.get('borrado')}; await pg.goto(U+'#/progreso/cuerpo'); await pg.wait_for_timeout(500); await pg.locator('main .filas button').filter(has_text='Peso').first.click(); await pg.wait_for_timeout(300); await S('d8-medidas'); await B(re.compile('^Cambiar el día del dato')).first.click(); await H.get_by_role('button',name='Ayer',exact=True).click(); ve('el peso se pasa de día', await hasta(lambda: md()[F(D(1))]['kg']==82.4 and F(D(2)) not in md()), md().keys())
        await B(re.compile('^Cambiar el día del dato')).first.click(); await H.locator('input[type=date]').fill(F(D(9))); await H.get_by_role('button',name=re.compile('^Pasarlo al')).click(); await pg.wait_for_timeout(1200); ve('nunca pisa un dato', md()[F(D(9))]['kg']==83 and md()[F(D(1))]['kg']==82.4, md().keys()); await pg.keyboard.press('Escape')
        # 5. Cómo fue otro día
        await pg.goto(U+'#/comida'); await pg.wait_for_timeout(300); await B('Día anterior').click(); await B('Día anterior').click(); await B(re.compile('Cómo fue ese día')).click(); await pg.wait_for_timeout(300); await H.get_by_role('group',name=re.compile('^Hambre')).get_by_role('button',name='4').click(); await S('d9-cierre'); await H.get_by_role('button',name='Cerrar el día').click(); ve('el cierre de otro día', await hasta(lambda: dia(D(2))['hambre']==4 and dia(hoy).get('hambre') is None), dia(D(2)))
        await pg.goto(U+'#/hoy/cierre'); await pg.wait_for_timeout(400); await pasa('Ayer'); t=await H.inner_text(); ve('y desde Hoy se cambia el día que cierras', '¿Cómo fue ayer?' in t and 'Ayer, ' in t, t[:200]); await S('d10-cierre-hoy')
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
