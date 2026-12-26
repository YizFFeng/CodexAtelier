// The second collection shares the host clock. All paths use panel-local coordinates.
function rotor(c,t){
  c.save();c.translate(289,75);c.rotate(t*.48+.62);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    c.fillStyle='#fff7d9';c.strokeStyle='#995537';c.lineWidth=.85;
    c.beginPath();c.moveTo(-.5,-8);c.lineTo(6,-15);c.lineTo(9,-55);c.lineTo(-.5,-55);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(-1,2);c.lineTo(-1,-57);c.lineWidth=1.9;c.stroke();
    c.lineWidth=.48;for(let j=20;j<55;j+=5){c.beginPath();c.moveTo(0,-j);c.lineTo(6+(j-15)*.07,-j);c.stroke()}
  }
  for(const [rad,col] of [[5,'#823d29'],[3,'#ffc24c']]){
    c.fillStyle=col;c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.fill();
  }
  c.restore();
}
function travel(c,kind,t,items,w,h,rail,visibility){
  c.save();
  const {sin,cos,PI}=Math, tau=PI*2;
  c.lineCap='round';c.lineJoin='round';
  const p=rail?2.35:1;
  const n=(a,b)=>rail?b:a;
  const opacity=rail?.7:1;
  function line(x,y,u,v,col,size,a){
    c.strokeStyle=col;c.lineWidth=size;c.globalAlpha=a*opacity;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function dot(x,y,r,col,a,stroke=false){
    c.beginPath();c.arc(x,y,r,0,tau);c.globalAlpha=a*opacity;
    if(stroke){c.lineWidth=.44*p;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function shine(x,y,size,col,a){
    c.beginPath();c.moveTo(x-size,y);c.quadraticCurveTo(x,y,x,y-1.5*size);
    c.quadraticCurveTo(x,y,x+size,y);c.quadraticCurveTo(x,y,x,y+1.5*size);
    c.quadraticCurveTo(x,y,x-size,y);c.fillStyle=col;c.globalAlpha=a*opacity;c.fill();
  }
  function bubble(x,y,s,col){
    dot(x,y,s,col,.5,true);dot(x-s*.35,y-s*.44,s*.22,'#ffffff',.96);
  }
  if(kind===6){
    for(let i=0;i<n(98,40);i++){
      const [u,v,z,q]=items[i];
      const y=(v+t*(.57+.34*z))%1*(h+52)-26,x=(u*w+w-y*.26)%w;
      const len=(3+9*z)*p;
      line(x,y,x-.26*len,y+len,rail?i%2?'#697ad5':'#db65ac':i%3?'#a0f6ff':'#ffc5f6',(.23+.29*q)*p,.32+.56*z);
    }
    for(let i=0;i<n(23,6);i++){
      const [u,v,z,q]=items[i],age=(t*.91+v)%1;
      const x=w*u,y=h*(.68+.31*z);
      c.beginPath();c.ellipse(x,y,(.2+age*8)*p,(.15+age*1.4)*p,0,0,tau);
      c.strokeStyle=i%2?'#fa5ab3':'#3ce1f5';c.lineWidth=.55*p;c.globalAlpha=.87*(1-age);c.stroke();
    }
  }
  if(kind===7){
    for(let i=0;i<n(33,16);i++){
      const [u,v,z,,ph]=items[i];
      bubble(u*w+sin(t*1.7+ph)*3*p,h*(1-(v+t*(.04+z*.07))%1),(.7+z*1.85)*p,rail?'#1683ae':'#6ddfec');
    }
    for(let i=0;i<n(16,7);i++){
      const [u,v,z,,ph]=items[i];
      let x=((t*17+u*91)%(w+115))-40, y=h*(rail?.52:.73)+(v-.5)*42*p+sin(t*1.3+ph)*5*p;
      c.save();c.translate(x,y);c.scale(p*(.6+.8*z),p*(.6+.8*z));
      c.fillStyle=i%4?(rail?'#158ba6':'#4abed0'):'#ffa759';c.globalAlpha=opacity*.92;
      c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(0,-3.6,4,0);c.quadraticCurveTo(1,3.6,-3,0);
      c.lineTo(-5.7,-1.7*cos(t*6+ph));c.lineTo(-5.7,1.7*cos(t*6+ph));c.fill();
      dot(2,-.22,.36,'#15394a',.9);c.restore();
    }
  }
  if(kind===8){
    if(!rail){c.save();c.globalAlpha=visibility;rotor(c,t);c.restore()}
    for(let i=0;i<n(32,15);i++){
      const [u,v,z,q,ph]=items[i];
      const x=(u*w+t*(9+z*11)*p)%(w+30)-15,y=h*(rail?v:.48+.51*v)+sin(t*1.64+ph)*6*p;
      if(i%3){line(x,y,x+2.9*p,y-1.6*p,'#ec9e22',.64*p,.8);continue}
      c.save();c.translate(x,y);c.rotate(.5*sin(t*1.8+ph));
      c.globalAlpha=.86*opacity;
      for(let d of [-1,1]){
        const a=Math.abs(cos(6*t+ph))*.78+.28;
        c.beginPath();c.ellipse(d*1.42*a*p,-p,1.6*a*p,2.55*p,d*.46,0,tau);
        c.fillStyle=i%2?'#ff7453':'#f9b02d';c.fill();c.lineWidth=.32*p;c.strokeStyle='#a9502e';c.stroke();
      }
      line(0,-p,0,1.8*p,'#693624',.58*p,.92);c.restore();
    }
  }
  if(kind===9){
    for(let i=0;i<n(18,11);i++){
      const [u,v,z,q,ph]=items[i],rise=(v+t*(.031+.03*z))%1;
      const x=(rail?u:.15+u*.7)*w+sin(t*.85+ph)*6*p,y=(1-rise)*h*(rail?1:.72);
      const s=(.32+q*.66)*p, a=Math.min(1,8*rise,8*(1-rise));
      c.save();c.translate(x,y);c.rotate(sin(t+ph)*.13);c.scale(s,s);
      dot(0,0,9,'#ffab21',.21*a);
      c.globalAlpha=opacity*a;c.fillStyle='#f04329';c.beginPath();c.roundRect(-4.5,-6,9,11,2);c.fill();
      c.fillStyle='#ffa027';c.fillRect(-3,-4,6,8);dot(0,3,2.1,'#fffbc4',a);c.restore();
    }
    for(let i=0;i<2;i++){
      const phase=((t+2.5*i)%5)/2.2;
      if(phase>=1)continue;
      const x=w*(i?.72:.21),y=h*(rail?i?.7:.29:i?.2:.32);
      for(let j=0;j<22;j++){
        const a=j*tau/22,dist=(1-(1-phase)**3)*(j%2?21:32)*p;
        const dx=cos(a)*dist,dy=sin(a)*dist;
        line(x+dx*.74,y+dy*.74+phase*phase*10*p,x+dx,y+dy+phase*phase*10*p,rail?'#dc6d37':j%2?'#ff9c41':'#fffaba',.7*p,(1-phase)*.94);
      }
    }
  }
  if(kind===10){
    for(let i=0;i<n(39,24);i++){
      const [u,v,z,,ph]=items[i],a=.5+.5*sin(t*(1.4+z)+ph);
      shine(u*w,v*h*(rail?1:.84),(.68+1.8*z)*p,rail?'#8260be':i%2?'#83ddfa':'#ffe0a5',.15+.85*a);
    }
    const k=(t*.064+.015)%1, x=k*(w+135)-54,y=h*(.65-.51*k)+10*sin(t*.6);
    c.save();c.translate(x,y);c.rotate(-.49);c.scale(p,p);
    const g=c.createLinearGradient(-35,0,0,0);g.addColorStop(0,'#8c78f500');g.addColorStop(1,'#63caff');
    line(-35,0,0,0,g,2.5,.9);
    c.globalAlpha=opacity;c.fillStyle='#fe825f';c.fill(new Path2D('M-1 0L-5 -5L4 -2V2L-5 5Z'));
    c.fillStyle='#fff2ce';c.fill(new Path2D('M-2 -2Q6 -4 10 0Q6 4 -2 2Z'));
    dot(4,0,1.42,'#62589d',1);dot(-4,0,1+Math.abs(sin(t*10)),'#ffb331',1);c.restore();
  }
  if(kind===11){
    for(let i=0;i<n(37,19);i++){
      const [u,v,z,q,ph]=items[i],k=(v+t*(.039+.081*z))%1;
      const x=(rail?u:i%2?u:.621+.133*u)*w+sin(t*1.88+ph)*3*p;
      const y=(1-k)*(rail||i%2?h:.75*h)+9*p;
      if(i%7===0){
        c.save();c.translate(x,y);c.rotate(t*.8+ph);c.scale(p,p*.89);
        dot(0,0,5.3,'#f79b17',.9);dot(0,0,4.5,'#ffda33',1);
        for(let j=0;j<8;j++)line(0,0,cos(j*PI/4)*4.5,sin(j*PI/4)*4.5,'#ffffda',.55,.94);
        c.restore();
      }else if(i%4===0)shine(x,y,2.75*p,'#eaae1b',.54+.35*sin(t*2+ph));
      else bubble(x,y,(1+z*2.6)*p,'#1caba6');
    }
  }
  c.restore();
}
