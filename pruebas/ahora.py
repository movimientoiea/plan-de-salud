# Hoy, una sola cosa: lo que toca según la hora, el hilo del día, «+» y «Todo lo de hoy». Todo inventado
import re, sys
from pathlib import Path
# La cuenta, su dieta y sus días de prueba son los de dia.py
t=Path(__file__).with_name('dia.py').read_text() if Path(__file__).with_name('dia.py').exists() else Path('pruebas/dia.py').read_text()
i=t.index("        # 1. Tres toques"); fin=t[t.index("asyncio.run("):] if "asyncio.run(" in t else ''
PASOS='''
        pg.set_default_timeout(6000)
        Y=lambda: pg.locator('.linea .ya').inner_text(); C=lambda: pg.locator('.ahora-dice').inner_text(); X=lambda: pg.locator('.decidido').inner_text(); Q=lambda: pg.wait_for_timeout(600)
        await S('ahora-0800'); ve('el título es siempre Hoy, y debajo la frase', await pg.locator('h1').first.inner_text()=='Hoy' and await C()=='Buenos días.', await T())
        await B('Hoy no',exact=True).click(); await Q(); await a(12); await S('ahora-1200')
        await a(14,30); await S('ahora-1430'); y=await Y(); ve('a la hora de comer, la comida, con su plato', 'la comida' in await C() and '1.100 kcal' in y and 'oniato' in y, y)
        ve('una sola cosa en rojo', await pg.locator('main .boton.lleno').count()==1)
        ve('cabe sin bajar', (await pg.locator('.linea .ya .boton.lleno').bounding_box())['y']<760)
        await B('Hecha',exact=True).click(); await Q(); ve('un toque la marca', D()['comidas']['Comida']['hecha'] and 'la comida' not in await C(), D())
        await B('Deshacer').click(); await Q(); ve('y se deshace', not D()['comidas'].get('Comida',{}).get('hecha') and 'la comida' in await C(), D())
        await B('Hecha',exact=True).click(); await Q(); ve('lo hecho, recogido en una pastilla', 'Comida: una hecha' in await X(), await X())
        await S('ahora-1430b'); ve('y sale lo siguiente', await C()=='Luego, la cena.' and '620 kcal' in await Y(), await T())
        await B(re.compile('^Después')).click(); await Q(); await pg.locator('.linea').get_by_role('button',name=re.compile('^Cerrar el día')).click(); await Q(); ve('adelantar otra la sube', await C()=='Ahora, cierra el día.' and '21:30 cena' in await pg.locator('.linea').inner_text(), await T())
        await a(16); ve('sin quedarse así', await C()=='Luego, la cena.', await C())
        await B('Otra cosa').click(); await Q(); ve('«Otra cosa» abre su comida', await H().count()==1 and 'cena' in (await H().inner_text()).lower())
        await a(21,15); ve('de noche, la cena', await C()=='Ahora, la cena.', await T()); await S('ahora-2115'); await B('Hecha',exact=True).click(); await Q()
        await a(22,30); await S('ahora-2230'); ve('y al final, cerrar el día', await C()=='Ahora, cierra el día.' and await B('Cerrar el día').count()==1, await T())
        await a(17); await B('Apuntar algo').click(); await Q(); await S('ahora-mas'); h=await H().inner_text(); ve('«+» apunta cualquier cosa', all(x in h for x in ('Foto de la tabla','Lo que voy a comer','¿Tienes antojo?','Dulce','Salir a andar','Me voy a salir','Peso y medidas')), h)
        await H().get_by_role('button',name=re.compile('^Peso y medidas')).click(); await Q(); ve('y abre lo suyo', await H().get_by_label(re.compile('Peso')).count()>0)
        await a(17); await B('Ha cambiado algo hoy').click(); await Q(); ve('«Ha cambiado algo hoy»', await H().count()==1)
        await a(17); await pg.get_by_role('link',name=re.compile('^Todo lo de hoy')).click(); await Q(); t=await T(); await S('ahora-todo'); ve('«Todo lo de hoy» no pierde nada', all(x in t for x in ('Pasos','Comida','Peso y medidas','Salir a andar','Me voy a salir')), t)
        await B('Volver').click(); await Q(); ve('y vuelve', await pg.locator('.linea').count()==1)
        # Lo anterior sin marcar no tapa lo de ahora, y Comida dice lo mismo
        st=await cx.storage_state(); await cx.close(); pide('/_poner',{'limpia':['dias']}); TT=dia(estres=2,energia=4,sueno=7); pide('/_sembrar',{'dias':[TT]}); cx,pg=await movil(st); await a(21); await S('ahora-sin-marcar'); ve('manda la hora', await C()=='Ahora, la cena.' and 'Sin marcar: comida' in await X(), await T())
        await pg.get_by_role('link',name=re.compile('^Sin marcar: comida')).click(); await Q(); t=await T(); await S('ahora-comida'); ve('en Comida, la misma', 'Toca la cena' in t and t.index('Sin marcar')>0 and 'Lo que viene después' not in t, t)
        await B('Marcar la comida como hecha').click(); await Q(); ve('y se marca ahí', D()['comidas']['Comida']['hecha'] and not D()['comidas'].get('Cena',{}).get('hecha') and 'Sin marcar' not in await T(), D())
        # Hoy libro de comida
        await a(21); await B('Ha cambiado algo hoy').click(); await Q(); await S('ahora-cambio'); await H().get_by_role('button',name=re.compile('^Hoy libro de comida')).click(); await Q()
        c=D()['comidas']; await S('ahora-libre'); ve('solo se suelta lo que faltaba', c['Cena'].get('suelta') is True and not c['Comida'].get('suelta') and c['Comida']['n']['kcal']==1100, c); ve('y se va de Hoy', 'cena' not in (await pg.locator('.linea').inner_text() if await pg.locator('.linea').count() else '').lower() and 'una hecha, el resto libre' in await X(), await T())
        await B('Deshacer').click(); await Q(); ve('con vuelta atrás', not D()['comidas'].get('Cena',{}).get('suelta') and await C()=='Ahora, la cena.', D())
        await B('Ha cambiado algo hoy').click(); await Q(); await H().get_by_role('button',name=re.compile('^Hoy libro de comida')).click(); await Q(); await a(21,30,'/comida'); t=await T(); await S('ahora-comida-libre'); ve('Comida lo dice', 'Hoy, día libre' in t and 'ni como fallo' in t and 'Libre. Toca para recuperarla' in t, t)
        await a(21,31,'/progreso/comida'); t=await T(); await S('ahora-progreso-libre'); ve('ni a favor ni en contra', 'días con todo el plan' not in t and 'día con todo el plan' not in t and 'te falta' not in t.lower(), t[:500])
        await a(21,32,'/comida'); await B(re.compile('^Cena')).click(); await Q(); ve('se recupera una sola', D()['comidas']['Cena']['suelta'] is False and D()['comidas']['Cena']['hecha'] is False and D()['comidas']['Comida']['hecha'] and 'Toca la cena' in await T(), D())
        # Entero: las dos, y volver
        st=await cx.storage_state(); await cx.close(); pide('/_poner',{'limpia':['dias']}); pide('/_sembrar',{'dias':[dia(estres=2,energia=4,sueno=7)]}); cx,pg=await movil(st); await a(12); await B('Ha cambiado algo hoy').click(); await Q(); await H().get_by_role('button',name=re.compile('^Hoy libro de comida')).click(); await Q(); ve('día libre entero', 'Comida: día libre' in await X(), await X())
        await B('Ha cambiado algo hoy').click(); await Q(); ve('ya no se ofrece, y sí volver', await H().get_by_role('button',name=re.compile('^Hoy libro')).count()==0); await H().get_by_role('button',name=re.compile('^Vuelvo a mi plan')).click(); await Q(); ve('y vuelve todo', not any(v.get('suelta') for v in D()['comidas'].values()), D())
        await a(12,10,'/comida'); await B(re.compile('^Hecha')).first.click(); await Q()
        # Todo decidido: limpia, sin novedades
        N3={'hecha':True,'op':0,'n':{'kcal':600,'p':40,'h':50,'g':20}}; st=await cx.storage_state(); await cx.close(); pide('/_poner',{'limpia':['dias']}); pide('/_sembrar',{'dias':[dia(estres=2,energia=4,sueno=7,hambre=3,animo=4,comidas={'Comida':N3,'Cena':N3})]}); cx,pg=await movil(st); await a(23); t=await T(); await S('ahora-limpio'); ve('todo decidido, y nada más', await C()=='Todo decidido.' and 'No te falta nada. Mañana, comida a las 14:30.' in t and 'Enséñamelo' not in t and 'todo hecho' in t and 'El día: cerrado' in t, t); ve('sin nada en rojo', await pg.locator('main .boton.lleno').count()==0)
        # Un entreno a medias manda sobre la hora
        pide('/_sembrar',{'dietas':[DIETA],'entrenos':[ent(2),ent(4),{**ent(0),'fase':'haciendo'}]}); await a(14,40); ve('un entreno a medias manda', await B('Seguir').count()==1, await T()); await S('ahora-medias')
        print('ERRORES:',err); ve('sin errores',not err); print('OK',ok,'MAL',len(mal))
        await b.close()
'''
exec(compile(t[:i].replace("r='/hoy/dia'","r='/hoy'")+PASOS+fin,'ahora','exec'))
