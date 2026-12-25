# Comida con lo que toca arriba, la compra con lo tuyo y la historia de cada ejercicio, como se usan. Todo inventado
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
COMPRA={'l':[{'t':'Café','c':1},{'t':'Papel de cocina y servilletas'},{'t':'Fresas','y':F(HOY)}],'casa':['aceite de oliva']}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(DOM,dt.time(20,30))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0; T=lambda t: re.sub(r'\s+',' ',t.replace('\xa0',' '))
        per=lambda **q: {'perfil':{'compra':None,'turnos':None,'fiestas':None,'frente':None,'cuidado':'','dias_semana':3,**q,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}
        async def con(r,h=14,q=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas']}); pide('/_poner',per(**(q or {}))); pide('/_sembrar',t); await pg.evaluate("async()=>{localStorage.removeItem('plan-cogido');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','entrenos','dietas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}"); return await a(r,h)
        async def a(r,h=14,dia=0): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(HOY+dt.timedelta(days=dia),dt.time(h))); await pg.goto(U+f'?v={k}#/{r}'); await pg.wait_for_timeout(1500); return await TT()
        async def TT(): return T(await pg.locator('main').inner_text())
        HE1=pg.get_by_role('button',name='Hecha',exact=True)
        V=lambda: pide('/_ver')['T']; H=pg.locator('dialog[open]'); h1=lambda: pg.locator('h1').inner_text(); dia_=lambda: next((x for x in V()['dias'] if x['fecha']==F(HOY)),{'comidas':{}}); C=lambda: V()['perfil'][0].get('compra') or {'l':[],'casa':[]}
        async def hasta(f,t=8):
            for _ in range(int(t*5)):
                if f(): return True
                await pg.wait_for_timeout(200)
            return False
        hecha=lambda n: bool(dia_()['comidas'].get(n,{}).get('hecha'))
        # 1. Comida: lo que toca, arriba y a la vista sin bajar
        t=await con('comida',dietas=[DIETA],dias=[dia(comidas={'Desayuno':HE(320)})]); ve('dice qué toca',await h1()=='Toca la comida' and '14:30' in t,t[:200]); ve('con sus gramos','200 g salmón' in t and '700 kcal' in t,t[:500]); caja=await HE1.bounding_box(); ve('el botón se ve sin bajar',caja and caja['y']+caja['height']<844-80,caja); await S('w1-comida')
        await B('Pechuga de pollo').click(); await pg.wait_for_timeout(300); t=await TT(); ve('elegir otro no abre nada y cambia los gramos',await H.count()==0 and '150 g pechuga de pollo' in t and '650 kcal' in t,t[:500]); ve('y se guarda',await hasta(lambda: dia_()['comidas'].get('Comida',{}).get('op')==1),dia_())
        await HE1.click(); ve('un toque y hecha',await hasta(lambda: hecha('Comida')) and dia_()['comidas']['Comida']['n']['kcal']==650 and dia_()['comidas']['Comida']['op']==1,dia_()); ve('pasa a la siguiente',await h1()=='Toca la merienda'); await B('Deshacer').click(); ve('se deshace',await hasta(lambda: not hecha('Comida')) and dia_()['comidas']['Comida']['op']==1 and await h1()=='Toca la comida',dia_())
        await B('Marcar la cena como hecha').click(); ve('las de después, también de un toque',await hasta(lambda: hecha('Cena')) and await h1()=='Toca la comida',dia_()); await B('Deshacer').click(); await hasta(lambda: not hecha('Cena'))
        await B('Cambiar, quitar o cocinar').click(); await pg.wait_for_timeout(300); t=T(await H.inner_text()); ve('lo demás sigue a un toque','Cómo se prepara' in t and 'Comida libre' in t and 'Otra cosa' in t,t); await H.get_by_role('button',name='Cerrar').click()
        await pg.locator('.filas button.marca',has_text='Merienda').click(); await pg.wait_for_timeout(300); ve('tocar el nombre abre la suya','La merienda' in T(await H.inner_text())); await H.get_by_role('button',name='Cerrar').click()
        for n in ('Comida','Merienda','Cena'): await HE1.click(); await pg.wait_for_timeout(400)
        ve('al acabar, el día entero',await h1()=='Todo comido' and await pg.locator('.la-que-toca').count()==0,await h1()); await S('w2-todo')
        await B('Día anterior').click(); await pg.wait_for_timeout(300); t=await TT(); ve('otro día se rellena igual','El desayuno' in t and 'Lo que faltó por marcar' in t,t[:400])
        # 2. La compra
        t=await con('comida',dietas=[DIETA],dias=[dia()]); await pg.locator('main a',has_text='La compra').click(); await pg.wait_for_timeout(500); t=await TT(); ve('se llega desde Comida','Aceite de oliva' in t and 'Salmón' in t,t[:500]); X=pg.get_by_label('Añadir algo tuyo'); await X.fill('café, Papel de cocina'); await X.press('Enter'); await pg.wait_for_timeout(300); t=await TT(); ve('entran las dos','Café' in t and 'Papel de cocina' in t and 'Lo demás' in t,t); ve('se guarda en su cuenta',await hasta(lambda: len(C()['l'])==2),C()); await B('Deshacer').click(); ve('y se deshace',await hasta(lambda: not C()['l']),C())
        await X.fill('café, Papel de cocina'); await B('Añadir',).last.click(); await hasta(lambda: len(C()['l'])==2); await X.fill('CAFE'); await X.press('Enter'); await pg.wait_for_timeout(300); ve('no repite','Ya lo tenías' in T(await pg.locator('.toast').inner_text()) and len(C()['l'])==2); await B('Añadir').last.click(); await pg.wait_for_timeout(200); ve('vacío, lo dice','Escribe qué te falta' in T(await pg.locator('.toast').inner_text()))
        await B('Cambiar Café').click(); await H.get_by_role('switch').click(); await hasta(lambda: C()['l'][0].get('c')==1); await S('w3-cada'); await H.get_by_role('button',name='Listo').click(); ve('cada semana','Cada semana' in await TT()); await B('Café, lo añadiste tú').click(); await B('Papel de cocina, lo añadiste tú').click(); ve('se cogen',await hasta(lambda: all(x.get('y')==F(HOY) for x in C()['l'])),C()); ve('y cuentan arriba','2 de ' in await TT())
        await pg.locator('main button',has_text='Siempre en casa').click(); await H.get_by_role('button',name='Aceite de oliva').click(); ve('en casa se guarda',await hasta(lambda: C()['casa']==['aceite de oliva']),C()); await H.get_by_role('button',name='Listo').click(); t=await TT(); ve('y deja de salir','Aceite de oliva: no lo apunto' in t and await pg.locator('main li button',has_text='Aceite de oliva').count()==1,t[-400:]); await S('w4-compra')
        t=await TT(); ve('en envases enteros','docena' in t and 'packs de 4' in t and 'Te hacen falta' in t and 'bote de 400 g' in t,t[-900:]); await pg.locator('main button',has_text='Tamaño de tus envases').click(); await S('w5-envases'); hv=H.get_by_label('Huevos (unidades)'); await hv.fill('3,5'); await H.get_by_role('button',name='Guardar').click(); ve('media pieza, no','Revisa este número' in await H.inner_text()); await hv.fill('10'); await H.get_by_role('button',name='Guardar').click(); ve('se guarda solo lo que cambia',await hasta(lambda: C().get('env')=={'huevo':10} and C()['casa']==['aceite de oliva']),C()); t=await TT(); ve('y la lista se rehace','0 huevos' in t and 'docena' not in t,t[-700:]); await pg.locator('main button',has_text='Tamaño de tus envases').click(); await H.get_by_label('Huevos (unidades)').fill('6'); await H.get_by_role('button',name='Guardar').click(); ve('y se puede volver',await hasta(lambda: 'env' not in C()),C())
        t=await a('comida/compra',dia=1); ve('mañana, lo cogido ya no está','Café' not in t and 'Papel de cocina' not in t,t); t=await a('comida/compra',dia=6); ve('a los seis días vuelve el café, y solo el café','Café' in t and 'Papel de cocina' not in t,t)
        await B('Cambiar Café').click(); await H.get_by_role('button',name='Quitarlo de la lista').click(); ve('se quita',await hasta(lambda: not C()['l']),C()); await B('Deshacer').click(); ve('y vuelve',await hasta(lambda: any(x['t']=='Café' for x in C()['l'])),C()); ve('la dieta no se ha tocado',V()['dietas'][0]['menus']==DIETA['menus'])
        t=await con('comida/compra'); ve('sin dieta también vale','apunta lo que te falte' in t and await B('Compartir').count()==0,t); await pg.get_by_label('Añadir algo tuyo').fill('Pan'); await pg.get_by_label('Añadir algo tuyo').press('Enter'); ve('y añade',await hasta(lambda: len(C()['l'])==1),C())
        # 3. La historia
        t=await con('entrenos',entrenos=ENT); await pg.locator('main a',has_text='Ejercicio a ejercicio').click(); await pg.wait_for_timeout(500); t=await TT(); ve('en un toque se ve de dónde a dónde','De 40 a 48 kg' in t,t[:500]); await pg.locator('main a',has_text='Press banca').click(); await pg.wait_for_timeout(500); t=await TT(); ve('en dos, su historia','Empezaste con 40 kg' in t and 'Ahora, 48 kg' in t and '50 kg' in t and await pg.locator('svg.curva').count()==1,t[:400]); await S('w5-historia'); await pg.locator('main .filas a').first.click(); await pg.wait_for_timeout(500); ve('cada día lleva a su entreno','/entreno/' in pg.url,pg.url)
        t=await a('entrenos'); Q=pg.get_by_label('Buscar un ejercicio o un entreno'); await Q.fill('jalon'); await pg.wait_for_timeout(200); t=await TT(); ve('busca sin tildes','Jalón al pecho' in t and 'Mis tablas' not in t,t); await Q.fill('espalda'); await pg.wait_for_timeout(200); ve('y por el título','Pecho y espalda' in await TT()); await Q.fill('octubre'); await pg.wait_for_timeout(200); ve('y por el mes','de octubre' in await TT()); await Q.fill('zzz'); await pg.wait_for_timeout(200); ve('si no está, lo dice','No lo encuentro' in await TT()); await Q.fill(''); await pg.wait_for_timeout(200); ve('al borrar, todo como estaba','Mis tablas' in await TT())
        t=await a('entrenos/ejercicio/burpees'); ve('sin kilos, sin gráfica','ocho veces' in t and await pg.locator('svg.curva').count()==0,t[:300]); await B('Cómo se hace').click(); await pg.wait_for_timeout(700); ve('con su dibujo',await H.count()==1); await H.get_by_role('button',name='Cerrar').click(); t=await a('entrenos/ejercicio/no-existe'); ve('uno que no está, sin romperse','No tengo ningún día' in t,t); t=await a('progreso/entreno'); await pg.locator('a.con-linea').first.click(); await pg.wait_for_timeout(500); ve('desde tus marcas también','/entrenos/ejercicio/' in pg.url,pg.url)
        t=await con('entrenos/ejercicios'); ve('sin entrenos, lo explica','primer entreno' in t,t)
        ve('sin errores',not err,err[:3]); print('OK',ok,'· MAL',mal); await b.close()
asyncio.run(main())
