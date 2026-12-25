# La contraseña olvidada y cambiarla desde Yo, con una cuenta inventada. El correo no sale: se mira lo que se pide y se abre lo que traería
import asyncio, json, urllib.request
from playwright.async_api import async_playwright
U='http://127.0.0.1:8080/'; N='http://127.0.0.1:9100'; ok=0; mal=[]
def ve(n,c,x=''):
    global ok
    if c: ok+=1
    else: mal.append(n); print('  MAL:',n,str(x)[:400])
def ver(): return json.loads(urllib.request.urlopen(N+'/_ver').read())
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); err=[]
        async def movil():
            cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e))); return cx,pg
        cx,pg=await movil(); B=lambda n: pg.get_by_role('button',name=n,exact=True); H=lambda: pg.locator('.hoja[open]'); P=pg.wait_for_timeout
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar ya, lo demás luego').click(); await P(700)
        # Cambiarla desde Yo
        await pg.goto(U+'#/yo'); await P(500); await pg.get_by_role('button',name='Cambiar la contraseña').click(); await P(300); de=H().locator('input[name=password]'); a=H().locator('input[name=new-password]')
        await de.fill('no-es-esta-1'); await a.fill('corta'); await B('Cambiarla').click(); await P(300); ve('corta, no','10 caracteres' in await H().locator('.mal').inner_text()); await a.fill('una-clave-larga-2'); await B('Cambiarla').click(); await P(700); ve('sin la de ahora, no','no es esa' in await H().locator('.mal').inner_text()); await pg.screenshot(path='/tmp/v/k1-cambiar.png')
        await de.fill('una-clave-larga-1'); await a.fill('una-clave-larga-1'); await B('Cambiarla').click(); await P(700); ve('la misma, no','ya tenías' in await H().locator('.mal').inner_text()); await a.fill('una-clave-larga-2'); await B('Cambiarla').click(); await P(900); ve('cambiada','Contraseña cambiada' in await pg.locator('.toast').inner_text()); ve('y sigue dentro',await pg.locator('.menu').count()==1)
        # Olvidada, en otro aparato
        c2,pg=await movil(); P=pg.wait_for_timeout; await pg.goto(U); await P(500); E=pg.locator('input[name=email]'); C=pg.locator('input[name=password]')
        await E.fill('prueba@ejemplo.es'); await C.fill('una-clave-larga-1'); await B('Entrar').click(); await P(700); ve('la vieja ya no entra','no coinciden' in await pg.locator('.mal').inner_text())
        await B('No recuerdo la contraseña').click(); await P(300); await pg.screenshot(path='/tmp/v/k2-olvido.png'); await B('Mandarme el enlace').click(); await P(600); t=await H().inner_text(); r=ver()['recuerda']; ve('se pide el correo, y vuelve a la app',len(r)==1 and r[0]['email']=='prueba@ejemplo.es' and r[0]['a']==U,r); ve('dice lo mismo exista o no','Si ese correo tiene cuenta' in t,t); await B('Listo').click()
        await pg.goto('about:blank'); await pg.goto(U+'#error=access_denied&error_code=otp_expired&error_description=x'); await P(500); ve('caducado, lo dice','ya no vale' in await pg.locator('h1').inner_text()); await B('Volver').click(); await P(300); ve('y vuelve a la entrada',await B('Entrar').count()==1)
        s=ver()['sesiones'][0]; ir=f"{U}#access_token={s['access_token']}&expires_in=3600&refresh_token={s['refresh_token']}&token_type=bearer&type=recovery"
        await pg.goto('about:blank'); await pg.goto(ir); await P(500); ve('el enlace no se queda en la dirección','access_token' not in pg.url,pg.url); await pg.screenshot(path='/tmp/v/k3-nueva.png'); n=pg.locator('input[name=new-password]'); await n.fill('corta'); await B('Guardarla').click(); await P(200); ve('corta, tampoco','10 caracteres' in await pg.locator('.mal').inner_text())
        await n.fill('una-clave-larga-3'); await B('Guardarla').click(); await P(900); t=await pg.locator('main').inner_text(); ve('puesta','Contraseña cambiada' in t,t); ve('y el enlace no deja la sesión abierta',await pg.evaluate("localStorage.getItem('plan-sesion')") is None)
        await B('Entrar aquí').click(); await P(300); await E.fill('prueba@ejemplo.es'); await C.fill('una-clave-larga-3'); await B('Entrar').click(); await P(1500); ve('entra con la nueva, y con sus datos',await pg.locator('.menu').count()==1)
        print('ERRORES',err); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
