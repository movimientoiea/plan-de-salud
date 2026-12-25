# La puerta: una invitación crea UN acceso, y no toca la cuenta de nadie más. Todo inventado
import hashlib, json, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
N='http://127.0.0.1:9100'; ok=0; mal=[]
def pide(r,c=None,**h):
    try: return 200,json.loads(urllib.request.urlopen(urllib.request.Request(N+r,data=json.dumps(c).encode() if c is not None else None,headers={'content-type':'application/json',**h},method='POST' if c is not None else 'GET')).read() or '{}')
    except urllib.error.HTTPError as e: return e.code,json.loads(e.read() or '{}')
def ve(n,c,x=''):
    global ok
    ok+=bool(c)
    if not c: mal.append(n); print('  MAL:',n,x)
def invita(cod,correo=None,caduca='2099-01-01T00:00:00Z'): pide('/_sembrar',{'invitaciones':[{'codigo_hash':hashlib.sha256(cod.encode()).hexdigest(),'email':correo,'caduca':caduca,'usada':None}]})
alta=lambda cod,correo,clave: pide('/functions/v1/alta',{'codigo':cod,'email':correo,'clave':clave})
entra=lambda correo,clave: pide('/auth/v1/token?grant_type=password',{'email':correo,'password':clave})[0]==200
inv=lambda cod: next(x for x in pide('/_ver')[1]['T']['invitaciones'] if x['codigo_hash']==hashlib.sha256(cod.encode()).hexdigest())
A,B,C,D,X=(f'invitacion-inventada-{k}-000000' for k in 'abcdx'); DUENO,NUEVO='duena@ejemplo.es','nuevo@ejemplo.es'
r=alta('codigo-de-prueba-1234567890ab',DUENO,'clave-de-la-duena'); ve('la primera cuenta se crea',r==(200,{'ok':True}) and entra(DUENO,'clave-de-la-duena'),r)
# El fallo: con una invitación abierta, escribir el correo de otra persona
invita(A); r=alta(A,DUENO,'clave-del-intruso'); ve('una invitación abierta no toca una cuenta que ya existe',r==(409,{'error':'ya_existe'}),r); ve('la contraseña sigue siendo la suya',entra(DUENO,'clave-de-la-duena') and not entra(DUENO,'clave-del-intruso'))
ve('ni se queda apuntado su correo',inv(A)['email'] is None and inv(A)['usada'] is None,inv(A)); r=alta(A,DUENO.upper()+' ','clave-del-intruso'); ve('ni a la segunda, ni con mayúsculas',r[0]==409 and entra(DUENO,'clave-de-la-duena'),r)
r=alta(A,NUEVO,'clave-del-nuevo'); ve('y sigue valiendo para crear la suya',r[0]==200 and entra(NUEVO,'clave-del-nuevo'),r); r=alta(A,'otro@ejemplo.es','clave-de-otro-1'); ve('una sola vez',r==(403,{'error':'invitacion'}),r)
# La que nace con un correo vale solo para él, y tampoco cambia una cuenta que ya está
invita(B,'Tercera@Ejemplo.es'); r=alta(B,'cuarta@ejemplo.es','clave-de-cuarta'); ve('la de un correo no vale para otro',r[0]==403 and inv(B)['usada'] is None,r); r=alta(B,'tercera@ejemplo.es','clave-de-tercera'); ve('para el suyo, sí',r[0]==200 and entra('tercera@ejemplo.es','clave-de-tercera') and inv(B)['usada'],r)
invita(D,DUENO); r=alta(D,DUENO,'clave-del-intruso'); ve('ni con su correo puesto cambia una contraseña',r[0]==409 and entra(DUENO,'clave-de-la-duena'),r)
invita(X,None,'2020-01-01T00:00:00Z'); ve('caducada, no',alta(X,'tarde@ejemplo.es','clave-de-tarde-1')[0]==403); ve('inventada, tampoco',alta('una-que-no-existe-0123456789','x@ejemplo.es','clave-de-equis-1')[0]==403)
invita(C)
with ThreadPoolExecutor(5) as e: l=list(e.map(lambda i: alta(C,f'a{i}@ejemplo.es','clave-a-la-vez-1')[0],range(5)))
ve('cinco a la vez con la misma: entra una',sorted(l)==[200,403,403,403,403],l)
print(f'OK {ok} · MAL {mal}')
