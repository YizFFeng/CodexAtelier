function createChatArt() {
    const key = 'codex-atelier.chat-art.v1';
    const defaults = {transparency:58, fit:'contain', motion:true, sidebar:true, strength:72};
    let prefs = {...defaults};
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Number.isInteger(saved?.transparency) && saved.transparency >= 0 && saved.transparency <= 100)
        prefs.transparency = saved.transparency;
      if (saved?.motion === false) prefs.motion=false;
      if(saved?.sidebar===false || (saved?.sidebar===undefined && saved?.motion===false)) prefs.sidebar=false;
      if(Number.isInteger(saved?.strength) && saved.strength>=1 && saved.strength<=100) prefs.strength=saved.strength;
      if (saved?.fit === 'cover') prefs.fit = 'cover';
    } catch {}
    const host = document.createElement('div');
    host.id = 'atelier-scenery-control';
    host.hidden = true;
    const box = host.attachShadow({mode:'open'});
    function add(parent, tag, text, cls) {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (cls) node.className = cls;
      if (tag === 'button') node.type = 'button';
      parent.append(node);
      return node;
    }
    add(box,'style',controlsCss);
    const trigger = add(box,'button','','trigger');
    trigger.title = '切换主题和调整动效';
    trigger.setAttribute('aria-label',trigger.title);
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d','M3 16V7Q3 4 6 4H18Q21 4 21 7V17Q21 20 18 20H6Q3 20 3 17ZM3 16L8.3 10.6 14 16.5M12 14.4L15 11.5 21 17M17 8.2a1.45 1.45 0 1 1-2.9 0 1.45 1.45 0 1 1 2.9 0');
    svg.append(path);
    trigger.append(svg);
    const card = add(box,'section');
    card.popover = 'auto';
    card.setAttribute('aria-label','风景主题与动效');
    trigger.popoverTargetElement = card;
    const top = add(card,'div','','row');
    add(top,'strong','风景主题');
    const reset = add(top,'button','恢复默认','reset');
    const row = add(card,'label','','row');
    row.htmlFor = 'transparency';
    add(row,'span','插画透明度');
    const value = add(row,'output');
    const range = add(card,'input');
    range.type = 'range';
    range.id = 'transparency';
    range.min = '0'; range.max = '100'; range.step = '1';
    const hint = add(card,'div','','row hint');
    add(hint,'span','清晰'); add(hint,'span','透明');
    const modes = add(card,'div','','modes');
    const full = add(modes,'button','完整插画');
    const fill = add(modes,'button','铺满对话区');
    const line = add(card,'div','','row effects');
    add(line,'span','背景动效');
    const toggle = add(line,'button','','toggle');
    toggle.setAttribute('role','switch');
    toggle.setAttribute('aria-label','背景动效');
    const railLine = add(card,'div','','row effects');
    add(railLine,'span','侧栏动效');
    const railToggle = add(railLine,'button','','toggle');
    railToggle.setAttribute('role','switch');
    railToggle.setAttribute('aria-label','侧栏动效');
    railToggle.onclick=()=>{prefs.sidebar=!prefs.sidebar;render(true);};
    const label = add(card,'label','','row');
    label.htmlFor='strength';
    add(label,'span','动效强度');
    const amount = add(label,'output','','amount');
    const strength=add(card,'input');
    strength.id='strength'; strength.type='range';strength.min='1';strength.max='100';
    strength.oninput=()=>{prefs.strength=strength.valueAsNumber;render(false);};
    strength.onchange=()=>render(true);
    const motion = createSceneMotion(baseIndex,()=>prefs);
    const note = add(card,'div','','note');
    function render(save) {
      const a = prefs.transparency / 100;
      const base = activePalette.background.slice(0,7);
      const veil = rgbaFromHex(base,a);
      // Ease contrast toward the reading column. Both endpoints remain exact.
      const soft = rgbaFromHex(base,a + .49*a*(1-a));
      const wash = 'linear-gradient(90deg,' + veil + ',' + soft +
        ' max(13%, calc(50% - 365px)),' + soft + ' min(87%, calc(50% + 365px)),' + veil + ')';
      root.style.setProperty('--atelier-chat-art',wash + ' center / 100% 100% no-repeat, ' +
        artImage + ' center / ' + prefs.fit + ' no-repeat ' + base);
      range.value = String(prefs.transparency);
      value.textContent = range.value + '%';
      range.setAttribute('aria-valuetext',value.textContent);
      full.setAttribute('aria-pressed',String(prefs.fit === 'contain'));
      fill.setAttribute('aria-pressed',String(prefs.fit === 'cover'));
      toggle.setAttribute('aria-checked',String(prefs.motion));
      railToggle.setAttribute('aria-checked',String(prefs.sidebar));
      strength.disabled=!prefs.motion && !prefs.sidebar;
      strength.value=String(prefs.strength);
      amount.textContent=prefs.strength+'%';
      strength.setAttribute('aria-valuetext',amount.textContent);
      motion.refresh();
      if (save) {
        try { localStorage.setItem(key, JSON.stringify(prefs)); note.textContent = ''; }
        catch { note.textContent = '无法保存，仅在当前页面生效'; }
      }
    }
    toggle.onclick = () => {prefs.motion = !prefs.motion; render(true);};
    range.oninput = () => {prefs.transparency = range.valueAsNumber; render(false);};
    range.onchange = () => render(true);
    reset.onclick = () => {prefs = {...defaults}; render(true);};
    full.onclick = () => {prefs.fit = 'contain'; render(true);};
    fill.onclick = () => {prefs.fit = 'cover'; render(true);};
    render(false);
    const gallery=makePicker(card,add,motion,render);
    if(card.querySelector('.picker'))top.after(card.querySelector('.picker'),card.querySelector('.scene-note'));
    document.body.append(host);
    return {
      mount:motion.mount,
      show(active) {
        if (!host.isConnected) document.body.append(host);
        if (!active && card.matches(':popover-open')) card.hidePopover();
        if (host.hidden === active) host.hidden = !active;
      },
      dispose() { gallery.dispose(); motion.dispose(); host.remove(); root.style.removeProperty('--atelier-chat-art'); }
    };
  }
