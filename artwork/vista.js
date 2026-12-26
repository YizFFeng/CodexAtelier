const Vista=(()=>{
const palettes=[
 ['#eda476','#ffcc8a','#ffe5b6','#fff1cb','#efb084','#c78164','#905753','#613c41','#403343','#fff5d7','#ffe3a8'],
 ['#378dda','#87d3ff','#c9efff','#fffbdd','#99c1dc','#5899c7','#3a77a3','#25577f','#173e64','#fffbef','#dbf5ff'],
 ['#609784','#b7d6a7','#f3e9b0','#fffaac','#b2bf8a','#729777','#396f62','#214f47','#103b37','#ffe8a9','#fcf3bc'],
 ['#534689','#aa89d3','#f4b9ce','#ffe6bd','#ad8ac2','#80649f','#594a87','#423765','#241e49','#fff0d6','#fde1f1'],
 ['#a1b6c0','#dfe5e4','#fbf9ed','#f4f2e3','#b1bbc1','#8296a4','#506776','#364c5b','#243444','#f9f7e8','#fff5ec'],
 ['#ee999f','#f9c2c2','#ffe6da','#fff1be','#dca1a7','#b47d94','#8a5875','#633c57','#43283f','#fff1d8','#ffd6cc']
];
const tau=Math.PI*2;
function rand(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function paint(canvas,i,focus=.5,width=0,height=0){
 const c=canvas.getContext('2d',{alpha:false}),d=Math.min(2.25,window.devicePixelRatio*1.3);
 let w=width||Math.max(1,Math.round(canvas.clientWidth*d)),h=height||Math.max(1,Math.round(canvas.clientHeight*d));
 if(!width&&canvas.dataset.drawn===[i,w,h,focus].join())return;
 canvas.width=w;canvas.height=h;canvas.dataset.drawn=[i,w,h,focus].join();
 let W=540*w/h,center=W*focus,L=-center,R=W-center;
 c.setTransform(h/540,0,0,h/540,center*h/540,0);
 const p=palettes[i],r=rand(1987+i),ran=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 function grad(y,z,...colors){let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,k)=>g.addColorStop(k/(colors.length-1),v));return g}
 function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 function circle(x,y,rx,col,ry=rx,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=col;c.fill()}
 function shape(a,col){c.beginPath();c.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);c.closePath();c.fillStyle=col;c.fill()}
 function line(a,col,weight=1){c.beginPath();c.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);c.strokeStyle=col;c.lineWidth=weight;c.stroke()}
 function glow(x,y,size,col,scale=1){
  c.save();c.translate(x,y);c.scale(1,scale);
  let g=c.createRadialGradient(0,0,0,0,0,size);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(-size,-size,2*size,2*size,g);c.restore();
 }
 function cloud(x,y,size,col){
  c.save();c.translate(x,y);c.scale(size,size);
  c.beginPath();c.moveTo(-175,0);c.bezierCurveTo(-151,-5,-137,-9,-110,-8);
  for(let [a,b,t] of [[-95,-6,14],[-66,-14,22],[-41,-28,18],[-13,-34,25],[18,-42,32],[60,-24,26],[93,-12,19],[118,-4,14]]){
    c.arc(a,b,t,Math.PI,2*Math.PI);
  }
  c.quadraticCurveTo(155,-10,187,1);c.lineTo(70,4);c.lineTo(-45,2);c.closePath();c.fillStyle=col;c.fill();
  rect(-135,9,101,2,col);rect(101,7,100,1.5,col);c.restore();
 }
 function pine(x,y,H,col,snow=false){
  const b=H*ran(.13,.23);
  shape([x-H*.017,y,x,y-H,x+H*.018,y],col);
  for(let q=0;q<9;q++){
    let Y=y-H+H*(q*.092),a=b*(q+3)/11,k=H*ran(.125,.21),bl=a*ran(.73,1.17),br=a*ran(.78,1.25);
    shape([x,Y-4,x+br*.67,Y+k*.57,x+br*.48,Y+k*.51,x+br,Y+k,x+.3*a,Y+k*.82,x+.15*a,Y+k*.94,x-.5*a,Y+k*.84,x-bl,Y+k*1.02,x-.41*a,Y+k*.57,x-bl*.7,Y+k*.66],col);
    if(snow)shape([x,Y,x+br*.94,Y+k*.98,x+br*.27,Y+k*.68,x,Y+k*.73,x-bl*.85,Y+k*.92],q<3?'#ffefe1':'#ffe5d3d0');
  }
 }
 function ridge(layer,y,amp,col,trees=0,peaks=0){
   let pts=[],q=rand(i*104+layer*367+218);
   function height(x){return y+Math.sin(x*.007+layer*2.3)*amp*.53+Math.sin(x*.015+layer*18)*amp*.23+Math.sin(x*.044+layer*17)*amp*.075+Math.sin(x*.12)*amp*.03+Math.sin(x*.0021-layer)*amp*.32-Math.abs(x)*peaks}
   for(let x=L-20;x<=R+30;x+=5){let yy=height(x)+q()*amp*.05;pts.push(x,yy);if(trees)pine(x,yy+4,trees*(.1+q()),col)}
   shape([...pts,R+30,570,L-20,570],col);return height;
 }
 function mountain(x,y,height,w,col,cap){
   let pts=[],snow=[],q=rand(701);
   for(let v=-1;v<=1.001;v+=.02){
     let yy=y-height+height*(Math.pow(Math.abs(v),.84)+q()*.04+Math.sin(v*17)*.016);
     pts.push(x+v*w,yy);
     if(Math.abs(v)<.32)snow.push(x+v*w,yy)
   }
   shape([...pts,x+w,y+110,x-w,y+110],col);
   if(cap){
    shape([...snow,x+w*.17,y-height*.72,x+w*.16,y-height*.59,x+w*.038,y-height*.80,x-w*.008,y-height*.61,x-w*.06,y-height*.75,x-w*.31,y-height*.51,x-w*.16,y-height*.70],cap)
   }
 }
 function birds(x,y,n,scale=1){
   for(let k=0;k<n;k++){
     const a=x+k*32*scale,b=y+Math.sin(k*2.5)*15*scale-k*8,s=ran(4,11)*scale;
     c.beginPath();c.moveTo(a-s,b-s*.48);c.quadraticCurveTo(a-s*.32,b-.4*s,a,b);c.quadraticCurveTo(a+.25*s,b-.67*s,a+s,b-.75*s);c.lineWidth=s*.16;c.strokeStyle=p[8];c.stroke();
   }
 }
 function stars(n){for(let j=0;j<n;j++){
   let x=ran(L,R),y=ran(0,230),a=r()**5*2+.45;
   circle(x,y,a,'#fff9dbdb');if(a>2.27){glow(x,y,14,'#ffe5bda1');line([x-a*2.5,y,x+a*2.5,y],'#fff3e5',.9);line([x,y-a*3.5,x,y+a*3.5],'#fff3e5',1)}
 }}
 function lake(y,bright){
   rect(L,y,W,550-y,grad(y,540,...bright));
   for(let k=0;k<450;k++){
     const x=ran(L,R),a=ran(y+1,540);
     rect(x,a,ran(5,100),ran(.4,2.4),pick(['#ffffff4a',p[6]+'30',p[7]+'16']))
   }
   for(let j=0;j<89;j++){let py=ran(y,520);rect(sunX+ran(-1,1)*(20+(py-y)*.6)-10,py,ran(4,53),ran(.6,3),p[9]+'be')}
 }
 function cabin(x,y,scale,snow){
   c.save();c.translate(x,y);c.scale(scale,scale);
   const dark=p[8],roof=p[7],wood=snow?'#b25c3c':'#a65e32';
   shape([-88,0,-88,-66,-16,-138,60,-119,94,-63,94,0],wood);
   rect(19,-69,75,69,roof);
   for(let j=-64;j<0;j+=7)line([-88,j,18,j],dark+'80',1.8);
   rect(48,-140,15,50,roof);rect(45,-143,21,5,dark);
   shape([-36,-146,62,-142,113,-63,20,-58],dark);
   if(snow)shape([-36,-151,65,-146,117,-64,85,-69,76,-64,36,-66,22,-61],p[9]);
   else for(let a=0;a<9;a++)line([-30+a*11,-142,22+a*10,-66],p[6],2);
   shape([-107,-60,-36,-152,35,-57,15,-58,-36,-123,-89,-55],dark);
   line([-107,-60,-36,-152,35,-57],snow?p[9]:'#e6b872',7);
   for(let [xx,yy,a,b] of [[-76,-51,30,30],[-48,-101,23,25],[42,-50,29,31],[-27,-56,28,56]]){
     rect(xx-4,yy-4,a+8,b+5,dark);rect(xx,yy,a,b,'#ffd06b');rect(xx+a*.46,yy,2,b,dark);rect(xx,yy+b*.47,a,2,dark);glow(xx+a*.5,yy+b*.43,a*1.38,'#ffbc477d')
   }
   c.restore()
 }
 function blossom(x,y,rad,col){
   const ang=ran(-1,1);
   for(let q=0;q<5;q++){
      let a=q*tau/5+ang;
      circle(x+Math.cos(a)*rad*.52,y+Math.sin(a)*rad*.52,rad*.55,col,rad*.36,a)
   }
   circle(x,y,rad*.18,'#e38d60')
 }
 function limb(x,y,ang,size,depth,petals){
   if(depth>=4&&Math.abs(x)>410&&y>0&&y<80)line([x-188,-23,x-93,9,x,y],p[8],depth*depth*.86);
   const xx=x+Math.cos(ang)*size,yy=y+Math.sin(ang)*size;
   line([x,y,(x+xx)*.5+size*.03,(y+yy)*.5+size*.08,xx,yy],p[8],depth*depth*.78+.5);
   if(depth>0){
     limb(xx,yy,ang+ran(.13,.73),size*ran(.55,.84),depth-1,petals);
     limb(xx,yy,ang-ran(.22,.65),size*ran(.58,.83),depth-1,petals)
   }
   if(depth<=2)for(let j=0;j<9;j++){
      let a=xx+ran(-29,29),b=yy+ran(-22,22);
      if(petals)blossom(a,b,ran(4,14),pick(['#fff1e7','#fbb2bd','#f684a0','#fdd1cc','#ffdfda']));
      else circle(a,b,ran(8,19),pick([p[6],p[7],p[8]]),ran(2,8),ran(-2,2))
   }
 }
 const sunX=[-155,-184,-123,-198,-118,-174][i],sunY=[187,126,133,141,139,163][i];
 rect(L,0,W,540,grad(0,330,p[0],p[1],p[2],p[3]));
 if(i===3)stars(180);
 for(let k=0;k<7;k++)cloud(ran(L,R),ran(50,243),ran(.35,1.4),p[9]+(i===3?'22':'3a'));
 glow(sunX,sunY,235,p[3]+'ef');
 if(i===3){
  c.save();c.beginPath();c.arc(sunX,sunY,54,0,tau);c.clip();c.beginPath();c.rect(sunX-62,sunY-62,124,124);c.moveTo(sunX+68,sunY-13);c.arc(sunX+18,sunY-13,50,0,tau);c.fillStyle='#fff8d3';c.fill('evenodd');c.restore()
 }else circle(sunX,sunY,i===0?75:52,i===4?'#ec8671':'#fff9d9');
 if(i===0){
   cloud(-275,207,.57,'#fff1cc9f');cloud(205,140,.68,'#fff0d9a0');
   mountain(100,325,191,315,'#e69b70','#fff0cd');mountain(-437,341,157,285,'#d48762','#fff1d9');
   ridge(4,298,65,p[5],0,.038);ridge(6,356,58,p[6],41,.07);
   lake(375,['#ffc891','#e3a080','#bb6e5f']);birds(-355,143,5);
   shape([L,470,-370,454,-100,449,58,405,317,402,R,348,R,550,L,550],'#ffe7d0');
   for(let x=198;x<R+30;x+=ran(16,44))pine(x,425,ran(80,258),p[7],true);
   pine(26,418,145,p[7],true);cabin(113,425,1.03,true);
   shape([L,475,-400,480,-59,461,26,430,135,421,339,404,R,452,R,549,L,549],'#fff4dd');
   shape([84,430,105,430,0,469,105,489,32,540,-96,540,52,490,-45,471],'#edb789');
   for(let [x,h] of [[-486,237],[-385,148],[341,307],[289,210],[392,171],[-580,324]])pine(x,510,h,p[8],true);
   shape([L,468,-460,462,-260,509,-130,548,L,548],p[7]);shape([R,440,330,461,143,543,R,543],p[8]);
   glow(-148,220,270,'#ffcd647d')
 }
 if(i===1){
   cloud(255,217,2.45,'#fffdf5ed');cloud(-391,252,1.8,'#fffaf1');cloud(27,231,.93,'#f8fcff');
   ridge(2,304,54,p[4]);ridge(5,335,40,p[5]);
   lake(343,['#96e1e4','#4cb4cd','#2b7fa5']);birds(-60,118,5,1.4);
   shape([30,375,136,323,256,317,410,309,R,319,R,414,400,390,298,430,114,407],p[7]);
   shape([41,370,131,319,312,288,R,280,R,339,312,324,241,353,110,343],'#598676');
   const x=180;
   shape([x-39,330,x-20,150,x+20,150,x+40,330],'#fff4d6');
   shape([x+10,150,x+20,150,x+40,330,x+18,330],'#99adb5');
   for(let y of [185,267])shape([x-y*.115,y,x+y*.115,y,x+y*.135,y+26,x-y*.135,y+26],'#e76445');
   rect(x-34,145,68,10,p[8]);rect(x-18,107,36,38,p[8]);rect(x-12,111,24,23,'#ffe58d');
   shape([x-29,107,x,84,x+29,107],'#d34a35');line([x,90,x,63],p[8],3);glow(x,120,49,'#ffd5899b');
   for(let y of [227,301])rect(x-8,y,13,19,p[8]);
   for(let [xx,y,s] of [[-219,424,1.12],[-38,374,.43]]){
     c.save();c.translate(xx,y);c.scale(s,s);
     line([0,0,0,-118],p[8],2);shape([-64,-8,-4,-115,-4,-16],p[9]);shape([4,-96,55,-12,5,-17],'#fdfbf6');
     shape([-72,-5,67,-5,46,9,-53,9],p[8]);rect(-83,11,162,3,'#e5fbf6');c.restore()
   }
   shape([L,469,-828,393,-610,424,-529,365,-425,402,-304,489,60,545,L,545],p[7]);
   shape([R,366,311,432,100,540,R,540],p[8]);
   for(let j=0;j<140;j++){let x=ran(215,500),y=ran(510-(x-215)*.34,555);circle(x,y,ran(7,19),pick(['#457a66','#79a77a','#98b584','#266963']),6,ran(-1,1));if(j%3===0)blossom(x,y,6,p[9])}
 }
 if(i===2){
   ridge(3,215,61,p[4],25);ridge(5,300,60,p[5],63,.09);
   ridge(8,380,67,p[6],88,.12);
   for(let j=0;j<33;j++){let x=ran(-570,600);if(Math.abs(x)<175)continue;pine(x,437,ran(165,450),p[7])}
   shape([L,330,-652,357,-419,392,-302,407,-192,381,-80,396,98,414,270,377,R,404,R,550,L,550],grad(400,550,'#b9bc6f','#649065'));
   pine(125,393,225,'#22594b');pine(184,415,298,p[7]);pine(-114,406,197,p[6]);cabin(23,421,1.24,false);
   shape([-10,421,22,421,144,481,62,489,-14,513,11,543,-158,543,-10,479,89,475],'#fee1a0');
   for(let x of [-390,331,470,-522]){
     pine(x,505,ran(410,657),p[8]);pine(x*.83,524,ran(270,430),p[7]);
   }
   for(let j=0;j<9;j++){let x=ran(-380,150);shape([x,0,x+ran(6,45),0,x-187,503,x-295,512],'#fffdc913')}
   glow(-117,153,310,'#fffb96a8');birds(-19,129,3);
   for(let a=0;a<105;a++)circle(ran(L,-280),ran(425,551),ran(2,6),pick(['#ffee8c75','#ffffff83','#4e775335']));
   for(let j=0;j<480;j++){
     let x=ran(-560,540),y=ran(461,560);if(Math.abs(x)<160&&y<525)continue;
     line([x,y+17,x+8,y-11],pick([p[5],p[6],p[8]]),ran(1,5));
     if(j%4===1)blossom(x+9,y-11,ran(3,9),pick(['#ffce51','#fffbd5']));
   }
   limb(455,-58,2.82,135,4,false);limb(-450,-68,.48,123,4,false);
 }
 if(i===3){
   for(let j=0;j<4;j++)cloud(ran(-500,500),ran(194,263),ran(.7,1.3),'#feddec6e');
   mountain(125,328,184,305,p[4],'#edcce2');ridge(3,309,55,p[5]);ridge(6,359,68,p[6],18);
   lake(364,['#fdbccc','#a080c2','#6c569a']);
   shape([-105,389,28,308,142,305,305,356,R,306,R,510,110,421],p[7]);
   rect(43,245,145,91,p[7]);circle(116,246,72,p[7]);circle(116,246,72,'#7461a0',67);
   shape([101,180,124,181,123,246,92,246],p[8]);rect(31,244,168,11,p[8]);
   line([82,206,7,136],p[8],24);line([16,150,0,135],p[9],5);line([11,143,0,132],p[8],34);
   for(let j=0;j<6;j++)rect(57+j*21,277,8,19,p[9]);
   for(let j=0;j<34;j++){let x=ran(-600,600);if(Math.abs(x)>245)pine(x,433,ran(47,170),p[8])}
   shape([L,470,-719,417,-593,449,-405,396,-62,546,L,546],p[8]);shape([R,391,312,397,25,547,R,547],p[8]);
   for(let j=0;j<210;j++){
     let x=ran(-468,488),y=ran(532-Math.abs(x)*.25,572);if(Math.abs(x)<97)continue;
     let a=ran(-.6,.7),h=ran(25,94);line([x,y,x+h*a,y-h],p[8],2);
     for(let k=0;k<6;k++)circle(x+h*a-k*a*5,y-h+k*5,ran(3,6),pick(['#9065b7','#c387db','#7766b0','#dba9e7']),6,a);
   }
   line([-356,113,-269,74,-220,89,-155,36,-73,61],'#ffefcd8c',1.2);
   for(let [x,y] of [[-356,113],[-269,74],[-220,89],[-155,36],[-73,61]]){circle(x,y,3,p[9]);glow(x,y,15,'#ffdfcdcc')}
 }
 if(i===4){
   mountain(221,359,297,243,p[4],'#f4f3ea');mountain(-378,368,218,246,p[4]);
   ridge(2,260,115,p[5]);rect(L,134,W,245,grad(134,339,'#fffcf000','#fcfaf1ef'));
   ridge(7,352,68,p[6],30,.19);rect(L,205,W,207,grad(205,377,'#fbf6eb00','#fffbedde'));
   lake(385,['#eeeee4','#c0d0d4','#829eaa']);birds(-271,213,6,1.22);
   shape([-88,396,-6,352,32,338,74,292,183,306,278,377,307,401],p[7]);
   for(let j=0;j<33;j++){let x=ran(-38,266);pine(x,365+Math.abs(x-103)*.19,ran(43,136),p[7])}
   for(let j=0;j<4;j++){
     let y=299-j*40,x=102,a=72-j*10;
     rect(x-a*.5,y,a,36,p[8]);for(let k=-1;k<=1;k++)rect(x+a*k*.24-4,y+13,8,12,'#ffcd88');
     shape([x-a,y-7,x-a*.6,y-3,x,y-34,x+a*.58,y-3,x+a,y-7,x+a*.75,y+6,x,y+11,x-a*.73,y+6],p[8])
   }
   line([102,163,102,115],p[8],3);circle(102,139,5,p[8]);
   shape([-261,447,-171,447,-185,456,-243,456],p[8]);circle(-221,426,5,p[8]);line([-221,431,-234,448],p[8],7);line([-221,436,-152,459],p[8],2);
   shape([-233,426,-221,418,-207,426],'#aa4735');
   limb(515,495,-2.05,155,5,false);limb(-546,36,.14,136,4,false);
 }
 if(i===5){
   cloud(-45,185,.66,'#ffe9d4ba');mountain(10,333,241,333,'#ad87a3','#fff7ef');
   ridge(2,322,40,p[5]);lake(345,['#ffe0d5','#eba4ae','#af799c']);birds(-274,158,4);
   for(let x=-386;x<394;x+=100){rect(x,377,11,65,p[8]);shape([x,393,x+46,376,x+5,420],p[7])}
   rect(L,369,W,11,p[8]);
   for(let j=0;j<3;j++){
    let x=-289+194*j;
    rect(x,314,190,51,p[9]);rect(x,347,190,12,'#d0444f');rect(x-2,311,194,6,p[8]);
    for(let k=0;k<8;k++)rect(x+8+k*22,322,17,19,p[7]);
    for(let k=0;k<4;k++)circle(x+15+k*53,365,5,p[8])
   }
   for(let x=-520;x<R;x+=301){line([x,369,x,249,x+30,249],p[7],3);line([x,259,x+150,267,x+301,259],p[7],1.3)}
   shape([L,356,-363,386,-199,509,177,544,L,544],p[8]);shape([R,330,291,407,67,540,R,540],p[8]);
   limb(500,546,-1.89,224,5,true);limb(377,-77,2.89,175,4,true);
   limb(-571,55,.27,120,4,true);limb(-473,533,-.8,119,4,true);
   for(let j=0;j<95;j++)blossom(ran(-465,485),ran(488,563),ran(5,20),pick(['#ffb8c7','#d45a79','#ef849a','#ffa6ae']));
 }
 // Print texture and a soft edge falloff, baked once per scene.
 const image=c.getImageData(0,0,w,h),a=image.data;
 for(let j=0;j<a.length;j+=4){let v=(r()+r()-1)*11;for(let k=0;k<3;k++)a[j+k]+=v}
 c.putImageData(image,0,0);
}

