# Mide las pantallas del programa del frente a cuatro anchos, de día y de noche, con las mismas reglas que las demás. Todo inventado
from pathlib import Path
exec(Path(__file__).with_name('medir-mejoras.py').read_text().split('def picoteo')[0])
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=0; primero=True
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(3000*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t: pg.get_by_role('button',name=t,exact=True); H=pg.locator('.hoja[open]'); HB=lambda t: H.get_by_role('button',name=t,exact=True); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(21,0)))
                await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); primero=False
                else: await B('Entrar').click()
                await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(500)
                async def m(n): nonlocal vistas; vistas+=1; await mide(pg,f'{d} {n}',w,res)
                async def pon(frente,dias=(),r='#/yo/frente'):
                    pide('/_poner',{'limpia':['dias'],'perfil':{'frente':frente,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'dias':[dict(id=str(uuid.uuid4()),fecha=F(D(n)),menu=None,comidas={},extras=[],antojos=[],suplementos={},frente=x) for n,x in dias]}); pon.n+=1; await pg.goto(U+f'?m={pon.n}{r}'); await pg.wait_for_timeout(1100)
                pon.n=0; esc=lambda: pg.keyboard.press('Escape')
                await pon(None); await m('frente apagado'); await B('Empezar la preparación').click(); await m('comprobación'); await HB('Nada de esto').wait_for(); await H.get_by_role('checkbox').first.click(); await HB('Seguir').click(); await m('médico'); await HB('Lo haré estos días').click(); await m('preparación')
                for x in ('Tus motivos','Tus dos momentos','Una cita','El café y la casa','Tu día'):
                    await pg.locator('main').get_by_role('button',name=re.compile('^'+x)).click(); await m(x)
                    if x=='Tus dos momentos': await H.get_by_role('button',name='El coche').first.click(); await H.get_by_role('button',name='Gente que fuma').nth(1).click(); await m('momentos con hora')
                    if x=='Tu día': await HB('Ya lo he hablado').click(); await pg.wait_for_timeout(3800); await m('elegir día')
                    await esc(); await pg.wait_for_timeout(250)
                base={'si':True,'cual':'humo','desde':F(D(60)),'medico':'nada','motivos':'Subir la cuesta del parque sin parar\nY que la ropa huela a limpio','momentos':[{'que':'pausa','h':'11:15'},{'que':'gente','h':'21:10'}],'cita':'pedida','cafe':True,'gasto':35}
                await pon({**base,'dia':F(D(-4))}); await m('día elegido'); await pg.goto(U+'?m=99#/hoy/dia'); await pg.wait_for_timeout(700); await m('hoy preparación')
                await pon({**base,'dia':F(D(9))},[(n,{'sin':n>3}) for n in range(1,10)]); await m('mes'); await pg.goto(U+'?m=98#/hoy/dia'); await pg.wait_for_timeout(700); await m('hoy mes'); await B('He fumado').click(); await m('he fumado'); await H.get_by_role('button',name='Los nervios').click(); await HB('Apuntarlo').click(); await m('ayuda tras varios'); await HB('Seguir').click()
                await B('Tengo ganas').click(); await m('ganas'); await H.locator('summary').click(); await m('ayuda ahora'); await HB('Respirar').click(); await m('respirar'); await HB('Ya está').click(); await HB('Aún siguen').click(); await pg.wait_for_timeout(200); await HB('Mis motivos').click(); await m('leer motivos'); await HB('Ya está').click(); await m('cómo vas'); await esc()
                await pon({**base,'dia':F(D(35))},[(n,{'sin':True} if n>7 else {}) for n in range(1,36)]); await m('toca repaso'); await B('Hacer el repaso de la semana').click(); await m('repaso sin tocar'); [await HB('Añadir un día').click() for _ in range(4)]; await m('repaso'); await H.get_by_role('button',name='Mal').click(); await HB('Guardar el repaso').click(); await m('repaso mal'); await esc(); await pg.wait_for_timeout(300)
                await pon({**base,'dia':F(D(35))},[(n,{'sin':True}) for n in range(8,36)],r='#/hoy/dia'); await m('hoy repaso'); await pon({**base,'dia':F(D(400))},[(30,{'repaso':{'hasta':F(D(31)),'dias':342,'fumados':0,'como':'bien'}})]); await m('un año'); await B('Borrar todo lo de este programa').click(); await m('borrar'); await esc(); await cx.close()
        for r in res[:60]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
