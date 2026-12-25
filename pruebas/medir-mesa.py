# Mide las pantallas de la tercera tanda (respira, salir de noche, banco de sueño, previsión, lo aprendido, la semana en la mesa y la compra). Todo inventado
from pathlib import Path
exec(Path(__file__).with_name('medir-dia.py').read_text().split('async def main')[0].replace("'medir-mejoras.py'","'medir-mejoras.py'"))
def en(h,**k): return {**dia(**k),'fecha':F(D(h))}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); res=[]; vistas=0; primero=True; v=0
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(3000*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce',permissions=['camera']); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t: pg.get_by_role('button',name=t,exact=True)
                async def m(n):
                    nonlocal vistas; vistas+=1; await mide(pg,f'{d}/{n}',w,res)
                async def pon(ruta,h=17,nivel=9,**t):
                    nonlocal v; v+=1
                    if t: pide('/_poner',{'limpia':['dias','entrenos']}); pide('/_sembrar',t); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
                    await pg.evaluate(f"localStorage.setItem('plan-nivel',{nivel})"); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(h,0))); await pg.goto(U+f'?m={v}#{ruta}'); await pg.wait_for_timeout(1100)
                await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(8,0))); await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); primero=False; await pg.wait_for_selector('.menu'); pide('/_sembrar',{'dietas':[DIETA2]})
                else: await B('Entrar').click()
                await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(400)
                l=[en(h,sueno=5.5 if h%2 else 7.5,energia=3,estres=4 if h%4==1 else 2,antojos=[{'h':'22:10','que':'dulce','fin':'paso'}] if h%2 and h%7 else []) for h in range(2,41)]
                pide('/_poner',{'perfil':{'turnos':{'si':True},'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}})
                await pon('/hoy/dia',h=10,dias=l+[en(1,turno='noche',sueno=7),en(0,turno='oficina',sueno=4.5,energia=3,estres=5)],entrenos=[ent(5)]); await m('hoy, saliendo de noche'); await pon('/hoy/dia',h=18); await m('la siesta hecha'); await pon('/progreso/sueno'); await m('banco'); await pon('/comida/prevision'); await m('previsión'); await pon('/comida'); await m('comida'); await pon('/progreso/aprendido'); await m('lo aprendido')
                await pon('/comida/mesa',h=10); await m('la mesa'); await pg.locator('main .filas button').nth(1).click(); await pg.wait_for_timeout(400); await m('un día'); await pg.get_by_role('button',name='Listo').click(); await pon('/comida/compra'); await pg.locator('main .filas button').first.click(); await m('la compra')
                await pon('/respira'); await m('respira'); await B('Empezar').click(); await pg.wait_for_timeout(400); await m('respirando'); await pon('/comida/prevision',dias=[en(0,sueno=8)]); await m('sin datos'); await cx.close()
        for r in res[:60]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
