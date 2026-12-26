"""Offline render of the new six scenes with live effects at a fixed instant."""
import base64, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
scenes=root/'src/scenes'
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'))
    pg=b.new_page(viewport={'width':1440,'height':1416},offline=True)
    pg.set_content("""<meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0;background:#f7f5f0;color:#25242d;font:20px 'Microsoft YaHei UI',sans-serif;padding:32px 48px}
    header,footer{display:flex;align-items:baseline;justify-content:space-between}
    header{margin-bottom:26px}header b{font:600 32px Georgia}header small,em{font:600 15px Consolas;letter-spacing:2px;color:#75695e}
    main{display:grid;grid-template-columns:1fr 1fr;gap:22px 24px}
    article{background:white;border-radius:20px;overflow:hidden;box-shadow:0 2px 6px #38251d14}
    footer{padding:14px 20px 17px;align-items:center}
    canvas{display:block;width:100%;background-size:100% 100%}em{margin-right:14px}
    aside{color:#776960;font-size:16px}</style><header><b>Codex Atelier</b><small>VOL. 02　 /　 06 NEW SCENES</small></header><main></main>""")
    js=(root/'src/ui/travel.js')
    if js.exists():pg.add_script_tag(content=js.read_text(encoding='utf8'))
    for n,info in enumerate(json.loads((scenes/'index.json').read_text(encoding='utf8'))[6:],6):
        pg.evaluate("""([n,name,picture,description])=>{
          const el=document.createElement('article');
          el.innerHTML='<canvas width=1320 height=743></canvas><footer><b><em>'+String(n+1).padStart(2,'0')+'</em>'+name+'</b><aside>'+description+'</aside></footer>';
          document.querySelector('main').append(el);
          const cv=el.firstChild;cv.style.backgroundImage='url(data:image/webp;base64,'+picture+')';
          if(typeof travel==='function'){
            const c=cv.getContext('2d');c.scale(3.3,3.3);
            let seed=124;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
            const particles=Array.from({length:110},()=>[rand(),rand(),rand(),rand(),rand()*6.28]);
            travel(c,n,3.2,particles,400,225,false,1);
          }
        }""",[n,info['name'],base64.b64encode((scenes/f'{n}.webp').read_bytes()).decode(),['斜雨 · 霓虹倒影','鱼群 · 上升气泡','旋转风车 · 飞蝶','天灯 · 烟花','飞船 · 星尘','气泡 · 柠檬片'][n-6]])
    pg.wait_for_timeout(350)
    pg.screenshot(path=str(root/'docs/volume-2.png'),full_page=True)
    b.close()
