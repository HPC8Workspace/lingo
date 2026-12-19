"""Opens the game and every ?play= preview link and fails on any script error."""
from playwright.sync_api import sync_playwright, expect
import sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
exe = '/usr/bin/chromium'
links = [('', None), ('?play=festival', '#heading'), ('?play=daily', '#heading'), ('?play=salon', '#heading'),
         ('?play=pals', '#heading'), ('?play=jobs', '#heading'), ('?play=decor', '#heading'),
         ('?play=seasons', '#heading'), ('?room=cafe', 'region')]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for query, ready in links:
        page = b.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(url + query)
        if ready == 'region':
            page.wait_for_function('typeof region!=="undefined" && region && region.d===4')
        elif ready:
            expect(page.locator(ready)).to_be_visible()
            assert page.locator('#heading').inner_text().strip(), query
        else:
            expect(page.locator('#world')).to_be_visible()
        assert page.evaluate('typeof map==="function" && typeof finish==="function" && typeof dailyRestore==="function"'), query
        assert not errors, (query, errors)
        page.close()
print('smoke ok')
