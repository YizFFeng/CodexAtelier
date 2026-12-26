// Original illustrations for the second collection. Logical canvas 800 × 450.
function paintCollection(canvas,index){
  const c=canvas.getContext('2d'),{sin,cos,PI}=Math;
  let seed=8297+index;
  const r=(n=1)=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n;
  const pick=a=>a[Math.floor(r(a.length))];
  c.scale(canvas.width/800,canvas.height/450);c.lineCap=c.lineJoin='round';
  function fill(p,f,s,w=1){if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
  function path(d,...style){fill(new Path2D(d),...style)}
  function box(x,y,w,h,f,b=0,s=null,l=1){let p=new Path2D();p.roundRect(x,y,w,h,b);fill(p,f,s,l)}
  function oval(x,y,a,b,f,ang=0,s=null,w=1){let p=new Path2D();p.ellipse(x,y,a,b,ang,0,PI*2);fill(p,f,s,w)}
  function line(x,y,a,b,s,w=1){path('M'+x+' '+y+'L'+a+' '+b,null,s,w)}
  function at(x,y,k,fn,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
  function grad(y,end,...colors){const g=c.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  function sky(...colors){box(0,0,800,450,grad(0,450,...colors))}
  function glow(x,y,a,color){let g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');oval(x,y,a,a,g)}
  function star(x,y,s,color){at(x,y,s,()=>path('M0 -1.6 Q0 0 1 0Q0 0 0 1.6Q0 0 -1 0Q0 0 0 -1.6',color))}
  function stars(n,h){for(let i=0;i<n;i++){const x=r(800),y=r(h);oval(x,y,.15+r(.95),.8,pick(['#ffedd7','#ffffff99','#9aefff']));if(i%29===0)star(x,y,2+r(3),'#ffffed')}}
  function neon(){
    sky('#27235d','#b24b9a','#ff847c','#464ea2');
    const ink='#151733',blue='#57fafa',pink='#ff518f';
    glow(420,154,172,'#ff9d77');oval(420,154,74,74,grad(80,222,'#ffe5a4','#ff6c9a'));
    for(let j=0;j<10;j++)box(335,137+j*8.5,177,1+j*.38,'#bb5083');
    for(let j=0;j<3;j++) for(let x=-5;x<800;){
      const w=18+r(39),y=115+j*47+r(67),col=['#834382','#4d397d','#2a2762'][j];
      box(x,y,w,305-y,col);box(x+3,y-6,w*.58,7,col);
      if(r()<.35){line(x+7,y,x+7,y-32,col,1.5);oval(x+7,y-32,1.6,1.6,pink)}
      for(let a=x+4;a<x+w-3;a+=6)for(let b=y+7;b<297;b+=8)if(r()<.48)box(a,b,3,4,pick(['#ff9788','#fff4bb','#9386ed','#72c4ff88']));
      x+=w+1;
    }
    box(0,292,800,158,grad(292,450,'#744c95','#252353','#171630'));
    for(let i=0;i<540;i++){
      let x=r(800),y=292+r(160);box(x,y,2+r(52),.4+r(2.5),pick(['#ed579f5c','#81e2fa59','#9286fd70','#140f3877']));
    }
    for(const [x,color] of [[152,pink],[241,blue],[411,'#ff957c'],[583,pink],[701,blue]]){
      for(let j=0;j<115;j++){
        const y=292+r(162);box(x+(x-400)*(y-292)/280+r(46)-37,y,6+r(33),r(3),color+'80');
      }
    }
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(800,0);c.scale(-1,1)}
      for(let j=3;j>=0;j--){
        let x=j*77,y=-60+j*83,bottom=357-j*19;
        box(x,y,83,bottom-y,ink);box(x+4,y,70,bottom-y-15,'#282455');
        for(let k=y+12;k<bottom-36;k+=43){
          box(x+7,k,64,29,'#11122b');
          for(let n=0;n<4;n++)box(x+10+15*n,k+3,12,23,pick(['#5461bb','#f7629e','#fff5ad','#423780','#436597']));
          box(x,k+33,81,4,'#0d132f');
        }
        let col=(j+side)%2?blue:pink;
        box(x+6,bottom-92,73,8,col);box(x+7,bottom-82,66,68,grad(bottom-82,bottom-14,col,'#534185'));
        for(let a=0;a<5;a++)box(x+5+a*17,bottom-82,3,68,ink);
        box(x-3,bottom-105,92,13,ink);line(x+81,y,x+81,bottom,col,2);
      }
      for(let k=0;k<3;k++){
        const x=66+k*86,y=28+k*72,w=44-k*8,h=120-k*21,col=k%2===side?pink:blue;
        glow(x+10,y+55,110,col+'5a');box(x-5,y-4,w+10,h+8,ink,6);box(x,y,w,h,col+'53',5,col,2.5);
        for(let n=0;n<3;n++)at(x+w/2,y+21+n*(h-14)/3,w/36,()=>{
          const marks=['M-3 -10A10 10 0 1 0 10 4Q-2 6 -3 -10Z','M-10 0Q-6 11 0 8Q7 9 10 0ZM-5 -4Q-8 -6 -3 -9M1 -4L4 -11M6 -5L10 -10','M-8 -4H6Q6 10 -4 8Q-9 6 -8 -4M6 -3Q15 -5 5 4M-4 -7L-5 -10M0 -7L0 -10','M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z','M0 -9A9 9 0 1 0 .1 -9M-13 4L13 -4','M-10 2Q0 -11 10 2Q0 14 -10 2M-5 2L-3 4L4 -2'];
          path(marks[(n+2*k+side*3)%6],null,'#fff7e7',1.8);
        });
      }
      for(let j=0;j<4;j++)path('M0 '+(j*23)+' Q174 '+(239+j*14)+' 322 '+(95+j*28),null,ink,1.5);
      path('M0 344L320 295L0 416Z',ink);line(0,404,320,295,'#61559a',2);c.restore();
    }
    line(276,281,523,281,ink,8);
    for(let x=280;x<527;x+=14)box(x,266,2,13,ink);
    line(273,266,530,266,ink,2);
    at(487,305,.88,()=>{
      line(0,-67,0,-29,ink,2);path('M-45 -42Q-34 -68 0 -66Q34 -68 45 -42Q28 -48 18 -43Q0 -47 -16 -43Q-26 -48 -45 -42','#ff405e','#ffe7b2',1);
      path('M-18 -43Q-14 -62 0 -66Q15 -61 18 -43Z','#ff9077');
      oval(1,-32,7,9,ink);path('M-6 -27L6 -27L13 -5H-13Z',ink);
      line(-4,-9,-5,7,ink,4);line(4,-9,7,7,ink,4);
    });
    for(let i=0;i<165;i++){let x=r(800),y=r(450);line(x,y,x-2,y+8,'#b7edff44',.7)}
  }
  function ocean(){
    sky('#3ddcda','#077eae','#154883','#102859','#13163d');
    glow(327,0,304,'#b3fff9b5');
    for(let j=0;j<24;j++){let x=r(780);path('M'+x+' 0l'+r(50)+' 0 -175 410 -65 0Z',grad(0,370,'#d1ffff31','#c1f9ff00'))}
    for(let j=0;j<350;j++){let x=r(800),y=r(1)**2*65;oval(x,y,1+r(45),r(1.5),'#d0ffff58',r(.12)-.06)}
    for(let j=0;j<300;j++)oval(r(800),r(420),r(1.3),r(1.3),'#bbf9ff87');
    path('M0 159Q98 206 143 325L307 392Q454 298 540 344Q649 324 800 199V450H0Z','#083766');
    path('M0 245Q127 292 204 380Q472 414 800 270V450H0Z','#112654');
    at(427,194,.98,()=>{
      path('M38 18 Q69 102 155 93 Q115 52 116 8','#0e436d');
      path('M-109 1Q-110 -22 -84 -44L-55 -24Z','#154872');
      path('M-238 -45C-201 -18 -168 11 -85 -18C21 -59 85 -92 175 -68C246 -48 270 3 210 34C137 73 58 56 -23 37Q-180 23 -238 -45Z',grad(-82,55,'#42bbcf','#1d76a3','#173761'),'#83ecec',1.6);
      path('M-169 -7Q-218 -81 -290 -83Q-262 -58 -257 -39Q-309 -44 -342 -4Q-262 -10 -240 1L-166 10Z','#237098');
      path('M-291 -83Q-222 -81 -197 -9M-342 -4Q-312 -42 -257 -39',null,'#88eeee',2);
      path('M-128 17C15 16 110 77 235 -6Q247 30 179 48Q116 75 -14 39Z',grad(7,71,'#d4f2dc','#67b3cb'));
      for(let i=0;i<8;i++)path('M'+(226-i*11)+' '+(1+i*5)+'Q'+(190-i*11)+' '+(35+i*4)+' '+(126-i*10)+' '+(50+i*.4),null,'#478ead',1.5);
      path('M66 25Q-38 147 -117 108Q-63 98 -16 32Q7 12 66 25',grad(25,110,'#2788ac','#163c72'),'#7bd7d9',1.3);
      for(let j=0;j<58;j++){let x=r(260)-90,y=2-x*.23+r(12);oval(x,y,r(3)+1,1.4,'#a4e7e09c',-.28)}
      oval(165,0,5,5,'#0f2c4e');oval(167,-2,1.5,1.5,'#ffffff');
      path('M-28 -40Q101 -101 181 -64',null,'#bdfff5',2);
    },-.1);
    function coral(x,y,a,l,d,col){
      const u=x+sin(a)*l,v=y-cos(a)*l;
      line(x,y,u,v,col,d*1.5);if(d>1){coral(u,v,a-.25-r(.5),l*.75,d-1,col);coral(u,v,a+.14+r(.7),l*.81,d-1,col)}
    }
    for(let i=0;i<25;i++){
      let x=r(800),y=475-Math.abs(x-400)*.22;
      coral(x,y,r(.6)-.3,10+r(24),5,pick(['#14446a','#237697','#ff897d','#a75586','#2bb6b2']));
      oval(x,y,52,24,'#101936');
    }
    path('M0 366 Q244 483 443 455Q633 438 800 375V450H0','#0c1839');
  }
  function meadow(){
    sky('#60bad8','#b0e5e4','#fff4cc','#ffd978');
    for(let i=0;i<9;i++){
      const x=r(800),y=29+r(149);
      for(let n=0;n<11;n++){const a=7+r(24);oval(x+n*12,y-a*.63,a*1.33,a,'#fff9dc')}
      box(x-46,y,208,3,'#fffce2',2);
    }
    path('M0 228Q91 172 177 205T415 214Q672 157 800 195V450H0Z','#79afa3');
    for(let j=0;j<48;j++){const x=r(800);oval(x,245+15*cos(x/53),r(19)+6,r(20)+10,pick(['#739e55','#a9bc64','#548a63']))}
    path('M0 241Q221 202 429 256Q640 291 800 226V450H0Z','#afb947');
    path('M0 277Q424 317 800 221V450H0Z',grad(250,450,'#ffeb89','#f6bd43','#dd8035'));
    for(let i=0;i<18;i++)path('M565 254Q'+(i*43)+' 306 '+(i*83-380)+' 450',null,'#cc822e4a',7);
    path('M604 253Q750 277 537 323Q374 364 456 450H263Q211 370 497 315Q711 276 604 253Z','#fff4bd');
    at(578,150,1,()=>{
      path('M-35 -6H35L51 110H-50Z','#fff1cb','#c99159',2);
      path('M15 -5H35L51 110H19Z','#e5b87c');
      path('M-53 0L0 -58L53 0Z','#b7482e');path('M0 -58L53 0H13Z','#763c35');
      box(-48,1,96,6,'#793c32');
      box(-10,77,21,33,'#683e31', [11,11,0,0]);box(15,37,12,20,'#344855',4);
      for(let i=0;i<7;i++)line(-40+i*14,62,-40+i*14,48,'#754734',2);
      line(-47,48,48,48,'#754734',3);line(-47,62,48,62,'#754734',5);
    });
    for(let i=0;i<1160;i++){
      const x=r(800),y=281+180*r();if(x>254&&x<624&&r()<.95)continue;
      line(x,y,x-4,y-8,pick(['#ffd565','#f6a72f','#ffe897','#dc9027']),1.3);
    }
    for(let i=0;i<182;i++){
      const x=r(800), y=395+r(65)+26*cos(x*.012);if(x>253&&x<530)continue;
      const s=r(1)**2*1.55+.3;
      at(x,y,s,()=>{
        line(0,0,5,62,'#687836',2);
        for(let k=0;k<5;k++)oval(sin(k*1.257)*5,cos(k*1.257)*4,5,5,i%3?'#f55937':'#fff5db');
        oval(0,0,3,3,i%3?'#613833':'#e6ac28');
      });
    }
  }
  function lanterns(){
    sky('#331d51','#ac3655','#ff984f','#fd5351','#521737');
    stars(122,180);glow(312,147,162,'#ff962b');oval(312,147,86,86,grad(57,233,'#fffac9','#ffb460'));
    function lamp(x,y,s){
      at(x,y,s,()=>{
        line(0,7,0,24,'#ffac36',2);
        oval(0,0,14,15,'#cf2135',0,'#ffab32',1.4);oval(0,0,10,15,'#ff642a');
        oval(0,0,6,15,'#ffbc42');oval(0,0,2,15,'#ffdf68');box(-6,-17,12,4,'#741d31');box(-6,13,12,3,'#8f2625');
      });
    }
    function tower(x,y,k,dark){
      at(x,y,k,()=>{
        const roof=dark?'#321935':'#632145';
        line(0,-232,0,-172,roof,3);oval(0,-222,4,4,'#ffcf69');
        for(let i=0;i<5;i++)at(0,-177+i*41,.75+i*.12,()=>{
          box(-46,-4,92,43,'#a12f37');
          for(let a=-39;a<=39;a+=13){box(a-4,7,8,22,'#ffb246');line(a,9,a,28,'#b94229');line(a-4,17,a+4,17,'#b94229')}
          path('M-74 -18 Q-57 -3 -9 -31L0 -41L9 -31 Q57 -3 74 -18Q69 -5 55 3H-55Q-69 -6 -74 -18Z',roof);
          path('M-74 -18Q-65 -8 -50 -7H50Q65 -8 74 -18',null,'#faab43',1.8);
          for(const u of [-53,53])lamp(u,10,.37);
        });
      });
    }
    for(let j=0;j<17;j++){let x=r(800);tower(x,284,.18+r(.4),false)}
    tower(565,275,.98,true);tower(708,291,.68,true);tower(115,279,.57,true);
    box(0,276,800,174,grad(276,450,'#eb7346','#91344e','#381934'));
    for(let i=0;i<680;i++){let x=r(800),y=r(164)+280;box(x,y,r(24),r(2.4),pick(['#ffcd6478','#ffc43d66','#ff602c','#67245288']))}
    path('M0 299Q252 186 523 261L800 297V330L536 282L427 271Q318 188 181 286L0 345Z','#38142e');
    for(let i=0;i<=32;i++){
      const x=i*18,y=224+.00091*(x-300)**2;
      line(x,y-11,x,y+5,'#591c2c',3);if(i%2===1)oval(x,y-13,2,2,'#ffdf6f');
    }
    path('M0 294Q288 133 576 279',null,'#802432',4);
    for(const side of [0,1]){
      c.save();if(side){c.translate(800,0);c.scale(-1,1)}
      path('M0 70Q58 165 185 131L157 170H132V450H0Z','#32152e');
      path('M0 79Q68 167 185 131',null,'#e04a2e',7);
      box(7,178,109,209,'#8f292e');box(18,206,79,116,'#ff9c34');
      for(let i=0;i<7;i++)box(16+i*14,208,3,114,'#70202f');
      for(let i=0;i<6;i++)box(17,209+i*21,82,3,'#70202f');
      for(let n=0;n<4;n++){let x=21+n*41;line(x,152,x,184,'#fa9c21');lamp(x,182,1.1)}
      path('M0 332L193 359L257 450H0Z','#321832');
      for(let i=0;i<7;i++){let x=27*i,y=311+x*.38;box(x,y,5,61,'#57192d');oval(x+2,y,4,4,'#d94728')}
      line(0,321,173,388,'#8a252b',6);
      c.restore();
    }
    path('M0 1Q215 112 421 -17M476 -10Q649 83 800 1',null,'#531c38',2.6);
    for(let i=0;i<12;i++){
      let x=i*34+7,y=1+.49*x-.0013*x*x;
      line(x,y,x,y+24,'#6d1931');lamp(x,y+25,1.07-i*.042);
    }
    for(let i=0;i<9;i++){const x=i*36+495;lamp(x,22+.0001*x+18*sin(i*.36),.69+i*.07)}
    for(let i=0;i<26;i++){const x=r(560)+130,y=340+r(101);glow(x,y,16,'#ffa12a');oval(x,y,7,2,'#ff7429');oval(x,y-3,2,4,'#fff7bd')}
  }
  function orbit(){
    sky('#090f2c','#281855','#6c3d93','#df709b');
    glow(633,110,289,'#8539c477');glow(130,340,267,'#1265ab99');
    for(let j=0;j<390;j++){let x=r(800),y=290-.38*x+r(140);glow(x,y,26+r(54),'#889bff13')}
    stars(705,391);
    at(503,174,1,()=>{
      function ring(upper){
        for(let i=0;i<105;i++){
          let a=157+79*i/104;
          if(a>182&&a<191||a>221&&a<226)continue;
          c.beginPath();c.ellipse(0,0,a*1.36,a*.28,0,upper?PI:0,upper?2*PI:PI);
          c.lineWidth=.5+r(1.7);c.strokeStyle=pick(['#ffc57fbb','#f8d5adcc','#e36f8eaa','#ff9fd199']);c.stroke();
        }
      }
      ring(true);
      c.save();c.beginPath();c.arc(0,0,132,0,PI*2);c.clip();
      box(-135,-135,270,270,grad(-133,131,'#fff4cf','#ffa96b','#ed6175','#99478a','#3e266b'));
      for(let i=0;i<108;i++){
        const y=r(275)-144;
        path('M-155 '+y+' q180 42 315 -3',null,pick(['#ffc59b50','#e242692f','#fffeb444','#692f7452']),r(11));
      }
      path('M-133 -147Q128 -118 77 12Q58 100 -132 108L-126 178H188V-158Z','#421d6566');
      c.restore();oval(0,0,132,132,null,0,'#ffc5b78c',2);ring(false);
    },-.34);
    glow(177,105,61,'#49e1ed6b');oval(177,105,29,29,grad(76,134,'#a9fffb','#4176c7','#291b51'));
    oval(186,109,22,24,'#21154b77');
    path('M0 344L60 327L110 346L153 310L217 366L280 386L365 351L454 389L632 320L720 334L800 277V450H0Z','#463266');
    path('M0 373Q113 331 230 389L439 425L617 380L800 353V450H0Z','#231d48');
    for(let i=0;i<98;i++){let x=r(800),y=395+r(75);oval(x,y,2+r(12),2+r(3),'#151332')}
    at(173,348,.85,()=>{
      const ink='#30254a',white='#ffe5bc';
      line(32,32,32,-92,white,3);path('M33 -92Q54 -108 89 -85L92 -50Q66 -70 33 -58Z','#ff7853');
      star(59,-78,8,'#ffe9ba');
      box(-32,-19,34,43,'#bf8fa3',6,ink,3);
      line(-10,20,-14,45,white,13);line(6,20,12,45,white,13);
      line(-14,45,-18,47,ink,10);line(12,45,18,47,ink,10);
      box(-18,-9,35,41,white,10,ink,2);
      line(-15,0,-24,19,white,10);line(13,4,31,-9,white,10);
      box(-9,4,19,13,'#a192ad',3);box(-6,6,10,4,'#ffbd68');
      oval(-2,-25,29,27,white,0,ink,2);
      oval(6,-26,20,18,grad(-44,-8,'#311a5c','#934572','#ffa435'));
      path('M-8 -30Q0 -42 11 -39',null,'#fff5bc',4);
    });
  }
  function soda(){
    sky('#80dcc9','#fff1c1','#fff6df');
    const ink='#713b2e',cream='#fff9e4';
    for(let i=-2;i<14;i++){box(i*68,0,37,280,'#fffce327');oval(i*68+28,46,34,34,i%2?'#fff1cd':'#f89069')}
    for(let i=0;i<12;i++)box(i*68-6,0,68,46,i%2?'#fff1cd':'#f89069');
    box(0,300,800,150,'#fffcdb');
    for(let n=0;n<8;n++)for(let m=0;m<18;m++)if((m+n)%2===0)box(m*46,300+n*22,46,22,'#ffb6987a');
    function lemon(x,y,k,ang){
      at(x,y,k,()=>{
        oval(0,0,43,43,'#ffc335',0,'#e49525',2);oval(0,0,38,38,cream);
        for(let i=0;i<9;i++)at(0,0,1,()=>{path('M4 0L33 -10Q38 0 33 10Z',i%2?'#ffe653':'#ffd347');oval(26,0,5,1,'#fff8c9')},i*PI*2/9);
      },ang);
    }
    function leaf(x,y,k,ang){
      at(x,y,k,()=>{path('M0 0Q17 -44 68 -18Q41 18 0 0Z','#41b091','#278867',1.7);line(3,0,56,-16,'#aeedb3',2)},ang);
    }
    oval(344,368,244,29,'#da7b5044');
    at(236,251,1,()=>{
      path('M-58 90C-117 92 -121 30 -156 52C-189 84 -120 142 -65 128Z','#ffb352',ink,4);
      path('M-88 7Q-123 160 25 110Q140 123 82 4Z',cream,ink,4);
      path('M-111 -55L-101 -133Q-98 -151 -80 -138L-35 -103Q-6 -110 36 -101L91 -133Q102 -138 103 -119L105 -49C143 5 92 57 0 52C-82 57 -145 16 -111 -55Z',cream,ink,4);
      path('M-108 -66L-100 -133Q-98 -146 -80 -136L-36 -102Q-50 -20 -108 -36Z','#ffb34c');
      path('M37 -100L92 -132Q104 -136 101 -107L105 -49Q67 -24 37 -100Z','#ffb34c');
      path('M-92 -87L-89 -121L-61 -97M65 -94L91 -114L91 -79','#f98978');
      for(let d of [-1,1]){
        oval(d*58,3,17,8,'#ffb6a9');
        path('M'+(d*44-12)+' -18 q12 -16 24 0',null,ink,5);
        for(let i=0;i<3;i++)line(d*81,i*9-12,d*129,i*18-23,ink,2);
        oval(d*51,103,30,16,cream,0,ink,3);
      }
      path('M-18 -1Q-8 14 0 0Q12 13 19 -1',null,ink,3);
      oval(0,-6,5,3,ink);leaf(-21,-111,.83,-.3);
    });
    path('M454 131L488 365Q555 389 624 365L659 131Z','#ffffffb9','#278a87',4);
    path('M470 179L495 357Q553 376 616 357L642 179Z',grad(179,358,'#fff680','#ffc541','#ff874b'));
    line(554,274,612,61,'#eb6760',13);line(551,274,608,61,'#ffcdc1',3);
    for(let i=0;i<6;i++)at(503+(i%3)*49,182+Math.floor(i/3)*58,1,()=>box(-20,-20,40,40,'#ffffff71',8,'#fff9d6',2),r(.85));
    lemon(528,261,1.04,-.6);lemon(583,307,.87,.3);
    for(let i=0;i<32;i++)oval(501+r(103),188+r(165),1+r(3),2,'#fff9dc');
    oval(557,131,102,17,'#fff6',0,'#378c85',4);
    leaf(501,140,1.23,-1.85);leaf(491,137,1.19,-1.02);lemon(467,135,1.04,-.7);
    line(475,191,491,302,'#fffbdc',5);line(641,166,629,243,'#fff9',3);
    lemon(654,354,1.1,.8);leaf(677,346,1.2,.55);lemon(417,375,.82,.4);
    for(let i=0;i<9;i++){leaf(0,i*56,1+r(.74),r(1.3)-.77);leaf(805,i*55,1+r(.53),PI+r(1.1)-.6)}
    for(let i=0;i<34;i++)star(r(800),r(432),3+r(6),'#fffceb');
  }

  [neon,ocean,meadow,lanterns,orbit,soda][index-6]();
  const data=c.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<data.data.length;i+=4){const v=(r()-.5)*9;for(let j=0;j<3;j++)data.data[i+j]+=v}
  c.putImageData(data,0,0);
}
