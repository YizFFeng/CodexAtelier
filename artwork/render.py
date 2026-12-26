"""Render the second volume with Chromium's Canvas implementation."""
import base64
import hashlib
import json
import os
import uuid
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SCENES = HERE.parent/'src'/'scenes'
# name, accent, background, panel, text, muted, border
COLORS = [
    ('霓虹雨巷','AC3974','F3EEFA','FCF8FF','302346','695E80','E0D5ED'),
    ('鲸游深海','007D96','E8F6FB','F5FCFF','16344B','466F85','C4DFEB'),
    ('麦浪风车','A96019','FFF7E1','FFFDF3','423524','746144','E9DABD'),
    ('长安灯会','B13A2A','FFF0E6','FFFAF4','452426','805758','EECFC3'),
    ('环星远航','6951B4','F1F0FF','FAF9FF','272747','615D82','D9D4EE'),
    ('柠檬汽水','147C69','EAF9EE','F9FFF5','243F39','507469','C6E8DA'),
]
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'))
    page=browser.new_page(offline=True)
    page.add_script_tag(content=(HERE/'collection.js').read_text(encoding='utf8'))
    data=json.loads((SCENES/'index.json').read_text(encoding='utf8'))[:6]
    for i,(name,*palette) in enumerate(COLORS,6):
        b64=page.evaluate("""index=>{const c=document.createElement('canvas');
            c.width=2560;c.height=1440;paintCollection(c,index);
            return c.toDataURL('image/webp',.91).split(',')[1]}""",i)
        image=base64.b64decode(b64)
        assert image[8:12]==b'WEBP' and len(image)<2_000_000
        (SCENES/f'{i}.webp').write_bytes(image)
        data.append(dict(name=name,id=str(uuid.uuid5(uuid.NAMESPACE_DNS,f'atelier.scene.vol2.{i}')),
            palette=dict(zip(['accent','background','panel','text','muted','border'],['#'+v for v in palette])),
            sha256=hashlib.sha256(image).hexdigest()))
        print(i,len(image))
    (SCENES/'index.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    browser.close()
