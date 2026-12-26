"""Run on a synthetic offline app shell. No access to the desktop client."""
import base64
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / 'src' / 'ui'
SCENES = ROOT / 'src' / 'scenes'


def read(path):
    return path.read_text(encoding='utf8')


def install(page):
    manifest = json.loads(read(SCENES / 'index.json'))
    source = read(UI / 'runtime.js').replace('/* CONTROLS */', '\n'.join(
        read(UI / (name + '.js')) for name in ['chooser', 'rail', 'motion', 'travel', 'panel']))
    page.add_script_tag(content=source)
    for i, scene in enumerate(manifest):
        data = base64.b64encode((SCENES / f'{i}.webp').read_bytes()).decode()
        scene['url'] = page.evaluate("""data=>URL.createObjectURL(new Blob([
          Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/webp'}))""", data)
    assert page.evaluate('args=>installAtelier(...args)', [
        manifest, read(UI / 'shell.css'), read(UI / 'controls.css')])
    return manifest


def main(browser):
    page = browser.new_page(viewport={'width': 1500, 'height': 920})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(body=read(ROOT/'tests/client.html'), content_type='text/html; charset=utf-8'))
    page.goto('https://atelier.invalid/local/sample')
    q = page.evaluate
    q("""localStorage.setItem('codex-atelier.scene.v1','712a1628-fc69-5393-ba95-a5d42bd16204');
         localStorage.setItem('codex-atelier.chat-art.v1',JSON.stringify({
            motion:true,sidebar:true,fit:'contain',transparency:92,strength:42}))""")
    scenes = install(page)
    q("""()=>{const box=document.createElement('iframe');box.hidden=true;
      box.srcdoc='<p>Isolated preview</p>';document.body.append(box)}""")
    loc = page.locator
    loc('#entry').click()
    assert loc('#entry').get_attribute('data-hit') == '1'
    loc('.trigger').click()
    assert loc('#strength').input_value() == '42' and loc('#transparency').input_value() == '92'
    assert loc('.tile').nth(5).get_attribute('aria-pressed') == 'true'
    page.wait_for_function("""()=>[...document.querySelector('#atelier-scenery-control')
      .shadowRoot.querySelectorAll('.thumb')].filter(c=>c.getContext('2d').getImageData(12,12,1,1).data[3]).length===12""")
    if os.getenv('ATELIER_PREVIEW'):
        loc('#transparency').press('Home')
        loc('#transparency').press('PageUp')
        loc('#transparency').press('PageUp')
        loc('#transparency').press('PageUp')
        loc('#transparency').press('PageUp')
        loc('#transparency').press('PageUp')
        loc('#transparency').evaluate("e=>e.blur()")
        page.screenshot(path=os.environ['ATELIER_PREVIEW'])
    for i, scene in enumerate(scenes):
        loc('.tile').nth(i).click()
        page.wait_for_function("id=>localStorage.getItem('codex-atelier.scene.v1')===id", arg=scene['id'])
        assert loc('.tile[aria-pressed=true]').count() == 1
        assert q('getComputedStyle(document.querySelector("main")).backgroundImage').find(scene['url']) >= 0
        assert q('document.documentElement.style.getPropertyValue("--atelier-accent")') == scene['palette']['accent']
        for selector in ('#atelier-scene-motion', '#atelier-sidebar-motion'):
            canvas = loc(selector)
            assert canvas.count() == 1
            assert canvas.evaluate('c=>getComputedStyle(c).pointerEvents') == 'none'
            before = canvas.evaluate('c=>c.toDataURL()')
            page.wait_for_timeout(140)
            assert before != canvas.evaluate('c=>c.toDataURL()')
        print('PASS scene', i)
    for label, selector in [('侧栏动效','#atelier-sidebar-motion'),('背景动效','#atelier-scene-motion')]:
        button = page.get_by_role('switch', name=label)
        button.click()
        assert not loc(selector).is_visible()
        button.click()
        assert loc(selector).is_visible()
    loc('.modes button').last.click()
    loc('#transparency').press('ArrowLeft')
    level = loc('#transparency').input_value()
    q("""()=>{const tiles=document.querySelector('#atelier-scenery-control').shadowRoot.querySelectorAll('.tile');
      for(const i of [2,4,1,5,3,0,2,11,8,7])tiles[i].click()}""")
    page.wait_for_function("id=>localStorage.getItem('codex-atelier.scene.v1')===id",arg=scenes[7]['id'])
    page.keyboard.press('Escape')
    for _ in range(24):
        q("""()=>{const m=document.querySelector('main');m.replaceWith(m.cloneNode(true))}""")
        page.wait_for_function("document.querySelector('#atelier-scene-motion')?.atelierFrames>0")
        assert loc('#atelier-scene-motion').count()==loc('#atelier-sidebar-motion').count()==1
    q("""()=>{const d=document.createElement('dialog');document.body.append(d);d.showModal()}""")
    loc('#atelier-scene-motion').wait_for(state='detached')
    q("document.querySelector('dialog').remove()")
    loc('#atelier-scene-motion').wait_for()
    q('atelierCompanion.pause(true)')
    loc('#atelier-sidebar-motion').wait_for(state='detached')
    q('atelierCompanion.pause(false)')
    loc('#atelier-sidebar-motion').wait_for()
    page.reload()
    page.set_viewport_size({'width':640,'height':590})
    install(page)
    loc('.trigger').click()
    assert loc('.tile').nth(7).get_attribute('aria-pressed')=='true'
    assert loc('#transparency').input_value()==level
    assert q('getComputedStyle(document.querySelector("main")).backgroundSize.endsWith("cover")')
    q('atelierCompanion.dispose()')
    assert loc('[data-atelier],#atelier-scenery-control,#atelier-scene-motion,#atelier-sidebar-motion').count()==0
    assert not errors, errors
    print("PASS migration, 24 replacements, motion, dialogs, pause, reload, disposal")


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'))
        try:
            main(chromium)
        finally:
            chromium.close()
