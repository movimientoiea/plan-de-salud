# Mide «Pregúntale a Aplomo»: la pregunta, la respuesta, en qué se basa y los fallos, a cuatro anchos, de día y de noche: contraste, tamaños y desbordes. Todo inventado
import asyncio, io, json, os, re, sys, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
U='http://localhost:8080/'; N='http://127.0.0.1:9100'; F=lambda d: d.isoformat(); HOY=DOM=dt.date(2026,11,22); LUN=DOM-dt.timedelta(days=6); INI=DOM-dt.timedelta(days=34); D=lambda n: HOY-dt.timedelta(days=n)
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
lin=lambda c:(c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4
lum=lambda p:.2126*lin(p[0])+.7152*lin(p[1])+.0722*lin(p[2])
def cr(a,b): x,y=sorted((lum(a),lum(b))); return (y+.05)/(x+.05)
TX=r'''() => { const out=[]; const arriba=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body; const w=document.createTreeWalker(arriba,NodeFilter.SHOW_TEXT); let n;
 while((n=w.nextNode())){ const t=n.textContent.replace(/\s+/g,' ').trim(); if(!t) continue; const el=n.parentElement, cs=getComputedStyle(el); if(el.closest('.solo-voz,noscript,script')||(el.closest('details:not([open])')&&!el.closest('summary'))||cs.visibility==='hidden'||cs.display==='none') continue;
  const r=document.createRange(); r.selectNodeContents(n); const rects=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1).map(q=>[q.left,q.top,q.width,q.height]); if(!rects.length) continue;
  let op=1,e=el; while(e){ op*=parseFloat(getComputedStyle(e).opacity); e=e.parentElement } if(op<.05) continue;
  out.push({t:t.slice(0,46),c:el instanceof SVGElement?cs.fill:cs.color,s:parseFloat(cs.fontSize),w:parseInt(cs.fontWeight),op,rects}) } return out }'''
PU=r'''() => { const a=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body; return [...a.querySelectorAll('a,button,input,select,textarea,[role=slider],label.boton')].filter(e=>!(e.tagName==='INPUT'&&e.type==='file')).map(el=>{const b=el.getBoundingClientRect();return {t:(el.getAttribute('aria-label')||el.textContent||el.name||el.tagName).trim().slice(0,40),w:Math.round(b.width),h:Math.round(b.height)}}).filter(x=>x.w&&x.h) }'''
SA=r'''vw => [...document.querySelectorAll('body *')].filter(el=>{const b=el.getBoundingClientRect(); return b.width&&(b.right>vw+.5||b.left<-.5)&&!el.closest('svg,.estrena')&&getComputedStyle(el).position!=='absolute'}).map(el=>el.tagName+'.'+el.className+' '+(el.textContent||'').trim().slice(0,30)).concat([...document.querySelectorAll('button,span,b,h1,h2,p,small,label')].filter(el=>el.scrollWidth>el.clientWidth+1&&getComputedStyle(el).display!=='inline'&&!el.closest('.solo-voz,[aria-hidden=true]')).map(el=>'CORTADO '+el.className+' '+el.textContent.trim().slice(0,30)))'''
COPIA=f'/tmp/medir-{os.getpid()}.copia'
async def mide(pg,donde,w,res):
    if os.environ.get('MIRA') and not re.search(os.environ['MIRA'],donde): await pg.wait_for_timeout(350); return
    await pg.wait_for_timeout(350); await pg.evaluate("document.fonts.ready")
    if os.environ.get('FOTOS'): ar=await pg.evaluate("Math.floor([...document.querySelectorAll('dialog[open]')].at(-1)?.getBoundingClientRect().top??0)"); al=await pg.evaluate("Math.max(700,Math.ceil(Math.max(...[...document.querySelectorAll('dialog[open]>*,main>*,.puerta')].map(e=>e.getBoundingClientRect().bottom)))+30)"); await pg.screenshot(path=os.environ['FOTOS']+'/'+donde.replace('/','_').replace(' ','_')+'.png',clip={'x':0,'y':ar,'width':w,'height':min(4400,al)-ar} if ar<min(4400,al)-50 else None)
    for _ in range(4): # si algo aparece o se va mientras se mide (un aviso que caduca), se mide otra vez
        tx,pu,sa=await pg.evaluate(TX),await pg.evaluate(PU),await pg.evaluate(SA,w)
        st=await pg.add_style_tag(content='*{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}svg text{fill:transparent!important}*::placeholder{color:transparent!important}')
        im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); await st.evaluate('e=>e.remove()'); W,H=im.size
        if [x['t'] for x in await pg.evaluate(TX)]==[x['t'] for x in tx]: break
    for x in tx:
        c=x['c']
        if 'rgb' not in c and 'color(' not in c: continue
        v=[float(n) for n in c[c.index('(')+1:-1].replace('/',' ').replace(',',' ').replace('srgb','').split()]
        if c.startswith('color('): v=[n*255 for n in v[:3]]+v[3:]
        a=(v[3] if len(v)>3 else 1)*x['op']; px=[]
        for (X,Y,RW,RH) in x['rects']:
            if Y*2>=H or X*2>=W: continue
            for j in range(0,int(RH*2),max(1,int(RH*2)//9)):
                for i in range(0,int(RW*2),max(1,int(RW*2)//26)): px.append(im.getpixel((min(W-1,max(0,int(X*2+i))),min(H-1,max(0,int(Y*2+j))))))
        if not px: continue
        px.sort(key=lum); n=len(px); p=min(cr(tuple(v[k]*a+f[k]*(1-a) for k in range(3)),f) for f in (px[int(n*.05)],px[n//2],px[int(n*.95)-1 if n>1 else 0]))
        nec=3 if x['s']>=24 or (x['s']>=18.66 and x['w']>=700) else 4.5
        if p<nec: res.append((donde,'contraste',round(p,2),nec,x['t']))
    m=44 if w<700 else 36
    for x in pu:
        if x['w']<m-.5 or x['h']<m-.5: res.append((donde,'táctil',x['w'],x['h'],x['t']))
    for s in dict.fromkeys(sa): res.append((donde,'desborde',s))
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
REG=re.findall(r"r\('(E\d+)'",Path('src/lib/criterio.js').read_text())[:3]
COMPRA={'l':[{'t':'Café','c':1},{'t':'Papel de cocina y servilletas'},{'t':'Fresas','y':F(HOY)}],'casa':['aceite de oliva']}
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=vueltas=0; primero=True
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(2400*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t,**k: pg.get_by_role('button',name=t,**k); H=pg.locator('.hoja[open]').last; L=lambda t,**k: H.get_by_role('button',name=t,**k); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0)))
                await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); primero=False
                else: await B('Entrar',exact=True).click()
                await pg.wait_for_selector('nav')
                async def M(n):
                    nonlocal vistas; vistas+=1; await mide(pg,f'{d} {n}',w,res)
                async def ir(r):
                    nonlocal vueltas; vueltas+=1; await pg.goto(U+f'?v={vueltas}#/{r}'); await pg.wait_for_timeout(500)
                async def cierra(): await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(250)
                def pon(**t): pide('/_poner',{'limpia':['dias','entrenos','dietas','preguntas'],'perfil':{'compra':t.pop('compra',None),'fiestas':None,'cuidado':'','turnos':t.pop('turnos',None),'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',t)
                async def limpio(): await pg.evaluate("async()=>{localStorage.removeItem('plan-cogido');for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});const n=['dias','dietas','entrenos','preguntas'].filter(y=>x.objectStoreNames.contains(y));if(n.length){const t=x.transaction(n,'readwrite');n.forEach(y=>t.objectStore(y).clear());await new Promise(r=>t.oncomplete=r)}x.close()}}")
                async def va(r,**t): pon(**t); await limpio(); await ir(r); await pg.wait_for_timeout(1000)
                T=dict(dietas=[DIETA],dias=[dia(comidas={'Desayuno':HE(320),'Comida':HE(700)})],entrenos=ENT)
                P=lambda t,**k: dict(id=str(uuid.uuid4()),fecha=F(HOY),hora='17:00',texto=t,previa=None,contexto={},**k)
                L_='Tu press de banca lleva cuatro semanas sin moverse. '; R=dict(respuesta=L_+'Has hecho las mismas series con el mismo peso y te han quedado repeticiones de sobra.\n\nLas noches cortas también pesan: duermes menos de lo que te hace falta.',haz='El próximo día, prueba con algo más de peso en la primera serie. Si te sale limpia, quédate ahí.',pregunta='¿Me conviene mover los hidratos de la cena a los días que entreno?',reglas=REG,miro=['Tus entrenos','Tus días'])
                l=[P('¿Por qué no subo en press de banca?',respuesta=R,respuesta_estado='lista'),P('Me duele el tobillo al bajar escaleras, ¿entreno pierna?',respuesta=dict(reserva=True,respuesta='A eso no te puedo contestar con seguridad. Esto es lo que sí veo en tus datos:\nLlevas dos semanas con un solo día de fuerza. Fija ya el segundo, aunque sea corto.'),respuesta_estado='lista'),P('¿Y si esta semana no puedo?',respuesta_estado='error',respuesta_error='reserva'),P('¿Cuánta agua bebo?',respuesta_estado='error',respuesta_error='ocupada'),P('¿Descanso hoy?',respuesta_estado='leyendo',respuesta_desde=dt.datetime.combine(HOY,dt.time(16,0),dt.timezone.utc).isoformat()),P('¿Qué llevo a la montaña?',respuesta=dict(respuesta='Agua y algo de comer.',haz=None,pregunta=None,reglas=[],miro=[]),respuesta_estado='lista')]; l[2]['previa']=l[0]['id']
                await va('pregunta',**T); await M('vacía'); await pg.get_by_label('¿Qué quieres saber?').fill('¿Cuándo subo los kilos? '*12); await M('escrita')
                await va('pregunta',**T,preguntas=l); await M('con las de antes')
                for n,x in zip(('respuesta','de reserva','lo guardo','saturada','esperando','corta'),l): await ir('pregunta/'+x['id']); await pg.wait_for_timeout(500); await M(n)
                await ir('pregunta/'+l[0]['id']); await B('En qué me baso').click(); await pg.wait_for_timeout(500); await M('en qué me baso'); await cierra()
                await ir('hoy'); await pg.wait_for_timeout(600); await M('hoy'); await B('Apuntar algo').click(); await M('más')
                await cx.close()
        print(f'{vistas} vistas · {len(res)} fallos'); [print(' ',x) for x in res]; await b.close()
asyncio.run(main())
