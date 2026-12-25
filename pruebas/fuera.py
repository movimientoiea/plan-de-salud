# Comer fuera: el menú de esos días y la compra cambian solos, con deshacer. Y los gramos, en piezas y cucharadas. Todo inventado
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
NN=lambda c,h,*o,**k: {'nombre':c,'hora':h,'nota':'','opciones':list(o),**k}
NORMAL={'nombre':'Todos los días','comidas':[NN('Comida','14:30',op(700,'200|Salmón,200|Patata,10|Aceite de oliva'),op(650,'150|Pechuga de pollo,100|Garbanzos cocidos')),NN('Merienda','18:00',op(200,'120|Yogur natural,58|Pan de molde')),NN('Cena','21:30',op(500,'200|Merluza,200|Calabacín'),op(480,'120|Huevo,200|Calabacín'))]}
CON=[NORMAL,{'nombre':'Ligero','papel':'vispera','comidas':[NN('Comida','14:30',op(500,'150|Pavo (pechuga),150|Tomate')),NN('Merienda','18:00',op(150,'150|Kiwi')),NN('Cena','21:30',op(400,'200|Lubina,150|Espinacas'))]},
 {'nombre':'De celebrar','papel':'evento','comidas':[NN('Comida','14:00',op(450,'200|Gambas,200|Lechuga')),NN('Merienda','18:00',op(120,'150|Manzana'))]},{'nombre':'Vuelta','papel':'despues','comidas':[NN('Comida','14:30',op(550,'180|Conejo,150|Judías verdes')),NN('Cena','21:30',op(420,'200|Dorada,200|Calabacín'))]}]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=CON)
