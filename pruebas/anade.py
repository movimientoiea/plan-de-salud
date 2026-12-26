# «Añadir algo» a una comida de un día: además o en vez de otra cosa, antes y después de marcarla, con deshacer y a medianoche. Todo inventado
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
        async def anade(q,cual=None): await H().get_by_role('button',name='Añadir algo').click(); await P(); await H().get_by_label('¿Qué te apetece?').fill(q); await P(); await H().locator('.filas').get_by_role('button',name=cual or q).first.click(); await P()
        # 1. Además, antes de marcarla
        await B('Cambiar, quitar o cocinar').click(); await P(); ve('empieza en 520',await kcal()==520); await S('a1-plato')
        await H().get_by_role('button',name='Añadir algo').click(); await P(); await S('a2-hoja'); t=await T(); ve('dice que solo hoy','tu dieta no cambia' in t,t); await H().get_by_label('¿Qué te apetece?').fill('yogur de coco'); await P(); t=await T(); ve('lo encuentra con una cantidad puesta','Yogur de coco' in t and '1 yogur' in t and '84 kcal' in t,t); await S('a3-busca')
        await H().locator('.filas').get_by_role('button',name=re.compile('^Yogur de coco')).first.click(); await P(); t=await T(); ve('una fila por alimento y Además','En vez de skyr natural' in t and '+84 kcal' in t and '+22 kcal' in t and 'Además' in t,t); await S('a4-en-vez')
        await H().get_by_role('button',name=re.compile('^Además')).click(); await P(); t=await T(); ve('suma 84',await kcal()==604,await kcal()); ve('se ve como añadido','añadido' in t and 'Deshacer' in t,t); await S('a5-puesto')
        c=await cena(); x=c['alimentos'][-1]; ve('guardado con su marca',x=={'n':'Yogur de coco','gr':120,'mas':True},x); ve('sin marcar',not c.get('hecha'))
        await H().get_by_role('button',name='Deshacer').click(); await P(); c=await cena(); ve('se deshace',await kcal()==520 and c.get('alimentos') is None,c)
        # 2. En vez de algo: la diferencia; y con otra cantidad
        await anade('yogur de coco',re.compile('^Yogur de coco')); await H().get_by_role('button',name=re.compile('Añadir 10 g')).click(); await P(); t=await T(); ve('130 g, 91 kcal','91 kcal' in t,t); await H().get_by_role('button',name=re.compile('^En vez de skyr')).click(); await P(); t=await T(); ve('cuenta la diferencia',await kcal()==549 and 'en vez de skyr' in t,(await kcal(),t))
        await H().get_by_role('button',name='Cambiar o quitar Yogur de coco').click(); await P(); await S('a6-cuanto'); await H().get_by_role('button',name=re.compile('Quitar 10 g')).click(); await H().get_by_role('button',name='Guardar la cantidad').click(); await P(); ve('se le cambia la cantidad',await kcal()==542,await kcal())
        await H().get_by_role('button',name='Cambiar o quitar Yogur de coco').click(); await P(); await H().get_by_role('button',name='Quitarlo de esta comida').click(); await P(); t=await T(); ve('al quitarlo, vuelve a ofrecerse lo del plan','Quitado' in t and 'Skyr' in t and 'Deshacer' not in t and await kcal()==458,(await kcal(),t)); await H().get_by_role('button',name='Volver a poner Skyr').click(); await P(); c=await cena(); ve('y queda como el plan',await kcal()==520 and c.get('alimentos') is None,c)
        # 3. Otro plato: lo añadido se viene; hecha, deshecha y otra vez
        await anade('yogur de coco',re.compile('^Yogur de coco')); await H().get_by_role('button',name=re.compile('^Además')).click(); await P(); await H().get_by_role('button',name=re.compile('400 kcal')).click(); await P(); ve('se viene al otro plato',await kcal()==484,await kcal()); await H().get_by_role('button',name=re.compile('520 kcal')).click(); await P(); ve('y vuelve',await kcal()==604)
        await H().get_by_role('button',name='Hecha',exact=True).click(); await P(); c=await cena(); ve('hecha con ello',c['n']['kcal']==604,c); m=await pg.locator('main').inner_text(); ve('una sola cuenta en el día','1.304' in m,m[:300]); d=next(d for d in V()['dias'] if d['fecha']==D(0)); ve('no se apunta también fuera del plan',d['extras']==[],d['extras'])
        await pg.goto(U+'?v=2#/hoy'); await pg.wait_for_timeout(1300); await S('a7-hoy'); await pg.goto(U+'?v=3#/comida'); await pg.wait_for_timeout(1300)
        await B(re.compile('^Cena')).click(); await P(); await H().get_by_role('button',name='Al final no me la he comido').click(); await P(); m=await pg.locator('main').inner_text(); ve('deshecha, deja de contar','700' in m and '1.304' not in m,m[:300]); await B('Cambiar, quitar o cocinar').click(); await P(); ve('y sigue ahí por si acaso',await kcal()==604); await H().get_by_role('button',name='Hecha',exact=True).click(); await P()
        # 4. Ya hecha, y lo último añadido sale solo
        await B(re.compile('^Cena')).click(); await P(); await H().get_by_role('button',name='Añadir algo').click(); await P(); t=await T(); ve('lo último, a un toque','Lo último que añadiste' in t and 'Yogur de coco' in t,t); await S('a8-ultimo')
        # 5. Algo que no está: los números del envase
        await H().get_by_label('¿Qué te apetece?').fill('Zurrapita'); await P(); t=await T(); ve('lo dice','No tengo «Zurrapita»' in t,t); await H().get_by_role('button',name='Poner los números del envase').click(); await P(); await H().get_by_label('Calorías por 100 g').fill('200'); await H().get_by_label('Proteína por 100 g, si quieres').fill('90'); await H().get_by_label('Gramos que te comes').fill('50'); await S('a9-envase'); await H().get_by_role('button',name='Seguir').click(); await P(); ve('no traga números imposibles',await H().get_by_label('Calorías por 100 g').count()==1)
        await H().get_by_label('Proteína por 100 g, si quieres').fill('8,5'); await H().get_by_role('button',name='Seguir').click(); await P(); await H().get_by_role('button',name=re.compile('^Además')).click(); await P(); c=await cena(); ve('hecha, se rehace su cuenta',c['hecha'] and c['n']['kcal']==704 and c['alimentos'][-1]=={'n':'Zurrapita','gr':50,'kcal100':200,'p100':8.5,'mas':True},c)
        # 6. Lo que va por piezas sin gramos, a «Me he salido»
        await H().get_by_role('button',name='Añadir algo').click(); await P(); await H().get_by_label('¿Qué te apetece?').fill('polvor'); await P(); await H().get_by_role('button',name=re.compile('^Polvorón')).click(); await P(); ve('te lleva allí','Apúntalo y ya está' in await T()); await H().get_by_role('button',name='Cerrar').click(); await P()
        # 7. La compra lleva lo que falta por comer hoy; mañana, el plan
        ve('mañana no lo lleva',all(not (d['comidas'] or {}) or d['fecha']==D(0) for d in V()['dias']))
        # 8. A medianoche con la hoja abierta: se guarda en el día en que la abriste
        await B(re.compile('^Cena')).click(); await P(); await anade('pan blanco',re.compile('^Pan blanco')); await pg.clock.set_system_time(dt.datetime.combine(HOY+dt.timedelta(days=1),dt.time(0,2))); await H().get_by_role('button',name=re.compile('^Además')).click(); c=await cena(); ve('en su día',c['alimentos'][-1]['n']=='Pan blanco' and c['n']['kcal']==810,c); ve('el día nuevo, limpio',not any(d['fecha']==F(HOY+dt.timedelta(days=1)) and d.get('comidas') for d in V()['dias']))
        ve('la dieta no se toca',V()['dietas'][0]['menus']==DIETA['menus'])
        print('ERRORES',err[:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
