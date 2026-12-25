# La foto de perfil, con una cara inventada: elegir, encuadrar, guardar, verla en otro aparato, cambiarla sin cobertura y quitarla
import asyncio, json, sys, urllib.request
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'; ok=0; mal=[]
def pide(ruta,c=None,h={}):
    r=urllib.request.Request(N+ruta,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET',headers=h); return json.loads(urllib.request.urlopen(r).read() or '{}')
def ve(n,c):
    global ok
    if c: ok+=1
    else: mal.append(n); print('  MAL:',n)
fotos=lambda: [x for x in pide('/_ver')['fotos'] if '/perfil-' in x]
async def espera(f,n=60):
    for _ in range(n):
        if f(): return True
        await asyncio.sleep(.1)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        cx=await b.new_context(); pg=await cx.new_page(); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('cara@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Crear mi acceso').click(); await pg.get_by_label('Peso (kg)').fill('70'); await pg.get_by_role('button',name='Empezar').click(); await pg.wait_for_selector('nav'); await pg.wait_for_timeout(800); await cx.close()
        async def movil(modo):
            cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme=modo); pg=await cx.new_page()
            pg.err=[]; pg.on('pageerror',lambda e: pg.err.append(str(e)))
            await pg.goto(U); await pg.get_by_label('Correo').fill('cara@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Entrar',exact=True).click()
            await pg.wait_for_selector('nav'); await pg.goto(U+'#/yo'); await pg.wait_for_selector('.yo-cab'); await pg.wait_for_timeout(500); return cx,pg
        cx,pg=await movil('light'); S=lambda n,q=None: (q or pg).screenshot(path=f'/tmp/v/{n}.png')
        await S('cara-0'); await pg.get_by_role('button',name='Tu foto').click(); await pg.wait_for_timeout(300); await S('cara-1')
        # Una foto apaisada, con la cara a la izquierda y el sitio donde se hizo escondido dentro
        dib=await cx.new_page(); await dib.set_content('<canvas width=1600 height=900>'); await dib.evaluate('''()=>{const c=document.querySelector('canvas').getContext('2d');c.fillStyle='#7fa7c4';c.fillRect(0,0,1600,900);c.fillStyle='#4a7';c.fillRect(0,640,1600,260);c.fillStyle='#2b3f63';c.beginPath();c.ellipse(560,860,260,230,0,0,7);c.fill();c.fillStyle='#e3b08d';c.beginPath();c.ellipse(560,430,150,190,0,0,7);c.fill();c.fillStyle='#3a2415';c.beginPath();c.ellipse(560,300,165,100,0,0,7);c.fill();c.fillStyle='#222';for(const x of[505,615]){c.beginPath();c.arc(x,420,13,0,7);c.fill()}c.lineWidth=8;c.strokeStyle='#944';c.beginPath();c.arc(560,480,55,.3,2.8);c.stroke()}''')
        d=await dib.evaluate("()=>document.querySelector('canvas').toDataURL('image/jpeg',.9)"); await dib.close(); import base64
        bruto=base64.b64decode(d.split(',')[1]); con=bruto[:2]+b'\xff\xe1'+(2+6+30).to_bytes(2,'big')+b'Exif\0\0'+b'SITIO-SECRETO-DE-LA-FOTO-12345'[:30]+bruto[2:]; open('/tmp/v/cara.jpg','wb').write(con)
        await pg.locator('.hoja[open] input[type=file]').set_input_files('/tmp/v/cara.jpg'); await pg.wait_for_selector('.marco-cara img'); await pg.wait_for_timeout(300)
        m=await pg.locator('.marco-cara').bounding_box(); X=m['x']+m['width']/2; Y=m['y']+m['height']/2
        tapa=lambda: pg.evaluate("()=>{const a=document.querySelector('.marco-cara').getBoundingClientRect(),b=document.querySelector('.marco-cara img').getBoundingClientRect();return b.left<=a.left+.6&&b.top<=a.top+.6&&b.right>=a.right-.6&&b.bottom>=a.bottom-.6}")
        ve('la foto tapa el marco', await tapa()); await pg.mouse.move(X,Y); await pg.mouse.down(); await pg.mouse.move(X+75,Y,steps=6); await pg.mouse.up(); await pg.wait_for_timeout(100); await S('cara-2')
        await pg.mouse.move(X,Y); await pg.mouse.down(); await pg.mouse.move(X+900,Y+900,steps=6); ve('no deja huecos', await tapa()); await pg.mouse.move(X+870,Y+900); 
        x0=await pg.evaluate("()=>document.querySelector('.marco-cara img').getBoundingClientRect().left"); await pg.mouse.up()
        ve('al volver responde al momento', x0<m['x']-20); await pg.mouse.move(X,Y); await pg.mouse.down(); await pg.mouse.move(X-45,Y,steps=4); await pg.mouse.up()
        z=pg.locator('.zoom input'); await z.focus(); 
        for _ in range(6): await pg.keyboard.press('ArrowRight')
        ve('con zoom sigue tapando', await tapa()); await S('cara-2b')
        await pg.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_selector('.yo-cab .cara img'); await pg.wait_for_timeout(500); await S('cara-3')
        ve('sube una', await espera(lambda: len(fotos())==1)); ve('el perfil la nombra', await espera(lambda: pide('/_ver')['T']['perfil'][0].get('cara') and pide('/_ver')['T']['perfil'][0]['cara'] in fotos()[0]))
        k=fotos()[0]; r=urllib.request.Request(N+'/storage/v1/object/'+k,headers={'Authorization':'Bearer servicio'}); f=urllib.request.urlopen(r).read(); ve('pesa menos de 150 KB', len(f)<150_000); ve('sin el sitio escondido', b'SITIO-SECRETO' not in f and b'Exif' not in f); print('  pesa',len(f)//1024,'KB')
        ve('no cuenta como foto de entreno', not pide('/_ver')['T']['entrenos'])
        cy,q=await movil('dark'); await q.wait_for_selector('.yo-cab .cara img',timeout=8000); await S('cara-4',q); ve('sale en otro aparato', True)
        # Sin cobertura se cambia igual y sube al volver
        await cx.set_offline(True); await pg.get_by_role('button',name='Cambiar tu foto').click(); await pg.locator('.hoja[open] input[type=file]').set_input_files('/tmp/v/cara.jpg'); await pg.wait_for_selector('.marco-cara img'); await pg.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(600); ve('sin cobertura no sube', fotos()==[k])
        await cx.set_offline(False); ve('al volver queda solo la nueva', await espera(lambda: len(fotos())==1 and fotos()!=[k]))
        await q.reload(); await q.wait_for_timeout(1200); s1=await q.evaluate("()=>new Promise(o=>{const r=indexedDB.open('plan-de-salud');r.onsuccess=()=>{const g=r.result.transaction('fotos').objectStore('fotos').getAllKeys();g.onsuccess=()=>o(g.result)}})"); ve('el otro aparato baja la nueva', any(fotos()[0].endswith(x+'.jpg') for x in s1))
        await pg.get_by_role('button',name='Tu foto').last.click(); await pg.get_by_role('button',name='Quitar mi foto').click(); ve('quitarla la borra de la nube', await espera(lambda: not fotos())); ve('y del perfil', await espera(lambda: pide('/_ver')['T']['perfil'][0].get('cara') is None)); await pg.wait_for_timeout(300); ve('vuelve el disco', await pg.locator('.yo-cab .disco-marca').count()==1)
        await pg.get_by_role('button',name='Tu foto').click(); await pg.locator('.hoja[open] input[type=file]').set_input_files('/tmp/v/cara.jpg'.replace('.jpg','.jpg')); await pg.wait_for_selector('.marco-cara img')
        open('/tmp/v/rota.jpg','w').write('no soy una foto'); await pg.locator('.hoja[open] input[type=file]').set_input_files('/tmp/v/rota.jpg'); await pg.wait_for_timeout(300); ve('avisa si no se abre', await pg.get_by_text('No he podido abrir esa foto').is_visible())
        for w in (320,390): await pg.set_viewport_size({'width':w,'height':700}); await pg.wait_for_timeout(150); ve(f'cabe a {w}', await pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth')); await S(f'cara-5-{w}')
        ve('sin errores', not pg.err and not q.err); print(pg.err,q.err)
        await b.close()
    print('OK',ok,'· MAL',mal)
asyncio.run(main())
