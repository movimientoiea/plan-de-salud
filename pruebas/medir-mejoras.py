# Mide las pantallas de las mejoras 4 a 8 a cuatro anchos, de día y de noche: contraste, tamaños y desbordes. Todo inventado
import asyncio, io, json, os, re, sys, urllib.request, uuid, datetime as dt
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
U='http://localhost:8080/'; N='http://127.0.0.1:9100'; F=lambda d: d.isoformat(); HOY=DOM=dt.date(2026,11,22); LUN=DOM-dt.timedelta(days=6); INI=DOM-dt.timedelta(days=34); D=lambda n: HOY-dt.timedelta(days=n)
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':'Comida','hora':'14:30','nota':'','opciones':[{'kcal':1100,'alimentos':al('200|Boniato,250|Lomo de cerdo')}]},{'nombre':'Cena','hora':'21:30','nota':'','opciones':[{'kcal':900,'alimentos':al('240|Bacalao,90|Pan integral')}]}]}])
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
n=dict(Comida=dict(kcal=1100,p=90,h=90,g=40,falta=0),Cena=dict(kcal=900,p=80,h=70,g=30,falta=0))
def dias(faltan=(),libres=()): return [dict(id=str(uuid.uuid4()),fecha=F(INI+dt.timedelta(days=i)),menu='Todos los días',comidas={c:{'hecha':True,'op':0,'libre':i in libres and c=='Cena','n':n[c]} for c in n},extras=[],antojos=[],suplementos={}) for i in range(35) if i not in faltan]
baile=[.2,-.2,0]
def pesos(porsemana,cint=-.5,cada=(0,2,4)): return [dict(id=str(uuid.uuid4()),fecha=F(INI+dt.timedelta(days=7*s+d)),kg=round(84+porsemana*(7*s+d)/7+baile[k],2),**({'cintura':90+cint*s} if d==4 else {})) for s in range(5) for k,d in enumerate(cada)]
def entrenos(sube): return [dict(id=str(uuid.uuid4()),fecha=F(LUN+dt.timedelta(days=d)),fase='hecho',titulo='Pierna',tipo='fuerza',bloques=[{'nombre':'','formato':'','ejercicios':[{'nombre':'Prensa','series':4,'reps':r,'kg':kg,'musculos':['cuádriceps']}]}],calentamiento_min=10,tabla_min=50,esfuerzo=8,peso_kg=82,kcal=300,leida=True,tiene_foto=False) for d,kg,r in ((-5,100,'10'),(2,100+sube,'10'))]
ej=lambda n,kg,m,r='10',s=4,**k: dict(k=str(uuid.uuid4())[:8],nombre=n,series=s,reps=r,kg=kg,detalle='',musculos=m,dudoso=False,**k)
def ent(hace,ejs,e=8,fase='hecho',tipo='fuerza',i=None): return dict(id=i or str(uuid.uuid4()),fecha=F(HOY-dt.timedelta(days=hace)),fase=fase,titulo='Cuerpo entero',tipo=tipo,bloques=[{'nombre':'','formato':'','ejercicios':ejs}],calentamiento_min=10,tabla_min=50,esfuerzo=e if fase=='hecho' else None,peso_kg=82,kcal=300 if fase=='hecho' else None,leida=True,tiene_foto=False)
ID='11111111-2222-4333-8444-555555555555'; R=f'#/entreno/{ID}'
TABLA=lambda **k: [ej('Prensa',None,['cuádriceps']),ej('Remo',None,['espalda']),ej('Curl con mancuernas',None,['bíceps'],s=3),ej('Curl femoral',None,['femoral'],s=3),ej('Plancha',None,['abdomen'],r='40 s',s=3)]
ID2='22222222-2222-4333-8444-555555555555'; op=lambda *l: {**ej(l[0][0],None,['cardio'],r=l[0][1],s=None),'opciones':[ej(n,None,['cardio'],r=r,s=None) for n,r in l]}
ELEGIR=lambda: [op(('Flexiones','40'),('Escaladores','60'),('Saltos al cajón','30')),op(('Remo','1.200 m'),('Ski','1.200 m'),('Bici','2.400 m'),('Carrera','1.200 m')),{**op(('Ski','400 m'),('Bici','800 m')),'elegida':True},ej('Press militar',None,['hombros']),{**ej('Bandas',None,['hombros'],r='15',s=None),'dudoso':True},{**ej('Bandas',None,['hombros'],r='15',s=None),'dudoso':True}]
ANTES=lambda **k: [ej('Prensa',140,['cuádriceps'],**k),ej('Remo',50,['espalda'],**k),ej('Curl con mancuernas',12,['bíceps'],s=3,**k)]

