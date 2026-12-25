# Mejora 8: lo que entra solo de Apple Salud y la foto con un botón. Todo inventado
import asyncio, io, json, re, urllib.request, urllib.error, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'; E=N+'/functions/v1/entrada'; F=lambda d: d.isoformat()
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
def envia(c,cab={}):
    try: r=urllib.request.urlopen(urllib.request.Request(E,data=c if isinstance(c,bytes) else json.dumps(c).encode(),headers={'content-type':'application/json',**cab},method='POST')); return r.status,r.read().decode()
    except urllib.error.HTTPError as e: return e.code,e.read().decode()
def formulario(campos,foto):
    l='xxAPLOMOxx'; b=b''.join(f'--{l}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k,v in campos.items())+f'--{l}\r\nContent-Disposition: form-data; name="foto"; filename="IMG.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'.encode()+foto+f'\r\n--{l}--\r\n'.encode()
    return envia(b,{'content-type':f'multipart/form-data; boundary={l}'})
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); HOY=dt.datetime.now().date(); AYER=HOY-dt.timedelta(days=1); T=lambda: pide('/_ver')['T']
MES='ene feb mar abr may jun jul ago sep oct nov dic'.split(); L=lambda d,h: f'{d.day} {MES[d.month-1]} {d.year}, {h}'
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',permissions=['clipboard-read','clipboard-write']); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t,exact=True); M=lambda: pg.locator('main').inner_text(); H=pg.locator('.hoja[open]')
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar ya, lo demás luego').click(); await pg.wait_for_timeout(600)
        # 1. La llave se crea aquí, se copia y en la nube solo queda su huella
        await pg.goto(U+'#/yo'); await pg.get_by_role('link',name=re.compile('^Apple Salud')).click(); await pg.wait_for_timeout(700); t=await M(); ve('antes de nada, invita a prepararlo', 'Que entre solo' in t and t.count('Aún no ha llegado')==2 and 'Necesita un reloj o un anillo' in t and await pg.get_by_role('switch').count()==0, t); await pg.wait_for_timeout(5000); await pg.screenshot(path='/tmp/v/s1-vacio.png')
        await B('Preparar el atajo').click(); await H.get_by_role('button',name='Crear la llave').click(); await pg.wait_for_timeout(700); await H.get_by_role('button',name='Copiar la llave').click(); llave=await pg.evaluate('navigator.clipboard.readText()'); ve('la llave se copia', re.fullmatch('aplomo-[A-Za-z0-9]{32}',llave), llave); await H.get_by_role('button',name='Copiar la dirección').click(); ve('y la dirección', (await pg.evaluate('navigator.clipboard.readText()')).endswith('/functions/v1/entrada')); await H.screenshot(path='/tmp/v/s2-guia.png')
        l=T()['llaves']; ve('en la nube, solo su huella', len(l)==1 and llave not in json.dumps(l) and len(l[0]['huella'])==64, l); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(900)
        # 2. Lo que manda el atajo, como lo escribe el iPhone
        ve('sin llave, nada', envia({'pasos':'5000'})[0]==403); ve('con otra llave, nada', envia({'llave':'aplomo-'+'a'*32,'pasos':'5000'})[0]==403 and not T()['salud'])
        sue=dict(sueno='Principal\nDespierto\nREM\nPrincipal\nEn la cama',sueno_de='\n'.join([L(AYER,'23:30'),L(HOY,'3:00'),L(HOY,'3:12'),L(HOY,'5:00'),L(AYER,'23:00')]),sueno_a='\n'.join([L(HOY,'3:00'),L(HOY,'3:12'),L(HOY,'5:30'),L(HOY,'6:42'),L(HOY,'7:30')]))
        r=envia({'llave':llave,'pasos':'6.140','peso':'82,4 kg',**sue}); x=T()['salud']; ve('entran los pasos, el sueño y el peso', r[0]==200 and len(x)==1 and (x[0]['pasos'],x[0]['sueno'],x[0]['kg'],x[0]['fecha'])==(6140,7,82.4,F(HOY)), (r,x)); ve('y contesta con una frase', r[1]=='Ha llegado a Aplomo: 6.140 pasos, 7 horas de sueño, 82,4 kg.', r)
        r=envia({'llave':llave,'pasos':'las muestras de los pasos','peso':'las del peso'}); ve('con el texto escrito, dice qué tocar', r==(200,'Ojo: en «pasos» y en «peso» hay letras escritas. Bórralas, toca «Seleccionar variable» y elige la etiqueta azul de cada búsqueda.'), r); r=envia({'llave':llave,'pasos':'6.140','peso':'las del peso'}); ve('y si es solo uno, el otro entra', r[1]=='Ha llegado a Aplomo: 6.140 pasos. Ojo: en «peso» hay letras escritas. Bórralas, toca «Seleccionar variable» y elige la etiqueta azul de la búsqueda de Peso.', r)
        envia({'llave':llave,'pasos':'5.900 pasos'}); ve('los pasos del día no bajan', T()['salud'][0]['pasos']==6140); envia({'llave':llave,'pasos':8210}); ve('y suben', T()['salud'][0]['pasos']==8210 and T()['salud'][0]['kg']==82.4)
        r=envia({'llave':llave,'pasos':'120\n340\n88'}); ve('por tramos y menos que antes, manda el que había', r[1].startswith('Ha llegado') and T()['salud'][0]['pasos']==8210, r); r=envia({'llave':llave,'pasos':'4.120\n0\n4.340\n88'}); ve('por tramos, se suman', '8.548 pasos' in r[1] and T()['salud'][0]['pasos']==8548, r); r=envia({'llave':llave,'pasos':'','peso':'','sueno':'','sueno_de':'','sueno_a':''}); ve('vacío no es un error', r==(200,'La llave vale, pero Salud no ha dado nada de hoy. Si hoy ya has andado o te has pesado, falta el permiso: abre Salud, toca tu perfil, Apps y Atajos, y enciende Pasos y Peso.'), r); r=envia({'llave':llave,'peso':'824'}); ve('un peso imposible, fuera', 'no puede ser' in r[1] and T()['salud'][0]['kg']==82.4, r)
        ve('la app no puede escribir ahí', await pg.evaluate("async([n])=>{const s=JSON.parse(localStorage.getItem('plan-sesion'));return (await fetch(n+'/rest/v1/salud',{method:'POST',headers:{authorization:'Bearer '+s.access_token,'content-type':'application/json'},body:'{}'})).status}",[N])==403); err.clear()
        r=envia({'llave':llave,'pasos':'8.300','sueno':'En la cama','sueno_de':L(AYER,'23:00'),'sueno_a':L(HOY,'7:30')}); ve('estar en la cama no es dormir, ni un fallo', r[0]==200 and T()['salud'][0]['sueno']==7 and 'no ' not in r[1], r)
        # 3. En la app: se ve, no se pregunta y el peso ya está puesto
        await B('Mirar si ha llegado algo').click(); await pg.wait_for_timeout(1500); t=await M(); ve('dice lo que ha llegado', 'Esto entra solo' in t and 'Hoy, 8.548' in t and 'Anoche, 7 horas' in t and 'Hoy, 82,4 kg' in t, t); await pg.screenshot(path='/tmp/v/s3-llegado.png')
        md=[m for m in T()['medidas'] if m.get('kg')==82.4]; ve('el peso se apunta una vez', len(md)==1 and md[0]['origen']=='salud', T()['medidas']); ve('lo de hoy aún no se apunta', not any(d.get('pasos') for d in T()['dias']))
        await pg.goto(U+'#/hoy/cierre'); await pg.wait_for_timeout(700); t=await H.inner_text(); ve('al cerrar no pregunta lo que entra solo', 'Sueño de anoche' not in t and await H.get_by_label('Pasos').count()==0 and 'han entrado solos' in t, t); await H.screenshot(path='/tmp/v/s4-cierre.png'); await H.get_by_role('group',name=re.compile('^Hambre')).get_by_role('button',name='2').click(); await H.get_by_role('button',name='Cerrar el día').click(); await pg.wait_for_timeout(900); d=T()['dias']; ve('se cierra', len(d)==1 and d[0]['hambre']==2 and d[0].get('pasos') is None, d)
        # 4. Al día siguiente se apunta con su total
        envia({'llave':llave,'pasos':'11.020'}); await pg.clock.set_system_time(dt.datetime.combine(HOY+dt.timedelta(days=1),dt.time(9,0))); await pg.goto(U+'?v=2#/hoy'); await pg.wait_for_timeout(2500); d=T()['dias'][0]; ve('al día siguiente, el total queda en el día', d.get('pasos')==11020 and d.get('sueno')==7 and d['hambre']==2, d)
        await pg.goto(U+'?v=2#/yo/salud'); await pg.wait_for_timeout(1200); t=await M(); ve('y dice que es de ayer', 'Ayer, 11.020' in t, t); await pg.get_by_role('switch',name='Pasos').click(); await pg.wait_for_timeout(500); ve('se apaga lo que no quieras', 'Apagado: lo apuntas tú' in await M() and T()['perfil'][0]['salud']=={'pasos':False}, T()['perfil'][0].get('salud'))
        await pg.goto(U+'?v=2#/hoy/cierre'); await pg.wait_for_timeout(700); ve('si hoy no ha llegado nada, se pregunta como siempre', await H.get_by_label('Pasos').count()==1 and 'Sueño de anoche' in await H.inner_text() and 'han entrado' not in await H.inner_text()); await pg.goto(U+'?v=2#/yo/salud'); await pg.wait_for_timeout(900)
        # 5. La foto con un botón
        foto=Path('pruebas/pizarra.jpg').read_bytes(); r=await asyncio.to_thread(formulario,{'llave':llave},foto); pl=T()['platos']; ve('la foto vuelve con sus calorías', r[0]==200 and re.search(r'Montadito de lomo y bravas: unas 970 kcal, entre 730 y 1\.210',r[1]), r); ve('y queda en la app, sin apuntar', len(pl)==1 and pl[0]['fotos']==1 and pl[0]['lectura_estado']=='lista' and not pl[0]['apuntado'], pl)
        ve('una que no es JPEG, no', 'JPEG' in formulario({'llave':llave},b'ftypheic'*100)[1] and len(T()['platos'])==1); ve('sin llave, tampoco', formulario({'llave':'nada'},foto)[0]==403); pide('/_modo',{'clave':False}); r=await asyncio.to_thread(formulario,{'llave':llave},foto); ve('sin la clave de la IA, guarda la foto', 'le falta su clave' in r[1], r); pide('/_modo',{'clave':True})
        # 6. Anularla
        await B('Anular la llave').click(); await H.get_by_role('button',name='Anularla').click(); await pg.wait_for_timeout(700); ve('anulada, no entra nada', envia({'llave':llave,'pasos':'9000'})[0]==403 and not T()['llaves'])
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
