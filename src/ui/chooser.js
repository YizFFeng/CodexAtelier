function makePicker(card,add,motion,render) {
    
    if (!Array.isArray(scenes) || !scenes.length) return {dispose(){}};
    const choiceKey='codex-atelier.scene.v1';
    
    if(baseIndex<0)return {dispose(){}};

    let current=baseIndex, disposed=false, revision=0, started=false;
    const picker=add(card,'div','','picker');
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label','选择风景主题');
    const message=add(card,'div','','scene-note');
    message.setAttribute('role','status');
    const buttons=scenes.map((scene,i)=>{
      const btn=add(picker,'button','','tile');
      btn.setAttribute('aria-label',scene.name);
      btn.setAttribute('aria-pressed',String(i===baseIndex));
      btn.style.setProperty('--tint',scene.palette.accent);
      btn.style.setProperty('--paper',scene.palette.background);
      const thumb=add(btn,'canvas','','thumb');
      thumb.width=224;thumb.height=126;
      thumb.setAttribute('aria-hidden','true');
      add(btn,'span',scene.name,'caption');
      btn.onclick=()=>select(i,true);
      return btn;
    });
    const urlFor = i => scenes[i].url;
    async function previews(){
      if(started || disposed || !card.matches(':popover-open'))return;
      started=true;
      for(let i=0;i<scenes.length && !disposed;i++){
        const thumb=buttons[i].querySelector('canvas');
        const image=new Image();
        try{
          image.src=urlFor(i);
          await image.decode();
          if(!disposed){
            const ctx=thumb.getContext('2d');
            ctx.drawImage(image,0,0,thumb.width,thumb.height);
            if(i===8){ctx.save();ctx.scale(thumb.width/400,thumb.height/225);rotor(ctx,0);ctx.restore()}
          }
        }catch{
          if(!disposed)thumb.style.backgroundImage='url("'+urlFor(i)+'")';
        }
      }
    }
    function paint(i){
      const entry=scenes[i];
      current=i;
      activePalette=entry.palette;
      applyPalette(i);
      motion.setKind(i);
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
      render(false);
    }
    async function select(i,save){
      const seq=++revision;
      if(i<0 || i>=scenes.length || disposed)return;
      message.textContent='';
      if(current!==i){
        const next=new Image();
        try{
          next.src=urlFor(i);
          await next.decode();
        }catch{
          if(!disposed && seq===revision)message.textContent='插画加载失败，已保留原主题';
          return;
        }
        if(disposed || seq!==revision)return;
        paint(i);
      }
      if(save){
        try{localStorage.setItem(choiceKey,scenes[i].id);}
        catch{message.textContent='无法保存选择，仅在当前窗口生效';}
      }
    }
    function restore(id) {
      const i=scenes.findIndex(s=>s.id===id);
      if(i<0 || i===current)return;
      // Apply a stored choice before first paint, without an intermediate frame.
      try{paint(i);}catch{paint(baseIndex);}
    }
    function sync(e){
      if(e.key===choiceKey && e.storageArea===localStorage)
        select(scenes.findIndex(s=>s.id===e.newValue),false);
    }
    try{restore(localStorage.getItem(choiceKey));}catch{}
    window.addEventListener('storage',sync);
    card.addEventListener('toggle',previews);
    return {dispose(){
      disposed=true;
      window.removeEventListener('storage',sync);
      card.removeEventListener('toggle',previews);

    }};
  }

// The left rail gets a transparent canvas only. Draw in logical pixels
  // so the particles keep their shape as the conversation list is resized.
