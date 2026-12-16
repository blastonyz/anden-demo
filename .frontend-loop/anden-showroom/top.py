import time
from pathlib import Path
from playwright.sync_api import sync_playwright
out = Path(__file__).parent / 'shots' / 'iter-13'; out.mkdir(parents=True, exist_ok=True); errs = []
with sync_playwright() as P:
    br = P.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    for tag, vp in (('D', {'width': 1440, 'height': 900}), ('M', {'width': 390, 'height': 844})):
        pg = br.new_context(viewport=vp).new_page(); pg.set_default_timeout(8000)
        pg.on('console', lambda m: errs.append(f'{tag}:{m.text[:120]}') if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(f'{tag}:PAGEERR {str(e)[:120]}'))
        pg.goto('http://localhost:3000'); time.sleep(2)
        pg.get_by_role('button', name='Menú').click(); time.sleep(0.5)
        pg.locator('button.item', has_text='Terraza').first.click(); time.sleep(2)
        pg.screenshot(path=str(out / f'{tag}-1-terraza.jpg'), type='jpeg', quality=70)
        pg.get_by_role('button', name='Vista de arriba').first.click(); time.sleep(3)
        pg.screenshot(path=str(out / f'{tag}-2-clip.jpg'), type='jpeg', quality=70)
        time.sleep(4.5)
        pg.screenshot(path=str(out / f'{tag}-3-plano.jpg'), type='jpeg', quality=70)
        pg.get_by_role('button', name='Unidad 307').click(); time.sleep(0.6)
        pg.screenshot(path=str(out / f'{tag}-4-unidad.jpg'), type='jpeg', quality=70)

print('errors', errs)
