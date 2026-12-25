# Mide «Tu semana, viva»: la propuesta, un día, hoy sí, hoy no, malo, ayer y la que viene. Todo inventado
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
                    if t: pide('/_poner',{'limpia':['dias','entrenos','semanas']}); pide('/_sembrar',t); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos','semanas'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
                    await pg.evaluate(f"localStorage.setItem('plan-nivel',{nivel})"); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(h,0))); await pg.goto(U+f'?m={v}#{ruta}'); await pg.wait_for_timeout(1100)
                await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(8,0))); await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); primero=False; await pg.wait_for_selector('.menu'); pide('/_sembrar',{'dietas':[DIETA2]})
                else: await B('Entrar').click()
                await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(400)
                pide('/_poner',{'perfil':{'turnos':{'si':True},'dias_semana':4,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}})
                LU=HOY-dt.timedelta(days=HOY.weekday()); hoy_=HOY.weekday(); e0=[ent(15)]
                def sem(m,**k):
                    d=[{'m':x,'t':'oficina' if n<5 else 'libre'} for n,x in enumerate(m)]
                    for n,c in k.items(): d[int(n[1])].update(c)
                    return [dict(id=str(uuid.uuid4()),lunes=F(LU),plan={'meta':sum(x>0 for x in m),'base':m,'d':d})]
                m7=[60 if n in (hoy_,(hoy_+1)%7,(hoy_+3)%7,(hoy_+5)%7) else 0 for n in range(7)]; H=lambda t: pg.locator('.hoja[open]').get_by_role('button',name=t,exact=True); de=[en(0,turno='oficina',sueno=7.5,energia=4,estres=2)]
                await pon('/hoy/dia',entrenos=e0,dias=de); await m('se ofrece'); await pon('/hoy/semana'); await m('propuesta'); await pg.locator('.de-semana button').nth(6).click(); await pg.wait_for_timeout(400); await H('Sala de día').click(); await H('Comida fuera').click(); await pg.wait_for_timeout(500); await H('Cena fuera').click(); await pg.wait_for_timeout(500); await H('Copas').click(); await pg.wait_for_timeout(600); await H('60').click(); await pg.wait_for_timeout(500); await m('un día')
                await pon('/hoy/dia',entrenos=e0,dias=de,semanas=sem(m7)); await m('hoy entrenas'); await B('Hoy no entreno').click(); await pg.wait_for_timeout(400); await m('hoy no'); await H('Sin tiempo').click(); await pg.wait_for_timeout(200); await m('sin tiempo'); await H('Me duele algo').click(); await pg.wait_for_timeout(200); await m('me duele'); await H('Vale, hoy descanso').click(); await pg.wait_for_timeout(600); await m('apuntado no'); await pon('/hoy/semana'); await m('la semana en marcha')
                await pon('/hoy/dia',entrenos=e0,dias=de,semanas=sem([0 if n==hoy_ else 60 for n in range(7)])); await m('no tocaba'); await B('Ha cambiado algo hoy').click(); await pg.wait_for_timeout(400); await m('ha cambiado algo'); await pg.locator('.hoja[open]').get_by_role('button',name=re.compile('^Estoy malo')).click(); await pg.wait_for_timeout(700); await m('malo')
                await pon('/hoy/semana/que-viene'); await m('la que viene'); await cx.close()
        for r in res[:60]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
