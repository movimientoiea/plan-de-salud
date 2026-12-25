import asyncio, json, urllib.request, uuid, datetime as dt, sys, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None,b=N): return json.loads(urllib.request.urlopen(urllib.request.Request(b+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
def ronda(): return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':'ronda-de-prueba'},method='POST')).read())
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); D=lambda d,m=12: dt.date(2026 if m==12 else 2027,m,d); F=lambda d: d.isoformat()
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':640,'alimentos':al('180|Boniato,210|Lomo de cerdo,170|Verdura variada')},{'kcal':610,'alimentos':al('60|Arroz,250|Ternera magra,170|Verdura variada')}]},
 {'nombre':'Snack','hora':'18:30','nota':'','opciones':[{'kcal':240,'alimentos':al('220|Skyr natural - La Huerta,90|Fresas')}]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':520,'alimentos':al('240|Bacalao,40|Pan integral,170|Verdura variada')}]}]}])
async def main():
    pide('/_modo',{'dura':86400*90})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',color_scheme='dark' if 'oscuro' in sys.argv else 'light'); await cx.grant_permissions(['notifications'],origin=U[:-1]); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n,**k: pg.screenshot(path=f'/tmp/v/{n}.png',**k)
        B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=pg.locator('.hoja[open]'); reloj=lambda d,h,m=0: pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h,m)))
        async def ve_a(d,h,r='/hoy',m=0):
            await reloj(d,h,m); await pg.goto(U+'#/yo'); await pg.wait_for_timeout(80); await pg.goto(U+'#'+r); await pg.wait_for_timeout(320)
        async def abre(n):
            """Abre la hoja de una comida: la que toca sale con sus opciones; las demás, con su nombre"""
            a=pg.locator('.la-que-toca')
            if await a.count() and n.lower() in (await a.locator('h2').inner_text()).lower(): await a.locator('.boton.texto').click()
            else: await pg.locator('main .filas button').filter(has_text=re.compile('^'+n)).first.click()
            await pg.wait_for_timeout(350)
        T=lambda: pg.locator('main').inner_text()
        nube=lambda t: pide('/_ver')['T'][t]
        await reloj(D(10),19); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label(re.compile('^Peso')).fill('80'); await pg.get_by_label(re.compile('^Altura')).fill('178'); await B('Empezar').click(); await pg.wait_for_timeout(500)
        ve('el 10/12 no se ofrece', 'Navidad' not in await T() and 'Nochebuena' not in await T(), (await T())[:300])
        # 0. Sin dieta también vale
        await ve_a(D(18),12); ve('desde una semana antes', 'Nochebuena es en 6 días' in await T(), (await T())[:300]); await S('n0-ofrece')
        await B('Este año no').click(); await pg.wait_for_timeout(250); ve('«Este año no» lo quita', 'Nochebuena' not in await T()); await pg.goto(U+'#/yo'); await pg.wait_for_timeout(250); ve('en Yo se puede poner después', await pg.get_by_role('button',name=re.compile('Modo Navidad')).is_visible())
        await pg.get_by_role('button',name=re.compile('Modo Navidad')).click(); await pg.wait_for_timeout(350); ve('la hoja trae sus 6 días', await H.locator('.de-fiestas li').count()==6, await H.inner_text()); await S('n1-ajustes'); await H.get_by_role('button',name='Poner el Modo Navidad').click(); await pg.wait_for_timeout(500)
        f=nube('perfil')[0].get('fiestas') or {}; ve('se guarda en la nube', f.get('si') and f['desde']=='2026-12-24' and f['hasta']=='2027-01-06' and len(f['dias'])==6 and f['dias']['2026-12-24']=='cena' and f['dias']['2026-12-25']=='comida', f)
        await ve_a(D(24),12); await S('n2-sin-dieta'); ve('sin dieta, el día de fiesta sale igual', await B('Elige dos').is_disabled() and 'Hoy toca disfrutar' in await T() and 'Antes de cenar' not in await T(), (await T())[:400])
        # 1. Con dieta y peso
        pide('/_sembrar',{'dietas':[DIETA],'medidas':[dict(id=str(uuid.uuid4()),fecha='2026-12-21',kg=84.6,cintura=84),dict(id=str(uuid.uuid4()),fecha='2026-12-14',kg=84.8,cintura=84.5)]})
        await ve_a(D(23),19); await pg.reload(); await pg.wait_for_timeout(1200); ve('la víspera avisa', 'Mañana empieza' in await T(), (await T())[:400]); await S('n3-vispera',full_page=True)
        await B('Cambiar mis días').click(); await pg.wait_for_timeout(350); await H.get_by_role('button',name=re.compile('Quitar Noche de Reyes')).click(); await H.get_by_role('group',name=re.compile('viernes 25')).get_by_role('button',name='Las dos').click(); await H.get_by_role('button',name=re.compile('Añadir el sábado 26')).click(); await S('n4-mis-dias'); await H.get_by_role('button',name='Guardar mis días').click(); await pg.wait_for_timeout(500)
        f=nube('perfil')[0]['fiestas']; ve('guarda el cambio de días', '2027-01-05' not in f['dias'] and f['dias']['2026-12-25']=='dos' and f['dias']['2026-12-26']=='cena', f['dias'])
        # 2. Nochebuena por la mañana
        await ve_a(D(24),11,m=30); t=await T(); ve('Nochebuena en Hoy', 'Nochebuena' in t and 'Hoy toca disfrutar' in t and 'Tu comida y tu snack, como siempre' in t, t[:600]); ve('jueves: toca pesarse', 'Hoy toca pesarse, en ayunas.' in t); await S('n5-nochebuena',full_page=True)
        await B('Turrón').click(); await B('Vino').click(); await pg.wait_for_timeout(100); await B('Pan',exact=True).click(); await pg.wait_for_timeout(150); ve('solo dos', await pg.get_by_text('Ya tienes dos').is_visible() and await pg.locator('.losas>div:not(.hueco)').count()==2); await S('n6-elegidos'); await B('Estos dos').click(); await pg.wait_for_timeout(150); ve('se recoge', await pg.locator('.losas').inner_text()=='Turrón\nVino' and await B('Polvorones').count()==0, (await T())[:500]); await S('n7-recogido',full_page=True)
        await B('Cambiar los caprichos').click(); await pg.wait_for_timeout(100); await B('Quitar vino').click(); await B('Otro',exact=True).click(); await pg.get_by_label('¿Cuál?').fill('las croquetas de mi madre'); await B('Añadir',exact=True).click(); await pg.wait_for_timeout(150); await B('Estos dos').click(); await pg.wait_for_timeout(600)
        x=[y for y in nube('dias') if y['fecha']=='2026-12-24'][0]; ve('un capricho propio, guardado', x['fiesta']['caprichos']==['Turrón','Las croquetas de mi madre'], x.get('fiesta'))
        await B('Apuntar mi peso').click(); await pg.wait_for_timeout(300); await H.get_by_label(re.compile('^Peso')).fill('84,5'); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(400); ve('pesado: ya no lo pide', 'toca pesarse' not in await T())
        # 3. La pantalla de Comida
        await ve_a(D(24),14,'/comida'); t=await T(); ve('Comida: el día de la fiesta', await pg.locator('h1').inner_text()=='Nochebuena' and await pg.locator('.quince li').count()==14 and await pg.locator('.quince .de-fiesta').count()==6, t[:300]); ve('la cena no se cuenta', 'No se cuenta nada' in t and await pg.locator('.la-que-toca').count()==1 and 'Lo que viene después' in t, t); await S('n8-comida',full_page=True)
        for n in ('Comida','Snack'): await abre(n); await pg.locator('.hoja[open]').get_by_role('button',name='Hecha',exact=True).click(); await pg.wait_for_timeout(300)
        ve('comida y snack, hechos', await pg.get_by_role('heading',name='Lo que ya has comido').is_visible() and await pg.locator('.la-que-toca').count()==0, await T())
        await B('Me he salido').click(); await pg.wait_for_timeout(350); await H.get_by_role('button',name='Polvorón o mantecado').click(); await H.get_by_role('button',name=re.compile('^Apuntar')).click(); await pg.wait_for_timeout(350); ve('salirse no recorta nada', await H.count()==0 and await pg.get_by_text('Apuntado').first.is_visible())
        await ve_a(D(24),21); t=await T(); ve('en plena cena no pide cerrar el día', 'Cierra el día' not in t and 'Tu plan de hoy, hecho' in t, t[:700]); await S('n9-noche',full_page=True)
        # 4. Navidad (las dos comidas) y cómo fue la anterior
        await ve_a(D(25),10); t=await T(); ve('pregunta por la noche anterior', '¿Qué tal la Nochebuena?' in t and 'Navidad' in t and 'Tu snack, ' in t, t[:700]); await S('n10-navidad',full_page=True); await B('Con mis dos').click(); await pg.wait_for_timeout(600); ve('una vez contestado, no insiste', '¿Qué tal' not in await T()); ve('se guarda cómo fue', [y for y in nube('dias') if y['fecha']=='2026-12-24'][0]['fiesta']['fue']=='bien')
        await ve_a(D(26),10); await B('Algo más').click(); await pg.wait_for_timeout(200); await ve_a(D(27),10); t=await T(); ve('el día de después, el plan de siempre', '¿Qué tal la fiesta?' in t and 'Ni ayunos ni recortes' in t and 'Hoy toca disfrutar' not in t, t[:600]); await S('n11-despues',full_page=True); await B('Se me fue').click(); await pg.wait_for_timeout(200); ve('sin castigos', await pg.get_by_text('sin recortar').first.is_visible())
        # 5. El lunes se pesa
        await ve_a(D(28),9); ve('lunes: toca pesarse', 'Hoy toca pesarse' in await T()); await ve_a(D(28),17); ve('por la tarde, mañana', 'Hoy toca pesarse' not in await T() and 'Mañana toca pesarse, en ayunas' in await T()); await ve_a(D(28),9); await B('Apuntar mi peso').click(); await pg.wait_for_timeout(300); await H.get_by_label(re.compile('^Peso')).fill('84,9'); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(400); t=await T(); ve('dice cómo va', '0,4 kg más que el 24 de diciembre: hasta medio kilo, perfecto.' in t, t[-500:]); await S('n12-peso',full_page=True)
        # 6. La semana y el progreso
        await ve_a(D(28),9,'/progreso/semana/2026-12-21'); t=await T(); ve('la semana cuenta las fiestas', 'Te mantienes, que era la meta' in t and 'Nochebuena, Navidad, Día de fiesta' in t and '1 de 3' in t, t[:900]); await S('n13-semana',full_page=True)
        await ve_a(D(28),9,'/progreso/comida'); t=await T(); ve('en el progreso, la fiesta aparte', 'Sin contar' in t and re.search(r'1 de \d+ días? con todo el plan',t.replace('\n',' ')), t[:500]); await S('n14-progreso',full_page=True)
        # 7. El informe lo sabe
        pide('/_modo',{'lento':50}); await ve_a(D(28),9,'/progreso/semana/2026-12-21'); await pg.wait_for_timeout(1500); s=[y for y in nube('semanas') if y['lunes']=='2026-12-21']; r=(s or [{}])[0].get('resumen') or {}; dd={x['fecha']:x for x in r.get('dias',[])}
        ve('el informe recibe las fiestas', r.get('semana_de_fiestas') and dd['2026-12-24']['fiesta']=={'que':'Nochebuena','en':'la cena','sus_dos_caprichos':['Turrón','Las croquetas de mi madre'],'como_fue':'con sus dos caprichos y nada más'} and 'fiesta' not in dd['2026-12-23'], json.dumps(r,ensure_ascii=False)[:900]); v=[y for y in pide('/_ver')['visto'] if y['que']=='semana']; ve('y la petición a la IA es correcta', v and not v[-1]['mal'] and 'semana_de_fiestas' in v[-1]['texto'], v[-1:] and v[-1]['mal'])
        # 8. Una foto en un día de fiesta no recorta nada
        await ve_a(D(31),15,'/comida'); await pg.locator('main label.boton',has_text='Foto').locator('input').first.set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_timeout(500); await S('n15-foto')
        c=B(re.compile('^Calcular')); await c.click() if await c.count() else None; await pg.wait_for_selector('text=Montadito',timeout=20000); await pg.wait_for_timeout(300); a=pg.get_by_role('button',name=re.compile('^Apuntar')); await a.last.click(); await pg.wait_for_timeout(700); await S('n15b-foto',full_page=True); ve('una foto en día de fiesta no pide cuadrar', 'Hoy es fiesta: no hay nada que cuadrar' in await T(), (await T())[:700])
        # 9. Apagarlo y volver
        await ve_a(D(30),12); await pg.get_by_role('button',name=re.compile('^Modo Navidad')).click(); await pg.wait_for_timeout(350); await H.get_by_role('button',name='Apagar el Modo Navidad').click(); await pg.wait_for_timeout(300); await S('n16-apagado'); await B('Deshacer').click(); await pg.wait_for_timeout(300); ve('se apaga y se deshace', await pg.get_by_role('button',name=re.compile('^Modo Navidad')).is_visible())
        await pg.get_by_role('button',name=re.compile('^Modo Navidad')).click(); await pg.wait_for_timeout(350); await H.get_by_role('button',name='Apagar el Modo Navidad').click(); await pg.wait_for_timeout(300); await ve_a(D(31),12,'/comida'); ve('apagado: tu plan de siempre', await pg.locator('.la-que-toca').count()==1 and 'Nochevieja' not in await pg.locator('h1').inner_text() and await pg.locator('.quince').count()==0, await pg.locator('h1').inner_text()); await ve_a(D(31),12); ve('y no vuelve a ofrecerse', 'Poner el Modo Navidad' not in await T())
        await pg.goto(U+'#/yo'); await pg.wait_for_timeout(200); await pg.get_by_role('button',name=re.compile('Modo Navidad')).click(); await pg.wait_for_timeout(350); await H.get_by_role('button',name='Poner el Modo Navidad').click(); await pg.wait_for_timeout(300)
        # 10. Se acaba
        await ve_a(D(7,1),9); t=await T(); ve('el 07/01 se despide y pide el peso', 'Se acabó la Navidad' in t and 'Pésate en ayunas' in t, t[:500]); await S('n17-fin',full_page=True); await B('Apuntar mi peso').click(); await pg.wait_for_timeout(300); await H.get_by_label(re.compile('^Peso')).fill('84,3'); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(400); ve('y dice cómo ha ido', '0,2 kg menos que el 24 de diciembre.' in await T(), (await T())[:400]); await S('n18-fin-peso'); await B('Entendido').click(); await pg.wait_for_timeout(300); ve('y se va', 'Se acabó la Navidad' not in await T() and 'Modo Navidad' not in await T())
        # 11. Otro aparato lo recibe
        c2=await b.new_context(viewport={'width':1000,'height':900},locale='es-ES',timezone_id='Europe/Madrid'); p2=await c2.new_page(); await p2.clock.set_system_time(dt.datetime(2026,12,24,20,0)); p2.on('pageerror',lambda e: err.append(str(e))); await p2.goto(U); await p2.get_by_label('Correo').fill('prueba@ejemplo.es'); await p2.locator('input[name=password]').fill('una-clave-larga-1'); await p2.get_by_role('button',name='Entrar').click(); await p2.wait_for_selector('text=Nochebuena',timeout=8000); ve('en otro aparato, igual', (await p2.locator('.losas').inner_text())=='Turrón\nLas croquetas de mi madre')
        # 12. Los avisos de esos días (con la hora de verdad del servidor)
        iph=pide('/_ver',b='http://127.0.0.1:9300'); real=dt.date.today(); h=dt.datetime.now().strftime('%H:%M'); uid=nube('perfil')[0]['user_id']; fs=lambda q: {'si':True,'desde':F(real-dt.timedelta(days=1)),'hasta':F(real+dt.timedelta(days=5)),'dias':{F(real):q} if q else {},'pesarse':True,'recuerda':True,'h':h}
        otro=(real.isoweekday()%7+3)%7; av=dict(si=True,zona='Europe/Madrid',antojo={'si':True,'h':h},noche={'si':True,'h':h},medirse={'si':True,'h':h,'d':otro})
        pide('/_sembrar',{'avisos':[dict(id=str(uuid.uuid4()),endpoint='http://127.0.0.1:9300/uno',p256dh=iph['p256dh'],auth=iph['auth'],aparato='iPhone',fallos=0)]})
        async def llegan(c,dia=None):
            vv=pide('/_ver')['T']; vv['avisos_hechos'].clear(); pide('/_poner',{'perfil':{'avisos':av,'fiestas':c},'limpia':['avisos_hechos'],'dia':dia}); n=len(pide('/_ver',b='http://127.0.0.1:9300')['llegan']); ronda(); return [x['m'] for x in pide('/_ver',b='http://127.0.0.1:9300')['llegan'][n:]]
        l={x['k']:x for x in await llegan(fs('cena'),{'fecha':F(real),'fiesta':None,'comidas':{}})}; ve('cena de fiesta: caprichos y snack, sin cierre', set(l)-{'medirse'}=={'fiesta','antojo'} and 'elige tus dos caprichos' in l['fiesta']['t'] and l['antojo']['t']=='Antes de la cena' and 'skyr' in l['antojo']['b'].lower(), l)
        l={x['k']:x for x in await llegan(fs('cena'),{'fecha':F(real),'fiesta':{'caprichos':['Vino','Pan']},'comidas':{'Snack':{'hecha':True}}})}; ve('si ya está todo, no molesta', not set(l)-{'medirse'}, l)
        l={x['k']:x for x in await llegan(fs('comida'),{'fecha':F(real),'fiesta':None,'comidas':{}})}; ve('comida de fiesta: la tarde y la noche, como siempre', {'fiesta','antojo','noche'}<=set(l) and l['antojo']['t']=='Empieza tu hora mala', l)
        l={x['k']:x for x in await llegan({**fs('cena'),'recuerda':False})}; ve('sin recordatorio si no lo quiere', 'fiesta' not in l, l)
        toca=real.isoweekday() in (1,4); l={x['k']:x for x in await llegan(fs(None))}; ve('lunes y jueves, pesarse', ('medirse' in l)==toca, (real.isoweekday(),l))
        l={x['k']:x for x in await llegan(None)}; ve('sin fiestas, todo igual', {'antojo','noche'}<=set(l) and 'fiesta' not in l and 'medirse' not in l, l)
        pide('/_poner',{'limpia':['avisos']}); pide('/_sembrar',{'avisos':[dict(id=str(uuid.uuid4()),endpoint='http://127.0.0.1:9300/sintema',p256dh=iph['p256dh'],auth=iph['auth'],aparato='iPhone',fallos=0)]}); vv=pide('/_ver',b='http://127.0.0.1:9300')['llegan']; n=len(vv); pide('/_poner',{'perfil':{'avisos':av,'fiestas':None},'limpia':['avisos_hechos']}); ronda(); vv=pide('/_ver',b='http://127.0.0.1:9300')['llegan'][n:]; ve('si Apple rechaza el tema, el aviso llega sin él', [x['m']['k'] for x in vv if 'm' in x]==['antojo','noche'] and sum('mal' in x for x in vv)==2 and not nube('avisos')[0]['fallos'], vv)
        print('ERRORES',[e for e in err if 'Failed to load resource' not in e][:6]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
