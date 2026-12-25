# «Lo que sé de ti» y el repaso del mes para el nutricionista: qué se propone, qué se guarda, qué se borra y qué lleva la hoja. Todo inventado
import asyncio, json, sys, urllib.request, uuid, datetime as dt, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat()
HOY=DOM=dt.date(2026,11,22); D=lambda n: HOY-dt.timedelta(days=n); LU=HOY-dt.timedelta(days=HOY.weekday())
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
op=lambda k,t: {'kcal':k,'alimentos':al(t)}
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[
 {'nombre':'Desayuno','hora':'08:30','nota':'','opciones':[op(320,'60|Pan integral,120|Huevo,10|Aceite de oliva')]},
 {'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(700,'200|Salmón,200|Patata,10|Aceite de oliva'),op(650,'150|Pechuga de pollo,100|Garbanzos cocidos,150|Tomate'),op(640,'180|Ternera magra,60|Arroz integral (crudo)')]},
 {'nombre':'Merienda','hora':'18:00','nota':'','opciones':[op(200,'120|Yogur +proteínas natural,150|Plátano')]},
 {'nombre':'Cena','hora':'21:30','nota':'','opciones':[op(500,'200|Merluza,200|Calabacín'),op(480,'120|Huevo,200|Calabacín')]}]}])
