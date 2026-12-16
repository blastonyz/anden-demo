"""Recorrido de punta a punta con capturas (scroll-snapshots no hace clics). Uso: python walk.py <iter>"""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = 'http://localhost:3000'
it = sys.argv[1]
out = Path(__file__).parent / 'shots' / f'iter-{it}'
out.mkdir(parents=True, exist_ok=True)
log = {'errors': [], 'steps': []}


def shot(pg, tag):
    pg.screenshot(path=str(out / f'{tag}.jpg'), type='jpeg', quality=70)


def title(pg):
    return pg.locator('.title-chip strong').inner_text()


def hs(pg, label):
    pg.get_by_role('button', name=label).first.click()
    time.sleep(3.6)  # el recorrido es un video que se scrubbea: tarda ~2 s entre paradas


def run(vp, tag, steps):
    br = P.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    ctx = br.new_context(viewport=vp, reduced_motion='no-preference')
    pg = ctx.new_page(); pg.set_default_timeout(6000)
    pg.on('console', lambda m: log['errors'].append(f'{tag}:{m.text[:140]}') if m.type == 'error' else None)
    pg.on('pageerror', lambda e: log['errors'].append(f'{tag}:PAGEERR {str(e)[:140]}'))
    pg.goto(URL); time.sleep(2.2)
    for name, fn in steps:
        try:
            fn(pg); shot(pg, f'{tag}-{name}'); log['steps'].append(f'{tag}-{name}:{title(pg)}')
        except Exception as e:
            log['steps'].append(f'{tag}-{name}:ERR {str(e)[:120]}'); shot(pg, f'{tag}-ERR-{name}')
    br.close()


def lead(pg):
    pg.get_by_role('button', name='Agendar visita').first.click(); time.sleep(0.6)
    pg.fill('#nombre', 'Prueba Demo'); pg.fill('#email', 'prueba@example.com')
    pg.get_by_role('button', name='Enviar').click(); time.sleep(1.2)


def clip(pg):
    pg.get_by_role('button', name='Terraza').first.click(); time.sleep(2.0)
    shot(pg, 'D-clip-mid'); time.sleep(5.2)


with sync_playwright() as P:
    d = [
        ('01-calle', lambda pg: None),
        ('02-cafe', lambda pg: hs(pg, 'Ingresar')),
        ('03-pie', lambda pg: hs(pg, 'Bajar la escalera')),
        ('04-patio', lambda pg: hs(pg, 'Patio y gradas')),
        ('05-vuelta-pie', lambda pg: hs(pg, 'Volver a la escalera')),
        ('05b-hall', lambda pg: hs(pg, 'Ingreso')),
        ('05c-pasillo', lambda pg: hs(pg, 'Ascensores')),
        ('06-depto', lambda pg: hs(pg, 'Departamento')),
        ('07-dormitorio', lambda pg: pg.get_by_role('button', name='Dormitorio').click()),
        ('08-bano', lambda pg: pg.get_by_role('button', name='Baño').click()),
        ('09-menu', lambda pg: pg.get_by_role('button', name='Menú').click()),
        ('10-terraza', lambda pg: (pg.get_by_role('button', name='Terraza').last.click(), time.sleep(1.3))),
        ('11-terraza-dia', lambda pg: (pg.locator('.switch').get_by_role('button', name='Día').click(), time.sleep(1.2))),
        ('12-lead', lead),
    ]
    run({'width': 1440, 'height': 900}, 'D', d)
    run({'width': 1440, 'height': 900}, 'D2', [('01-calle', lambda pg: None), ('02-clip', clip), ('03-fin', lambda pg: time.sleep(1.5))])
    m = [
        ('01-calle', lambda pg: None),
        ('02-cafe', lambda pg: hs(pg, 'Ingresar')),
        ('03-pie', lambda pg: hs(pg, 'Bajar la escalera')),
        ('04-menu', lambda pg: pg.get_by_role('button', name='Menú').click()),
    ]
    run({'width': 390, 'height': 844}, 'M', m)
(out / 'log.json').write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps(log, ensure_ascii=False, indent=1))
