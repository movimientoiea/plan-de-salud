# Mide lo de comer fuera y las medidas de casa, con las mismas reglas que las demás. Todo inventado
import re
from pathlib import Path
exec(Path(__file__).with_name('medir-mejoras.py').read_text().split('def picoteo')[0])
O=lambda k,t: {'kcal':k,'alimentos':al(t)}
NN=lambda c,h,*o: {'nombre':c,'hora':h,'nota':'','opciones':list(o)}
DIETA3=json.loads(json.dumps(DIETA)); DIETA3['menus']=[{'nombre':'Todos los días','comidas':[NN('Comida','14:30',O(700,'200|Salmón,200|Patata,10|Aceite de oliva')),NN('Merienda','18:00',O(200,'120|Yogur natural,58|Pan de molde integral,18|Crema de cacahuete')),NN('Cena','21:30',O(500,'200|Merluza,200|Calabacín'),O(480,'120|Huevo,200|Calabacín'))]},{'nombre':'Víspera de una celebración','papel':'vispera','comidas':[NN('Comida','14:30',O(500,'150|Pavo (pechuga),150|Tomate')),NN('Cena','21:30',O(400,'200|Lubina,150|Espinacas'))]},{'nombre':'Día de celebración','papel':'evento','comidas':[NN('Comida','14:00',O(450,'200|Gambas,200|Lechuga')),NN('Merienda','18:00',O(120,'150|Manzana'))]},{'nombre':'Vuelta a lo de siempre','papel':'despues','comidas':[NN('Comida','14:30',O(550,'180|Conejo,150|Judías verdes')),NN('Cena','21:30',O(420,'200|Dorada,200|Calabacín'))]}]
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
                G=lambda n: H.get_by_role('group',name=n); X=lambda n,k: G(n).get_by_role('button',name=k,exact=True)
                await ve('/comida/abre/Merienda'); await m('piezas'); await H.get_by_role('button',name=re.compile('rebanadas')).click(); await m('cuánto pesa')
                await ve('/hoy/semana'); await pg.locator('.de-semana button').nth(HOY.weekday()).click(); await pg.wait_for_timeout(300)
                if await X('Planes','Nada').get_attribute('aria-pressed')!='true': await X('Planes','Nada').click(); await pg.wait_for_timeout(400)
                await X('Planes','Cena fuera').click(); await pg.wait_for_timeout(500); await m('cena fuera'); await X('Planes','Comida fuera').click(); await pg.wait_for_timeout(500); await m('las dos fuera')
                await ve('/comida'); await m('día de comer fuera'); await ve('/comida/abre/Cena'); await m('la cena fuera'); await ve('/comida/mesa'); await m('mesa'); await ve('/comida/compra'); await m('compra'); await ve(f"/comida/dieta/{DIETA3['id']}"); await pg.get_by_role('group',name='Menús').get_by_role('button').nth(2).click(); await m('papel del menú'); await ve('/ayuda/planfuera'); await m('guía')
                await cx.close()
        for r in res[:40]: print(r)
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
