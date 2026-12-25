# Mide las pantallas de cocinar a cuatro anchos, de día y de noche, con las mismas reglas que las demás. Todo inventado
from pathlib import Path
exec(Path(__file__).with_name('medir-mejoras.py').read_text().split('def picoteo')[0])
O=lambda k,t: {'kcal':k,'alimentos':al(t)}
DIETA3=json.loads(json.dumps(DIETA)); DIETA3['menus'][0]['comidas']=[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[O(620,'170|Contramuslo de pollo,180|Boniato,160|Brócoli,8|Aceite de oliva'),O(600,'200|Garbanzos cocidos,100|Espinacas,80|Zanahoria,8|Aceite de oliva')]},{'nombre':'Cena','hora':'21:30','nota':'','opciones':[O(480,'200|Merluza,200|Calabacín,60|Arroz integral (crudo)'),O(430,'120|Huevo,200|Calabacín,120|Tomate')]}]
def ent(h): return dict(id=str(uuid.uuid4()),fecha=F(D(h)),titulo='Espalda',tipo='fuerza',bloques=[],calentamiento_min=10,tabla_min=40,esfuerzo=7,kcal=300,peso_kg=80,tiene_foto=False,fase='hecho',leida=True)
N1={'kcal':600,'p':40,'h':50,'g':20}; HECHAS={c:{'hecha':True,'op':1,'n':N1} for c in ('Comida','Cena')}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=0; primero=True; v=0
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(3200*float(os.environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); pg.set_default_timeout(6000); B=lambda t: pg.get_by_role('button',name=t,exact=True); H=pg.locator('.hoja[open]').last
                async def m(n):
                    nonlocal vistas; vistas+=1; await pg.wait_for_timeout(250); await mide(pg,f'{tema[:1]}{w}/{n}',w,res)
                async def ve(r,h=13):
                    nonlocal v; v+=1; await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(h))); await pg.goto(U+f'?m={v}#{r}'); await pg.wait_for_timeout(800)
                await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(13))); await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); primero=False; await pg.wait_for_selector('.menu'); pide('/_sembrar',{'dietas':[DIETA3],'entrenos':[ent(2),ent(4)],'dias':[dict(id=str(uuid.uuid4()),fecha=F(D(-1)+dt.timedelta(days=-1)),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={})]})
                else: await B('Entrar').click()
                await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(400)
                await ve('/comida'); await m('comida'); await pg.locator('.la-que-toca .boton.texto').first.click(); await m('plato'); await H.locator('.tercios button').first.click(); await m('explica'); await ve('/comida/cocina/Comida'); await m('receta'); await B('Táper').click(); await m('taper'); await ve('/comida/cocina/Cena'); await m('receta arroz')
                await B('Empezar a cocinar').click(); await m('fuegos'); await B('Poner el reloj').click(); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(13,9))); await pg.wait_for_timeout(500); await m('fuegos en marcha')
                for _ in range(14):
                    if await pg.locator('h1',has_text='A la mesa').count(): break
                    await B('Ya está, siguiente').click(); await pg.wait_for_timeout(60)
                await m('a la mesa'); await B('Aún no me la he comido').click(); await ve('/comida/tanda'); await m('tanda'); await pg.locator('.tanda button').first.click(); await m('tanda marcada'); await ve('/comida/aprende'); await m('aprende'); await ve('/hoy/dia',21); await m('manana')
                await cx.close()
        for r in res[:40]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
