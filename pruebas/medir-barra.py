# Mide las pantallas de la segunda tanda (barra, entrenador, carta, entreno a tu medida, «Tú, contra ti» y cámara). Todo inventado
from pathlib import Path
exec(Path(__file__).with_name('medir-dia.py').read_text().split('async def main')[0].replace("'medir-mejoras.py'","'medir-mejoras.py'"))
ID='11111111-2222-4333-8444-555555555555'; COME={'Comida':{'hecha':True,'op':0,'n':{'kcal':1100,'p':60,'h':50,'g':20}}}
ej=lambda n,kg,s=4,m='espalda': dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps='10',kg=kg,detalle='',musculos=[m],dudoso=False)
def con(h,*x,fase='hecho',i=None): e={**ent(h),'fase':fase,'bloques':[{'nombre':'','formato':'','ejercicios':list(x)}]}; return {**e,'id':i or e['id'],**({'esfuerzo':None,'kcal':None} if fase!='hecho' else {})}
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
                largo=dict(dias=[en(h,pasos=10500 if h<20 else 6300,comidas=COME,sueno=6.5 if h<20 else 7,energia=4,estres=2,hambre=2) for h in [*range(1,17),*range(28,42)]]+[en(0,sueno=4,energia=2,estres=4)],entrenos=[con(h,ej('Remo con barra en el banco inclinado',60 if h<20 else 50),ej('Curl',12,3,'bíceps')) for h in (1,3,5,8,10,12,29,31,33,36)]+[con(0,ej('Remo con barra en el banco inclinado',None),ej('Curl',None,3,'bíceps'),fase='borrador',i=ID)])
                await pon('/progreso/barra',**largo); await m('la barra'); await pon('/progreso/barra',nivel=1); await m('nivel nuevo'); await pon('/hoy/dia',nivel=1); await m('hoy con nivel y entrenador'); await pon('/progreso/antes'); await m('contra ti'); await pon(f'/progreso/carta/{F(D(7+HOY.weekday()))}'); await m('la carta'); await pon('/progreso/semana'); await m('semana'); await pon(f'/entreno/{ID}'); await m('un punto menos')
                largo['dias'][-1]=en(0,sueno=8,energia=4,estres=2); await pon(f'/entreno/{ID}',**largo); await m('a por marca'); await pon('/progreso/barra',dias=[en(0,sueno=8)]); await m('barra casi vacía'); await pon('/progreso/antes'); await m('sin con qué comparar'); await pon('/progreso/fotos'); await m('fotos'); await B('Hacerlas con la silueta').click(); await pg.wait_for_timeout(1500); await m('la silueta'); await cx.close()
        for r in res[:60]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
