# Lo que tocas mientras se está subiendo y bajando no se puede perder: muchos cambios seguidos, y al final la pantalla, el móvil y la nube dicen lo mismo.
import asyncio, json, random, re, sys, urllib.request, uuid, datetime as dt
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
hoy=dt.date.today(); al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
DIETA=dict(id=str(uuid.uuid4()),nombre='De prueba',activa=True,leida=True,capturas=0,suplementos=[],menus=[{'nombre':'Todos los días','comidas':[{'nombre':n,'hora':h,'nota':'','opciones':[{'kcal':500,'alimentos':al('180|Boniato,210|Bacalao')},{'kcal':510,'alimentos':al('80|Arroz blanco (crudo),200|Ternera magra')}]} for n,h in [('Desayuno','09:00'),('Comida','14:30'),('Snack','18:30'),('Cena','21:30')]]}])
# Las comidas que quedan por hacer: la que toca y las que vienen después
QUEDAN="""()=>document.querySelectorAll('.la-que-toca').length+[...document.querySelectorAll('main section')].filter(x=>x.querySelector('h2')?.textContent.startsWith('Lo que viene')||x.querySelector('h2')?.textContent==='Sin marcar').reduce((a,x)=>a+x.querySelectorAll('li').length,0)"""
async def main():
    random.seed(7); pide('/_modo',{'dura':86400,'lento':900})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append('PAGE '+str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); B=lambda n,**k: pg.get_by_role('button',name=n,**k)
        await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('80'); await pg.get_by_label('Altura (cm)').fill('178'); await B('Hombre').click(); await B('Empezar').click(); await pg.wait_for_timeout(500)
        pide('/_sembrar',{'dietas':[DIETA]}); await pg.goto(U+'?a=1#/comida'); await pg.wait_for_timeout(1500)
        # Un plato a mano y 160 toques en + y −, a ritmo de dedo rápido
        await pg.locator('.la-que-toca .boton.texto').first.click(); await pg.wait_for_timeout(300); await pg.locator('.hoja[open]').get_by_role('button',name='Otra cosa').click(); await pg.wait_for_timeout(300); await pg.locator('.hoja[open]').get_by_role('button',name='Contarlo o escribirlo').click(); await pg.wait_for_timeout(300); await B('Prefiero ponerlo yo a mano').click(); await pg.wait_for_timeout(300); await pg.get_by_label('Búscalo y añádelo').fill('salmon'); await pg.wait_for_timeout(200); await B('Salmón').click(); await pg.wait_for_timeout(600)
        if not await B('Más salmón').count(): await pg.locator('.lineas .toca').filter(has_text=re.compile('^Salmón')).first.click(); await pg.wait_for_timeout(200)
        gr=100; fallos=0
        for i in range(160):
            s=1 if gr<300 and random.random()<.55 or gr<120 else -1; pa=10 if gr<150 else 25; gr=gr//pa*pa+pa if s>0 else -(-gr//pa)*pa-pa
            await pg.evaluate("s=>document.querySelector(`button[aria-label='${s>0?'Más':'Menos'} salmón']`).click()",s); await pg.wait_for_timeout(random.choice([0,3,8,15,25,40,60]))
            v=int(await pg.get_by_label('Gramos de salmón').input_value())
            if v!=gr: fallos+=1; gr=v
        ve('ningún toque se pierde',fallos==0,f'{fallos} de 160'); await pg.wait_for_timeout(2500); s=pide('/_ver')['T']['platos'][0]['items'][0]['gr']; ve('la nube tiene lo último',s==gr,(s,gr))
        # Ida y vuelta: hecha y sin hacer, muchas veces
        await pg.goto(U+'?a=2#/comida'); await pg.wait_for_timeout(1200); perd=0
        for i in range(40):
            n=await pg.evaluate(QUEDAN)
            if n: await pg.evaluate("()=>document.querySelector('.la-que-toca .boton.texto').click()"); await pg.wait_for_selector('.hoja[open] .plato-hoja'); await pg.wait_for_timeout(random.choice([0,20,60])); await pg.evaluate("()=>[...document.querySelectorAll('.hoja[open] button')].find(x=>/^\\s*Hecha\\s*$/.test(x.textContent)).click()")
            await pg.wait_for_timeout(random.choice([5,20,45])); m=await pg.evaluate(QUEDAN)
            await pg.wait_for_timeout(random.choice([30,90,160])); m2=await pg.evaluate(QUEDAN)
            if n and (m!=n-1 or m2!=n-1): perd+=1
            d=B('Deshacer')
            if await d.count(): await d.first.click(); await pg.wait_for_timeout(random.choice([10,40,120]))
        ve('marcar una comida no se deshace solo',perd==0,f'{perd} de 40'); await pg.wait_for_timeout(2500)
        ve('todo subido',await pg.evaluate("()=>new Promise(o=>{const r=indexedDB.open('plan-de-salud');r.onsuccess=()=>{const q=r.result.transaction('cola').objectStore('cola').getAll();q.onsuccess=()=>o(q.result.length)}})")==0)
        l=await pg.evaluate("()=>new Promise(o=>{const r=indexedDB.open('plan-de-salud');r.onsuccess=()=>{const q=r.result.transaction('dias').objectStore('dias').getAll();q.onsuccess=()=>o(q.result)}})"); sv=pide('/_ver')['T']['dias']; ve('el móvil y la nube dicen lo mismo',json.dumps(l[0]['comidas'],sort_keys=True)==json.dumps(sv[0]['comidas'],sort_keys=True),(l[0]['comidas'],sv[0]['comidas']))
        await b.close(); print('ERRORES',err); print('OK',ok,'· MAL',mal)
asyncio.run(main())
