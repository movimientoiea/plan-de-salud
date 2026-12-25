# Mejora 6: el día según el turno. Todo inventado
import asyncio, json, urllib.request, uuid, datetime as dt, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def ronda(): return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':'ronda-de-prueba'},method='POST')).read())
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.datetime.now().date(); AYER=HOY-dt.timedelta(days=1)
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':1100,'alimentos':al('200|Boniato,250|Lomo de cerdo')}]},{'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':900,'alimentos':al('240|Bacalao,90|Pan integral')}]}]}])
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0

        ve('sin turnos, Hoy no cambia', await pg.locator('.de-turno').count()==0)
        pide('/_sembrar',{'dietas':[DIETA]}); await pg.goto(U+'?v=1#/yo'); await pg.wait_for_timeout(1500)
        # 1. Se encienden en Yo
        await pg.get_by_role('button',name=re.compile('^Mis turnos')).first.click(); await pg.wait_for_timeout(300); H=pg.locator('.hoja[open]'); await S('t1-ajustes'); await H.get_by_label('Cierras el día').fill('14:30'); await H.get_by_label('Cierras el día').blur(); await H.get_by_label('Tu hora mala').fill('19:00'); await H.get_by_label('Tu hora mala').blur(); await H.get_by_role('button',name='Listo').click(); await pg.wait_for_timeout(700)
        p=pide('/_ver')['T']['perfil'][0]['turnos']; ve('guarda las horas', p.get('si') is True and p['noche']=={'cierre':'14:30','mala':'19:00'}, p)
        await pg.goto(U+'?v=1#/hoy'); await pg.wait_for_timeout(600); G=pg.get_by_role('group',name='Cómo es tu día'); ve('salen los cuatro, sin marcar', await G.get_by_role('button').count()==4 and await G.locator('[aria-pressed=true]').count()==0); ve('y sin marcar, el botón de comida sigue igual', await pg.get_by_role('link',name=re.compile('Comida 14:30')).count()==1); await S('t2-sin-marcar')
        # 2. Noche de sala. Ya elegido, los cuatro se recogen en uno con «Cambiar»
        async def otro(n):
            c=pg.get_by_role('button',name='Cambiar cómo es tu día')
            if await c.count(): await c.click()
            await G.get_by_role('button',name=n).click()
        T=lambda: pg.locator('main').inner_text()
        await G.get_by_role('button',name='Sala de noche').click(); await pg.wait_for_timeout(700); t=await T(); ve('noche de sala', await pg.locator('h1').inner_text()=='Noche de sala' and 'Cena, antes de las 12' in t and '21:30' in t and 'Duerme lo que puedas' in t and 'Al salir, café y ducha' in t and 'Siesta a las 16:00. El cierre del día pasa a las 14:30' in t and 'Al salir, dormir' not in t, t[:500]); ve('los cuatro se recogen en uno', await G.count()==0 and 'Sala de noche' in await pg.locator('.turno-puesto').inner_text()); ve('el botón rojo, a la vista sin bajar', await pg.evaluate("document.querySelector('.boton.lleno').getBoundingClientRect().bottom < innerHeight-84"), await pg.evaluate("document.querySelector('.boton.lleno').getBoundingClientRect().bottom")); ve('y se guarda', [d['turno'] for d in pide('/_ver')['T']['dias']]==['noche']); await S('t3-noche')
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(22,45))); await pg.reload(); await pg.wait_for_timeout(900); t=await T(); ve('no pide cerrar el día a mitad de la noche', 'Cierra el día' not in t, t[:300]); ve('toca acostarse', 'a dormir, a las 0:00' in await pg.locator('.esfera').get_attribute('aria-label'), await pg.locator('.esfera').get_attribute('aria-label'))
        # De madrugada sigue siendo la misma noche
        M=HOY+dt.timedelta(days=1)
        await pg.clock.set_system_time(dt.datetime.combine(M,dt.time(2,30))); await pg.reload(); await pg.wait_for_timeout(900); ve('de madrugada, sigue la noche', await pg.locator('h1').inner_text()=='Noche de sala' and 'Sala de noche' in await pg.locator('.turno-puesto').inner_text())
        await pg.clock.set_system_time(dt.datetime.combine(M,dt.time(14,35))); await pg.reload(); await pg.wait_for_timeout(900); t=await T(); ve('al despertarte, ofrece cerrar ayer', 'Ayer se quedó sin cerrar' in t and await pg.locator('h1').inner_text()!='Noche de sala', t[:300]); await pg.goto(U+'?v=2#/hoy/cierre-ayer'); await pg.wait_for_timeout(700); ve('y el aviso lo abre', await pg.get_by_role('heading',name='¿Cómo fue ayer?').is_visible()); await pg.keyboard.press('Escape')
        # El día en que sales: la siesta, según lo que hayas dormido
        await pg.goto(U+'?v=2b#/hoy'); await pg.wait_for_timeout(700); t=await T(); ve('sin saber lo dormido, las dos siestas', 'Hoy sales de noche: siesta' in t and '16:00' in t and 'menos de 5 horas, 90 minutos, hasta las 17:30' in t, t[:900]); await S('t3-siesta')
        async def dormido(h):
            pide('/_poner',{'dia':{'fecha':F(M)}}); D=pide('/_ver')['T']['dias']
            if not any(d['fecha']==F(M) for d in D): pide('/_sembrar',{'dias':[dict(id=str(uuid.uuid4()),fecha=F(M),menu=None,comidas={},extras=[],antojos=[],suplementos={},sueno=h)]})
            else: pide('/_poner',{'dia':{'fecha':F(M),'sueno':h,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}})
            await pg.reload(); await pg.wait_for_timeout(1500); return await T()
        t=await dormido(4); ve('si has dormido poco, 90 minutos', '90 minutos: en pie a las 17:30' in t, t[:900]); t=await dormido(6); ve('si has dormido algo, 20', '20 minutos: en pie a las 16:20' in t, t[:900])
        t=await dormido(7.5); ve('con la noche bien dormida, ninguna', 'sales de noche' not in t); await dormido(4)
        await pg.clock.set_system_time(dt.datetime.combine(M,dt.time(17,40))); await pg.reload(); await pg.wait_for_timeout(900); ve('pasada su hora, se quita', 'sales de noche' not in await T())
        # Quien prefiere acostarse al salir lo pone en Yo, y vuelve lo de antes
        await pg.clock.set_system_time(dt.datetime.combine(M,dt.time(10,0))); await pg.goto(U+'?v=2c#/yo'); await pg.wait_for_timeout(500); await pg.get_by_role('button',name=re.compile('^Mis turnos')).first.click(); await pg.wait_for_timeout(300); await H.get_by_role('button',name='Me acuesto').click(); await pg.wait_for_timeout(300); ve('sin la hora de la siesta', await H.get_by_label('La siesta').count()==0); await H.get_by_role('button',name='Listo').click(); await pg.wait_for_timeout(500)
        await pg.goto(U+'?v=2d#/hoy'); await pg.wait_for_timeout(700); ve('si te acuestas al salir, no hay siesta', 'sales de noche' not in await T()); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(22,45))); await pg.reload(); await pg.wait_for_timeout(900); t=await T(); ve('y la noche acaba durmiendo', 'Al salir, dormir' in t and 'Agua o infusión' in t, t[:500])
        # 3. Una cena muy tarde pasa a las 23:30; un día de sala
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(10,0))); tarde=json.loads(json.dumps(DIETA)); tarde['id']=str(uuid.uuid4()); tarde['menus'][0]['comidas'][1]['hora']='23:55'
        await pg.goto(U+'?v=3#/hoy'); await pg.wait_for_timeout(700); await otro('Sala de día'); await pg.wait_for_timeout(500); t=await T(); ve('día de sala', 'Día de sala' in t and 'Comida, en la sala' in t and 'Cena a las 21:30' in t, t[:500]); await S('t4-dia')
        await otro('Oficina'); await pg.wait_for_timeout(500); ve('oficina, la semana de siempre', await pg.locator('.de-turno').inner_text()!='' and 'Tu semana' in await pg.locator('.esfera').get_attribute('aria-label')); await otro('Oficina'); await pg.wait_for_timeout(500); ve('tocar otra vez lo quita', await G.locator('[aria-pressed=true]').count()==0)
        pide('/_poner',{'limpia':['dietas']}); pide('/_sembrar',{'dietas':[tarde]}); await G.get_by_role('button',name='Sala de noche').click(); await pg.wait_for_timeout(500); await pg.goto(U+'?v=4#/hoy'); await pg.wait_for_timeout(1500)
        for _ in range(16):  # con el equipo cargado, la dieta tarda en llegar
            t=await T()
            if 'Empieza por una foto' not in t: break
            await pg.wait_for_timeout(500)
        ve('la cena nunca pasa de las 23:30', '23:30' in t and '23:55' not in t, t[:500])
        # 4. Apagarlos lo deja todo como estaba
        await pg.goto(U+'?v=4#/yo'); await pg.wait_for_timeout(500); await pg.get_by_role('switch',name='Mis turnos').click(); await pg.wait_for_timeout(500); await pg.goto(U+'?v=4#/hoy'); await pg.wait_for_timeout(500); ve('apagados, no queda nada', await pg.locator('.de-turno').count()==0 and 'Noche de sala' not in await T())
        # 5. Los avisos van a las horas del turno. Se prueba con la hora de verdad
        ya=dt.datetime.now(); h=(ya-dt.timedelta(minutes=2)).strftime('%H:%M'); lejos='00:01' if ya.hour>2 else '23:50'
        def pon(turnos,dd): pide('/_poner',{'limpia':['dias','avisos_hechos','avisos'],'perfil':{'turnos':turnos,'avisos':{'si':True,'paso':{'si':False},'antojo':{'si':True,'h':lejos},'noche':{'si':True,'h':lejos}}}}); pide('/_sembrar',{'dias':[dict(id=str(uuid.uuid4()),fecha=F(f),menu=None,comidas={},extras=[],antojos=[],suplementos={},turno=x) for f,x in dd]})
        que=lambda: sorted(x['que'] for x in pide('/_ver')['T']['avisos_hechos'])
        pon({'si':True,'dia':{'mala':h}},[(HOY,'dia')]); ronda(); ve('la hora mala del turno avisa', que()==['antojo'], que())
        pon({'si':False,'dia':{'mala':h}},[(HOY,'dia')]); ronda(); ve('con los turnos apagados, no', que()==[], que())
        pon({'si':True,'noche':{'cierre':h}},[(AYER,'noche')]); ronda(); ve('el cierre de la noche avisa al día siguiente', que()==(['noche-ayer'] if ya.hour<16 else []), que())
        pon({'si':True,'noche':{'cierre':h}},[(HOY,'noche')]); ronda(); ve('y no el mismo día', que()==([] if ya.hour<16 else ['noche']), que())
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
