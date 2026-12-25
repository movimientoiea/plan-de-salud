# Mide las pantallas de cualquier deporte y de proponer mejoras a cuatro anchos, de día y de noche: contraste, tamaños y desbordes. Todo inventado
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
ID='11111111-2222-4333-8444-555555555555'; uid=lambda k: f'{k}0000000-0000-4000-8000-000000000000'
def dep(hace,clave,t,m,e=8,cuenta=True,**k): return dict(id=ID if hace==1 else str(uuid.uuid4()),fecha=F(D(hace)),fase='hecho',titulo=t,tipo='deporte',deporte=clave,bloques=[],calentamiento_min=0,tabla_min=m,esfuerzo=e,peso_kg=82,kcal=m*7,cuenta=cuenta,nota='Ganamos. Buen partido, aunque el segundo set se hizo muy largo' if hace==1 else None,leida=True,tiene_foto=False,**k)
def pro(k,t,e,**x): return dict(dict(id=uid(k),tipo='falta',texto=t,seccion='entreno',pantalla='entrenos',version='2.15.0',estado=e,respuesta=None,hecha_en=None,contestado='2026-11-21T10:00:00Z',visto=True),**x)
PROP=[(1,'Apuntar cualquier deporte, también los que no salen en la lista, con sus minutos','hecha',dict(hecha_en='2.15.0',respuesta='Muy buena. Ya está.',visto=False)),(2,'Un chat con otras personas','no',dict(respuesta='Esta vez no: queremos que lo tuyo sea solo tuyo.')),(3,'Que el descanso avise','se_hara',{}),(4,'Letra más grande','mirando',{}),(5,'Otra más','recibida',dict(contestado=None))]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); res=[]; vistas=0; primero=True
        for tema in os.environ.get('TEMA','light dark').split():
            for w in map(int,os.environ.get('ANCHO','390 360 768 1024').split()):
                cx=await b.new_context(viewport={'width':w,'height':int(2400*float(__import__('os').environ.get('ALTO','1')))},device_scale_factor=2,color_scheme=tema,locale='es-ES',timezone_id='Europe/Madrid',reduced_motion='reduce'); await cx.add_init_script("try{localStorage.setItem('plan-letra','%s')}catch(e){}"%os.environ.get('LETRA','normal')); pg=await cx.new_page(); d=f'{tema[:1]}{w}'; B=lambda t,**k: pg.get_by_role('button',name=t,**k); H=pg.locator('.hoja[open]').last; L=lambda t,**k: H.get_by_role('button',name=t,**k); await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0)))
                await pg.goto(U+('#/alta/codigo-de-prueba-1234567890ab' if primero else '')); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1')
                if primero: await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); primero=False
                else: await B('Entrar',exact=True).click()
                await pg.wait_for_selector('nav')
                async def M(n):
                    nonlocal vistas; vistas+=1; await mide(pg,f'{d} {n}',w,res)
                async def ir(r): await pg.goto(U+f'?v={vistas}#/{r}'); await pg.wait_for_timeout(500)
                async def cierra(): await H.get_by_role('button',name='Cerrar').click(); await pg.wait_for_timeout(250)
                pide('/_poner',{'limpia':['entrenos','mejoras','medidas']}); pide('/_sembrar',{'entrenos':[dep(1,'padel','Pádel',90),dep(2,'yoga','Yoga',15,3,False),dep(9,'natacion','Natación',45,7,km=1.5)],'medidas':[dict(id=str(uuid.uuid4()),fecha=F(D(k)),kg=82-k/10) for k in (1,8,15)],'mejoras':[pro(k,t,e,**x) for k,t,e,x in PROP]})
                await ir('hoy'); await pg.wait_for_timeout(700); await M('hoy-propuesta')
                async def abre(): await B('Apuntar algo').click(); await pg.wait_for_timeout(250); await L(re.compile('^Un deporte')).click(); await pg.wait_for_timeout(300)
                await abre(); await M('elige'); bus=H.get_by_label('Busca un deporte'); await bus.fill('un deporte con un nombre larguísimo'); await M('busca-nada'); await bus.fill('bal'); await M('busca'); await bus.fill('correr'); await H.locator('.filas button').first.click(); await L('Poner la distancia o una nota').click(); await H.get_by_label('Distancia').fill('10'); await M('ficha-correr'); await H.get_by_role('button',name='Guardar',exact=True).click(); await pg.wait_for_timeout(900); await M('apuntado'); await L('Listo').click()
                await pg.wait_for_timeout(300); await abre(); await L(re.compile('^Apuntar Correr hoy')).click(); await M('repetido'); await H.get_by_role('button',name='No',exact=True).click(); await cierra()
                await ir('entrenos'); await M('entrenos'); await ir('entreno/'+ID); await M('ficha-guardada'); await B('Cambiarlo').click(); await M('cambiarlo'); await cierra()
                await pg.locator('.ayuda').click(); await pg.wait_for_timeout(250); await H.get_by_role('button',name='Algo falla o falta').click(); await pg.wait_for_timeout(250); await M('proponer'); await L('Cambiar').click(); await M('proponer-seccion'); await L('Suplementos').click(); await L('Falla').click(); await H.get_by_role('textbox').fill('me duele y peso 90 kilos'); await M('proponer-ojo'); await H.get_by_role('textbox').fill('El botón no se ve'); await L('Enviar').click(); await pg.wait_for_timeout(600); await M('proponer-gracias'); await L('Ver mis propuestas').click(); await pg.wait_for_timeout(500); await M('propuestas')
                for k,t,e,x in PROP: await ir('yo/propuestas/'+uid(k)); await M('propuesta-'+e)
                for r in ('hoy/semana','comida','comida/suplementos','progreso/cuerpo','progreso/fotos','yo'): await ir(r); await M('cab-'+r.replace('/','-'))
                await cx.close()
        print(f'{vistas} vistas · {len(res)} fallos'); [print(' ',x) for x in res]; await b.close()
asyncio.run(main())
