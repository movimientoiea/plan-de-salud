import asyncio, json, sys, urllib.request, datetime as dt, random, uuid
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(ruta,c=None):
    r=urllib.request.Request(N+ruta,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET'); return json.loads(urllib.request.urlopen(r).read() or '{}')
ok=0; mal=[]
def ve(n,c):
    global ok
    if c: ok+=1
    else: mal.append(n); print('  MAL:',n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light')
        pg=await cx.new_page(); err=[]
        pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: err.append('PAGE '+str(e)))
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png')
        T=lambda t: pg.get_by_text(t,exact=False).first
        async def foto():
            o=pg.get_by_role('button',name='Apuntar otro entreno')
            if await o.count(): await o.click()
            await pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg')
        # 1. Alta con invitación
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.wait_for_selector('h1'); await pg.wait_for_timeout(300); await S('01-alta')
        await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('corta'); await pg.get_by_role('button',name='Crear mi acceso').click()
        ve('clave corta avisa', await T('10 caracteres o más').is_visible())
        await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Crear mi acceso').click()
        await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await S('02-datos')
        # 2. Datos
        await pg.get_by_role('button',name='Empezar').click(); ve('pide el peso', await T('Pon tu peso en kilos').is_visible())
        await pg.get_by_label('Cómo te llamo').fill('Alex'); await pg.get_by_label('Peso (kg)').fill('82,4'); await pg.get_by_label('Altura (cm)').fill('1,78'); await pg.get_by_role('button',name='Hombre').click(); await pg.get_by_role('button',name='Seguir').click(); await pg.get_by_role('button',name='4',exact=True).click(); await pg.get_by_role('button',name='Seguir').click()
        await pg.get_by_role('button',name='Empezar').click(); await pg.wait_for_selector('text=Empieza por una foto'); await pg.wait_for_timeout(500); await S('03-hoy-vacio')
        # 3. Foto -> lectura
        await pg.locator('.acciones input[type=file]').first.set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_selector('text=Leyendo tu tabla'); await S('04-leyendo')
        await pg.wait_for_selector('text=Press banca',timeout=15000); await pg.wait_for_timeout(500); await S('05-tabla')
        ve('título de la lectura', (await pg.locator('h1').inner_text())=='Pecho y hombro'); ve('6 ejercicios', await pg.locator('.tabla .fila-e,.tabla .actual').count()==6)
        await pg.get_by_role('textbox',name='Kilos de Press banca').fill('62,5'); await pg.keyboard.press('Tab')
        await pg.get_by_role('button',name='Corregir la tabla').click(); await pg.wait_for_timeout(300); await pg.locator('.hoja[open]').get_by_role('button',name=__import__('re').compile('^Plancha')).click(); await pg.wait_for_timeout(300); await S('06-corregir')
        await pg.locator('.hoja[open]').get_by_label('Series').fill('3'); await pg.locator('.hoja').get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(300)
        ve('corregido', await T('3×40 s').is_visible()); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); ve('quita la duda', await pg.locator('.duda').count()==0)
        # 4. Cronómetro y cierre
        await pg.get_by_role('button',name='Empiezo a calentar').click(); await pg.wait_for_timeout(1200); await S('07-calentando'); await pg.get_by_role('button',name='Empiezo la tabla').click(); await pg.wait_for_timeout(300); await pg.get_by_role('button',name='He terminado').click()
        await pg.wait_for_selector('.esfuerzo'); ve('pide esfuerzo', await pg.get_by_role('button',name='Elige el esfuerzo').is_disabled())
        bx=await pg.locator('.esfuerzo').bounding_box(); await pg.touchscreen.tap(bx['x']+bx['width']*.89,bx['y']+bx['height']*.44); await pg.wait_for_timeout(200)
        ve('esfuerzo 8', await pg.locator('.esfuerzo').get_attribute('aria-valuenow')=='8')
        await pg.get_by_role('textbox',name='Minutos de calentamiento').fill('10'); await pg.get_by_role('textbox',name='Minutos de tabla').fill('50'); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(200); await S('08-cierre')
        k=await pg.locator('.pie .crono b').inner_text(); print('kcal en pantalla',k); ve('kcal = 343', k.startswith('343'))
        await pg.get_by_role('button',name='Guardar entreno').click(); await pg.wait_for_selector('.resumen'); await pg.wait_for_timeout(900); await S('09-hecho')
        await pg.wait_for_selector('text=Buen día de empuje',timeout=15000); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/v/10-analizado.png',full_page=True)
        await pg.wait_for_timeout(1500); d=pide('/_ver'); e=d['T']['entrenos'][0]
        ve('guardado en la nube', e['fase']=='hecho' and e['esfuerzo']==8 and e['kcal']>200 and e['titulo']=='Pecho y hombro'); ve('kg guardado', e['bloques'][0]['ejercicios'][0]['kg']==62.5)
        ve('peticiones válidas a la IA', all(not v['mal'] for v in d['visto']) and [v['que'] for v in d['visto']]==['leer','analizar']); print('  IA:',[(v['que'],v['modelo'],v['effort'],v['imagen']//1024) for v in d['visto']]); print('  gasto',d['T']['gasto_ia'])
        # 5. Sembrar dos meses
        random.seed(4); hoy=dt.date.today(); filas=[]; med=[]
        rut=[('Espalda y bíceps',[('Jalón al pecho',4,'10',['espalda','bíceps'],45),('Remo con barra',4,'8',['espalda'],50),('Curl con barra',3,'12',['bíceps'],25)]),('Pierna',[('Sentadilla',4,'8',['cuádriceps','glúteo'],70),('Peso muerto rumano',4,'10',['femoral','glúteo'],60),('Gemelo de pie',3,'15',['gemelo'],40)]),('Pecho y hombro',[('Press banca',4,'8',['pecho','tríceps'],52.5),('Press militar',3,'10',['hombros'],30)]),('Circuito',[('Burpees',3,'12',['cardio'],None),('Kettlebell swing',3,'15',['glúteo','cardio'],16)])]
        n=0
        for i in range(66,1,-1):
            f=hoy-dt.timedelta(days=i)
            if f.weekday() in (0,2,4) or (f.weekday()==5 and random.random()<.5):
                t,ej=rut[n%4] if not (n%4==0 and i<14) else rut[1]; n+=1; esf=random.choice([4,5,6,7,7,8,9]); tab=random.choice([40,45,50,55])
                filas.append(dict(id=str(uuid.uuid4()),fecha=f.isoformat(),fase='hecho',titulo=t,tipo='circuito' if t=='Circuito' else 'fuerza',leida=True,tiene_foto=False,calentamiento_min=10,tabla_min=tab,esfuerzo=esf,kcal=int(180+esf*22+tab),kcal_reloj=None,peso_kg=82,bloques=[dict(nombre='',formato='',ejercicios=[dict(k=f'{n}{j}',nombre=a,series=s,reps=r,musculos=m,kg=(kg+2.5*(n//8)) if kg else None,detalle='',dudoso=False) for j,(a,s,r,m,kg) in enumerate(ej)])]))
        for i,kg in enumerate([85.1,84.6,84.3,84.4,83.7,83.2,82.9,82.4]): med.append(dict(id=str(uuid.uuid4()),fecha=(hoy-dt.timedelta(days=(7-i)*7+1)).isoformat(),kg=kg,cintura=86-i*.6))
        pide('/_sembrar',{'entrenos':filas,'medidas':med}); await pg.goto(U+'#/hoy/dia'); await pg.reload(); await pg.wait_for_timeout(1800); await S('11-hoy'); await pg.screenshot(path='/tmp/v/11-hoy-todo.png',full_page=True)
        await pg.get_by_role('link',name='Entrenos').click(); await pg.wait_for_timeout(300); await S('12-entrenos')
        await pg.get_by_role('link',name='Progreso').click(); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/v/13-progreso.png',full_page=True)
        await pg.get_by_role('link',name='Yo',exact=True).click(); await pg.wait_for_timeout(900); await S('14-yo')
        # 6. Sin cobertura
        await pg.goto(U+'#/hoy/dia'); await pg.wait_for_timeout(300); await cx.set_offline(True); await pg.wait_for_timeout(200)
        await foto(); await pg.wait_for_selector('text=Sin cobertura'); await S('15-sin-cobertura')
        ve('nada perdido sin red', await T('está guardada y la leo').is_visible()); await cx.set_offline(False); await pg.wait_for_selector('text=Press militar',timeout=15000); ve('se lee al volver la red', True); ve('recuerda el peso anterior', await T('La última vez, 62,5 kg').is_visible())
        # 7. Quitar y deshacer
        await pg.get_by_role('button',name='Quitar este entreno').click(); await pg.wait_for_selector('text=Deshacer'); await pg.get_by_role('button',name='Deshacer').click(); await pg.wait_for_timeout(400); await pg.evaluate("location.hash='/hoy/dia'"); await pg.wait_for_timeout(300); ve('deshacer', await T('Tienes un entreno a medias').is_visible()); await S('16-a-medias')
        await pg.get_by_role('button',name='Seguir').click(); await pg.wait_for_timeout(300); await pg.get_by_role('button',name='Quitar este entreno').click(); await pg.wait_for_timeout(700)
        # 8. Escrita
        await pg.evaluate("location.hash='/hoy/dia'"); await pg.wait_for_timeout(300); (await pg.get_by_role('button',name='Apuntar otro entreno').count()) and await pg.get_by_role('button',name='Apuntar otro entreno').click(); await pg.get_by_role('button',name='Escribirla').click(); await pg.wait_for_timeout(300); await S('17-escribir'); await pg.locator('.hoja textarea').fill('press banca 4 de 8 con 60'); await pg.get_by_role('button',name='Leer mi tabla').click(); await pg.wait_for_selector('text=Fondos en paralelas',timeout=15000); ve('tabla escrita', True)
        await pg.get_by_role('button',name='Quitar este entreno').click(); await pg.wait_for_timeout(500)
        # 9. Errores de la IA
        for m,frase in [({'ia':'no_se_lee'},'No he encontrado un entreno'),({'ia':'sin_saldo'},'Se ha acabado el crédito'),({'ia':'mala'},'La clave de la IA no vale'),({'ia':'bien','clave':False},'Falta la clave de la IA. En cuanto')]:
            pide('/_modo',m); await pg.evaluate("location.hash='/hoy/dia'"); await pg.wait_for_timeout(300); await foto()
            try: await pg.wait_for_selector('text='+frase,timeout=15000); ve(frase,True)
            except Exception: ve(frase,False)
            if 'no_se_lee' in str(m): await S('18-no-se-lee')
            await pg.get_by_role('button',name='Quitar este entreno').click(); await pg.wait_for_timeout(500)
        pide('/_modo',{'clave':True,'ia':'bien'})
        # 10. Repetir, borrar
        await pg.goto(U+'#/entrenos'); await pg.wait_for_timeout(300); await pg.locator('.filas a').nth(2).click(); await pg.wait_for_timeout(400); await pg.get_by_role('button',name='Repetir hoy').click(); await pg.wait_for_timeout(500); ve('repetida, con sus kilos', await pg.get_by_role('button',name='Empezar con estos pesos').is_visible())
        # 11. Salir y volver
        await pg.goto(U+'#/yo'); await pg.wait_for_timeout(1500); await pg.get_by_role('button',name='Cerrar sesión').click(); await pg.wait_for_timeout(300); await S('19-salir'); await pg.locator('.hoja .boton').click(); await pg.wait_for_selector('.puerta'); await S('20-entrar')
        await pg.locator('input[name=password]').fill('otra'); await pg.get_by_role('button',name='Entrar').click(); await pg.wait_for_selector('text=no coinciden'); ve('clave mala avisa',True)
        await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Entrar').click(); await pg.wait_for_selector('.menu',timeout=10000); await pg.wait_for_timeout(1200); ve('vuelve todo', await pg.locator('.filas').count()>0)
        # 12. Invitación usada
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.wait_for_timeout(400); await pg.locator('input[name=password]').fill('una-clave-larga-2'); await pg.get_by_role('button',name='Crear mi acceso').click(); await pg.wait_for_selector('text=ya se ha usado'); ve('invitación de un solo uso',True)
        print('ERRORES DE CONSOLA:', [e for e in err if '400' not in e and '403' not in e][:12]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
