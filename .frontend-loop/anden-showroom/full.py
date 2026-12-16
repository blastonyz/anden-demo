import time
from pathlib import Path
from playwright.sync_api import sync_playwright
out = Path(__file__).parent / 'shots' / 'iter-14'; out.mkdir(parents=True, exist_ok=True); errs = []
with sync_playwright() as P:
    br = P.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    pg = br.new_context(viewport={'width': 1440, 'height': 900}).new_page(); pg.set_default_timeout(8000)
    pg.on('console', lambda m: errs.append(m.text[:120]) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:120]))
    pg.goto('http://localhost:3000'); time.sleep(2)
    pg.screenshot(path=str(out / '1-calle.jpg'), type='jpeg', quality=70)
    pg.get_by_role('button', name='Terraza').first.click()
    for i, t in enumerate((4, 5, 5, 5), 2):
        time.sleep(t); pg.screenshot(path=str(out / f'{i}-t.jpg'), type='jpeg', quality=60)
    time.sleep(3); pg.screenshot(path=str(out / '6-end.jpg'), type='jpeg', quality=70)
print('errors', errs)
