// Runs in the launcher's isolated top-level document world. No host bridge.
function installAtelier(scenes, shellCss, controlsCss) {
  const root=document.documentElement;
  const queryActiveElements=s=>Array.from(document.querySelectorAll(s)).filter(e=>!e.closest('[data-app-shell-active-page="false"]'));
  const baseIndex=5;
  let activePalette=scenes[baseIndex].palette,artImage='';
  const rgbaFromHex=(hex,a)=>'rgba('+hex.slice(1).match(/../g).map(n=>parseInt(n,16)).join(',')+','+a+')';
  function applyPalette(i) {
    artImage='url("'+scenes[i].url+'")';
    for(const k of ['background','panel','text','accent','border','muted'])
      root.style.setProperty('--atelier-'+k,scenes[i].palette[k]);
    root.style.setProperty('--atelier-image',artImage);
  }
  const conflicts='input[type=password],input[type=email],input[autocomplete=one-time-code],[data-codex-approval-surface],[role="alertdialog"],[aria-modal=true],dialog[open]';
  const style=document.createElement('style');
  style.dataset.atelierCss='1';
  style.textContent=shellCss;
  let stopped=false, paused=false, frame=0, timer=0, panel=null;
  const watch=new MutationObserver(schedule);
  function schedule(){
    if (!stopped&&!frame) frame=requestAnimationFrame(update);
  }
  function update() {
    frame=0;
    if (stopped)return;
    const main=queryActiveElements('main[data-app-shell-main-surface],main.main-surface')[0];
    const local=/^\/(?:index\.html|new\/?|(?:local|remote)\/[a-zA-Z0-9_-]{1,96}|settings(?:\/(?:general|general-settings|accessibility|personalization|keyboard-shortcuts|notifications|git-settings|worktrees))?)?$/.test(location.pathname);
    const enabled=!paused && local && !location.hash && main &&
      !root.classList.contains('dark') && root.dataset.theme!=='dark' &&
      !root.classList.contains('compact-window') && !queryActiveElements(conflicts).length &&
      !!queryActiveElements('[data-codex-composer-root],[data-app-action-timeline-scroll],[data-codex-composer],[data-testid="home-icon"],[data-settings-panel]')[0];
    if(!enabled) {
      root.removeAttribute('data-atelier');panel.mount(null);panel.show(false);
      return;
    }
    if(!style.isConnected)document.head.append(style);
    if(!root.hasAttribute('data-atelier'))root.setAttribute('data-atelier','1');
    panel.mount(main);panel.show(true);
  }
  function dispose(){
    if(stopped)return;
    stopped=true;watch.disconnect();clearInterval(timer);cancelAnimationFrame(frame);
    window.removeEventListener('popstate',schedule);
    panel?.dispose();style.remove();root.removeAttribute('data-atelier');
    for(const name of ['image','background','panel','text','accent','border','muted','chat-art'])
      root.style.removeProperty('--atelier-'+name);
    for(const entry of scenes)URL.revokeObjectURL(entry.url);
    delete globalThis.atelierCompanion;
  }
  try{
    if(scenes.length!==12 || document.querySelector('#atelier-scenery-control,style[data-atelier-css]'))return false;
    applyPalette(baseIndex);panel=createChatArt();
    watch.observe(root,{childList:true,subtree:true,attributeFilter:['data-app-shell-active-page','data-theme','aria-modal','open']});
    window.addEventListener('popstate',schedule);
    timer=setInterval(schedule,1800);
    update();
    globalThis.atelierCompanion={dispose,pause(value){paused=value;schedule();},alive(){return !stopped;}};
    return true;
  }catch(error){dispose();throw error;}
  /* CONTROLS */
}
