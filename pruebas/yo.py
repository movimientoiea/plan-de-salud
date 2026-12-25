# El primer día en tres pasos, Yo con buscador y borrar la cuenta. Todo inventado
import asyncio, json, re, urllib.request
from playwright.async_api import async_playwright
U='http://localhost:8080/'; ok=0; mal=[]; err=[]
def pide(r,c=None): q=urllib.request.Request('http://127.0.0.1:9100'+r,data=json.dumps(c).encode() if c is not None else None); return json.loads(urllib.request.urlopen(q).read() or '{}')
def ve(n,c,x=''):
    global ok
    if c: ok+=1
    else: mal.append(n); print('  MAL:',n,str(x)[:600])
async def espera(f,n=60):
    for _ in range(n):
        if f(): return True
        await asyncio.sleep(.1)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page()
        pg.on('pageerror',lambda e: err.append(str(e))); B=lambda t,**k: pg.get_by_role('button',name=t,**k); L=pg.get_by_label; S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); P=pg.wait_for_timeout; H=pg.locator('dialog[open]')
        T=lambda: pg.locator('main').inner_text(); h1=lambda: pg.locator('h1').inner_text(); perfil=lambda: (pide('/_ver')['T']['perfil'] or [{}])[0]
        # 1. El primer día
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await L('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=Paso 1 de 3'); await S('y1-uno')
        await B('Seguir').click(); ve('sin peso no sigue', 'Pon tu peso' in await T() and await h1()=='Empezamos por ti'); await L('Peso (kg)').fill('80'); await L('Altura (cm)').fill('17800'); await B('Seguir').click(); ve('altura imposible', 'Revisa la altura' in await T()); await L('Altura (cm)').fill('1,78'); await L('Cómo te llamo').fill('Álex'); await B('Hombre').click(); await B('Seguir').click(); await P(200)
        ve('paso dos', 'Paso 2 de 3' in await T() and await h1()=='¿Qué buscas?'); ve('quien usa la voz oye el título', await pg.evaluate("()=>document.activeElement.tagName")=='H1'); await B('Ganar músculo').click(); await B('4',exact=True).click(); await S('y2-dos'); await B('Paso anterior').click(); ve('al volver sigue lo escrito', await L('Peso (kg)').input_value()=='80'); await B('Seguir').click(); ve('y lo elegido', await B('Ganar músculo').get_attribute('aria-pressed')=='true' and await L('O dilo a tu manera').input_value()==''); await B('Seguir').click()
        ve('paso tres, con lo que elegiste', 'Cuatro entrenos por semana' in await T(), await T()); await S('y3-tres'); await L('¿Algo que deba tener en cuenta?').fill('Un tobillo delicado'); await B('Empezar').click(); await pg.wait_for_selector('nav'); await P(600)
        ve('todo guardado', await espera(lambda: perfil().get('objetivo')=='Ganar músculo' and perfil()['dias_semana']==4 and perfil()['altura_cm']==178 and perfil()['nombre']=='Álex' and perfil()['sexo']=='h' and perfil()['cuidado']=='Un tobillo delicado'), perfil())
        # 2. Yo
        await pg.goto(U+'#/yo'); await P(500); t=await T(); ve('cinco grupos', [x for x in await pg.locator('main h2').all_inner_texts()]==['Tú','Tu día','La app, a tu gusto','Ayuda','Tu cuenta y tus datos'], await pg.locator('main h2').all_inner_texts()); await S('y4-yo'); Q=L('Buscar un ajuste')
        N=lambda: pg.locator('main ul[aria-label=Ajustes] li').all_inner_texts()
        for q,e in (('letra','Letra'),('contras','Cambiar la contraseña'),('notificaciones','Avisos'),('reloj','Apple Salud'),('backup','Copia de seguridad'),('tamaño','Letra'),('baja','Borrar mi cuenta'),('salir','Cerrar sesión'),('gasto','La IA'),('trabajo','Mis turnos'),('EDAD','Tus datos y tu objetivo')):
            await Q.fill(q); await P(120); n=await N(); ve(f'«{q}» lo encuentra', len(n)<=3 and any(x.startswith(e) for x in n), n)
        await Q.fill('pesarme'); await P(120); ve('lo que no es un ajuste lleva a su guía', 'Cómo se hace' in await T(), await T()); await Q.fill('xyzw'); await P(120); ve('si no está, lo dice', 'No lo encuentro' in await T()); await Q.fill('gasto'); await P(120); await S('y5-busca'); await pg.locator('main button.fila, main ul[aria-label=Ajustes] button').first.click(); await P(300); ve('la IA te lleva a su sitio', await Q.input_value()=='' and await pg.locator('.la-ia').is_visible())
        await Q.fill('letra'); await P(120); await pg.locator('main ul[aria-label=Ajustes] button').first.click(); await P(300); ve('y se abre desde ahí', 'Cambia en toda la app' in await H.inner_text()); await H.get_by_role('button',name='Cerrar').click(); await B('Ver todos los ajustes').click(); ve('y se vuelve', await pg.locator('main h2').count()==5)
        # 3. Borrar la cuenta. Otra persona tiene la suya en la misma nube
        yo=perfil()['user_id']; pide('/_sembrar',{'medidas':[{'id':'aaaaaaaa-0000-4000-8000-000000000001','fecha':'2026-11-01','kg':80},{'id':'aaaaaaaa-0000-4000-8000-000000000002','fecha':'2026-11-01','kg':60,'user_id':'otra-persona'}],'perfil':[{'user_id':'otra-persona','nombre':'Otra','peso_kg':60}]})
        dib=await pg.evaluate("()=>{const c=document.createElement('canvas');c.width=c.height=300;c.getContext('2d').fillRect(0,0,300,300);return c.toDataURL('image/jpeg')}"); import base64; open('/tmp/v/y.jpg','wb').write(base64.b64decode(dib.split(',')[1]))
        await B('Tu foto').click(); await H.locator('input[type=file]').set_input_files('/tmp/v/y.jpg'); await pg.wait_for_selector('.marco-cara img'); await B('Guardar',exact=True).click(); ve('tiene una foto en la nube', await espera(lambda: any('/perfil-' in x for x in pide('/_ver')['fotos'])))
        await B('Borrar mi cuenta').click(); await P(300); t=await T(); ve('dice qué se borra', 'No se puede deshacer' in t and 'Descargar mis datos' in t, t); await S('y6-borrar'); X=B('Borrar mi cuenta para siempre'); ve('de entrada no deja', await X.is_disabled()); C=pg.locator('input[name=password]'); await C.fill('una-clave-larga-1'); ve('solo con la contraseña, tampoco', await X.is_disabled()); await L('Escribe BORRAR').fill('borra'); ve('ni con otra palabra', await X.is_disabled())
        await C.fill('no-es-esta-1'); await L('Escribe BORRAR').fill('borrar'); await X.click(); await pg.wait_for_selector('text=La contraseña no es esa'); ve('con otra contraseña no borra nada', perfil().get('user_id')==yo and len(pide('/_ver')['fotos'])>0)
        await C.fill('una-clave-larga-1'); await cx.set_offline(True); await X.click(); await pg.wait_for_selector('text=No hay conexión'); ve('sin cobertura no borra nada', perfil().get('user_id')==yo); await cx.set_offline(False)
        pide('/_modo',{'sinBorrar':True}); await X.click(); await pg.wait_for_selector('text=No he podido terminar'); ve('si falla a medias, sigue la cuenta', perfil().get('user_id')==yo and '#/yo/borrar' in pg.url); pide('/_modo',{'sinBorrar':False})
        await X.click(); await pg.wait_for_selector('text=Sabes qué toca ahora',timeout=15000); await P(500); v=pide('/_ver')
        ve('no queda nada suyo', all(r.get('user_id')!=yo for l in v['T'].values() for r in l) and not v['fotos'] and not v['sesiones'], v['fotos']); ve('ni la invitación con su correo', not any((r.get('email') or '')=='prueba@ejemplo.es' for r in v['T']['invitaciones']), v['T']['invitaciones']); ve('lo de otra persona sigue', len([r for r in v['T']['perfil']+v['T']['medidas'] if r['user_id']=='otra-persona'])==2)
        ve('ni en el móvil', await pg.evaluate("async()=>{let n=0;for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});for(const s of x.objectStoreNames)n+=await new Promise(r=>{const q=x.transaction(s).objectStore(s).count();q.onsuccess=()=>r(q.result)});x.close()}return n+(localStorage.getItem('plan-correo')?1:0)+(localStorage.getItem('plan-quien')?1:0)}")==0); ve('el correo no se queda escrito', await L('Correo').input_value()=='')
        await L('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Entrar',exact=True).click(); await pg.wait_for_selector('text=no coinciden'); ve('y ya no entra', True)
        ve('sin errores',not err,err[:3]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
