function createSidebarMotion(kind, items, refresh) {
    const panel=document.createElement('canvas');
    panel.id='atelier-sidebar-motion';
    panel.setAttribute('aria-hidden','true');
    panel.style.cssText='position:absolute!important;inset:0!important;width:100%!important;height:100%!important;pointer-events:none!important;user-select:none!important;background:transparent!important;z-index:2;contain:strict;';
    const ctx=panel.getContext('2d');
    const {sin,cos,PI}=Math;
    let bar=null,w=0,h=0,active=false,frames=0,seen=true;
    Object.defineProperty(panel,'atelierFrames',{get:()=>frames});
    const resize=new ResizeObserver(entries=>{
      for(const {target,contentRect:r} of entries)if(target===bar)size(r.width,r.height);
    });
    const visibility=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.target===bar && entry.isIntersecting!==seen){
        seen=entry.isIntersecting; refresh();
      }
    });
    function size(x,y){
      w=Math.round(x); h=Math.round(y);
      const d=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(540000/Math.max(1,w*h)));
      panel.width=Math.round(w*d);panel.height=Math.round(h*d);
      if(ctx&&w&&h)ctx.setTransform(panel.width/w,0,0,panel.height/h,0,0);
      refresh();
    }
    function mount(enabled) {
      const target=enabled?queryActiveElements('aside.app-shell-left-panel,aside:has([data-sidebar-navigation-root])')[0]:null;
      if(bar===(target||null) && (!bar||panel.parentNode===bar))return;
      resize.disconnect();visibility.disconnect();panel.remove();
      if(bar)bar.removeAttribute('data-atelier-rail');
      bar=target||null;seen=true;
      if(!bar){size(0,0);return;}
      for(const stale of bar.querySelectorAll(':scope > #atelier-sidebar-motion'))stale.remove();
      if(getComputedStyle(bar).position==='static')bar.setAttribute('data-atelier-rail','relative');
      bar.append(panel);resize.observe(bar);visibility.observe(bar);
      size(bar.clientWidth,bar.clientHeight);
    }
    function sync(prefs) {
      active=!!(ctx && bar && seen && w>42 && h>64 && !document.hidden && prefs.sidebar);
      panel.style.display=active?'block':'none';
      panel.style.opacity=String(prefs.strength/100);
      return active;
    }
    function star(x,y,r,color,a){
      ctx.globalAlpha=a;ctx.fillStyle=color;ctx.beginPath();
      ctx.moveTo(x-r,y);
      ctx.quadraticCurveTo(x,y,x,y-1.45*r);ctx.quadraticCurveTo(x,y,x+r,y);
      ctx.quadraticCurveTo(x,y,x,y+1.45*r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill();
    }
    function draw(t){
      if(!active || !panel.isConnected)return;
      ctx.clearRect(0,0,w,h);ctx.lineCap='round';
      if(kind>=6){
        travel(ctx,kind,t,items,w,h,true,1);
        frames++;
        return;
      }
      const density=Math.min(1.55,Math.max(.48,w*h/255000));
      const count=Math.round([43,18,26,27,18,24][kind]*density);
      const tint=['#80accb','#4db3dc','#8aaa45','#a586e1','#7893a6','#ec779c'][kind];
      for(let i=0;i<count;i++){
        const [u,v,z,q,p]=items[i];
        const phase=(v+t*(25+35*z)/(h+50))%1;
        const wind=(u*(w+64)+24*sin(t*.88+p)+phase*46+32)%(w+64)-32;
        const x=kind===3?u*w:wind, y=kind===3?v*h:phase*(h+50)-25;
        const edge=.54+.46*Math.pow(Math.abs(2*x/w-1),2);
        const pulse=.5+.5*sin(t*(1.46+q)+p);
        if(kind===5 || (kind===2 && i%3===0)){
          ctx.save();ctx.translate(x,y);ctx.rotate(.8*sin(p+t*1.8)+p+.8*t);
          const s=2.1+z*1.75;ctx.scale(s,s*(.34+.66*Math.abs(cos(p+t*1.7))));
          ctx.strokeStyle=kind===5?'#df648d':'#669352';ctx.lineWidth=.24;
          ctx.fillStyle=kind===5?['#ff85a8','#ffbad6','#ffcad7','#ff90b7'][i%4]:'#99c665';
          ctx.globalAlpha=edge*(.68+.28*q);
          ctx.beginPath();ctx.moveTo(-2.5,0);
          ctx.bezierCurveTo(-1,-1.8,1.6,-2.2,2.4,-.38);
          if(kind===5)ctx.lineTo(1.52,-.18);
          ctx.lineTo(2.4,.39);ctx.bezierCurveTo(1.1,1.83,-1,1.35,-2.5,0);
          ctx.fill();ctx.stroke();ctx.restore();
        }else if(kind===0){
          if(i%4===0)star(x,y,3+z*3,tint,edge*.85);
          else{
            ctx.globalAlpha=edge*.68;ctx.fillStyle='#aed8f1';ctx.strokeStyle='#70a9cc';ctx.lineWidth=.7;
            ctx.beginPath();ctx.arc(x,y,1.3+z*2.1,0,2*PI);ctx.fill();ctx.stroke();
          }
        }else if(kind===2){
          const fx=u*w+9*sin(t*.85+p),fy=v*h+18*cos(t*.74+p);
          ctx.fillStyle='#e1c432';ctx.globalAlpha=.19*pulse;
          ctx.beginPath();ctx.arc(fx,fy,6+z*3,0,2*PI);ctx.fill();
          star(fx,fy,3+2*z,'#bfaa19',.18+.59*pulse);
        }else if(kind===3){
          star(x,y,1.8+z*4.2,tint,edge*(.19+.74*pulse));
          star(x,y,1+z*1.95,'#ffe2aa',pulse*.95);
        }else{
          const fx=u*w+10*sin(t*.75+p),fy=v*h;
          ctx.strokeStyle=tint;ctx.globalAlpha=.16+.32*pulse;ctx.lineWidth=.9+q;
          ctx.beginPath();ctx.ellipse(fx,fy,5+13*pulse,1+1.7*pulse,0,.1,PI*.95);ctx.stroke();
          if(i%2)star(fx+4,fy-2,1.7+3*pulse,tint,pulse*.65);
        }
      }
      if(kind===3){
        const a=(t+1)%6;
        if(a<1.65){
          const x=w+8-(w+80)*a/1.65,y=h*(.05+.56*(Math.floor((t+1)/6)*.618%1))+a*80;
          const g=ctx.createLinearGradient(x,y,x+58,y-27);
          g.addColorStop(0,'#a87ada');g.addColorStop(1,'#d6a7ff00');
          ctx.globalAlpha=.74*sin(PI*a/1.65);ctx.strokeStyle=g;ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+58,y-27);ctx.stroke();
          star(x,y,5,'#b983ec',ctx.globalAlpha);
        }
      }
      if(kind===1||kind===4){
        const x=(t*31+84)%(w+100)-26;
        for(let j=0;j<4;j++){
          const bx=x-j*14,by=h*(.24+.12*sin(t*.28))+7*sin(t*.7+j*.82);
          const flap=3*sin(t*5.4+j*.6);
          ctx.globalAlpha=.58;ctx.strokeStyle=kind===1?'#3a96b9':'#415b6b';ctx.lineWidth=1.35;
          ctx.beginPath();ctx.moveTo(bx-6,by+flap);ctx.quadraticCurveTo(bx-2,by-2,bx,by+2);
          ctx.quadraticCurveTo(bx+2,by-2,bx+6,by+flap);ctx.stroke();
        }
      }
      frames++;
    }
    return {mount,sync,draw,setKind(i){kind=i;}};
  }

// Draw into the main panel's own stacking context. Coordinates follow the
  // original 16:9 illustration, including the letterbox / crop offset.
