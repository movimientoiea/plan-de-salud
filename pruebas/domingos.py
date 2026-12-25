# Los avisos que leen de «Tu semana», con la función de verdad y el reloj puesto en un domingo a las 19:05. Todo inventado
import json, os, subprocess, tempfile, time, urllib.request, uuid
N='http://127.0.0.1:9100'; A='http://127.0.0.1:9120'; P='http://127.0.0.1:9300'
def pide(u,c=None,**h): return json.loads(urllib.request.urlopen(urllib.request.Request(u,data=json.dumps(c).encode() if c is not None else None,headers=h,method='POST' if c is not None else 'GET')).read() or '{}')
ok=0; mal=[]
def ve(n,c,extra=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,str(extra)[:900])
# El reloj: la misma función, con la fecha movida
shim=tempfile.NamedTemporaryFile('w',suffix='.ts',delete=False); shim.write(f"const R=Date,s=()=>R.parse(Deno.readTextFileSync({json.dumps(shim.name+'.hora')}));class D extends R{{constructor(...a:any[]){{if(a.length)super(...(a as [number]));else super(s())}}static now(){{return s()}}}}\n(globalThis as any).Date=D;await import({json.dumps('file://'+os.path.abspath('funciones/avisar/index.ts'))})\n"); shim.close()
def reloj(t): open(shim.name+'.hora','w').write(t)
reloj('2027-02-14T18:05:00Z')
d=subprocess.Popen(['node_modules/.bin/deno','run','-A','--node-modules-dir=none','--no-check',shim.name],env={**os.environ,'DENO_SERVE_ADDRESS':'tcp:127.0.0.1:9120','SUPABASE_URL':N,'SUPABASE_SERVICE_ROLE_KEY':'servicio','AVISOS_PRUEBA':P+'/'})
try:
    for _ in range(60):
        try: urllib.request.urlopen(urllib.request.Request(A,method='OPTIONS')); break
        except Exception: time.sleep(.5)
    pide(N+'/rest/v1/invitaciones',[dict(codigo_hash='x',email='prueba@ejemplo.es',caduca='2099-01-01T00:00:00Z',usada=None)],authorization='Bearer servicio')
    pide(N+'/auth/v1/admin/users',{'email':'prueba@ejemplo.es','password':'una-clave-larga-1'},authorization='Bearer servicio'); s=pide(P+'/_ver')
    AV={'si':True,'antojo':{'si':False,'h':'17:30'},'noche':{'si':False,'h':'22:00'},'medirse':{'si':False,'h':'08:00','d':1},'paso':{'si':True,'h':'19:00'}}; TU={'si':True}
    pide(N+'/_sembrar',{'perfil':[{'peso_kg':80,'avisos':AV,'turnos':TU}],'avisos':[dict(id=str(uuid.uuid4()),endpoint=P+'/movil',p256dh=s['p256dh'],auth=s['auth'],aparato='iPhone',fallos=0)]})
    ent=lambda f,tipo='fuerza': dict(id=str(uuid.uuid4()),fecha=f,fase='hecho',tipo=tipo,calentamiento_min=10,tabla_min=50)
    def dia(f,**k): return dict(id=str(uuid.uuid4()),fecha=f,comidas={},**k)
    def sem(l,m,meta=4,**x): return dict(id=str(uuid.uuid4()),lunes=l,plan={'meta':meta,'d':[{'m':n,'t':'oficina',**x.get(f'_{i}',{})} for i,n in enumerate(m)]})
    def pasa(av=None,turnos=TU,**t):
        pide(N+'/_poner',{'limpia':['dias','entrenos','semanas','avisos_hechos'],'perfil':{'avisos':{**AV,**(av or {})},'turnos':turnos}}); pide(N+'/_sembrar',t); n=len(pide(P+'/_ver')['llegan']); pide(A,{'accion':'ronda'},**{'x-ronda':'ronda-de-prueba'}); return [x['m'] for x in pide(P+'/_ver')['llegan'][n:]]
    L,Q='2027-02-08','2027-02-15'; k=lambda l: sorted(x['k'] for x in l); viejo=[ent('2027-01-20')]
    poco=[dia('2027-02-14',pasos=2500,sueno=7)]; lleno=sem(Q,[60,60,0,60,0,0,60])
    r=pasa(entrenos=viejo,dias=poco); ve('el domingo, la semana y el paso: dos como mucho',k(r)==['paso','semana'],r); s=next((x for x in r if x['k']=='semana'),{}); ve('abre la que viene',s.get('u')=='#/hoy/semana/que-viene' and s.get('t')=='Tu semana, lista',s)
    ve('ya aceptada, no insiste',k(pasa(entrenos=viejo,dias=poco,semanas=[lleno]))==['paso']); ve('retocada sin aceptar, sí',k(pasa(entrenos=viejo,dias=poco,semanas=[{**lleno,'plan':{'d':lleno['plan']['d']}}]))==['paso','semana']); ve('apagado, no',k(pasa({'semana':{'si':False,'h':'19:00'}},entrenos=viejo,dias=poco))==['paso']); ve('sin haber entrenado nunca, no',k(pasa(dias=poco))==['paso'])
    r=pasa({'antojo':{'si':True,'h':'19:00'}},entrenos=viejo,dias=poco); ve('con el del antojo, tampoco pasan de dos',k(r)==['antojo','semana'],r)
    ve('si hoy hay entreno puesto, no pide andar',k(pasa(entrenos=viejo,dias=poco,semanas=[sem(L,[0,0,0,0,0,0,60]),lleno]))==[]); ve('si hoy se quitó, sí',k(pasa(entrenos=viejo,dias=poco,semanas=[sem(L,[0,0,0,0,0,0,60],_6={'e':'no'}),lleno]))==['paso']); ve('si no toca, sí',k(pasa(entrenos=viejo,dias=poco,semanas=[sem(L,[60,0,0,0,0,0,0]),lleno]))==['paso'])
    malo=[dia('2027-02-12',ajuste={'malo':True}),*poco]; ve('malo: todo callado',k(pasa({'antojo':{'si':True,'h':'19:00'}},entrenos=viejo,dias=malo))==[]); ve('hasta que entrena',k(pasa(entrenos=[*viejo,ent('2027-02-13')],dias=malo))==['paso','semana']); ve('un paseo no cuenta como estar bien',k(pasa(entrenos=[*viejo,ent('2027-02-13','andar')],dias=malo))==[]); ve('o dice que está bien',k(pasa(entrenos=viejo,dias=[dia('2027-02-13',ajuste={'malo':False}),*malo]))==['paso','semana'])
    # La hora mala del turno previsto, aunque ese día no haya abierto la app
    tn={'si':True,'noche':{'mala':'19:00'}}; ve('el turno previsto ya vale',k(pasa({'antojo':{'si':True,'h':'12:00'},'paso':{'si':False}},tn,entrenos=viejo,semanas=[sem(L,[0]*7,_6={'t':'noche'}),lleno]))==['antojo']); ve('y lo marcado ese día manda',k(pasa({'antojo':{'si':True,'h':'12:00'},'paso':{'si':False}},tn,entrenos=viejo,dias=[dia('2027-02-14',turno='libre')],semanas=[sem(L,[0]*7,_6={'t':'noche'}),lleno]))==[])
    reloj('2027-02-11T18:05:00Z'); ve('entre semana, nada de la semana',k(pasa(entrenos=viejo,dias=[dia('2027-02-11',pasos=2500,sueno=7)]))==['paso'])
    # Un partido duro ya gasta: no pide andar además. Y uno que no cuenta en la semana no dice que ya esté bien
    dep=lambda f,**x: {**ent(f,'deporte'),'deporte':'padel','calentamiento_min':0,'tabla_min':60,'peso_kg':80,'kcal':600,'cuenta':True,**x}; corto=[dia('2027-02-11',pasos=2500,sueno=7)]; pasado=[dia('2027-02-11',pasos=2500,sueno=7,ajuste={'nota':{'e':500,'l':None,'plan':2200}})]
    ve('tras un partido duro, no pide andar',k(pasa(entrenos=[*viejo,dep('2027-02-11')],dias=pasado))==[]); ve('tras uno suave, sí',k(pasa(entrenos=[*viejo,dep('2027-02-11',tabla_min=20,kcal=80,cuenta=False)],dias=pasado))==['paso'])
    malo=[dia('2027-02-09',ajuste={'malo':True}),*corto]; ve('un rato que no cuenta no cierra el parón',k(pasa(entrenos=[*viejo,dep('2027-02-10',tabla_min=10,kcal=40,cuenta=False)],dias=malo))==[]); ve('un partido, sí',k(pasa(entrenos=[*viejo,dep('2027-02-10')],dias=malo))==['paso'])
    # Una noche sin copia de seguridad: un aviso, y no más
    pide(N+'/_modo',{'sinCopia':True}); r=pasa({'paso':{'si':False}}); ve('avisa de que no hubo copia',k(r)==['copia-diaria'] and r[0]['t']=='Anoche no hubo copia',r); ve('y no insiste',k(pasa({'paso':{'si':False}}))==[])
finally: d.kill()
print(f'OK {ok} · MAL {mal}')