function animate(canvas,frame=()=>{}){
 const c=canvas.getContext('2d'),random=rand(512);
 const dots=Array.from({length:85},()=>[random(),random(),random(),random()]);
 let id=0,t=0,last=0,running=true,focus=.72;
 function draw(now){
   id=0;
   if(now-last<1000/24){if(running)id=requestAnimationFrame(draw);return}
   frame();if(last)t+=Math.min(66,now-last)*.001;last=now;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h||idTheme==null||document.hidden)return;
   const d=Math.min(2,devicePixelRatio);
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
   const W=540*w/h,ox=W*focus,i=idTheme;
   c.setTransform(d*h/540,0,0,d*h/540,0,0);c.clearRect(0,0,W,541);
   const sx=ox+[-155,-184,-123,-198,-118,-174][i],sy=[187,126,133,141,139,163][i];
   const shine=(x,y,r,col)=>{
     let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#fff4ae00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
   };
   c.globalCompositeOperation='screen';
   shine(sx,sy,133+Math.sin(t*1.2)*28,'#fff49a66');
   if(i!==4&&i!==3){
    for(let j=0;j<3;j++){
     const shift=Math.sin(t*.4+j*.28)*55;
     c.beginPath();c.moveTo(sx-14,sy-18);c.lineTo(sx-420+shift+j*130,540);c.lineTo(sx-327+shift+j*119,540);c.closePath();
     const g=c.createLinearGradient(sx,sy,sx,540);g.addColorStop(0,'#fffce326');g.addColorStop(1,'#ffeac300');c.fillStyle=g;c.fill()
    }
   }
   if(i===0||i===4){
    for(let j=0;j<6;j++){const a=(t*.18+j/6)%1,x=ox+168-a*95+Math.sin(a*9)*10;c.save();c.translate(i===0?x:ox+Math.sin(t*.2+j)*411,i===0?277-a*171:212+j*36);c.scale(i===4?7:1,.74);
     shine(0,0,i===4?64:11+a*39,'#fffafa'+Math.floor((1-a)*91).toString(16).padStart(2,'0'));c.restore()}
   }
   if(i===1||i===3||i===4){
     for(let j=0;j<34;j++){let [a,b,f]=dots[j];let x=ox-444+((a*578+t*8)%578),y=390+b*64;
       c.fillStyle='rgba(255,253,212,'+Math.max(0,Math.sin(t*2.3+j*123)*.75)+')';c.fillRect(x,y,3+f*17,1.9)
     }
   }
   c.globalCompositeOperation='source-over';
   for(let j=0;j<dots.length;j++){
    let [a,b,f,k]=dots[j],x=a*W,y=b*540,q=Math.sin(t*(.8+k)+k*125);
    if(i===0||i===5){
      x=((a*W+t*(i===5?-28:8)+Math.sin(t*.85+f*8)*20)%W+W)%W;
      y=((b*620+t*(10+k*28))%620)-44;
      c.save();c.translate(x,y);c.rotate(j+t*(.7+f));c.globalAlpha=.46+f*.5;
      c.fillStyle=i===5?(k>.5?'#ef7794':'#ffe6ea'):'#fffefa';
      c.beginPath();c.ellipse(0,0,i===5?4+f*5:1+f*2.7,i===5?.8+Math.abs(q)*3.2:1+f*2.7,0,0,tau);c.fill();c.restore()
    }else if(i===2){
      x+=q*21;y+=Math.cos(t*.71+f*27)*24;
      c.globalAlpha=.45+.44*q;shine(x,y,12,'#ffe683dd');c.fillStyle='#fffaa8';c.beginPath();c.arc(x,y,1.5+2*f,0,tau);c.fill();c.globalAlpha=1
    }else if(i===3&&b<.53){
     let len=1.5+5*q*q;c.globalAlpha=.51+.45*q;c.fillStyle='#fffff2';c.fillRect(x-len,y,2*len,1.2);c.fillRect(x,y-len,1.2,2*len);c.globalAlpha=1;
    }
   }
   if(i===1){
     let x=ox+((t*27)%1410)-750,y=90+22*Math.sin(t*.6);c.save();c.translate(x,y);c.rotate(-.15);
     c.strokeStyle='#fffefa85';c.lineWidth=2;c.beginPath();c.moveTo(-305,3);c.lineTo(-13,3);c.stroke();
     c.fillStyle='#fffef6';c.beginPath();c.moveTo(-22,-13);c.lineTo(25,0);c.lineTo(-18,11);c.lineTo(-10,1);c.closePath();c.fill();c.restore();
   }
   if(i===3){
    const u=((t+1.05)%8)/1.7;
    if(u<1){
      let x=ox+340-u*341,y=15+u*161,g=c.createLinearGradient(x,y,x+151,y-72);
      g.addColorStop(0,'#fffdea');g.addColorStop(1,'#fffdea00');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+151,y-72);c.stroke();shine(x,y,8,'#fffada')
    }
   }
   if(running)id=requestAnimationFrame(draw);
 }
 let idTheme=0;
 return (index,play,f)=>{cancelAnimationFrame(id);running=play;idTheme=index;focus=f;last=0;c.clearRect(0,0,canvas.width,canvas.height);if(index!==null)draw(performance.now()+100)};
}
return {paint,animate,palettes};
})();


