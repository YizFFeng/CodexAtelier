"use strict";
const Atelier = (()=>{
  const palettes=[
    ["sunrise","暖日冬阳","Warm Sunrise","#F6F3EC","#EEE9DF","#FBF9F4","#292A2D","#77756F","#D18B38","#668681"],
    ["azure","云海晴空","Cloud Azure","#F3F7FC","#E7EFF8","#FFFFFF","#25364B","#71839A","#347FCA","#8CB8DE"],
    ["forest","森屿书院","Forest Academy","#F3F6F0","#E8EEE3","#FBFCF8","#293A30","#778478","#4F8654","#9AB69A"],
    ["lavender","晨曦紫雾","Lavender Dawn","#F6F3FA","#EEE8F6","#FCFAFF","#302B3B","#82778F","#8A65B8","#B7A2D5"],
    ["ink","云墨雅白","Silver Ink","#F3F5F7","#E9EDF1","#FFFFFF","#28323B","#77828D","#526D85","#A8B7C4"],
    ["cherry","樱语春和","Cherry Blossom","#FBF3F4","#F5E7EA","#FFFAFA","#392D31","#917C83","#D46F8A","#E9AEBB"]
  ];
  const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16));
  const mix=(a,b,t)=>'#'+rgb(a).map((x,i)=>Math.round(x*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('');
  const light=c=>rgb(c).reduce((s,v,i)=>{
    const x=v/255;
    return s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  },0);
  function ratio(a,b){let x=light(a),y=light(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  function safe(color,bgs,min=4.5){
    for(let n=0;n<=100;n++){
      const candidate=mix(color,"#000000",n/100);
      if(bgs.every(bg=>ratio(candidate,bg)>=min))return candidate;
    }
    throw new Error("无法满足文字对比度");
  }
  const themes=Object.freeze(palettes.map(([id,name,en,bg,side,card,fg,secondary,accent,aux])=>{
    const selected=mix(card,accent,.15),hover=mix(card,accent,.08);
    const bases=[bg,side,card,hover,selected];
    const addBg=mix(card,'#458352',.12),delBg=mix(card,'#b33a41',.1);
    const tokens=Object.freeze({bg,side,card,fg,secondary,accent,aux,selected,hover,
      line:mix(bg,fg,.16),muted:safe(secondary,bases),link:safe(accent,bases),
      onAccent:ratio('#FFFFFF',accent)>=4.5?'#FFFFFF':safe('#111111',[accent]),
      focus:safe(accent,bases,3),keyword:safe(aux,bases),
      addBg,delBg,add:safe('#237148',[addBg]),del:safe('#aa3439',[delBg])});
    return Object.freeze({id,name,en,tokens});
  }));
  const keys=Object.freeze(Object.keys(themes[0].tokens));
  function find(id){
    const theme=themes.find(t=>t.id===id);
    if(!theme)throw new Error("未知主题");
    return theme;
  }
  function state(id){if(id!==null)find(id);return JSON.stringify({version:1,id})}
  function decode(raw){
    const parsed=JSON.parse(raw);
    if(!parsed||parsed.version!==1||state(parsed.id)!==raw)throw new Error("状态校验失败");
    return parsed.id;
  }
  // One per instance. The adapter owns only its own stylesheet and scoped keys.
  class Engine{
    constructor(store,view){
      this.store=store; this.view=view; this.active=null; this.busy=false;
      const old=store.get('journal');
      if(old!==null){
        decode(old);store.put('current',old);store.drop('journal');
      }
      const saved=store.get('current');
      if(saved!==null){
        try{this.active=decode(saved)}catch{
          store.put('damaged',saved);this.active=null;store.put('current',state(null));
        }
      }
      this.render(this.active);
    }
    render(id){
      const t=id===null?null:find(id);
      this.view.set(t);
      if(!this.view.check(t))throw new Error("样式复核失败");
    }
    switchTo(id){
      if(this.busy)throw new Error("切换尚未完成");
      const next=state(id),old=state(this.active);
      if(this.store.get('journal')!==null)throw new Error("请重新打开预览以恢复上次状态");
      if((this.store.get('current')??state(null))!==old)throw new Error("另一个窗口已修改主题，请刷新");
      this.busy=true;
      try{
        if(this.store.get('original')===null)this.store.put('original',state(null));
        this.store.put('journal',old);
        try{
          this.render(id);
          this.store.put('current',next);
          if(this.store.get('current')!==next)throw new Error("保存失败");
          this.store.drop('journal');this.active=id;
        }catch(error){
          try{
            this.render(this.active);
            this.store.put('current',old);this.store.drop('journal');
          }catch{throw new Error("恢复未确认，请重新打开预览")}
          throw error;
        }
      }finally{this.busy=false}
    }
    restore(){this.switchTo(null)}
  }
  function styleSheet(theme){
    if(!theme)return '';
    const t=find(theme.id);
    return '#preview{'+keys.map(k=>'--'+k+':'+t.tokens[k]).join(';')+'}';
  }
  function nativeTheme(id){
    const v=find(id).tokens;
    return 'codex-theme-v1:'+JSON.stringify({codeThemeId:'codex',theme:{
      accent:v.accent,accentSource:'custom',contrast:45,fonts:{code:null,ui:null},
      ink:v.fg,opaqueWindows:true,semanticColors:{diffAdded:v.add,diffRemoved:v.del,skill:v.keyword},surface:v.bg
    },variant:'light'});
  }
  return Object.freeze({themes,Engine,ratio,keys,find,styleSheet,nativeTheme});
})();
if(typeof module!=='undefined')module.exports=Atelier;
