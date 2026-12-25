# Quitar un alimento de una comida y volver a ponerlo, antes y después de marcarla: la cuenta baja y la dieta no cambia. Todo inventado
import asyncio, json, re, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,str(extra)[:900])
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.date(2027,2,10); D=lambda h: F(HOY-dt.timedelta(days=h))
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
op=lambda k,t: {'kcal':k,'alimentos':al(t)}
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(700,'200|Salmón,200|Patata')]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[op(520,'200|Merluza,200|Calabacín,100|Skyr natural,10|Aceite de oliva,40|Zumbalaya'),op(400,'300|Huevo,200|Calabacín')]}]}])
def dia(hace=0,**k): return {**dict(id=str(uuid.uuid4()),fecha=D(hace),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
async def main():
    pide('/_modo',{'dura':86400*3})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); err=[]
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e)))
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png'); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=lambda: pg.locator('.hoja[open]').last; V=lambda: pide('/_ver')['T']; P=lambda: pg.wait_for_timeout(450)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        pide('/_poner',{'limpia':['dias','dietas'],'perfil':{'peso_kg':80,'cuidado':'','turnos':None,'frente':None,'fiestas':None,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}})
        pide('/_sembrar',{'dietas':[DIETA],'dias':[dia(0,comidas={'Comida':{'hecha':True,'op':0,'n':{'kcal':700,'p':45,'h':35,'g':30}}})]})
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(22))); await pg.goto(U+'?v=1#/comida'); await pg.wait_for_timeout(1300)
        async def cena(): await pg.wait_for_timeout(900); return next(d for d in V()['dias'] if d['fecha']==D(0))['comidas'].get('Cena',{})
        async def T(): return re.sub(r'[ \xa0]+',' ',await H().inner_text())
        async def kcal(): return int(re.search(r'\d+',await pg.locator('.plato-hoja .cifra-grande b').inner_text())[0])
        nombres=lambda c: [x['n'] for x in c.get('alimentos') or []]
        # 1. Antes de marcarla
        await B('Cambiar, quitar o cocinar').click(); await P(); ve('empieza entera',await kcal()==520,await kcal()); await S('q1-plato')
        await H().get_by_role('button',name='Cambiar o quitar Skyr').click(); await P(); t=await T(); ve('dice cuánto deja de contar y que la dieta no cambia','62 kcal' in t and 'tu dieta no cambia' in t,t); ve('también deja cambiarlo','lo mismo es' in t); await S('q2-hoja')
        await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); ve('la cuenta baja',await kcal()==458,await kcal()); t=await T(); ve('sigue a la vista, quitado','Quitado' in t and 'Skyr' in t,t); await S('q3-quitado')
        c=await cena(); ve('se guarda sin él',len(nombres(c))==4 and not any('Skyr' in n for n in nombres(c)),c); ve('no se marca sola',not c.get('hecha'))
        await H().get_by_role('button',name='Volver a poner Skyr').click(); await P(); ve('vuelve y suma lo de antes',await kcal()==520); c=await cena(); ve('queda como el plan',c.get('alimentos') is None,c)
        # 2. Uno que no está en la tabla: se quita, y se dice que la cuenta no baja
        await H().get_by_role('button',name='Cambiar o quitar Zumbalaya').click(); await P(); t=await T(); ve('lo avisa','la cuenta no baja' in t and 'lo mismo es' not in t,t); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); ve('no inventa calorías',await kcal()==520); await H().get_by_role('button',name='Volver a poner Zumbalaya').click(); await P()
        # 3. Hecha entera y corregida después
        await H().get_by_role('button',name='Hecha',exact=True).click(); await P(); c=await cena(); ve('hecha entera',c['hecha'] and c['n']['kcal']==520,c); prot=c['n']['p']; t0=await pg.locator('main').inner_text(); ve('el día suma 1.220','1.220' in t0,t0[:300])
        await B(re.compile('^Cena')).click(); await P(); await H().get_by_role('button',name='Cambiar o quitar Skyr').click(); await P(); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); await S('q4-hecha')
        c=await cena(); ve('corrige lo guardado y sigue hecha',c['hecha'] and c['n']['kcal']==458 and prot-c['n']['p'] in (10,11,12),c)
        await H().get_by_role('button',name='Volver a poner Skyr').click(); await P(); c=await cena(); ve('volver a poner deja lo de antes',c['hecha'] and c['n']['kcal']==520 and c.get('alimentos') is None,c)
        await H().get_by_role('button',name='Cambiar o quitar Skyr').click(); await P(); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); await H().get_by_role('button',name='Cerrar').click(); await P(); t0=await pg.locator('main').inner_text(); ve('el día baja a 1.158','1.158' in t0,t0[:300]); await S('q5-dia')
        # 4. Cambiar uno en una comida hecha también rehace la cuenta; volver a poner respeta el orden
        await B(re.compile('^Cena')).click(); await P(); await H().get_by_role('button',name='Cambiar o quitar Merluza').click(); await P(); await H().locator('.filas button').first.click(); await P(); c=await cena(); ve('cambiado y con su cuenta',c['alimentos'][0].get('por')=='Merluza' and c['hecha'],c); k=c['n']['kcal']; ve('la cuenta es la de la pantalla',k==await kcal(),(k,await kcal()))
        await H().get_by_role('button',name='Volver a poner Skyr').click(); await P(); c=await cena(); ve('vuelve a su sitio',nombres(c)[2].startswith('Skyr') and c['n']['kcal']==k+62,c)
        # 5. El último no se puede quitar, y otra opción empieza entera
        await H().get_by_role('button',name='Al final no me la he comido').click(); await P(); await B('Cambiar, quitar o cocinar').click(); await P()
        for n in ('Calabac','Skyr','Aceite','Zumbalaya'): await H().get_by_role('button',name=re.compile('^Cambiar o quitar '+n)).click(); await P(); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P()
        await H().get_by_role('button',name=re.compile('^Cambiar o quitar')).click(); await P(); ve('el último solo se cambia',await H().get_by_role('button',name='Quitarlo de esta comida').count()==0); await H().get_by_role('button',name='Cerrar').click(); await P(); await S('q6-casi-vacio')
        await H().get_by_role('button',name=re.compile('400 kcal')).click(); await P(); ve('la otra opción, entera',await kcal()==400 and 'Quitado' not in await T())
        # 6. Si el nutricionista pone menos calorías que la tabla, cada alimento cuenta en su medida: quitar los huevos deja solo el calabacín
        await H().get_by_role('button',name='Cambiar o quitar Huevo').click(); await P(); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); c=await cena(); q=await kcal(); ve('en su medida',25<q<35,q)
        ve('la dieta no se toca',V()['dietas'][0]['menus']==DIETA['menus'])
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