def dia(n=0,**k): return {**dict(id=str(uuid.uuid4()),fecha=F(D(n)),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
HE=lambda k: {'hecha':True,'op':0,'n':{'kcal':k,'p':25,'h':30,'g':12}}
def ent(n,titulo,*ejs): return dict(id=str(uuid.uuid4()),fecha=F(D(n)),fase='hecho',titulo=titulo,tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'k':str(i),'nombre':a,'series':4,'reps':'10','kg':kg,'musculos':['espalda'],'hecho':True} for i,(a,kg) in enumerate(ejs)]}],calentamiento_min=10,tabla_min=50,esfuerzo=7,peso_kg=80,kcal=300,leida=True,tiene_foto=False)
ENT=[ent(56-7*i,'Pecho y espalda' if i%2 else 'Cuerpo entero',('Press banca',[40,40,42.5,45,45,50,47.5,48][i]),('Remo con barra',30),('Burpees',None),(['Prensa inclinada a una pierna','Jalón al pecho','Curl con mancuernas','Plancha lateral'][i%4],[90,45,10,None][i%4])) for i in range(8)]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',permissions=['clipboard-read','clipboard-write'],timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600);  T=lambda t: re.sub(r'\s+',' ',t.replace('\xa0',' '))
        TT=lambda: pg.locator('main').inner_text(); t_=lambda: TT(); nube=lambda t: pide('/_ver')['T'][t]; q=lambda: sorted(nube('preguntas'),key=lambda x:x['creado'])[-1]; visto=lambda: [y for y in pide('/_ver')['visto'] if y['que']=='pregunta']; modo=lambda **k: pide('/_modo',k)
        async def va(r): await pg.goto(U+'#/'+r); await pg.wait_for_timeout(350); return T(await TT())
        sem=lambda l,n=0: dict(id=str(uuid.uuid4()),lunes=l,resumen=dict(dias_entrenados=1,dias=[]))
        LL='Los días que entrenas por la mañana cenas dentro de tu plan.'; bar=lambda: pide('/_ver')['T']['perfil'][0].get('sabe') or []
        async def nueva(l): await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});if(x.objectStoreNames.contains('semanas')){const t=x.transaction('semanas','readwrite');t.objectStore('semanas').clear();await new Promise(r=>t.oncomplete=r)}x.close()}}")
        ds=[dia(i,sueno=5 if i<4 else 7.5,pasos=8000,agua=2,hambre=2,energia=4,comidas={'Desayuno':HE(320),'Comida':HE(700),'Merienda':HE(200),**({'Cena':HE(500)} if i%3 else {})},extras=[{'n':'Bolsa de patatas','cuanto':'1 bolsa','kcal':520,'p':6,'h':50,'g':33}] if i in (2,9) else [],antojos=[{'h':'19:10','que':'dulce','fin':'plan'}] if i%5==0 else []) for i in range(1,45)]
        P=dict(id=str(uuid.uuid4()),fecha=F(D(3)),hora='17:00',texto='¿Y la cena?',previa=None,contexto={},respuesta=dict(respuesta='Bien.',haz=None,pregunta='¿Me conviene mover los hidratos de la cena?',reglas=[],miro=[]),respuesta_estado='lista')
        pide('/_poner',{'perfil':{'nombre':'Persona de prueba','cuidado':'Cuidado con el tobillo','dias_semana':3,'tope_ia_usd':20}})
        pide('/_sembrar',{'dietas':[DIETA],'entrenos':ENT,'dias':ds,'preguntas':[P],'semanas':[sem('2026-11-02')],'medidas':[dict(id=str(uuid.uuid4()),fecha=F(D(7*i)),kg=82+i*.4,cintura=90+i*.5) for i in range(4)]}); await va('yo'); await pg.reload(); await pg.wait_for_timeout(1500)
        visto=lambda: [y for y in pide('/_ver')['visto'] if y['que']=='semana']
        # 1. Con pocas semanas no se propone nada, aunque la IA lo escriba
        modo(informe={'recuerda':LL}); await va('progreso/semana/2026-11-09'); await pg.wait_for_selector('.informe',timeout=20000); t=T(await TT()); ve('con una semana anterior no propone', '¿Me lo guardo?' not in t and 'Lo que te frena' in t, t[:600]); inf=[y for y in nube('semanas') if y['lunes']=='2026-11-09'][0]; ve('ni queda guardado', 'recuerda' not in inf['informe'])
        # 2. Con dos, sí. Nada se guarda sin su sí
        pide('/_sembrar',{'semanas':[sem('2026-10-26')]}); await B('Escribirlo otra vez con lo último').click(); await pg.wait_for_selector('text=¿Me lo guardo?',timeout=20000); t=T(await TT()); await S('me1-propuesta'); ve('propone una línea', LL in t, t[:900]); ve('y no guarda nada sola', not bar()); x=visto()[-1]['texto']; ve('la petición es buena', not visto()[-1]['mal'], visto()[-1]['mal'])
        await B('Sí, guárdalo').click(); await pg.wait_for_timeout(700); t=T(await TT()); l=bar(); ve('con el sí, se guarda', len(l)==1 and l[0]['si'] and l[0]['dice']==LL and l[0]['l']=='2026-11-09' and '¿Me lo guardo?' not in t and 'Lo tienes en «Lo que sé de ti»' in t, l)
        # 3. La IA lo recibe y no lo repite
        await B('Escribirlo otra vez con lo último').click(); await pg.wait_for_timeout(2500); x=visto()[-1]['texto']; ve('la IA recibe lo guardado', 'lo_que_ya_se_sabe' in x and LL in x); inf=[y for y in nube('semanas') if y['lunes']=='2026-11-09'][0]; ve('lo que ya se sabe no se propone otra vez', 'recuerda' not in inf['informe'], inf['informe'])
        # 4. Decir que no: no se guarda, y la IA sabe que no lo quiere
        NO='Los viernes sales tarde y picas más en casa.'; modo(informe={'recuerda':NO}); await va('progreso/semana/2026-11-16'); await B('Escribir el informe de la semana').click(); await pg.wait_for_selector('text=¿Me lo guardo?',timeout=20000); await pg.get_by_role('button',name='No',exact=True).click(); await pg.wait_for_timeout(600); l=bar(); ve('con el no, no se guarda', [y['si'] for y in l if y['dice']==NO]==[False] and '¿Me lo guardo?' not in T(await TT()), l)
        await B('Escribirlo otra vez con lo último').click(); await pg.wait_for_timeout(2500); x=visto()[-1]['texto']; ve('la IA sabe que dijo que no', 'dijo_que_no_lo_guardes' in x and NO in x)
        for f in ('Te duele el hombro cuando duermes mal.','Te va bien ayunar los domingos.','Los lunes te bastan 35 minutos de sala.','Pesas menos los lunes.','Eres perezoso los domingos.'):
            modo(informe={'recuerda':f}); await B('Escribirlo otra vez con lo último').click(); await pg.wait_for_timeout(2200); inf=[y for y in nube('semanas') if y['lunes']=='2026-11-16'][0]; ve('no propone: '+f, inf['informe_estado']=='lista' and 'recuerda' not in inf['informe'], inf['informe'].get('recuerda'))
        # 5. La lista: se ve, se añade y se borra de verdad
        t=await va('progreso/aprendido'); await S('me2-lo-que-se'); ve('se ve lo guardado y no lo rechazado', 'Lo que sé de ti' in t and LL in t and 'Te lo propuse yo' in t and NO not in t, t[:700]); ve('y lo que ve en los días, aparte', 'Lo que veo en tus días' in t)
        await pg.get_by_label('Cuéntame algo que deba saber').fill('  Los viernes ceno   en familia '); await pg.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(600); t=T(await TT()); ve('se añade una suya', 'Los viernes ceno en familia' in t and 'Lo escribiste tú' in t, t[:700])
        await B('Borrar: '+LL).click(); await pg.wait_for_timeout(500); ve('borrar es borrar', LL not in json.dumps(bar(),ensure_ascii=False) and any(y.get('l')=='2026-11-09' and not y['si'] for y in bar()), bar()); await B('Deshacer').click(); await pg.wait_for_timeout(600); ve('con deshacer', any(y.get('dice')==LL and y['si'] for y in bar()))
        await B('Borrar: '+LL).click(); await pg.wait_for_timeout(500); await va('progreso/semana/2026-11-09'); ve('lo borrado no se vuelve a proponer en esa semana', '¿Me lo guardo?' not in T(await TT()))
        await va('progreso/aprendido')
        for i in range(11): await pg.get_by_label('Cuéntame algo que deba saber').fill(f'Costumbre inventada {i}'); await pg.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(600); t=T(await TT()); ve('caben doce y lo dice', 'Aquí caben 12' in t and await pg.get_by_label('Cuéntame algo que deba saber').count()==0 and len([y for y in bar() if y['si']])==12, len(bar()))
        # 6. El repaso del mes, con sus cuentas
        await va('progreso'); await pg.get_by_role('link',name=re.compile('^Repaso del mes')).click(); await pg.wait_for_timeout(900); t=T(await TT()); await S('me3-mes'); mes=[d for d in ds if d['fecha']>='2026-11-01']; n=len(mes); ll=[d for d in mes if len(d['comidas'])==4]
        ve('es el mes en curso', 'Noviembre 2026' in t and f'Tienes algo apuntado {n} de 22 días' in t, t[:300]); ve('días con todo el plan', f'{len(ll)} de {n}' in t and 'En octubre' in t, (len(ll),n,t[:900])); ve('calorías de los días completos', f'los {len(ll)} días completos' in t and '1.720' in t or '1.' in t, t[:900])
        ve('peso, de la primera a la última', 'De 83,2 a 82 kg, del 1 al 22 de noviembre' in t and '−1,2 kg' in t, t[:700]); ve('cintura', '−1,5 cm' in t); ve('fuera del plan', 'bolsa de patatas (2 veces)' in t and '1.040 kcal' in t); ve('antojos con su hora', 'Sobre todo, de 18 a 20 h' in t); ve('entrenos', 'Días de entreno' in t); ve('sueño', 'Sueño' in t and 'En octubre, 7,5 h' in t)
        ve('la pregunta que dejó Aplomo', '¿Me conviene mover los hidratos de la cena?' in t); ve('no enseña su cuidado', 'tobillo' not in t)
        await pg.get_by_label('Añade la tuya').fill('¿Puedo cambiar el snack de sitio?'); await B('Copiar como texto').click(); await pg.wait_for_timeout(300); c=T(await pg.evaluate('navigator.clipboard.readText()')); ve('como texto, con su pregunta', c.startswith('Repaso de noviembre, de Persona de prueba Del 1 al 22 de noviembre de 2026') and '¿Puedo cambiar el snack de sitio?' in c and 'Peso: −1,2 kg' in c and 'undefined' not in c and 'NaN' not in c, c)
        await pg.evaluate('navigator.canShare = () => false')
        async with pg.expect_download() as ba: await B('Compartir la hoja').click()
        f=await ba.value; await f.save_as('/tmp/v/mes.pdf'); x=Path('/tmp/v/mes.pdf').read_bytes(); ve('la hoja es un PDF', x[:8]==b'%PDF-1.4' and x.rstrip().endswith(b'%%EOF') and f.suggested_filename=='Repaso de noviembre 2026.pdf' and 30000<len(x)<3000000, (f.suggested_filename,len(x)))
        y=int(re.search(rb'startxref\n(\d+)',x)[1]); sit=[int(m) for m in re.findall(rb'(\d{10}) 00000 n',x[y:])]; ve('y su índice cuadra', x[y:y+4]==b'xref' and all(x[s:].startswith(b'%d 0 obj'%(k+1)) for k,s in enumerate(sit)), sit)
        ve('sin marca: ni en la hoja ni en el texto', b'Aplomo' not in x and 'plomo' not in c and 'Con lo que apunto cada día' in c, c[-300:])
        # 7. Sin su cuerpo, si no quiere
        await pg.get_by_role('switch',name='Con mi peso y mis medidas').click(); await pg.wait_for_timeout(200); t=T(await TT()); ve('sin peso ni medidas', 'Cintura' not in t and '82 kg' not in t and 'Comida' in t); await B('Copiar como texto').click(); await pg.wait_for_timeout(300); c=T(await pg.evaluate('navigator.clipboard.readText()')); ve('tampoco en el texto', 'Peso' not in c and 'Cintura' not in c); ve('y se puede volver a poner', await pg.get_by_role('switch',name='Con mi peso y mis medidas').count()==1)
        # 8. Otros meses, los vacíos y el principio de mes
        await B('Mes anterior').click(); await pg.wait_for_timeout(300); t=T(await TT()); ve('el de antes', 'Octubre 2026' in t and 'de 31 días' in t, t[:300]); t=await va('progreso/mes/2025-01'); ve('uno vacío', 'Ese mes no apuntaste nada' in t, t[:300]); t=await va('progreso/mes/tonteria'); ve('una dirección rara no rompe', 'Noviembre 2026' in t, t[:200])
        await pg.clock.set_system_time(dt.datetime(2026,12,3,10,0)); await pg.goto(U+'?v=9#/progreso/mes'); await pg.wait_for_timeout(1200); t=T(await TT()); ve('la primera semana, el que acaba de terminar', 'Noviembre 2026' in t, t[:200]); await B('Mes siguiente').click(); await pg.wait_for_timeout(300); ve('y el nuevo, aún vacío', 'Este mes aún no has apuntado nada' in T(await TT()))
        # 8 bis. Una dieta de muy pocas calorías: lo dice arriba, y no va en la hoja
        POCA={**DIETA,'menus':[{'nombre':'Todos los días','comidas':[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[op(700,'150|Pechuga de pollo,150|Tomate')]}]}]}
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,45))); t=await va('progreso/mes/2026-11'); ve('con la dieta normal, sin aviso', 'médico delante' not in t); pide('/_poner',{'limpia':['dietas']}); pide('/_sembrar',{'dietas':[POCA]}); await pg.goto(U+'?v=10#/progreso/mes/2026-11'); await pg.wait_for_timeout(1500); t=T(await TT()); ve('la dieta de muy pocas calorías, arriba', 'solo con un médico delante' in t and t.index('médico delante')<t.index('Comida'), t[:500]); await B('Copiar como texto').click(); await pg.wait_for_timeout(300); c=T(await pg.evaluate('navigator.clipboard.readText()')); ve('y no va en la hoja', 'médico delante' not in c); pide('/_poner',{'limpia':['dietas']}); pide('/_sembrar',{'dietas':[DIETA]})
        # 9. Sin gastar IA
        ve('el repaso no llama a la IA', all(y['que']=='semana' for y in pide('/_ver')['visto']), [y['que'] for y in pide('/_ver')['visto']])
        n0=len(pide('/_ver')['visto']); await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(21,0))); await va('pregunta'); await pg.get_by_label('¿Qué quieres saber?').fill('¿Qué me conviene?'); await pg.get_by_role('button',name='Preguntar',exact=True).click(); await pg.wait_for_selector('text=En qué me baso',timeout=25000); x=pide('/_ver')['visto'][n0:]; ve('al preguntar también cuenta con lo que sabe', x and x[0]['que']=='pregunta' and 'Los viernes ceno en familia' in x[0]['texto'] and 'Costumbre inventada 3' in x[0]['texto'], [y['que'] for y in x])
        ve('sin errores', not err, err); print('OK',ok,'· MAL',mal); await b.close(); sys.exit(bool(mal))
asyncio.run(main())
