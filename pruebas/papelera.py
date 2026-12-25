# La papelera: lo quitado en 30 días sale y vuelve a su sitio, sin pisar nada. Todo inventado
import asyncio, json, urllib.request, uuid, datetime as dt, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2026,11,20)

uid=lambda k: f'{k}0000000-0000-4000-8000-000000000000'; AHORA=dt.datetime.now(dt.timezone.utc)
hace=lambda n: (AHORA-dt.timedelta(days=n,minutes=5)).isoformat().replace('+00:00','Z'); D=lambda n: F(dt.date.today()-dt.timedelta(days=n))
B1=[{'nombre':'','formato':'','ejercicios':[dict(k='a',nombre='Remo con barra',series=3,reps='10',kg=50,detalle='',musculos=['espalda'],peso=True,dudoso=False),dict(k='b',nombre='Plancha',series=3,reps='40 s',kg=None,detalle='',musculos=['abdomen'],peso=False,dudoso=False)]}]
ent=lambda k,t,n,**x: dict(id=uid(k),fecha=D(n),fase='hecho',titulo=t,tipo='fuerza',bloques=B1,calentamiento_min=10,tabla_min=45,esfuerzo=7,peso_kg=82,kcal=300,cuenta=True,nota='',leida=True,tiene_foto=False,**x)
T=lambda t: pide('/_ver')['T'][t]
fila=lambda t,k: next(x for x in T(t) if x['id']==uid(k))
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); err=[]
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None)
        B=lambda t,**k: pg.get_by_role('button',name=t,**k); M=lambda: pg.locator('main').inner_text(); H=pg.locator('.hoja[open]').last
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_selector('nav')
        async def quieta(): await pg.wait_for_timeout(1100)
        await quieta(); pide('/_poner',{'limpia':['medidas']})
        await pg.goto(U+'#/yo'); await pg.wait_for_timeout(300); ve('vacía, lo explica','Lo que quites, 30 días' in await M()); await pg.goto(U+'#/yo/papelera'); await pg.wait_for_timeout(250); ve('vacía por dentro','No hay nada' in await M())
        q=dict(borrado=True)
        pide('/_sembrar',{'entrenos':[ent(1,'Pierna',3,**q,actualizado=hace(2)),ent(2,'Muy viejo',60,**q,actualizado=hace(31)),ent(3,'Al límite',50,**q,actualizado=hace(29)),dict(id=uid(4),fecha=D(1),fase='borrador',titulo='',tipo='fuerza',bloques=[],tiene_foto=False,**q),ent(5,'Sigue aquí',1)],
            'tablas':[dict(id=uid(1),nombre='Espalda del lunes',tipo='fuerza',bloques=B1,**q,actualizado=hace(1))],
            'dietas':[dict(id=uid(1),nombre='Dieta de otoño',desde=D(40),hasta=None,activa=False,menus=[],suplementos=[],capturas=0,leida=True,**q,actualizado=hace(4))],
            'retratos':[dict(id=uid(1),fecha=D(9),pose='perfil',ancho=3,alto=4,**q,actualizado=hace(5))],
            'platos':[dict(id=uid(1),fecha=D(0),hora='14:00',comida=None,fotos=0,titulo='Tortilla de patatas',items=[dict(n='Tortilla',g=200,kcal=300,p=12,h=20,**{'g_':0})],kcal=300,p=12,h=20,g=15,leida=True,apuntado=True,**q,actualizado=hace(3))],
            'medidas':[dict(id=uid(1),fecha=D(8),kg=84,cintura=90,**q,actualizado=hace(6)),dict(id=uid(2),fecha=D(7),kg=83,actualizado=hace(7)),dict(id=uid(3),fecha=D(7),cintura=88,**q,actualizado=hace(8)),dict(id=uid(4),fecha=D(7),kg=99,**q,actualizado=hace(9)),dict(id=uid(5),fecha=D(6),**q,actualizado=hace(1))]})
        await pg.goto(U+'?a=1#/yo/papelera'); await pg.wait_for_selector('text=Pierna'); await pg.wait_for_timeout(500); t=await M(); await pg.screenshot(path='/tmp/v/papelera.png',full_page=True)
        ve('sale todo lo de 30 días',all(x in t for x in('Pierna','dos ejercicios','Al límite','Espalda del lunes','Dieta de otoño','Tu foto de perfil','Tortilla de patatas','300 kcal','Tus medidas','Cintura','99 kg')),t)
        ve('ni lo más viejo, ni lo vacío, ni lo que sigue','Muy viejo' not in t and 'Sigue aquí' not in t and await pg.locator('main li').count()==9,await pg.locator('main li').count())
        ve('dice lo que queda','Quedan 28 días' in t and 'Último día' in t); o=[(await x.inner_text()).split('\n')[0] for x in await pg.locator('main li').all()]; ve('lo último quitado, arriba',o[0]=='Espalda del lunes' and o[-1]=='Al límite',o)
        await pg.goto(U+'#/yo'); await pg.wait_for_timeout(300); ve('Yo cuenta cuántas','Nueve cosas que puedes recuperar' in await M()); await pg.goto(U+'#/yo/papelera'); await pg.wait_for_timeout(300)
        async def r(n): await B(re.compile('^Recuperar '+n)).first.click(); await pg.wait_for_timeout(250); d=await pg.locator('.toast').inner_text(); await quieta(); return d
        ve('entreno','Entreno recuperado' in await r('Pierna') and not fila('entrenos',1)['borrado']); ve('tabla','Tabla recuperada' in await r('Espalda') and not fila('tablas',1)['borrado']); ve('foto','Foto recuperada' in await r('Tu foto') and not fila('retratos',1)['borrado'])
        ve('dieta, sin cambiar la que sigues','Tus dietas' in await r('Dieta') and not fila('dietas',1)['borrado'] and not fila('dietas',1)['activa'])
        await r('Tortilla'); d=[x for x in T('dias') if x['fecha']==D(0)]; ve('el plato vuelve a contar en su día',not fila('platos',1)['borrado'] and len(d)==1 and [e['n'] for e in d[0]['extras']]==['Tortilla de patatas'],d and d[0].get('extras'))
        ve('medidas enteras','Medidas recuperadas' in await r('Tus medidas') and not fila('medidas',1)['borrado'] and fila('medidas',1)['cintura']==90)
        await r('Cintura'); ve('un dato suelto vuelve con los de su día',fila('medidas',2)['cintura']==88 and fila('medidas',2)['kg']==83 and fila('medidas',3)['cintura'] is None)
        ve('no pisa el que ya hay','ya tiene otro dato' in await r('Peso') and fila('medidas',2)['kg']==83 and '99 kg' in await M()); ve('quedan dos',await pg.locator('main li').count()==2)
        # Quitar un dato de un día con varios: sale en la papelera y vuelve
        await pg.goto(U+'#/progreso/cuerpo'); await pg.wait_for_timeout(300); await B(re.compile('^Cintura')).click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name=re.compile('^Quitar')).first.click(); await quieta(); await H.get_by_role('button',name='Cerrar').click(); s=[m for m in T('medidas') if m.get('cintura')==88]; ve('el dato pasa a una fila suya, borrada',len(s)==1 and s[0]['borrado'] and fila('medidas',2)['cintura'] is None and not fila('medidas',2)['borrado'],s)
        await pg.goto(U+'#/yo/papelera'); await pg.wait_for_timeout(300); ve('y sale en la papelera','Cintura' in await M()); await r('Cintura'); ve('y vuelve',fila('medidas',2)['cintura']==88)
        await pg.goto(U+'#/progreso/cuerpo'); await pg.wait_for_timeout(300); await B(re.compile('^Cintura')).click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name=re.compile('^Quitar')).first.click(); await pg.wait_for_timeout(200); await pg.locator('.toast button').dispatch_event('click'); await quieta(); await H.get_by_role('button',name='Cerrar').click(); ve('deshacer lo deja como estaba',fila('medidas',2)['cintura']==88); await pg.goto(U+'#/yo/papelera'); await pg.wait_for_timeout(300); ve('y no lo repite en la papelera',await pg.locator('main li').count()==2,await M())
        # Quitar un entreno y recuperarlo, sin cobertura
        await cx.set_offline(True); await pg.goto(U+'#/entreno/'+uid(5)); await pg.wait_for_timeout(300); await B('Quitar este entreno').click(); await pg.wait_for_timeout(300); await pg.evaluate("location.hash='#/yo/papelera'"); await pg.wait_for_timeout(300); ve('sin cobertura, lo recién quitado sale arriba','Sigue aquí' in (await pg.locator('main li').first.inner_text()) and 'Quedan 30 días' in (await pg.locator('main li').first.inner_text()),await M())
        await B(re.compile('^Recuperar Sigue')).click(); await pg.wait_for_timeout(250); ve('y vuelve sin cobertura','Sigue aquí' not in await pg.locator('main ul').inner_text()); await cx.set_offline(False); await pg.reload(); await quieta(); ve('y así se queda en la nube',not fila('entrenos',5)['borrado'])
        await pg.goto(U+'#/yo/guia/borre'); await B('Enséñamelo').click(); await pg.wait_for_timeout(700); ve('la guía la señala','Papelera' in await pg.locator('.senalado').inner_text())
        err=[e for e in err if 'Failed to load resource' not in e and 'ERR_INTERNET' not in e]; ve('sin errores',not err,err[:3]); print('OK',ok,'MAL',len(mal),mal); await b.close()
asyncio.run(main())