def picoteo(l):
    A={1:('19:10','dulce','plan'),3:('19:40','dulce','plan'),5:('20:20','dulce','comi'),8:('19:05','patatas','plan'),9:('20:50','dulce','paso'),12:('12:00','aburrido','paso'),15:('16:00','cansado','comi')}
    for d in l:
        k=(HOY-dt.date.fromisoformat(d['fecha'])).days
        if k in A: d['antojos']=[dict(h=A[k][0],que=A[k][1],fin=A[k][2])]
    return l
async def main():
    pide('/_modo',{'dura':86400}); largo=TABLA(); largo[0]['nombre']='Extensión de cuádriceps a una pierna en máquina'; antes=ANTES(); antes[0]['nombre']=largo[0]['nombre']
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=0; primero=True
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(4400*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t: pg.get_by_role('button',name=t); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0)))
                await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero:
                    await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(500); primero=False
                    pide('/_sembrar',{'dietas':[DIETA],'dias':picoteo(dias(faltan=(3,11),libres=(5,))),'medidas':pesos(-.3),'entrenos':entrenos(2.5)+[ent(3,antes,7),ent(10,[ej('Curl femoral',40,['femoral'],s=3)],9),ent(0,largo,fase='borrador',i=ID),ent(1,ELEGIR(),fase='borrador',i=ID2)]})
                else: await B('Entrar').click()
                pide('/_poner',{'perfil':{'turnos':{'si':True,'noche':{'cierre':'14:30'}},'regla':None,'avisos':{'si':True,'antojo':{'si':True,'h':'17:30'},'noche':{'si':True,'h':'22:00'}},'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); await pg.wait_for_selector('.menu'); await pg.goto(U+'?r=1#/progreso'); await pg.wait_for_timeout(1500)
                async def m(n): nonlocal vistas; vistas+=1; await mide(pg,f'{d} {n}',w,res)
                await m('domingo'); await pg.goto(U+'?r=1'+R); await m('probar'); await pg.goto(U+f'?r=1#/entreno/{ID2}'); await m('elegir'); await B(re.compile('Cambiar el día$')).click(); await pg.wait_for_timeout(300); await m('de qué día es'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await B('Corregir la tabla').click(); await pg.wait_for_timeout(300); await m('corregir tabla'); await B(re.compile('^Bandas')).first.click(); await pg.wait_for_timeout(200); await m('corregir ejercicio'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.goto(U+f'?r=1#/entreno/{ID2}/cerrar'); await m('cerrar por elegir'); SU=lambda i,n,*t,**k: {**dict(id=i,n=n,tengo=True,parado=False,hasta=None,descansa=0,nota='',tomas=[{**dict(si=None,dias=None,tope=None),**y} for y in t]),**k}; pide('/_poner',{'perfil':{'suplementos':{'lista':[SU('a','Calcio',dict(m='merienda',c='2 cápsulas'),dict(m='cena',c='1 cápsula',dias=[1,3,5]),nota='Con un vaso de agua, después de comer algo'),SU('b','Colágeno',dict(m='merienda',c='15 g',si='descanso'),dict(m='despues',c='10 g',si='entreno')),SU('c','Guaraná',dict(m='merienda',c='1 cápsula',tope='16:00')),SU('d','Hierro',dict(m='comida',c='1'),tengo=False),SU('e','Yodo',dict(m='comida',c='1'),hasta='2099-01-01')],'horas':{'merienda':'17:00'}},'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); await pg.goto(U+'?r=2#/hoy/dia'); await pg.wait_for_selector('.supl-ahora'); await m('suplementos hoy'); await pg.goto(U+'?r=2#/comida'); await m('suplementos comida'); await B(re.compile('^Con la merienda')).click(); await pg.wait_for_timeout(300); await m('suplementos marcar'); await pg.keyboard.press('Escape'); await pg.goto(U+'?r=2#/comida/suplementos'); await m('suplementos lista'); await B(re.compile('^Calcio')).click(); await pg.wait_for_timeout(300); await m('suplementos editar'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await B('Cambiar las horas').click(); await pg.wait_for_timeout(300); await m('suplementos horas'); await pg.keyboard.press('Escape'); await pg.goto(U+'?r=1#/progreso/comida'); await m('picoteo propuesta'); await B('Cambiarla').click(); await m('picoteo cambiar'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await B('Me vale').click(); await pg.wait_for_timeout(4200); await m('picoteo aceptada'); await B('Quitarla').click(); await pg.wait_for_timeout(300); await m('picoteo quitada')
                await pg.goto(U+'?r=1#/yo'); await m('yo'); await pg.get_by_role('button',name=re.compile('^Mis turnos')).first.click(); await m('turnos ajustes'); await pg.keyboard.press('Escape'); await pg.goto(U+'?r=1#/hoy/dia'); G=pg.get_by_role('group',name='Cómo es tu día'); await m('turno sin marcar')
                C=pg.get_by_role('button',name='Cambiar cómo es tu día')
                for t in ('Sala de noche','Sala de día'):
                    if await C.count(): await C.click()
                    await G.get_by_role('button',name=t).click(); await m(t)
                await C.click(); await G.get_by_role('button',name='Sala de día').click(); await pg.wait_for_timeout(900)
                await pg.goto(U+'?r=1#/yo/salud'); await pg.wait_for_timeout(700); await m('salud'); await pg.get_by_role('button',name=re.compile('Preparar el atajo|Ver los pasos')).click(); await pg.wait_for_timeout(300); await m('salud llave'); await pg.get_by_role('button',name=re.compile('^Crear')).click(); await pg.get_by_role('button',name='Copiar la llave').wait_for(); await m('salud guía'); await pg.locator('summary').click(); await m('salud guía sueño'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700)
                await B('Preparar la foto').click(); await m('foto guía'); await pg.keyboard.press('Escape'); pide('/_sembrar',{'salud':[dict(id=str(uuid.uuid4()),fecha=F(HOY),pasos=8210,sueno=7,kg=82.4)]}); await B('Mirar si ha llegado algo').click(); await pg.wait_for_timeout(1200); await m('salud con datos'); await B('Anular la llave').click(); await m('salud anular'); await pg.keyboard.press('Escape')
                IP=str(uuid.uuid4()); pide('/_sembrar',{'entrenos':[{**ent(1,[],4,tipo='andar',i=IP),'titulo':'','bloques':[],'calentamiento_min':0,'tabla_min':45,'kcal':160},ent(1,antes,7)],'dias':[]}); pide('/_poner',{'dia':{'fecha':F(HOY-dt.timedelta(days=1)),'turno':'noche','actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(12,0))); await pg.goto(U+'?r=2#/hoy/dia'); await pg.wait_for_timeout(1500); await m('siesta'); await B('Salir a andar').click(); await pg.wait_for_timeout(200); await m('andar'); await pg.keyboard.press('Escape')
                await pg.goto(U+f'?r=2#/entreno/{IP}'); await pg.wait_for_timeout(300); await m('ficha del paseo'); await pg.goto(U+'?r=2#/entrenos'); await pg.wait_for_timeout(300); await m('mes con dos'); await pg.locator('.mes .varios').first.click(); await pg.wait_for_timeout(300); await m('día con dos'); await cx.close()
        vis={}
        for r in res: vis.setdefault((r[1],)+tuple(r[2:]),[]).append(r[0])
        for k,v in list(vis.items())[:60]: print(k,'→',len(v),v[:3])
        print('VISTAS',vistas,'· FALLOS',len(res)); await b.close()
asyncio.run(main())
