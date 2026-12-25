# Mide lo de los imprevistos, el cuadrante y varias salidas el mismo día. El recorrido va aquí; lo demás es de medir-plan.py. Todo inventado
import re
from pathlib import Path
RECORRIDO='''
                X=lambda t: pg.locator('.hoja[open]').get_by_role('button',name=re.compile('^'+t)); P=pg.wait_for_timeout; FO=str(Path('pruebas/pizarra.jpg').resolve()); hoy_s=F(HOY); man=F(HOY+dt.timedelta(days=1)); mes=hoy_s[:7]
                async def abre(q=None):
                    await B('Ha cambiado algo hoy').click(); await P(400)
                    if q: await X(q).click(); await P(300)
                await pon('/hoy',entrenos=e0,dias=de,semanas=sem(m7,**{f'_{hoy_}':{'s':['comida','cena','copas']}})); await m('con tres salidas'); await abre(); await m('qué ha cambiado')
                await X('El entreno').click(); await P(300); await m('el entreno'); await pg.keyboard.press('Escape'); await P(300); await abre('La comida'); await m('la comida'); await X('No llego').click(); await P(300); await m('no llego'); await pg.keyboard.press('Escape'); await P(300); await abre('El turno'); await H('Sala de día').click(); await P(500); await m('el turno'); await pg.keyboard.press('Escape'); await P(300); await abre('La noche'); await H('4').click(); await P(500); await m('la noche'); await pg.keyboard.press('Escape'); await P(300); await abre('La comida'); await m('la comida en la sala')
                await pon('/hoy',entrenos=e0,dias=de,semanas=sem(m7)); pide('/_modo',{'imprevisto':dict(turnos=[{'dia':hoy_s,'turno':'noche'}],salidas=[{'dia':man,'que':x,'si':True} for x in ('comida','cena','copas')],entrenos=[{'dia':hoy_s,'hace':'no','minutos':None,'a':None,'motivo':'tiempo'}],dormido=4.5,malo=False,duele=False,duda=None)})
                await abre('Mejor te lo dicto'); await m('dictar'); await pg.get_by_label('¿Qué ha pasado?').fill('Hoy doblo turno, no me da tiempo a entrenar y mañana como y ceno fuera'); await H('Enviar').click(); await P(1300); await m('esto cambia')
                await pon('/hoy',entrenos=e0,dias=de,semanas=sem(m7)); await B('Me voy a salir').click(); await P(400); await H('Comida fuera').click(); await H('Copas').click(); await P(300); await m('me voy a salir, tres planes')
                CU=dict(filas=[],mes=mes,noches=[3,14,25,28],dias=[11,20,27],libres=[26],dudas='El 9 se lee mal.'); foto=lambda: pg.locator('main input[type=file]').first.set_input_files(FO)
                pide('/_modo',{'cuadrante':CU}); await pon('/hoy/cuadrante',entrenos=e0,dias=de,semanas=sem(m7)); await m('cuadrante'); await foto(); await P(1800); await m('cuadrante leído'); await pg.locator('.cuadrante button:not([disabled])').last.click(); await P(400); await m('corregir un día')
                pide('/_modo',{'cuadrante':{**CU,'mes':None}}); await pon('/hoy/cuadrante'); await foto(); await P(1800); await m('cuadrante sin mes'); pide('/_modo',{'cuadrante':{**CU,'noches':[],'dias':[],'libres':[],'filas':['Persona A','Persona B']}}); await pon('/hoy/cuadrante'); await foto(); await P(1800); await m('elegir fila'); pide('/_modo',{'ia':'no_se_lee','cuadrante':None}); await pon('/hoy/cuadrante'); await foto(); await P(1800); await m('no es un cuadrante'); pide('/_modo',{'ia':'bien'})
                await pon('/hoy',22,entrenos=e0,dias=de,semanas=sem(m7)); await m('de noche, cerrar el día lo primero'); D3=json.loads(json.dumps(DIETA2)); D3['actualizado']=dt.datetime.now(dt.timezone.utc).isoformat()
                for me in D3['menus']:
                    for c in me['comidas']: c['opciones']=c['opciones']+[{**c['opciones'][0],'alimentos':[{'gr':180,'n':'Garbanzos cocidos con verduras'},{'gr':150,'n':'Salmón a la plancha'},{'gr':90,'n':'Arroz integral'}]}]
                pide('/_poner',{'limpia':['dietas']}); pide('/_sembrar',{'dietas':[D3]}); await pon('/comida',13); await P(600); await pg.locator('.a-elegir .filas button').first.click(); await P(400); await m('un plato, con sus nombres'); await pg.goto(U+'#/comida/dieta/'+DIETA2['id']); await P(400); await m('la dieta, con nombres'); await pon('/yo'); await pg.get_by_role('button',name='Cambiar la contraseña').click(); await P(300); await m('cambiar la contraseña')
                await pg.goto('about:blank'); await pg.goto(U+'#error_code=otp_expired'); await P(600); await m('enlace caducado'); await pg.goto('about:blank'); await pg.goto(U+'#access_token=a.b.c&refresh_token=x&type=recovery'); await P(600); await m('poner otra')
                await pg.goto('about:blank'); await pg.goto(U+'#/yo'); await P(700); await B('Cerrar sesión').click(); await P(300); await pg.locator('.hoja[open] .boton').first.click(); await P(900); await B('No recuerdo la contraseña').click(); await P(400); await m('contraseña olvidada'); await cx.close()
'''
t=Path(__file__).with_name('medir-plan.py').read_text(); i=t.index("                await pon('/hoy',entrenos=e0,dias=de); await m('se ofrece')"); j=t.index('        for r in res[:60]')
exec(t[:i]+RECORRIDO+t[j:])
