function createSceneMotion(kind, getPrefs) {
    const canvas = document.createElement('canvas');
    canvas.id = 'atelier-scene-motion';
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none!important;z-index:-1;display:block;contain:strict';
    const c = canvas.getContext('2d');
    if (!c) return {mount(){},refresh(){},dispose(){},setKind(){}};
    const {sin,cos,PI}=Math, tau=PI*2;
    let seed=1327;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const items=Array.from({length:110},()=>[rand(),rand(),rand(),rand(),rand()*tau]);
    const sidebar=createSidebarMotion(kind,items,refresh);
    const pink=['#ff81ac','#ffb6d1','#f6789e','#ffe4ed'];
    let surface=null, width=0, height=0, timer=0, raf=0, t=3, last=0, frames=0;
    function dot(x,y,r,color,a) {
      c.fillStyle=color;c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    function spark(x,y,r,a,color='#fffdf3') {
      c.fillStyle=color;c.globalAlpha=a;
      c.beginPath();c.moveTo(x-r,y);
      c.quadraticCurveTo(x,y,x,y-r*1.55);c.quadraticCurveTo(x,y,x+r,y);
      c.quadraticCurveTo(x,y,x,y+r*1.55);c.quadraticCurveTo(x,y,x-r,y);c.fill();
    }
    function fall(isPetal) {
      for (let i=0;i<(isPetal?59:103);i++){
        const [u,v,z,q,p]=items[i];
        const h=(v+t*(.032+.045*z))%1;
        const y=h*243-9;
        const x=((u*448+18*sin(p+t*.72)+h*64+25)%448)-23;
        const a=(.64+.35*q)*(Math.abs(x-200)<90?.66:1);
        if(!isPetal){dot(x,y,.33+1.05*z,'white',a);continue;}
        const s=.5+.8*z;
        c.save();c.translate(x,y);c.rotate(.85*sin(p+t*1.8)+p+.8*t);
        c.scale(s,s*(.23+.77*Math.abs(cos(p+t*1.7))));
        c.fillStyle=pink[i%4];c.strokeStyle='#e46086';c.globalAlpha=a;c.lineWidth=.21;
        c.beginPath();c.moveTo(-2.5,0);c.bezierCurveTo(-1,-1.8,1.6,-2.2,2.4,-.38);
        c.lineTo(1.62,-.22);c.lineTo(2.4,.39);c.bezierCurveTo(1.1,1.83,-1,1.35,-2.5,0);
        c.fill();c.stroke();c.restore();
      }
    }
    function water(top,bottom,left,right,color) {
      c.lineCap='round';
      for (let i=0;i<80;i++){
        const [u,v,z,q,p]=items[i], y=top+(bottom-top)*v+.64*sin(t*1.8+p);
        const l=left(v),r=right(v);
        const x=l+(r-l)*((u+t*.033)%1);
        const w=Math.min(x-l,r-x,(1.5+6*z)*(.77+.22*sin(t*3+p)));
        if(w<=0)continue;
        const shine=.5+.5*sin(t*(1.75+q)+p);
        c.strokeStyle=i%4?color:'#fff';c.globalAlpha=.12+.76*shine*shine;
        c.lineWidth=.26+.43*q;
        c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+.7*sin(t*2+p),x+w,y);c.stroke();
        if(i%5===0&&shine>.76)spark(x,y,1.65*(shine-.76)*4,(shine-.76)*4);
      }
      for(let i=0;i<5;i++){
        const v=.24+i*.14,phase=(t*.42+i*.36)%1;
        const x=left(v)+(right(v)-left(v))*(.15+items[i][1]*.7);
        c.strokeStyle=color;c.lineWidth=.45;c.globalAlpha=.76*(1-phase);
        c.beginPath();c.ellipse(x,top+v*(bottom-top),.2+10*phase,.15+1.65*phase,0,0,tau);c.stroke();
      }
    }
    function birds(ink){
      for(let i=0;i<5;i++){
        const x=(t*8+84)%485-38-i*7;
        const y=46+7*sin(t*.52+i*.28)+Math.abs(2-i)*3;
        const w=2.4+.42*(i%3), flap=sin(t*5.4+i*.6)*1.8;
        c.strokeStyle=ink;c.globalAlpha=.7;c.lineWidth=.45;
        c.beginPath();c.moveTo(x-w,y+flap);
        c.quadraticCurveTo(x-1,y-1,x,y+.5);c.quadraticCurveTo(x+1,y-1,x+w,y+flap);c.stroke();
      }
    }
    function lights(night) {
      for(let i=0;i<53;i++){
        const [u,v,z,q,p]=items[i];
        const x=night?u*400:u*400+6*sin(t*.72+p);
        const y=night?v*84:80+v*143+8*cos(t*.62+p);
        const glow=.52+.48*sin(t*(1.3+z)+p);
        const color=night?'#fff1cf':'#fff998';
        dot(x,y,(night?1.9:3.3)*q+.7,color,.21*glow);
        dot(x,y,.46+.7*q,color,glow);
        if(i%3===0)spark(x,y,2*glow,glow);
      }
      if(night){
        const a=(t+1)%6;
        if(a<1.65){
          const x=343-108*a,y=4+46*a;
          const g=c.createLinearGradient(x,y,x+49,y-21);
          g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
          c.globalAlpha=sin(PI*a/1.65);c.strokeStyle=g;c.lineWidth=.72;
          c.beginPath();c.moveTo(x,y);c.lineTo(x+49,y-21);c.stroke();
          spark(x,y,1.95,c.globalAlpha);
        }
      } else {
        for(let i=0;i<15;i++){
          const [u,v,z,,p]=items[i],h=(v+t*.038)%1;
          const x=400*u+10*sin(p+t*1.28),y=h*232;
          c.fillStyle=i%2?'#8db046':'#cbd95d';c.globalAlpha=.73;
          c.beginPath();c.ellipse(x,y,1.5+z,.38+.49*Math.abs(sin(t+p)),t+p,0,tau);c.fill();
        }
      }
    }
    function draw(now) {
      raf=0;
      if (!surface || !surface.isConnected || document.hidden) return;
      if(last)t+=Math.min(.1,(now-last)/1000);
      last=now;
      sidebar.draw(t);
      if(canvas.style.display!=='none' && getPrefs().motion)drawScene();
      timer=setTimeout(()=>{timer=0;raf=requestAnimationFrame(draw);},36);
    }
    function drawScene(){
      const fit=getPrefs().fit;
      const scale=(fit==='contain'?Math.min:Math.max)(width/400,height/225);
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,width,height);
      c.save(); c.setTransform(scale,0,0,scale,(width-scale*400)*.5,(height-scale*225)*.5);
      c.beginPath();c.rect(0,0,400,225);c.clip();
      switch(kind){
        case 0: water(158,186,()=>43,v=>201-61*v,'#fff3cd');fall(false);break;
        case 1: water(147,218,v=>10+115*v,v=>210+108*Math.min(1,v*2)-112*Math.max(0,v-.5),'#d8ffff');birds('#144869');break;
        case 2: lights(false);break;
        case 3: water(154,217,v=>81+90*v,v=>156+110*Math.min(1,v*2)-61*Math.max(0,v-.55),'#ffe4f3');lights(true);break;
        case 4: water(168,224,()=>4,()=>362,'#f8ffff');birds('#33414a');break;
        case 5: water(161,213,v=>70+67*v,v=>332-101*v,'#fff1cf');fall(true);break;
        default:
          if(getPrefs().motion)travel(c,kind,t,items,400,225,false,1);
          else if(kind===8)rotor(c,0);
      }
      c.restore();
      frames++;
    }
    Object.defineProperty(canvas,'atelierFrames',{get:()=>frames});
    function refresh(){
      clearTimeout(timer); cancelAnimationFrame(raf); timer=raf=last=0;
      const pref=getPrefs();
      const run=surface && width && height && !document.hidden && pref.motion && pref.transparency<100;
      const still=surface && width && height && !document.hidden && !pref.motion && kind===8 && pref.transparency<100;
      canvas.style.display=run||still?'block':'none';
      canvas.style.opacity=String(still?1-pref.transparency/100:pref.strength/100);
      if(still)drawScene();
      const sideRun=sidebar.sync(pref);
      if(surface && (run||sideRun))raf=requestAnimationFrame(draw);
    }
    function resize(w,h) {
      const scale=Math.min(1,Math.sqrt(1250000/Math.max(1,w*h)));
      width=canvas.width=Math.round(w*scale);
      height=canvas.height=Math.round(h*scale);
      refresh();
    }
    const ro=new ResizeObserver(entries=>{
      for(const entry of entries)if(entry.target===surface)resize(entry.contentRect.width,entry.contentRect.height);
    });
    function mount(next) {
      sidebar.mount(!!next);
      if(surface===next && (!surface || canvas.parentNode===next)){
        if(surface && !timer && !raf && !document.hidden && (canvas.style.display!=='none'||sidebar.sync(getPrefs()))) refresh();
        return;
      }
      ro.disconnect();
      if(surface) surface.removeAttribute('data-atelier-motion');
      canvas.remove(); surface=next;
      if(!surface){ refresh();return; }
      for(const old of surface.querySelectorAll(':scope > #atelier-scene-motion'))old.remove();
      surface.setAttribute('data-atelier-motion',getComputedStyle(surface).position==='static'?'relative':'active');
      surface.prepend(canvas);
      ro.observe(surface);
      resize(surface.clientWidth,surface.clientHeight);
    }
    document.addEventListener('visibilitychange',refresh);
    return {mount,refresh,setKind(i){kind=i;sidebar.setKind(i);},dispose(){
      document.removeEventListener('visibilitychange',refresh);
      mount(null);ro.disconnect();clearTimeout(timer);cancelAnimationFrame(raf);
    }};
  }

// Codex Atelier. Put the art on the main surface itself so that opaque
  // ancestors can't mask it. Reuse the theme's single verified image blob.
