# Mide las pantallas del día (tres toques, disco, siguiente paso y salida) a cuatro anchos, de día y de noche, con las mismas reglas que las demás. Todo inventado
from pathlib import Path
exec(Path(__file__).with_name('medir-mejoras.py').read_text().split('def picoteo')[0])
CENAS=[{'kcal':620,'alimentos':al('200|Salmón,200|Patata')},{'kcal':470,'alimentos':al('250|Merluza,200|Calabacín')}]
DIETA2=json.loads(json.dumps(DIETA)); DIETA2['menus'][0]['comidas'][1]['opciones']=CENAS
def ent(h): return dict(id=str(uuid.uuid4()),fecha=F(D(h)),titulo='Espalda',tipo='fuerza',bloques=[],calentamiento_min=10,tabla_min=40,esfuerzo=7,kcal=300,peso_kg=80,tiene_foto=False,fase='hecho',leida=True)
def dia(**k): return {**dict(id=str(uuid.uuid4()),fecha=F(HOY),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
TARDE=dict(pasos=4200,sueno=7,energia=3,estres=2,comidas={'Comida':{'hecha':True,'op':0,'n':{'kcal':1100,'p':60,'h':50,'g':20}}},extras=[{'n':'Tarta','kcal':450,'p':5,'h':50,'g':20}])
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=0; primero=True; v=0
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(3000*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t: pg.get_by_role('button',name=t,exact=True); H=pg.locator('.hoja[open]'); HB=lambda t: H.get_by_role('button',name=t,exact=True)
                async def m(n):
                    nonlocal vistas; vistas+=1; await mide(pg,f'{d}/{n}',w,res)
                async def pon(h,**k):
                    nonlocal v; v+=1; pide('/_poner',{'limpia':['dias']}); pide('/_sembrar',{'dias':[dia(**k)] if k else []}); await pg.evaluate("indexedDB.databases().then(l=>Promise.all(l.map(x=>new Promise(r=>{const o=indexedDB.open(x.name);o.onsuccess=()=>{const d=o.result;if(!d.objectStoreNames.contains('dias')){d.close();return r()}const t=d.transaction('dias','readwrite');t.objectStore('dias').clear();t.oncomplete=()=>{d.close();r()}}}))))")
                    await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(h,0))); await pg.goto(U+f'?m={v}#/hoy/dia'); await pg.wait_for_timeout(1100)
                await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(8,0))); await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); primero=False; await pg.wait_for_selector('.menu'); pide('/_sembrar',{'dietas':[DIETA2],'entrenos':[ent(2),ent(4)]})
                else: await B('Entrar').click()
                await pg.wait_for_selector('.menu'); await pg.wait_for_timeout(400)
                await pon(8); await m('toques'); await pg.get_by_role('group',name='Horas dormidas').get_by_role('button',name='6',exact=True).click(); await m('toques a medias')
                await pon(19,**TARDE); await m('dos pasos'); await B('Ver qué puedo hacer').click(); await m('hoja del paso'); await HB('Lo hago ahora').click(); await m('paseo en marcha')
                await pon(19,**{**TARDE,'ajuste':{'molesta':F(HOY)}}); await m('con molestias'); await B('Me voy a salir').click(); await m('salir'); await H.get_by_role('button',name='Copas').click(); await m('salir copas'); await pg.locator('.hoja[open]').get_by_role('button',name=re.compile('^Me apunto')).click(); await pg.wait_for_timeout(500); await m('con salida'); await pon(12,sueno=6,energia=3,estres=2); await m('a plomo'); await cx.close()
        for r in res[:60]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
