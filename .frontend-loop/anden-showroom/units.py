import time, json
from pathlib import Path
from playwright.sync_api import sync_playwright
out = Path(__file__).parent / 'shots' / 'iter-9'; errs = []
with sync_playwright() as P:
    br = P.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    for tag, vp in (('D', {'width': 1440, 'height': 900}), ('M', {'width': 390, 'height': 844})):
        pg = br.new_context(viewport=vp).new_page(); pg.set_default_timeout(6000)
        pg.on('console', lambda m: errs.append(f'{tag}:{m.text[:120]}') if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(f'{tag}:PAGEERR {str(e)[:120]}'))
        pg.goto('http://localhost:3000'); time.sleep(2)
        if tag == 'D':
            for lbl in ('Ingresar', 'Bajar la escalera'):
                pg.get_by_role('button', name=lbl).first.click(); time.sleep(3.6)
            pg.screenshot(path=str(out / 'D-pie.jpg'), type='jpeg', quality=70)
        pg.get_by_role('button', name='Unidades').first.click(); time.sleep(0.8)
        pg.get_by_role('tab', name='Piso 4').click()
        pg.get_by_role('button', name='Unidad 401').click(); time.sleep(0.6)
        pg.screenshot(path=str(out / f'{tag}-unidades.jpg'), type='jpeg', quality=70)
        pg.get_by_role('button', name='Solicitar información').click(); time.sleep(0.8)
        pg.screenshot(path=str(out / f'{tag}-lead.jpg'), type='jpeg', quality=70)
    br.close()
print(json.dumps(errs))
