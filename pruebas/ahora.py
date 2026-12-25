# Hoy, una sola cosa: lo que toca según la hora, el hilo del día, «+» y «Todo lo de hoy». Todo inventado
import re, sys
from pathlib import Path
# La cuenta, su dieta y sus días de prueba son los de dia.py
t=Path(__file__).with_name('dia.py').read_text() if Path(__file__).with_name('dia.py').exists() else Path('pruebas/dia.py').read_text()
i=t.index("        # 1. Tres toques"); fin=t[t.index("asyncio.run("):] if "asyncio.run(" in t else ''
PASOS='''
        pg.set_default_timeout(6000)
        Y=lambda: pg.locator('.linea .ya').inner_text(); C=lambda: pg.locator('h1').first.inner_text(); Q=lambda: pg.wait_for_timeout(600)
        await S('ahora-0800'); ve('por la mañana, los tres toques', await C()=='Buenos días' and 'Tu día' in (await pg.locator('.linea').get_attribute('aria-label')), await T())
        await B('Hoy no',exact=True).click(); await Q(); await a(12); await S('ahora-1200'); print('12h', (await T())[:700])
        await a(14,30); await S('ahora-1430'); y=await Y(); ve('a la hora de comer, la comida, con su plato', 'la comida' in await C() and '1.100 kcal' in y and 'oniato' in y, y)
        ve('una sola cosa en rojo', await pg.locator('main .boton.lleno').count()==1)
        ve('cabe sin bajar', (await pg.locator('.linea .ya .boton.lleno').bounding_box())['y']<760)
        await B('Hecha',exact=True).click(); await Q(); ve('un toque la marca', D()['comidas']['Comida']['hecha'] and 'la comida' not in await C(), D())
        await B('Deshacer').click(); await Q(); ve('y se deshace', not D()['comidas'].get('Comida',{}).get('hecha') and 'la comida' in await C(), D())
        await B('Hecha',exact=True).click(); await Q(); ve('lo hecho, recogido', await B('1 cosa hecha').count()==1); await B('1 cosa hecha').click(); await Q(); ve('y se abre', 'Comida' in await pg.locator('.linea').inner_text() and await B('Ver menos').count()==1)
        await S('ahora-1430b'); ve('y sale lo siguiente', await C()=='Luego, la cena' and '620 kcal' in await Y(), await T())
        await pg.locator('.linea').get_by_role('button',name=re.compile('^Cerrar el día, a las 22:30')).click(); await Q(); ve('tocar otra la sube', await C()=='Cierra el día' and 'Cena' in await pg.locator('.linea').inner_text(), await T())
        await pg.locator('.linea').get_by_role('button',name=re.compile('^Cena, a las 21:30')).click(); await Q(); ve('y se vuelve', await C()=='Luego, la cena', await C())
        await B('Otra cosa').click(); await Q(); ve('«Otra cosa» abre su comida', await H().count()==1 and 'cena' in (await H().inner_text()).lower())
        await a(21,15); ve('de noche, la cena', await C()=='Ahora, la cena', await T()); await S('ahora-2115'); await B('Hecha',exact=True).click(); await Q()
        await a(22,30); await S('ahora-2230'); ve('y al final, cerrar el día', await C()=='Cierra el día' and await B('Cerrar el día').count()==1, await T())
        await a(17); await B('Apuntar algo').click(); await Q(); await S('ahora-mas'); h=await H().inner_text(); ve('«+» apunta cualquier cosa', all(x in h for x in ('Foto de la tabla','Lo que voy a comer','¿Tienes antojo?','Dulce','Salir a andar','Me voy a salir','Peso y medidas')), h)
        await H().get_by_role('button',name=re.compile('^Peso y medidas')).click(); await Q(); ve('y abre lo suyo', await H().get_by_label(re.compile('Peso')).count()>0)
        await a(17); await B('Ha cambiado algo hoy').click(); await Q(); ve('«Ha cambiado algo hoy»', await H().count()==1)
        await a(17); await pg.get_by_role('link',name=re.compile('^Todo lo de hoy')).click(); await Q(); t=await T(); await S('ahora-todo'); ve('«Todo lo de hoy» no pierde nada', all(x in t for x in ('Pasos','Comida','Peso y medidas','Salir a andar','Me voy a salir')), t)
        await B('Volver').click(); await Q(); ve('y vuelve', await pg.locator('.linea').count()==1)
        # Un entreno a medias manda sobre la hora
        pide('/_sembrar',{'dietas':[DIETA],'entrenos':[ent(2),ent(4),{**ent(0),'fase':'haciendo'}]}); await a(14,40); ve('un entreno a medias manda', await B('Seguir').count()==1, await T()); await S('ahora-medias')
        print('ERRORES:',err); ve('sin errores',not err); print('OK',ok,'MAL',len(mal))
        await b.close()
'''
exec(compile(t[:i].replace("r='/hoy/dia'","r='/hoy'")+PASOS+fin,'ahora','exec'))