def ronda(): return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':'ronda-de-prueba'},method='POST')).read())
def dia_x(d): return next((x for x in pide('/_ver')['T']['dias'] if x['fecha']==d.isoformat()),{})
ID='11111111-2222-4333-8444-555555555555'
ej=lambda n,kg,s=4,m='espalda',**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps='10',kg=kg,detalle='',musculos=[m],dudoso=False,**k)
def ent(hace,ejs=(),e=8,fase='hecho',tipo='fuerza',i=None): return dict(id=i or str(uuid.uuid4()),fecha=D(hace),fase=fase,titulo='Espalda',tipo=tipo,bloques=[{'nombre':'','formato':'','ejercicios':list(ejs)}] if ejs else [],calentamiento_min=10,tabla_min=30 if tipo=='andar' else 50,esfuerzo=(e if fase=='hecho' and tipo!='andar' else None),peso_kg=80,kcal=300 if fase=='hecho' else None,leida=True,tiene_foto=False)
COME={'Comida':{'hecha':True,'op':0,'n':{'kcal':1100,'p':60,'h':50,'g':20}},'Cena':{'hecha':True,'op':0,'n':{'kcal':600,'p':40,'h':40,'g':25}}}
def dia(hace=0,**k): return {**dict(id=str(uuid.uuid4()),fecha=D(hace),menu='Todos los días',comidas={},extras=[],antojos=[],suplementos={}),**k}
TOQUES=dict(sueno=7.5,energia=4,estres=2); CIERRE=dict(hambre=2)
async def main():
    pide('/_modo',{'dura':86400*3})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']); err=[]
        cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid',permissions=['camera']); pg=await cx.new_page(); pg.on('pageerror',lambda e: err.append(str(e)))
        await pg.add_init_script("window.__dicho=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],speak:u=>__dicho.push([u.lang,u.text]),cancel(){}}})")
        S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda n,**k: pg.get_by_role('button',name=n,**k); H=lambda: pg.locator('.hoja[open]').last; V=lambda: pide('/_ver')['T']; k=0
        async def T(): return re.sub(r'[ \xa0]+',' ',await pg.locator('main').inner_text())
        async def a(h,r='/hoy/dia',d=HOY): nonlocal k; k+=1; await pg.clock.set_system_time(dt.datetime.combine(d,dt.time(h))); await pg.goto(U+f'?v={k}#{r}'); await pg.wait_for_timeout(1200); return await T()
        async def con(h,r='/hoy/dia',d=HOY,perfil=None,nivel=None,**t):
            pide('/_poner',{'limpia':['dias','entrenos','dietas','semanas'],'perfil':{'peso_kg':80,'dias_semana':4,'sesion_min':60,'cuidado':'','turnos':None,'frente':None,'fiestas':None,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat(),**(perfil or {})}}); pide('/_sembrar',{'dietas':[DIETA],**t})
            await pg.evaluate("async(n)=>{localStorage.setItem('plan-nivel',n??9);localStorage.removeItem('plan-semana-no');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const l=['dias','entrenos','dietas','semanas'].filter(y=>x.objectStoreNames.contains(y));if(l.length){const t=x.transaction(l,'readwrite');l.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}",nivel)
            return await a(h,r,d)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await B('Empezar').click(); await pg.wait_for_timeout(600)
        AV={'si':True,'antojo':{'si':True,'h':'17:30'},'noche':{'si':True,'h':'22:00'}}; TU={'si':True}; dia_=lambda h=0: next((d for d in V()['dias'] if d['fecha']==D(h)),{}); mesa=lambda: (V()['perfil'][0]['turnos'] or {}).get('mesa')
        L=dt.date(2027,2,8); DE=lambda i: L+dt.timedelta(days=i); LU=F(L); viejos=[ent(20),ent(22)]
        pl=lambda l=LU: next((s.get('plan') for s in V()['semanas'] if s['lunes']==l),None); filas=lambda: pg.locator('.de-semana button'); G=lambda n: H().get_by_role('group',name=n)
        async def pausa(n=450): await pg.wait_for_timeout(n)
        dp=lambda i: ((pl() or {}).get('d') or [{}]*7)[i] or {}; toca=lambda n: H().get_by_role('group',name='Planes').get_by_role('button',name=n,exact=True); h=lambda: H().inner_text(); SIN={**DIETA,'menus':[NORMAL]}; dieta_=lambda: V()['dietas'][0]
        # 1. Marcar una cena fuera el viernes
        t=await con(9,'/hoy/semana'); await filas().nth(4).click(); await pausa(); await toca('Cena fuera').click(); await pausa(700); t=await h(); ve('dice los tres días y la compra',all(x in t for x in ('Tu dieta se ajusta sola','Ligero','De celebrar','Vuelta','En la compra, menos','Deshacer')),t); ve('queda guardado',dp(4).get('s')==['cena'],pl()); await pg.screenshot(path='/tmp/v/e1-marca.png')
        t=await a(9,'/comida/mesa'); ve('la mesa lleva los menús nuevos',all(x in t for x in ('víspera','comes fuera','el día después','Pavo','Gambas','Cena, fuera','Conejo')),t); await S('e2-mesa'); t=await a(9,'/comida/compra'); ve('la compra también',all(x in t for x in ('Gambas','Conejo','Lubina','Pavo')),t); ve('en piezas y cucharadas',all(x in t for x in ('mira si te queda','media docena','rebanadas','mediana')) and '200 g' in t,t); await S('e3-compra')
        t=await a(9,'/comida',d=DE(3)); ve('la víspera, su menú y por qué','Mañana comes fuera' in t and 'Ligero' in t and 'pavo' in t.lower(),t); ve('y se puede volver al normal ese día',await B('Todos los días',exact=True).count()==1); await S('e4-vispera')
        t=await a(9,'/comida',d=DE(4)); ve('el día de la cena',all(x in t for x in ('Hoy comes fuera','La haces fuera')) and 'ambas' in t,t); await S('e5-evento'); t=await a(20,'/comida',d=DE(4)); await B(re.compile('^Merienda|^Cena')).last.click(); await pausa(); t=await h(); ve('la hoja de la cena fuera',all(x in t for x in ('No entra en la compra','Ya he comido','¿Qué me pido?','Al final, en casa')),t); await pg.screenshot(path='/tmp/v/e6-fuera.png')
        await H().get_by_role('button',name='Al final, en casa').click(); await pausa(700); t=await T(); ve('en casa: vuelve lo de siempre','Hoy comes fuera' not in t and 'erluza' in t or 'uevo' in t,t); await B('Deshacer').click(); await pausa(700); ve('y se deshace','Hoy comes fuera' in await T(),await T())
        t=await a(9,'/comida',d=DE(5)); ve('el día después, sin recortar','Ayer comiste fuera' in t and 'Sin recortar' in t and 'onejo' in t,t); t=await a(9,'/comida',d=DE(6)); ve('y al otro, lo normal','Vuelta' not in t and ('almón' in t or 'ollo' in t),t)
        # 2. Deshacer, y lo decidido en la mesa se vuelve a repartir y vuelve
        t=await con(9,'/comida/mesa'); await B('Me vale').click(); await pausa(700); antes=json.dumps(mesa(),sort_keys=True); await a(9,'/hoy/semana'); await filas().nth(4).click(); await pausa(); await toca('Comida fuera').click(); await pausa(900); ve('la mesa cambia en esos días',json.dumps(mesa(),sort_keys=True)!=antes and len(mesa())==7,mesa()); await H().get_by_role('button',name='Deshacer').click(); await pausa(900); ve('deshacer deja la semana y la mesa como estaban',json.dumps(mesa(),sort_keys=True)==antes and not dp(4).get('s'),[mesa(),pl()]); ve('y ya no lo dice','se ajusta sola' not in await h())
        # 3. Las combinaciones
        await toca('Copas').click(); await pausa(600); t=await h(); ve('las copas solas no cambian la dieta','se ajusta sola' not in t and dp(4).get('s')==['copas'],t); await toca('Comida fuera').click(); await pausa(700); await toca('Cena fuera').click(); await pausa(700); t=await h(); ve('con las dos pregunta la fuerte','¿Cuál es la fuerte?' in t,t); await S('e7-dos'); await G('Cuál es la comida fuerte').get_by_role('button',name='La comida').click(); await pausa(600); ve('y la guarda',dp(4).get('pr')=='comida',dp(4))
        t=await a(13,'/comida',d=DE(4)); ve('comida fuera la primera','La comida, fuera' in t and 'proteína y verdura' not in t,t); await S('e8-dos'); await B('Ya he comido').click(); await pausa(700); t=await T(); ve('la merienda, solo con hambre','a manzana' in t.lower() or 'anzana' in t,t); ve('comida apuntada',(next(d for d in V()['dias'] if d['fecha']==F(DE(4))))['comidas']['Comida']['hecha'])
        t=await a(21,'/comida',d=DE(4)); await B(re.compile('^Cena')).last.click(); await pausa(); t=await h(); ve('la otra, proteína y verdura','proteína y verdura' in t,t); await H().get_by_role('button',name='Ya he comido').click(); await pausa(700); t=await T(); ve('y sin merienda el día acaba','Todo comido' in t,t)
        # 4. El día ya empezado no cambia de menú
        t=await con(16,'/hoy/semana',dias=[dia(comidas={'Comida':{'hecha':True,'op':0,'n':{'kcal':700,'p':50,'h':50,'g':20}}})]); await filas().nth(2).click(); await pausa(); await toca('Cena fuera').click(); await pausa(800); t=await h(); ve('hoy se queda; mañana cambia','Vuelta' in t and 'De celebrar' not in t,t); t=await a(16,'/comida'); ve('y la cena sale fuera','La haces fuera' in t and '700' in t,t); await S('e9-empezado')
        # 5. Desde «Me voy a salir»
        t=await con(12,entrenos=[ent(3)],dias=[dia(**TOQUES)]); await B('Me voy a salir').click(); await pausa(); t=await h(); ve('sin opción ligera: manda el menú del día','opción ligera' not in t,t); await H().get_by_role('button',name='Me apunto el plan').click(); await pausa(900); d=dia_(); ve('apuntado en la semana',dp(2).get('s')==['cena'] and d['ajuste']['salida']['que']==['cena'],[pl(),d]); await B('Deshacer').click(); await pausa(900); ve('y deshecho entero',not dp(2).get('s') and not dia_()['ajuste'].get('salida'),[pl(),dia_()])
        # 6. Las fiestas
        FI={'si':True,'nombre':'Fiesta','desde':F(DE(3)),'hasta':F(DE(5)),'dias':{F(DE(4)):'cena'}}; t=await con(9,'/comida/mesa',perfil={'fiestas':FI}); ve('una fiesta también mueve los menús',all(x in t for x in ('Pavo','Gambas','Fiesta','Conejo')),t); t=await a(12,'/comida',d=DE(4)); ve('y en su día manda el menú de comer fuera','ambas' in t and 'caprichos' in t,t); await S('e10-fiesta')
        # 7. Sin menús de comer fuera, todo sigue igual
        t=await con(9,'/hoy/semana',dietas=[SIN]); await filas().nth(4).click(); await pausa(); await toca('Cena fuera').click(); await pausa(700); t=await h(); ve('nada nuevo en la hoja','se ajusta sola' not in t and 'no entra en la compra' in t,t); t=await a(9,'/comida/mesa'); ve('ni en la mesa','víspera' not in t and 'Cena, fuera' in t,t)
        # 8. Decir qué papel lleva cada menú
        t=await con(9,f"/comida/dieta/{DIETA['id']}",dietas=[{**DIETA,'menus':[NORMAL,{**CON[2],'papel':None}]}]); await pg.get_by_role('group',name='Menús').get_by_role('button',name='De celebrar').click(); await pausa(); g=pg.get_by_role('group',name='Cuándo toca este menú'); await g.get_by_role('button',name='El día que como fuera').click(); await pausa(700); t=await T(); ve('se elige en la dieta',dieta_()['menus'][1]['papel']=='evento' and 'saldrá solo' in t and '¿Qué días?' not in t,t); await S('e11-papel'); await pg.get_by_role('group',name='Menús').get_by_role('button',name='Todos los días').click(); await pausa(); await g.get_by_role('button',name='El día después').click(); await pausa(600); ve('siempre queda uno normal',not dieta_()['menus'][0].get('papel'),dieta_()['menus'][0].get('papel'))
        # 9. Las medidas, y corregir lo que pesa lo suyo
        t=await con(17,'/comida/abre/Merienda'); t=await h(); ve('gramos y piezas','1 yogur' in t and '2 rebanadas' in t and '120 g' in t,t); await pg.screenshot(path='/tmp/v/e12-medidas.png'); await H().get_by_role('button',name=re.compile('2 rebanadas')).click(); await pausa(); await H().get_by_label('Gramos').fill('29,5'); await H().get_by_label('Gramos').fill('58'); await pg.screenshot(path='/tmp/v/e13-pesa.png'); await H().get_by_role('button',name='Guardar').click(); await pausa(800); t=await pg.locator('.hoja[open]').first.inner_text(); ve('con su peso',('1 rebanada' in t and '2 rebanadas' not in t) and V()['perfil'][0]['turnos']['pesos']=={'pan-molde':58},t); t=await a(17,'/comida/mesa'); ve('y no enciende los turnos',not V()['perfil'][0]['turnos'].get('si'))
        ve('sin errores',not err,err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
