"""Export a self-contained animated scene sheet, using the production motion code."""
from pathlib import Path
import json,base64
root=Path(__file__).resolve().parents[1]
scenes=root/'src/scenes'
data=json.loads((scenes/'index.json').read_text(encoding='utf8'))
html="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Codex Atelier · 第二辑</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f5f0;color:#24212b;font:15px "Segoe UI","Microsoft YaHei UI",sans-serif}
main{max-width:1580px;margin:auto;padding:3vw 4vw}
header,footer{display:flex;align-items:center;justify-content:space-between}
header{margin-bottom:2em}h1{font:600 clamp(24px,3vw,46px) Georgia;margin:0}
small,em{font:600 13px Consolas;letter-spacing:2px;color:#7a675a}h1 small{display:block;margin:10px 0 0}
section{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
button{font:inherit;cursor:pointer;border:0;color:inherit}
article{background:white;border-radius:16px;overflow:hidden;box-shadow:0 3px 14px #38251d10}
footer{padding:15px;font-weight:600;font-size:16px}
footer small{font:13px "Microsoft YaHei UI",sans-serif;letter-spacing:0}
canvas{display:block;width:100%;background-size:100% 100%}
em{margin-right:8px}
button.frame{width:100%;display:block;padding:0;cursor:zoom-in}
#pause{border-radius:40px;background:#292534;color:white;padding:10px 22px}
dialog{padding:0;width:min(94vw,152vh);border:none;border-radius:20px;overflow:hidden}dialog::backdrop{background:#161122c9}
dialog .frame{cursor:zoom-out}
dialog footer small{font-size:0}dialog footer small:after{content:"单击收起";font-size:14px}
@media(max-width:1080px){section{grid-template-columns:1fr 1fr}}@media(max-width:670px){section{grid-template-columns:1fr}header{margin:1em 0 2em}}
</style><main><header><h1>Codex Atelier<small>VOL. 02　 /　 风景新作</small></h1><button id="pause">暂停动画</button></header>
<section>"""
for i,name in enumerate(['斜雨 · 霓虹倒影','鱼群 · 上升气泡','旋转风车 · 飞蝶','天灯 · 烟花','飞船 · 星尘','气泡 · 柠檬片'],6):
    image=base64.b64encode((scenes/f'{i}.webp').read_bytes()).decode()
    html+=f"""<article><button class="frame" aria-label="放大或收起{data[i]['name']}"><canvas width="1280" height="720" style="background-image:url(data:image/webp;base64,{image})"></canvas></button>
    <footer><span><em>{i+1:02d}</em>{data[i]['name']}</span><small>{name}</small></footer></article>"""
html+='</section></main><dialog></dialog><script>\n'+(root/'src/ui/travel.js').read_text(encoding='utf8')+"""
const dialog=document.querySelector('dialog'),pause=document.getElementById('pause');
const cards=[...document.querySelectorAll('article')],marker=document.createComment('position');
let seed=124,t=3.2,last=0,paused=false;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const items=Array.from({length:110},()=>[rand(),rand(),rand(),rand(),rand()*6.28]);
cards.forEach(card=>card.querySelector('button').onclick=()=>{
 if(dialog.open)return dialog.close();
 card.before(marker);dialog.append(card);dialog.showModal();
});
dialog.onclose=()=>marker.replaceWith(dialog.firstElementChild);
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'继续动画':'暂停动画'};
function animate(now){
 if(!paused && !document.hidden){
  if(last)t+=Math.min(.08,(now-last)/1000);
  cards.forEach((card,i)=>{
   if(dialog.open&&card.parentNode!==dialog)return;
   const cv=card.querySelector('canvas'),c=cv.getContext('2d');
   c.setTransform(3.2,0,0,3.2,0,0);c.clearRect(0,0,400,225);
   travel(c,i+6,t,items,400,225,false,1);
  });
 }
 last=now;
 setTimeout(()=>requestAnimationFrame(animate),paused?160:32);
}
requestAnimationFrame(animate);
</script></html>"""
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'Atelier-Vol2.html').write_text(html,encoding='utf8')
