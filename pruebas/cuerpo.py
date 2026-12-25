import asyncio, json, urllib.request, uuid, datetime as dt, sys
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n)
D=Path('/tmp/fotos'); D.mkdir(exist_ok=True); hoy=dt.date.today(); fs=[]
for s in range(3):
    f=hoy-dt.timedelta(days=(2-s)*28+3); an=130-s*14
    for p in range(3):
        im=Image.new('RGB',(3024,4032),(205-s*8,212,222)); d=ImageDraw.Draw(im); k=3024/400; c=lambda *a:[int(x*k) for x in a]
        d.ellipse(c(165,60,235,140),fill=(150,110,90)); w=an if p!=1 else an*.62; d.rounded_rectangle(c(200-w/2,140,200+w/2,330),radius=int(40*k),fill=(60,70,90) if p!=2 else (80,90,110)); d.rectangle(c(200-w/2+8,325,192,500),fill=(40,44,54)); d.rectangle(c(208,325,200+w/2-8,500),fill=(40,44,54))
        ex=Image.Exif(); ex.get_ifd(0x8769)[0x9003]=f.strftime('%Y:%m:%d')+' 08:1%d:00'%p; q=D/f'foto{s}{p}.jpg'; im.save(q,quality=85,exif=ex); fs.append(str(q))
im=Image.open(fs[0]); im.save(D/'sinfecha.jpg',quality=80); fs2=[str(D/'sinfecha.jpg')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await pg.get_by_role('button',name='Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('86,3'); await pg.get_by_label('Altura (cm)').fill('178'); await pg.get_by_role('button',name='Hombre').click(); await pg.get_by_role('button',name='Empezar').click(); await pg.wait_for_selector('.menu')
        await pg.goto(U+'#/progreso/cuerpo'); await pg.wait_for_timeout(300); await S('c0-vacio')
        l=[dict(id=str(uuid.uuid4()),fecha=(hoy-dt.timedelta(days=(16-i)*7+5)).isoformat(),kg=99-i*.45+(i%3)*.4,cintura=88-i*.5,pecho=98-i*.2,cuello=37-i*.1,brazo_i=31-(i%2),muslo_i=54-i*.2,grasa=24-i*.1,origen='app anterior') for i in range(17)]; pide('/_sembrar',{'medidas':l})
        await pg.reload(); await pg.wait_for_timeout(1500); ve('título', 'menos en' in await pg.locator('.cifra-grande').inner_text() and await pg.locator('h1').count()==1); ve('grasa con la cinta', await pg.get_by_role('heading',name='Grasa con la cinta').is_visible()); await S('c1-cuerpo',full_page=True)
        await pg.get_by_role('button',name='Cintura De').click(); await pg.wait_for_timeout(350); await S('c2-detalle'); await pg.keyboard.press('Escape')
        await pg.get_by_role('button',name='Apuntar mis medidas').click(); await pg.wait_for_timeout(350); await S('c3-medirse'); await pg.get_by_label('Peso (kg)').fill('86,3'); await pg.get_by_label('Cintura (cm)').fill('890'); await pg.locator('.hoja').get_by_role('button',name='Guardar').click(); ve('avisa si no cuadra', await pg.get_by_text('no me cuadra').is_visible()); await pg.get_by_label('Cintura (cm)').fill('89'); await pg.locator('.hoja').get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(1200)
        d=pide('/_ver')['T']; ve('guarda y pone el peso al perfil', d['medidas'][-1].get('cintura')==89 and d['perfil'][0]['peso_kg']==86.3); ve('no toca lo antiguo', len(d['medidas'])==18)
        # fotos
        await pg.get_by_role('link',name='Fotos').click(); await pg.wait_for_timeout(300); await S('c4-fotos-vacio'); await pg.locator('input[type=file][multiple]').set_input_files(fs+fs2); await pg.wait_for_selector('text=Toca una foto para cambiar',timeout=60000); await pg.wait_for_timeout(300); await S('c5-importar')
        fechas=[await x.input_value() for x in await pg.locator('.hoja input[type=date]').all()]; print('  fechas leídas',fechas); esp=sorted({(hoy-dt.timedelta(days=(2-s)*28+3)).isoformat() for s in range(3)}); ve('lee la fecha de cada foto', [f for f in fechas if f]==esp)
        ve('no deja guardar sin fecha', await pg.get_by_role('button',name='Falta la fecha').count()==1); q=pg.locator('.hoja .tres-fotos button').first
        for _ in range(3): await q.click()
        ve('se puede dejar fuera', await pg.locator('.hoja .fuera').count()==1); await pg.get_by_role('button',name='Guardar 9 fotos').click(); await pg.wait_for_selector('text=9 fotos guardadas',timeout=60000); await pg.wait_for_timeout(4500)
        v=pide('/_ver'); ve('suben las 9 y sus miniaturas', len(v['T']['retratos'])==9 and sum('cuerpo' in k for k in v['fotos'])==18); await pg.evaluate('scrollTo(0,0)'); await S('c6-comparar',full_page=True)
        bx=await pg.locator('.telon').bounding_box(); await pg.touchscreen.tap(bx['x']+bx['width']*.25,bx['y']+100); ve('se mueve el telón', await pg.locator('.telon').get_attribute('aria-valuenow') in ('24','25','26'))
        await pg.get_by_role('button',name='Perfil').first.click(); await pg.wait_for_timeout(300); await pg.locator('.semana-fotos button').first.click(); await pg.wait_for_timeout(500); await S('c7-foto'); await pg.get_by_role('button',name='Quitar esta foto').click(); await pg.wait_for_timeout(300); await pg.get_by_role('button',name='Deshacer').click(); await pg.wait_for_timeout(600); ve('deshacer foto', await pg.locator('.semana-fotos img').count()==9)
        # otro aparato: baja las fotos de la nube
        c2=await b.new_context(viewport={'width':1000,'height':900},locale='es-ES'); p2=await c2.new_page(); await p2.goto(U); await p2.get_by_label('Correo').fill('prueba@ejemplo.es'); await p2.locator('input[name=password]').fill('una-clave-larga-1'); await p2.get_by_role('button',name='Entrar').click(); await p2.wait_for_selector('.menu'); await p2.goto(U+'#/progreso/fotos'); await p2.wait_for_timeout(2500); ve('se ven en otro aparato', await p2.locator('.semana-fotos img').count()==9); await p2.screenshot(path='/tmp/v/c8-pc.png')
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
