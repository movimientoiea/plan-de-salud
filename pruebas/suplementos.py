# Tus suplementos: los que tienes salen a su hora, y se compran, se acaban, se paran y se quitan desde la app. Todo inventado
import asyncio, json, re, sys, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); hoy=dt.date.today(); F=lambda d: d.isoformat(); al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[{'cuando':'Con la comida','cosas':['2 cápsulas de calcio'],'nota':''},{'cuando':'Después de entrenar','cosas':['10 g de colágeno'],'nota':'Con agua'}],menus=[{'nombre':'Todos los días','comidas':[{'nombre':n,'hora':h,'nota':'','opciones':[{'kcal':k,'alimentos':al('200|Ternera magra,170|Verdura variada')}]} for n,h,k in (('Comida','14:30',640),('Cena','21:30',520))]}])
tm=lambda m,c,**k: {**dict(m=m,c=c,si=None,dias=None,tope=None),**k}
uno=lambda i,n,*t,**k: {**dict(id=i,n=n,tengo=True,parado=False,hasta=None,descansa=0,nota='',tomas=list(t)),**k}
otro=(hoy.weekday()+2)%7 # un día de la semana que no es hoy, como los cuenta la app (domingo, 0)
LISTA=[uno('gua','Guaraná',tm('manana','1 cápsula',tope='16:00')),uno('cal','Calcio',tm('comida','2 cápsulas'),tm('cena','1 cápsula'),descansa=28),uno('esp','Espirulina',tm('comida','3 pastillas')),uno('col','Colágeno',tm('despues','10 g',si='entreno'),tm('comida','15 g',si='descanso')),uno('hie','Hierro',tm('comida','1 cápsula'),tengo=False),uno('yod','Yodo',tm('comida','1 perla',dias=[(otro+1)%7])),uno('val','Valeriana',tm('suelto','1 pastilla'),sueno=True)]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; M=lambda: pg.locator('main').inner_text(); reloj=lambda h,m=0: pg.clock.set_system_time(dt.datetime.combine(hoy,dt.time(h,m))); A=pg.locator('.supl-ahora')
        L=lambda: {x['id']:x for x in pide('/_ver')['T']['perfil'][0]['suplementos']['lista']}; dia=lambda: next((y for y in pide('/_ver')['T']['dias'] if y['fecha']==F(hoy)),{}).get('suplementos') or {}
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                try:
                    if f(): return True
                except Exception: pass
                await pg.wait_for_timeout(200)
            return False
        async def ve_en(r): await pg.goto(U+'#/yo'); await pg.wait_for_timeout(150); await pg.goto(U+r); await pg.wait_for_timeout(350)
        async def pon(l):
            pide('/_poner',{'perfil':{'suplementos':{'lista':l},'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); await pg.reload(); await pg.wait_for_timeout(1500)
        await reloj(14,20); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_selector('text=Empieza por una foto')
        pide('/_sembrar',{'dietas':[DIETA]}); await pg.reload(); await pg.wait_for_timeout(1500)
        # 1. Sin lista propia, todo como antes; y se puede empezar con los de la dieta
        ve('sin lista, Hoy no dice nada', await A.count()==0); await ve_en('#/comida'); ve('y en Comida, los de la dieta', '2 cápsulas de calcio' in await M()); await pg.get_by_role('link',name=re.compile('^Mis suplementos')).click(); await pg.wait_for_timeout(300); await S('p1-vacio'); await B('Empezar con los de mi dieta').click(); ve('empieza con los de la dieta', await hasta(lambda: [(x['n'],x['tomas'][0]['m'],x['tomas'][0]['c']) for x in L().values()]==[('Calcio','comida','2 cápsulas'),('Colágeno','despues','10 g')]), pide('/_ver')['T']['perfil'][0].get('suplementos'))
        # 2. En Hoy, solo los que tienes y a su hora
        await pon(LISTA); await ve_en('#/hoy'); t=await A.inner_text(); await S('p2-hoy',full_page=True)
        ve('a la hora de comer, los de la comida', 'Con la comida' in t and 'Calcio' in t and 'Espirulina' in t, t); ve('los que no tienes, no', 'Hierro' not in t); ve('ni los de otro día de la semana', 'Yodo' not in t); ve('ni los de otra hora', 'Guaraná' not in t); ve('lo de descanso, con su condición', 'Si no entrenas' in t and '15 g' in t)
        await A.get_by_role('checkbox',name=re.compile('^Calcio')).click(); ve('se marca', await hasta(lambda: dia().get('cal.0') is True and not dia().get('cal.1'))); await A.get_by_role('checkbox',name=re.compile('^Colágeno')).click(); await A.get_by_role('checkbox',name=re.compile('^Espirulina')).click(); ve('todos marcados', await hasta(lambda: dia().get('esp.0') and dia().get('col.1'))); await pg.wait_for_timeout(300); ve('y se quita de Hoy', await A.count()==0)
        # 3. En Comida, el día entero
        await ve_en('#/comida'); t=re.sub(r'\s+',' ',await M()); await S('p3-comida',full_page=True); ve('el día entero en Comida', 'Con la comida, 14:30' in t and '3 de 3' in t and 'Con la cena, 21:30' in t and 'Solo si hace falta' in t, t[-900:]); ve('al marcar el de descanso, sobra el de entrenar', 'Al acabar de entrenar' not in t); ve('la lista de la dieta ya no sale dos veces', '2 cápsulas de calcio' not in t)
        await B(re.compile('^A media mañana')).click(); await pg.wait_for_timeout(250); await S('p4-hoja'); await H.get_by_role('checkbox').click(); ve('se marca desde Comida', await hasta(lambda: dia().get('gua.0'))); await H.get_by_role('checkbox').click(); await hasta(lambda: not dia().get('gua.0')); await pg.keyboard.press('Escape'); await reloj(17); await ve_en('#/comida'); await B(re.compile('^A media mañana')).click(); await pg.wait_for_timeout(250); ve('pasada su hora, avisa', 'Hoy ya no: es para antes de las 16:00' in await H.inner_text()); await pg.keyboard.press('Escape')
        # 4. Los tomo todos, y deshacer
        await reloj(21,30); pide('/_poner',{'dia':{'fecha':F(hoy),'suplementos':{}}}); await pon([*LISTA,uno('mag','Magnesio marino',tm('cena','2 cápsulas'))]); await ve_en('#/hoy'); ve('la cena', 'Con la cena' in await A.inner_text()); await B('Los he tomado todos').click(); ve('los dos de un toque', await hasta(lambda: dia().get('cal.1') and dia().get('mag.0'))); await B('Deshacer').click(); ve('y se deshace', await hasta(lambda: not dia().get('cal.1') and not dia().get('mag.0')))
        # 5. Comprar, acabarse, parar, añadir, corregir y quitar
        await ve_en('#/comida/suplementos'); await S('p5-mios',full_page=True); t=await M(); ve('lo que falta, aparte', 'Por comprar' in t and t.index('Hierro')>t.index('Por comprar'))
        await pg.get_by_role('switch',name='Tengo Hierro').click(); ve('comprado', await hasta(lambda: L()['hie']['tengo'])); await B(re.compile('^Calcio')).click(); await pg.wait_for_timeout(300); await S('p6-editor',full_page=True); await B('Se me ha acabado').click(); ve('se acaba y descansa', await hasta(lambda: not L()['cal']['tengo'] and L()['cal']['hasta']==F(hoy+dt.timedelta(days=28)))); await pg.wait_for_timeout(300); ve('y se dice hasta cuándo', 'Descansa hasta el' in await M())
        await B(re.compile('^Espirulina')).click(); await B('Pararlo').click(); ve('parado', await hasta(lambda: L()['esp']['parado'])); await B(re.compile('^Espirulina')).click(); await B('Volver a tomarlo').click(); ve('y otra vez', await hasta(lambda: not L()['esp']['parado']))
        await B('Añadir un suplemento').click(); await H.get_by_label('Nombre').fill('levadura de cerveza'); await H.get_by_role('button',name='Con la cena').click(); await H.get_by_label('Cuánto').fill('2 pastillas'); await H.get_by_role('button',name='Días sueltos').click(); await H.get_by_role('button',name='L',exact=True).click(); await H.get_by_role('button',name='Guardar').click(); ve('añadido', await hasta(lambda: [(x['n'],x['tomas'][0]['m'],x['tomas'][0]['c'],x['tomas'][0]['dias']) for x in L().values()][-1]==('Levadura de cerveza','cena','2 pastillas',[1])), list(L().values())[-1])
        await B(re.compile('^Levadura')).click(); await H.get_by_label('Cuánto').fill('3 pastillas'); await H.get_by_role('button',name='Añadir otra toma').click(); await H.get_by_role('button',name='Guardar').click(); ve('corregido', await hasta(lambda: len(list(L().values())[-1]['tomas'])==2 and list(L().values())[-1]['tomas'][0]['c']=='3 pastillas')); await B(re.compile('^Levadura')).click(); await B('Quitarlo de la lista').click(); ve('quitado', await hasta(lambda: len(L())==8)); await B('Deshacer').click(); ve('y se puede recuperar', await hasta(lambda: len(L())==9))
        await B('Cambiar las horas').click(); await pg.wait_for_timeout(200); await S('p7-horas'); await H.get_by_label('Con la cena').fill('20:15'); await pg.keyboard.press('Tab'); ve('las horas se cambian', await hasta(lambda: pide('/_ver')['T']['perfil'][0]['suplementos']['horas']['cena']=='20:15'))
        # 6. En una noche de sala, nada que dé sueño; y con un entreno hoy, lo de entrenar
        pide('/_poner',{'perfil':{'turnos':{'si':True},'suplementos':{'lista':LISTA},'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()},'dia':{'fecha':F(hoy),'turno':'noche','suplementos':{}}}); await pg.reload(); await pg.wait_for_timeout(1500); await ve_en('#/comida'); ve('de noche en la sala, nada que dé sueño', 'Valeriana' not in await M() and 'Solo si hace falta' not in await M())
        pide('/_sembrar',{'entrenos':[dict(id=str(uuid.uuid4()),fecha=F(hoy),fase='hecho',titulo='Pierna',tipo='fuerza',bloques=[],calentamiento_min=10,tabla_min=50,esfuerzo=7,peso_kg=82,kcal=300,leida=True,tiene_foto=False)]}); await pg.reload(); await pg.wait_for_timeout(1500); await ve_en('#/comida'); t=await M(); ve('con entreno, el de entrenar', 'Al acabar de entrenar' in t); await B(re.compile('^Con la comida')).click(); await pg.wait_for_timeout(250); ve('y sobra el de descanso', 'Colágeno' not in await H.inner_text())
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal+(['errores'] if err else [])); await b.close()
asyncio.run(main())
