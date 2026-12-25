# Mejora 5: tu plan contra el picoteo. Todo inventado
import asyncio, json, urllib.request, uuid, datetime as dt, re
from pathlib import Path
from playwright.async_api import async_playwright
U='http://localhost:8080/'; N='http://127.0.0.1:9100'
def ronda(): return json.loads(urllib.request.urlopen(urllib.request.Request(N+'/functions/v1/avisar',data=b'{"accion":"ronda"}',headers={'x-ronda':'ronda-de-prueba'},method='POST')).read())
def pide(r,c=None): return json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,extra)
Path('/tmp/v').mkdir(exist_ok=True); F=lambda d: d.isoformat(); HOY=dt.datetime.now().date(); D=lambda n: HOY-dt.timedelta(days=n)
al=lambda t: [{'gr':int(x.split('|')[0]),'n':x.split('|')[1]} for x in t.split(',')]
async def main():
    pide('/_modo',{'dura':86400})
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); cx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid'); pg=await cx.new_page(); err=[]
        pg.on('pageerror',lambda e: err.append(str(e))); pg.on('console',lambda m: err.append(m.text) if m.type=='error' else None); S=lambda n: pg.screenshot(path=f'/tmp/v/{n}.png',full_page=True); B=lambda t: pg.get_by_role('button',name=t)
        await pg.clock.set_system_time(dt.datetime.combine(HOY,dt.time(17,0))); await pg.goto(U+'#/alta/codigo-de-prueba-1234567890ab'); await pg.get_by_label('Correo').fill('prueba@ejemplo.es'); await pg.locator('input[name=password]').fill('una-clave-larga-1'); await B('Crear mi acceso').click(); await pg.wait_for_selector('text=/Unos datos|Empezamos por ti/'); await pg.get_by_label('Peso (kg)').fill('82'); await B('Empezar').click(); await pg.wait_for_timeout(600); k=0


        k=0
        def dia(n,ant=()): return dict(id=str(uuid.uuid4()),fecha=F(D(n)),menu=None,comidas={},extras=[],antojos=[dict(h=h,que=q,fin=f) for h,q,f in ant],suplementos={})
        async def con(dd,ruta='#/progreso/comida',regla=None):
            nonlocal k; k+=1; pide('/_poner',{'limpia':['dias'],'perfil':{'regla':regla,'actualizado':dt.datetime.now(dt.timezone.utc).isoformat()}}); pide('/_sembrar',{'dias':dd}); await pg.evaluate("async()=>{for(const d of await indexedDB.databases()){const x=await new Promise(r=>{const q=indexedDB.open(d.name);q.onsuccess=()=>r(q.result)});if(x.objectStoreNames.contains('dias')){const t=x.transaction(['dias'],'readwrite');t.objectStore('dias').clear();await new Promise(r=>t.oncomplete=r)}x.close()}}")
            await pg.goto(U+f'?v={k}{ruta}'); await pg.wait_for_timeout(1400); return re.sub(r'\s+',' ',(await pg.locator('main').inner_text()).replace('\xa0',' '))
        R=lambda: pide('/_ver')['T']['perfil'][0].get('regla')
        # 1. Cuándo no propone
        t=await con([dia(n,[('19:10','dulce','comi')]) for n in range(6)]); ve('con pocos días, espera', 'Con dos semanas de apuntes' in t, t[:300])
        t=await con([dia(n,[('19:10','dulce','comi')] if n<3 else ()) for n in range(20)]); ve('con pocos antojos, también', 'Con cinco, te propongo' in t, t[:300])
        t=await con([dia(n,[(f'{(8+n*2)%24:02d}:10','dulce','comi')] if n<8 else ()) for n in range(20)]); ve('sin una hora clara, no se inventa nada', 'llegan a horas distintas' in t, t[:300])
        # 2. La propuesta
        A={1:('19:10','dulce','plan'),3:('19:40','dulce','plan'),5:('20:20','dulce','comi'),8:('19:05','patatas','plan'),9:('20:50','dulce','paso'),12:('12:00','aburrido','paso'),15:('16:00','cansado','comi')}
        base=[dia(n,[A[n]] if n in A else ()) for n in range(20)]
        t=await con(base); ve('una frase con lo que funciona', 'Si son las 19:00 y me pide dulce, adelanto la merienda de mi plan.' in t, t[:500]); ve('con su motivo', 'Sale de tus últimos 20 días: 5 de 7 antojos llegan entre las 19 y las 21, y tirar de tu plan te funcionó 3 de 4 veces.' in t, t[:600]); ve('antes de aceptar dice cuándo avisa y cuándo mira si sirve', 'te aviso a las 18:45' in t and 'a las dos semanas, si ha servido' in t, t[:700]); ve('mismo plazo y mismo tramo arriba y abajo', 'en los últimos 20 días' in t and 'de 19 a 21, 5' in await pg.locator('.esfera').last.get_attribute('aria-label'), (t[-300:], await pg.locator('.esfera').last.get_attribute('aria-label'))); ve('la frase va primero y entera', t.index('Si son las 19:00')<t.index('Aún sin') if 'Aún sin' in t else True); await S('r1-propuesta')
        await B('Me vale').click(); await pg.wait_for_timeout(700); r=R(); ve('se guarda al aceptarla', r and r['si'] and r['h']=='19:00' and r['aviso'] and r['desde']==F(HOY) and r['frase'].startswith('Si son las 19:00'), r); t=await pg.locator('main').inner_text(); ve('y dice cuándo la mira', 'Empieza hoy. El domingo' in t and 'la miramos' in t and 'Enciéndelos en Yo y te aviso a las 18:45' in t and await pg.get_by_role('link',name=re.compile('Tus avisos están apagados')).get_attribute('href')=='#/yo/avisos', t[:400]); await S('r2-aceptada')
        # 3. Cambiarla y quitarla
        await B('Cambiarla').click(); H=pg.locator('.hoja[open]'); await H.get_by_label('A qué hora').fill('20:30'); await H.get_by_role('button',name='Cansancio').click(); await H.get_by_label('O dilo a tu manera').fill('llamo a un amigo'); await S('r3-cambiar'); await H.get_by_role('button',name='Usar esta').click(); await pg.wait_for_timeout(600); ve('la cambias a tu manera', 'Si son las 20:30 y me puede el cansancio, llamo a un amigo.' in await pg.locator('main').inner_text(), R())
        await B('Quitarla').click(); await pg.wait_for_timeout(600); ve('la quitas y no insiste', R()['si'] is False and 'Lo has quitado' in await pg.locator('main').inner_text())
        # 4. ¿Sirve?
        g=lambda hace,**x: dict(si=True,h='19:00',que='dulce',hago='plan',desde=F(D(hace)),aviso=True,frase='Si son las 19:00 y me pide dulce, adelanto la merienda de mi plan.',**x)
        malos=lambda l: [dia(n,[('19:30','dulce','comi')] if n in l else ()) for n in range(45)]
        t=await con(malos([20,24,28,32,36,40]),regla=g(15)); ve('si ayuda, lo dice y sigue avisando', 'Sirve: de 1,5 a 0 picoteos por semana' in t and R()['aviso'] is True, (t[:500],R()))
        t=await con(malos([1,3,5,7,9,30]),regla=g(15)); await pg.wait_for_timeout(600); ve('si no ayuda, se calla sola', 'No está ayudando' in t and R()['aviso'] is False and 'Ya no te aviso' in t, (t[:500],R()))
        # 5. El aviso, con la hora de verdad
        ya=dt.datetime.now(); h=(ya+dt.timedelta(minutes=13)).strftime('%H:%M')
        def avisa(r): pide('/_poner',{'limpia':['dias','avisos_hechos'],'perfil':{'turnos':None,'regla':r,'avisos':{'si':True,'paso':{'si':False},'antojo':{'si':True,'h':'00:01' if ya.hour>2 else '23:50'}}}}); ronda(); return [x['que'] for x in pide('/_ver')['T']['avisos_hechos']]
        ve('avisa un cuarto de hora antes de su hora', avisa(dict(g(2),h=h))==['antojo']); ve('y callada, no', avisa(dict(g(2),h=h,aviso=False))==[])
        print('ERRORES',err); print(f'OK {ok} · MAL {mal}'); await b.close()
asyncio.run(main())
