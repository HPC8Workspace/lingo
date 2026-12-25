"""Checks the game side of the Android bridges (TownSave, TownVoice) with stand-ins for the app."""
from playwright.sync_api import sync_playwright, expect
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
bridge = """
window.calls = []
window.TownSave = {exportSave: t => calls.push(['export', t]), openSave: () => calls.push(['open'])}
window.TownVoice = {listen: (id, online) => calls.push(['listen', id, online]), stopListening: () => calls.push(['stop']), openSettings: () => calls.push(['settings'])}
"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = b.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
    page.add_init_script(bridge)
    page.goto(url)
    p = page.evaluate
    d = page.locator('dialog')
    status = page.locator('#saveStatus')
    last = lambda: p('calls.at(-1)')

    # Save: the app gets the save text instead of a browser download.
    p('settings()')
    d.get_by_role('button', name='สำรองและกู้คืนเซฟ').tap()
    expect(d.locator('input[type=file]')).to_have_count(0)
    d.get_by_role('button', name='บันทึกไฟล์เซฟ').tap()
    kind, text = last()
    data = json.loads(text)
    assert kind == 'export' and data['game'] == 'Magic Lingo Town' and data['progress']['coins'] == p('s.coins')
    p("nativeSaveDone('saved')"); expect(status).to_contain_text('บันทึกไฟล์เซฟแล้ว')
    p("nativeSaveDone('cancel')"); expect(status).to_have_text('')

    # Restore: the app returns the chosen file's text, the game validates and asks to confirm.
    d.get_by_role('button', name='เลือกไฟล์เซฟเพื่อกู้คืน').tap()
    assert last() == ['open']
    p("nativeSaveText(null,'error')"); expect(status).to_contain_text('เปิดไฟล์นี้ไม่ได้')
    p("nativeSaveText('{\"game\":\"Other\"}','ok')"); expect(status).to_contain_text('เปิดเซฟนี้ไม่ได้')
    p("nativeSaveText('x'.repeat(250001),'ok')"); expect(status).to_contain_text('เปิดเซฟนี้ไม่ได้')
    data['progress']['coins'] = 777
    p('t=>nativeSaveText(t,"ok")', json.dumps(data))
    expect(page.locator('#heading')).to_have_text('กู้คืนเซฟนี้ไหม')
    d.get_by_role('button', name='ยืนยันกู้คืน').tap()
    assert p('s.coins') == 777 and json.loads(p("localStorage.getItem('lingo-town-homes-v1')"))['coins'] == 777

    # Voice: offline first; online only after the same consent the browser asks for.
    p('go(0)')
    mic = d.get_by_role('button', name='พูดตอบ')
    mic.tap()
    kind, first, online = last()
    assert kind == 'listen' and online is False
    p(f'voiceReply({first},[],true)')
    warning = page.locator('#warning')
    expect(warning).to_contain_text('อาจส่งเสียงไปประมวลผลออนไลน์')
    warning.get_by_role('button', name='ยินยอมและเริ่มพูด').tap()
    kind, second, online = last()
    assert kind == 'listen' and online is True and second > first
    p(f'voiceReply({first},["stale"])')
    expect(page.locator('#reply')).to_have_value('')
    p("id=>voiceReply(id,[\"I'm Mali.\"])", second)
    expect(page.locator('#reply')).to_have_value("I'm Mali.")
    mic.tap()
    kind, third, online = last()
    assert online is True, 'consent lasts for the session'
    p(f'voiceReply({third},[])')
    expect(warning).to_contain_text('รับเสียงไม่ได้')
    # Each reason of the app has its own advice; the code is shown; a refused permission opens the app's settings.
    for reason, code, words in (('quiet', 7, 'ลองพูดอีกครั้ง'), ('network', 2, 'อินเทอร์เน็ต'), ('busy', 8, 'แอปอื่น'), ('none', -2, 'ไม่มีบริการรู้จำเสียง'),
                                ('service', 9, 'แอป Google ยังไม่ได้รับสิทธิ์'), ('service', 13, 'รหัส 13'), ('denied', 0, 'สิทธิ์')):
        mic.tap()
        p('([id,r,c])=>voiceReply(id,[],false,r,c)', [last()[1], reason, code])
        expect(warning).to_contain_text(words)
        expect(warning).to_contain_text('พิมพ์ตอบแทนได้')
    warning.get_by_role('button', name='เปิดการตั้งค่าแอป').tap()
    assert last() == ['settings']
    assert not errors, errors
    print('OK app save, restore and voice consent bridges')
