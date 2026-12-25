# Mide las medidas desde una foto y las fotos que se sacan al móvil a cuatro anchos, de día y de noche: contraste, tamaños y desbordes. Todo inventado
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
x=lambda q,v,u='cm',l=None,d=False: dict(que=q,valor=v,unidad=u,lado=l,dudoso=d)
NUEVE=[x('peso','61,4','kg'),x('grasa','27,5','%'),x('cintura','74,5'),x('pecho','90'),x('cadera','98'),x('brazo','28','cm','izquierdo'),x('brazo','28,5','cm','derecho'),x('muslo','55','cm','izquierdo'),x('muslo','55,5','cm','derecho')]
def lee(*d,**k): pide('/_modo',{'medidas':dict(dias=[dict(fecha=f and F(f),medidas=m) for f,m in d],**k)})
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
                pide('/_poner',{'limpia':['medidas','retratos']}); await ir('progreso/cuerpo'); await M('sin-medidas')
                pide('/_sembrar',{'medidas':[dict(id=str(uuid.uuid4()),fecha=F(D(k)),kg=61.9+k/20,grasa=27,cintura=75+k/10,pecho=90,cadera=98,brazo_i=28,muslo_i=55,cuello=33,hombros=104,gemelo_i=36) for k in (7,14,21,28)]}); await ir('progreso/cuerpo'); await pg.wait_for_timeout(700); await M('medidas')
                async def elige(t): await H.locator('input[type=file][multiple]').set_input_files('pruebas/pizarra.jpg'); await pg.wait_for_selector('text='+t)
                async def abre(): await B('Traerlas de una foto').click(); await pg.wait_for_timeout(250)
                await B('Apuntar mis medidas').click(); await pg.wait_for_timeout(250); await M('minimo'); await L('Ampliada').click(); await M('ampliada'); await L('Lo mínimo').click(); await cierra()
                await abre(); await M('elige'); lee(que_es='cuerpo'); await elige('Eso parece una foto tuya'); await M('no-vale'); lee((HOY,NUEVE)); await elige('Esto es lo que he'); await M('repaso'); await cierra()
                await abre(); lee((D(7),[x('peso','62','kg',None,True),x('cintura','95'),x('brazo','28'),x('muslo','55','cm','izquierdo'),x('muslo','40','cm','derecho'),x('antebrazo','2400','cm','izquierdo')]),otros=['IMC','masa muscular'],dudas='La última línea sale cortada.'); await elige('Esto es lo que he'); await L('Guardar',exact=True).click(); await M('dudas'); await cierra()
                await abre(); lee((None,NUEVE[:3]),(D(30),NUEVE[:5])); await elige('Guardar los 2'); await M('historico'); await cierra()
                await ir('hoy/dia'); await pg.get_by_role('button',name=re.compile('^Peso y medidas')).first.click(); await pg.wait_for_timeout(250); await M('hoy-peso'); await cierra()
                await pg.evaluate("navigator.canShare=()=>true;0"); fs=[]
                for k in range(3): q=f'/tmp/mf-{os.getpid()}-{k}.jpg'; im=Image.new('RGB',(900,1200),(120+k*30,140,150)); ex=Image.Exif(); ex.get_ifd(0x8769)[0x9003]=HOY.strftime('%Y:%m:%d')+' 08:10:00'; im.save(q,exif=ex); fs.append(q)
                await pg.evaluate("location.hash='#/progreso/fotos'"); await pg.wait_for_timeout(400); await pg.locator('main input[type=file][multiple]').set_input_files(fs); await pg.wait_for_selector('text=Guardar 3 fotos'); await pg.wait_for_timeout(300); await B('Guardar 3 fotos').click(); await pg.wait_for_selector('text=3 fotos guardadas',timeout=60000); await pg.wait_for_timeout(1500); await pg.add_style_tag(content='.toast{display:none!important}'); await M('fotos')
                await B(re.compile('^Guardar en el móvil las fotos')).last.click(); await pg.wait_for_selector('text=Guardar 3 fotos en el móvil'); await H.get_by_role('checkbox',name='Perfil').click(); await M('saca'); await cierra(); await pg.locator('.semana-fotos button').first.click(); await pg.wait_for_selector('text=Guardar imagen'); await M('una-foto'); await cierra()
                await cx.close()
        print(f'{vistas} vistas · {len(res)} fallos'); [print(' ',x) for x in res]; await b.close()
asyncio.run(main())
