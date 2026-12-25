# «¿Voy bien?»: las cuatro preguntas, el objetivo y lo que pasa cuando falta algo. Todo inventado
import asyncio, json, urllib.request, uuid, datetime as dt, re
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
def pesos(sem,n=50,v0=68.0,cada=3,cint=-.1): return [dict(id=str(uuid.uuid4()),fecha=F(D(n-i)),kg=round(v0+sem*i/7+(.3 if i%2 else -.2),2),**({'cintura':round(80+cint*i,1)} if i%12==0 else {})) for i in range(0,n+1,cada)]
def ent(f,sube=0,cae=0): return dict(id=str(uuid.uuid4()),fecha=F(f),fase='hecho',titulo='Cuerpo entero',tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'nombre':n,'series':4,'reps':'10','kg':kg,'musculos':[m],'hecho':True} for n,kg,m in (('Press banca',40+sube,'pecho'),('Remo con barra',35+sube-cae,'espalda'),('Prensa',90+sube*2-cae*3,'cuádriceps'),('Press militar',22.5,'hombros'))]}],calentamiento_min=10,tabla_min=50,esfuerzo=8,peso_kg=68,kcal=300,leida=True,tiene_foto=False)
# Tres días por semana ocho semanas, menos dos en las que solo fue uno
def entrenos(sube=1,cae=0): return [ent(LU-dt.timedelta(days=7*s-d),sube*(8-s) if s<4 else 0,cae if s<3 else 0) for s in range(8,-1,-1) for d in ((0,2,4) if s not in (3,6) else (0,)) if LU-dt.timedelta(days=7*s-d)<=HOY]
def noches(h,n=56): return [dict(id=str(uuid.uuid4()),fecha=F(D(i)),comidas={},extras=[],antojos=[],suplementos={},sueno=h+(.5 if i%3==0 else 0)) for i in range(n)]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0; T=lambda t: re.sub(r'\s+',' ',t.replace('\xa0',' '))
        async def con(d,m,e,rumbo=None,ruta='#/progreso',**per):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias','medidas','entrenos','dietas']}); pide('/_poner',{'perfil':{'rumbo':rumbo,'dias_semana':3,'altura_cm':165,'fiestas':None,'frente':None,'cuidado':'',**per,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'dias':d,'medidas':m,'entrenos':e}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','medidas','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1600); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        P=lambda n: pg.locator('.preguntas button',has_text=n); h1=lambda: pg.locator('h1').inner_text(); H=pg.locator('dialog[open]'); R=lambda: pide('/_ver')['T']['perfil'][0].get('rumbo')
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                if f(): return True
                await pg.wait_for_timeout(200)
            return False
        async def toca(n): await P(n).click(); await pg.wait_for_timeout(200); return T(await pg.locator('main').inner_text())
        # 1. Sin nada apuntado: las cuatro contestan y ninguna se inventa nada
        t=await con([],[],[]); ve('sin nada: falta el objetivo', await h1()=='Falta tu objetivo' and 'Todavía no has apuntado tu peso' in t, t[:300]); ve('las cuatro, a la vista', await pg.locator('.preguntas button').count()==4 and t.count('Aún no lo sé')==3, t[:300]); await S('v1-vacia')
        for q in ('Fuerza','Constancia','Descanso'): t=await toca(q); ve(f'sin nada: {q}', await h1()=='Aún no lo sé' and 'Qué hacer ahora' in t and await pg.locator('figure').count()==0, t[:300])
        # 2. Con todo apuntado, pero sin objetivo
        LLENO=(noches(6.2),pesos(-.4),entrenos()); t=await con(*LLENO); await toca('Cuerpo'); t=T(await pg.locator('main').inner_text()); ve('dice el ritmo y pide el objetivo', 'Bajas 0,4 kg por semana' in t and 'Poner mi objetivo' in t, t[:400]); await S('v2-sin-objetivo')
        await B('Poner mi objetivo').click(); await H.get_by_role('button',name='Guardar').click(); ve('sin elegir no guarda', 'Elige qué buscas' in await H.inner_text()); await H.get_by_role('button',name='Perder grasa').click(); C=H.get_by_label('A qué peso quieres llegar'); await C.fill('90'); await H.get_by_role('button',name='Guardar').click(); ve('más alto que ahora, no', 'más bajo que el de ahora' in await H.inner_text()); await C.fill('45'); await H.get_by_role('button',name='Guardar').click(); ve('por debajo de lo sano, no', 'Háblalo antes con tu médico' in await H.inner_text()); await S('v3-objetivo'); await C.fill('62,5'); await H.get_by_role('button',name='7 y media').click(); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(500)
        t=T(await pg.locator('main').inner_text()); ve('y contesta con una frase', await h1()=='Vas bien' and re.search(r'A este ritmo llegas entre el \d+ de \w+( de 2027)? y el \d+ de \w+ de 2027\.',t), t[:400]); ve('guardado en la nube', await hasta(lambda: (R() or {}).get('kg')==62.5) and R()['que']=='bajar' and R()['sueno']==7.5 and R()['desde']['f']==F(HOY), R()); await S('v4-cuerpo'); ve('enseña el objetivo', 'Perder grasa, hasta 62,5 kg' in t)
        t=await toca('Fuerza'); ve('fuerza', await h1()=='Estás más fuerte' and 'Subes en tres de tus cuatro' in t and 'De 40 a 48 kg' in t and 'Igual, 22,5 kg' in t, t[:500]); await S('v5-fuerza')
        t=await toca('Constancia'); ve('constancia', await h1()=='Casi siempre' and 'seis de las ocho' in t and await pg.locator('.semanas-ok li').count()==8 and await pg.locator('.semanas-ok .si').count()==6, t[:500]); await S('v6-constancia')
        t=await toca('Descanso'); ve('descanso, con lo que él quiere', await h1()=='Aquí flojeas' and 'Quieres 7 h 30' in t and 'media hora' in t, t[:400]); await S('v7-descanso')
        # Lo demás sigue a mano, y al volver se queda en la pregunta que mirabas
        await pg.get_by_role('link',name='Banco de sueño').click(); await pg.wait_for_timeout(300); ve('lleva al detalle', await h1()=='Banco de sueño'); await B('Volver').click(); await pg.wait_for_timeout(300); ve('y vuelve donde estaba', await h1()=='Aquí flojeas')
        for r,n in (('semana','Tu semana, en números'),('comida','Tu comida'),('fotos','Tus fotos'),('antes','Tú, contra ti'),('barra','Tu barra'),('aprendido','Lo que sé de ti'),('mes','Repaso del mes')): ve(f'enlace a {r}', await pg.locator(f'main a[href="#/progreso/{r}"]',has_text=n).count()==1)
        await pg.goto(U+'#/progreso/cuerpo'); await pg.wait_for_timeout(300); await pg.locator('nav.menu a',has_text='Progreso').click(); await pg.wait_for_timeout(300); ve('el botón de abajo vuelve a la respuesta', await pg.locator('.preguntas').count()==1)
        # 3. Cambiar el objetivo y deshacer
        await toca('Cuerpo'); await pg.get_by_role('button',name=re.compile('^Tu objetivo')).click(); await H.get_by_role('button',name='Mantenerme').click(); await H.get_by_label('En qué peso').fill(''); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(400); ve('mantenerse sin peso vale', await hasta(lambda: R()['que']=='mantener' and R()['kg'] is None), R()); await B('Deshacer').click(); await pg.wait_for_timeout(400); ve('se deshace', await hasta(lambda: R()['que']=='bajar' and R()['kg']==62.5), R())
        # 3b. Un solo objetivo: el de aquí y el de «Tus datos» cambian a la vez
        OJ=lambda: pide('/_ver')['T']['perfil'][0].get('objetivo')
        await con(*LLENO,dict(que='ganar',kg=75,sueno=7),objetivo='Ganar músculo'); await toca('Cuerpo'); await pg.get_by_role('button',name=re.compile('^Tu objetivo')).click(); await H.get_by_role('button',name='Perder grasa').click(); await H.get_by_label('A qué peso quieres llegar').fill('62'); await H.get_by_role('button',name='Guardar').click(); ve('cambia también en tus datos', await hasta(lambda: R()['que']=='bajar' and OJ()=='Perder grasa'), OJ()); await B('Deshacer').click(); ve('y se deshacen los dos', await hasta(lambda: R()['que']=='ganar' and OJ()=='Ganar músculo'), OJ())
        await con(*LLENO,dict(que='bajar',kg=62,sueno=7.5),ruta='#/yo',objetivo='Perder grasa'); await pg.get_by_role('button',name=re.compile('^Tus datos')).click(); await H.get_by_role('button',name='Ganar músculo').click(); await H.get_by_role('button',name='Guardar').click(); ve('y al revés, sin el peso de antes', await hasta(lambda: OJ()=='Ganar músculo' and R()['que']=='ganar' and R()['kg'] is None and R()['sueno']==7.5), R()); await B('Poner peso').click(); await pg.wait_for_timeout(500); ve('lleva a ponerlo', await pg.locator('.preguntas').count()==1)
        await con(*LLENO,dict(que='bajar',kg=62,sueno=7),ruta='#/yo',objetivo='Perder grasa'); await pg.get_by_role('button',name=re.compile('^Tus datos')).click(); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(800); ve('sin tocarlo, no cambia nada', R()['kg']==62, R())
        # 4. Lo que no se celebra
        OB=dict(que='bajar',kg=58,sueno=7); t=await con(noches(7.5),pesos(-1.2),entrenos(0,10),OB); await toca('Cuerpo'); t=T(await pg.locator('main').inner_text()); ve('la prisa avisa, sin fecha', await h1()=='Vas demasiado deprisa' and 'nutricionista' in t and 'llegas' not in t, t[:400]); await S('v8-deprisa'); t=await toca('Fuerza'); ve('cae la fuerza', await h1()=='Te ha bajado la fuerza' and 'Duerme bien' in t, t[:400]); t=await toca('Descanso'); ve('descansa bien', await h1()=='Descansas bien')
        t=await con(noches(7.5),pesos(.3),entrenos(0),OB,fiestas=dict(si=True,desde=F(D(5)),hasta=F(HOY+dt.timedelta(days=10)),dias={})); await toca('Cuerpo'); t=T(await pg.locator('main').inner_text()); ve('en fiestas, mantenerse es la meta', await h1()=='Te mantienes, que era la meta', t[:400])
        t=await con(noches(5),pesos(.5),entrenos(0),OB); await toca('Cuerpo'); t=T(await pg.locator('main').inner_text()); ve('si sube, sin recortes', await h1()=='Estos días subes' and 'Ni recortar ni saltarte comidas' in t and not re.search('ayun|come menos',t), t[:400])
        t=await con(noches(5),pesos(0),entrenos(0),dict(OB,que='dos',kg=None),cuidado='Me torcí el hombro'); await toca('Fuerza'); t=T(await pg.locator('main').inner_text()); ve('donde se cuida algo no se piden más kilos', 'prueba una repetición' not in t or 'Press' not in t.split('Qué hacer ahora')[1][:60], t[:500])
        # 5. Sin cobertura y con la hoja del peso
        t=await con([],pesos(-.3,n=6),[],OB); await toca('Cuerpo'); await B('Apuntar mi peso').click(); await pg.wait_for_timeout(300); await cx.set_offline(True); await H.get_by_label('Peso (kg)').fill('66'); await H.get_by_role('button',name='Guardar').click(); await pg.wait_for_timeout(600); ve('se apunta el peso aquí mismo, sin red', 'cuatro pesadas' in T(await pg.locator('main').inner_text()) or 'tres pesadas' in T(await pg.locator('main').inner_text()), T(await pg.locator('main').inner_text())[:300]); await cx.set_offline(False)
        # 6. Guías
        await pg.goto(U+'?g#/yo/guias'); await pg.wait_for_timeout(800); ve('hay guía del objetivo', 'Poner a qué peso quiero llegar' in await pg.locator('main').inner_text())
        malos=[e for e in err if 'net::' not in e and 'Failed to fetch' not in e]; ve('sin errores', not malos, malos[:3]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
