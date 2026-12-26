# Mide Hoy, una sola cosa: cada momento del día, «+» y las dos hojas, a cuatro anchos, de día y de noche. Todo inventado
from pathlib import Path
T=Path(__file__).with_name('medir-plan.py').read_text(); i=T.index("                await pon('/hoy/dia',entrenos=e0,dias=de); await m('se ofrece')"); j=T.index("await cx.close()",i)
PASOS='''                HE={'hecha':True,'op':0,'n':{'kcal':1100,'p':60,'h':50,'g':20}}; X=lambda **k: [en(0,turno='oficina',sueno=7.5,energia=4,estres=2,**k)]; S7=sem(m7); de0=[en(0,turno='oficina')]
                await pon('/hoy',8,entrenos=e0,dias=de0,semanas=S7); await m('toques')
                await pon('/hoy',14,entrenos=e0,dias=X(),semanas=S7); await m('comida')
                await pon('/hoy',18,entrenos=e0,dias=X(comidas={'Comida':HE}),semanas=S7); await m('entreno'); await B('Ha cambiado algo hoy').click(); await pg.wait_for_timeout(400); await m('ha cambiado'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await B('Apuntar algo').click(); await pg.wait_for_timeout(400); await m('apuntar')
                await pon('/hoy',18,entrenos=e0+[{**ent(0),'fase':'haciendo','esfuerzo':None}],dias=X(comidas={'Comida':HE}),semanas=S7); await m('a medias')
                await pon('/hoy',18,entrenos=e0+[ent(0)],dias=X(comidas={'Comida':HE},extras=[{'n':'Tarta','kcal':450,'p':5,'h':50,'g':20}],pasos=4200),semanas=S7); await m('un rato para ti'); await pon('/hoy',12,entrenos=e0,dias=X(),semanas=S7); await pg.get_by_role('button',name=re.compile('^Después')).click(); await pg.wait_for_timeout(300); await m('después')
                SU={'hecha':True,'suelta':True,'n':None}; await pon('/hoy',21,entrenos=e0,dias=X(comidas={'Comida':HE,'Cena':SU}),semanas=S7); await m('libre'); await pg.goto(U+'?z=1#/comida'); await pg.wait_for_timeout(700); await m('comida libre')
                await pon('/hoy',21,entrenos=e0,dias=X(),semanas=S7); await m('sin marcar'); await pg.goto(U+'?z=2#/comida'); await pg.wait_for_timeout(700); await m('comida sin marcar')
                await pon('/hoy',22,entrenos=e0+[ent(0)],dias=X(comidas={'Comida':HE,'Cena':HE}),semanas=S7); await m('cerrar')
                await pon('/hoy',22,entrenos=e0+[ent(0)],dias=X(comidas={'Comida':HE,'Cena':HE},hambre=2),semanas=S7); await m('a plomo')
                await pon('/hoy',14,entrenos=e0,dias=X(),semanas=sem(m7,**{f'd{hoy_}':{'s':['comida','copas']}})); await m('fuera')
                await pon('/hoy',14,entrenos=e0,dias=X(ajuste={'malo':True}),semanas=S7); await m('descanso')
                '''
exec(compile((T[:i]+PASOS+T[j:]).replace("Path(__file__)","Path('pruebas/medir-ahora.py')"),'medir-ahora','exec'))
