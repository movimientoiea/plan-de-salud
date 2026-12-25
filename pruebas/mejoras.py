# Proponer una mejora: desde cualquier pantalla, sin cobertura, el tope, lo que pasa con ella y borrarla. Todo inventado
import asyncio, json, re, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2026,12,23)
BL=[{'nombre':'','formato':'','ejercicios':[{'nombre':'Remo con mancuerna','series':3,'reps':'12','kg':14,'detalle':'','musculos':['espalda'],'peso':True,'opcion':None,'dudoso':False}]}]
def ent(f,t='Espalda',**k): return {**dict(id=str(uuid.uuid4()),fecha=F(f),titulo=t,tipo='fuerza',bloques=BL,calentamiento_min=10,tabla_min=40,esfuerzo=7,kcal=300,peso_kg=80,tiene_foto=False,fase='hecho',lectura_estado='lista',analisis_estado='lista',analisis={'valoracion':'Bien.','siguiente':'Pierna.','comer':'Algo.','aviso':None,'titular':'Bien'}),**k}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]').last; T=lambda: pg.locator('main').inner_text()
        E=lambda: [e for e in pide('/_ver')['T']['entrenos'] if not e.get('borrado')]; P=lambda: [e for e in E() if e['tipo']=='andar']
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        async def abre(): await pg.locator('.ayuda').click(); await pg.wait_for_timeout(250); await H.get_by_role('button',name='Algo falla o falta').click()
        M=lambda: pide('/_ver')['T']['mejoras']; IDEA=lambda: pg.locator('.ayuda'); L=lambda n,**k: H.get_by_role('button',name=n,**k); tx=H.get_by_role('textbox'); ID='3f2b6c1e-aaaa-4bbb-8ccc-123456789abc'
        pide('/_sembrar',{'entrenos':[ent(HOY-dt.timedelta(days=1),id=ID)]}); await pg.goto(U+'?v=1#/hoy'); await pg.wait_for_timeout(1500)
        # 1. En todas las pantallas, con su sección y sin nada personal
        for r,n in [('hoy','Hoy'),('hoy/dia','Hoy'),('hoy/semana','Tu semana'),('hoy/cuadrante','Tu semana'),('entrenos','Entreno'),('entreno/'+ID,'Entreno'),('comida','Comida'),('comida/suplementos','Suplementos'),('comida/dietas','Comida'),('progreso/semana','Progreso'),('progreso/entreno','Progreso'),('progreso/fotos','Progreso'),('yo/salud','Yo'),('yo/frente','Yo'),('yo/copia','Yo'),('yo/propuestas','Yo')]:
            await pg.goto(U+'?v=1#/'+r); await pg.wait_for_timeout(300); c=await IDEA().count(); ve('la ayuda en '+r, c==1 and (await IDEA().inner_text())=='Ayuda', c)
        await pg.goto(U+'?v=1#/progreso/cuerpo'); await pg.wait_for_timeout(300); ve('y en el cuerpo', await B('Proponer una mejora').count()==1 or await IDEA().count()==1); await pg.goto(U+'?v=1#/yo'); await pg.wait_for_timeout(300); ve('y en Yo', 'Algo que falla, falta o te encanta' in await T()); await pg.goto(U+'?v=1#/respira'); await pg.wait_for_timeout(300); ve('respirando, no', await IDEA().count()==0)
        # 2. Mandar una
        await pg.goto(U+'?v=1#/entreno/'+ID); await pg.wait_for_timeout(500); await abre(); await pg.wait_for_timeout(300); ve('la sección ya va puesta', 'Sobre Entreno' in (await H.inner_text()).replace('\n',' '), await H.inner_text()); await S('m1-hoja'); ve('sin tipo no se manda', await L('Enviar').is_disabled())
        await L('Falta algo').click(); await tx.fill('me duele el tobillo'); await pg.wait_for_timeout(150); ve('avisa si duele', 'habla con tu médico' in await H.inner_text()); await tx.fill('peso 90 kilos'); await pg.wait_for_timeout(150); ve('avisa de datos de salud', 'mejor quítalo' in await H.inner_text()); await S('m2-ojo'); await tx.fill('un press de 40 kg'); await pg.wait_for_timeout(150); ve('y no molesta con lo normal', 'No pongas datos de salud' in await H.inner_text())
        await tx.fill('Que el descanso avise'); await L('Enviar').click(); await pg.wait_for_timeout(900); m=M(); ve('llega, y solo lo justo', len(m)==1 and m[0]['tipo']=='falta' and m[0]['seccion']=='entreno' and m[0]['pantalla']=='entreno' and ID not in json.dumps(m) and m[0]['version']==json.load(open('package.json'))['version'], m); ve('da las gracias', 'Te diremos qué pasa con ella' in await H.inner_text()); await S('m3-gracias')
        await L('Ver mis propuestas').click(); await pg.wait_for_timeout(600); ve('abre las mías', '#/yo/propuestas' in pg.url and 'Que el descanso avise' in await T() and await pg.locator('.hoja[open]').count()==0, await T())
        # 3. Sin cobertura
        await cx.set_offline(True); await abre(); await pg.wait_for_timeout(250); await L('Cambiar').click(); await L('Comida').click(); await L('Me encanta').click(); ve('con «Me encanta» el texto es opcional', await L('Enviar').is_enabled()); await L('Enviar').click(); await pg.wait_for_timeout(400); ve('dice que sale luego', 'sale sola en cuanto vuelva' in await H.inner_text() and len(M())==1); await L('Seguir donde estaba').click(); await cx.set_offline(False); await pg.evaluate("dispatchEvent(new Event('online'))"); await pg.wait_for_timeout(1500); ve('y sale sola', len(M())==2 and M()[1]['seccion']=='comida', M())
        # 4. La respuesta
        AHORA='2026-12-23T16:30:00Z'; base=dict(tipo='falta',seccion='entreno',pantalla='entrenos',version='2.15.0',contestado=AHORA,visto=False)
        pide('/_poner',{'limpia':['mejoras']}); H1='11111111-1111-4111-8111-111111111111'; N1='22222222-2222-4222-8222-222222222222'
        pide('/_sembrar',{'mejoras':[{**base,'id':H1,'texto':'Apuntar cualquier deporte','estado':'hecha','hecha_en':'2.15.0','respuesta':'Muy buena. Ya está.'},{**base,'id':N1,'texto':'Un chat con otros','estado':'no','respuesta':'Esta vez no: queremos que lo tuyo sea solo tuyo.','hecha_en':None}]})
        await pg.goto(U+'?v=2#/hoy'); await pg.wait_for_timeout(1500); ve('en Hoy, lo que propuso', 'Ya está: Apuntar cualquier deporte' in await T(), (await T())[:900]); await S('m4-hoy'); await pg.goto(U+'?v=2#/yo'); await pg.wait_for_timeout(500); ve('el punto en Yo', 'Tienes una respuesta nueva' in await T())
        await pg.goto(U+'?v=2#/yo/propuestas'); await pg.wait_for_timeout(400); await S('m5-mias'); await pg.get_by_role('link',name=re.compile('Un chat')).click(); await pg.wait_for_timeout(900); t=await T(); ve('el no lleva su porqué', 'Esta vez no' in t and 'solo tuyo' in t and 'Contestar' in t, t); await S('m6-no'); ve('queda vista', next(x for x in M() if x['id']==N1)['visto'] is True)
        await pg.goto(U+'?v=2#/yo/propuestas/'+H1); await pg.wait_for_timeout(900); ve('la hecha dice desde cuándo', 'Está desde la versión 2.15' in await T(), await T()); await S('m7-hecha'); await pg.goto(U+'?v=2#/hoy'); await pg.wait_for_timeout(400); ve('y en Hoy ya no sale', 'Ya está:' not in await T())
        await pg.goto(U+'?v=2#/yo/propuestas/'+N1); await pg.wait_for_timeout(400); await B('Borrar esta propuesta').click(); await pg.wait_for_timeout(1000); ve('se borra', len(M())==1 and 'Un chat' not in await T())
        # 5. El tope del día no deja la cola atascada
        await pg.route('**/rest/v1/mejoras*',lambda r: r.fulfill(status=400,headers={'access-control-allow-origin':'*'},json={'code':'P0001','message':'demasiadas'}) if r.request.method=='POST' else r.continue_()); await abre(); await pg.wait_for_timeout(250); await L('Me encanta').click(); await L('Enviar').click(); await pg.wait_for_timeout(1200); ve('el tope se dice', 'Hoy ya has mandado muchas' in await pg.locator('.toast').inner_text()); await L('Ver mis propuestas').click() if await pg.locator('.hoja[open]').count() else None; await pg.goto(U+'?v=2#/yo'); await pg.wait_for_timeout(500); ve('y no queda nada por subir', 'Todo guardado' in await T(), await T())
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
