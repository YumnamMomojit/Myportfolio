import {newRun,advance,steer,STEP,LIMIT,ready} from './orbit-engine.js';
import {orbitView} from './orbit-view.js';

const icons={
  back:'M20 12H4m7 7-7-7 7-7',
  full:'M4 9V4h5m6 0h5v5M9 20H4v-5m16 0v5h-5',
  shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-13-3a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v.01',
  muted:'M4 9v6h4l5 4V5L8 9Zm13 1 5 5m0-5-5 5',
  audio:'M4 9v6h4l5 4V5L8 9Zm13 0q3 3 0 6m3-9q5 6 0 12'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const allowed=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
const pad=n=>String(n).padStart(2,'0');

// Keep the dialog, its help and the ranked progress panel in the same view.
// Native full screen can be denied even when fullscreenEnabled is true.
function displayControl(root){
  const button=root.querySelector('.ob-full'),tip=root.querySelector('.ob-display-tip');
  const page=document.documentElement;
  const active=()=>document.fullscreenElement||document.webkitFullscreenElement;
  const enter=page.requestFullscreen||page.webkitRequestFullscreen;
  const leave=document.exitFullscreen||document.webkitExitFullscreen;
  let compact=false,busy=false,timeout;
  function sync(){
    const full=!!active();
    if(full)compact=false;
    root.classList.toggle('ob-compact',compact);
    const label=full?'Exit full screen':compact?'Exit compact view':enter?'Enter full screen':'Enter compact view';
    button.setAttribute('aria-label',label);
    button.title=label+' (F)';
    button.innerHTML=icon(full||compact?'shrink':'full');
    if(!compact)tip.hidden=true;
  }
  function useCompact(){
    if(!root.isConnected||active())return;
    compact=true;
    sync();
    tip.textContent=document.hasFocus()
      ?'Compact view · Expand your browser window for more room'
      :'Compact view · Focus the game window to retry full screen';
    tip.hidden=false;
    clearTimeout(timeout);
    timeout=setTimeout(()=>{tip.hidden=true},3500);
  }
  async function toggle(){
    if(busy)return;
    if(compact){compact=false;sync();return}
    busy=true;
    try{
      if(active())await leave.call(document);
      else if(enter&&leave){
        // Ask the host to focus this game during the user's gesture.
        if(!document.hasFocus())window.focus();
        await enter.call(page,{navigationUI:'hide'});
      }
      else useCompact();
    }catch(error){
      console.warn('Orbit Breaker display:',error.name,error.message,document.hasFocus()?'focused':'unfocused');
      useCompact();
    }finally{
      busy=false;
      sync();
    }
  }
  button.onclick=toggle;
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('webkitfullscreenchange',sync);
  page.addEventListener('fullscreenerror',useCompact);
  page.addEventListener('webkitfullscreenerror',useCompact);
  sync();
  return {
    button,toggle,
    escape(){if(!compact)return false;compact=false;sync();return true},
    dispose(){
      clearTimeout(timeout);
      document.removeEventListener('fullscreenchange',sync);
      document.removeEventListener('webkitfullscreenchange',sync);
      page.removeEventListener('fullscreenerror',useCompact);
      page.removeEventListener('webkitfullscreenerror',useCompact);
    }
  };
}

export function mountOrbit({levels,seed,clock,mode,firstMove,exit,cleared,arcade=false}){
  const root=document.createElement('dialog');
  root.className='ob';root.setAttribute('aria-label','Orbit Breaker');
  const $=selector=>root.querySelector(selector);
  root.innerHTML=`
    <canvas id="ob-board" tabindex="-1" autofocus aria-label="Blade run. Move with WASD, arrow keys or drag."></canvas>
    <div class="ob-shade"></div>
    <div class="ob-top">
      <button class="ob-exit" aria-label="${arcade?'Return to Island Arcade':firstMove?'Back to Agent Arena':'Run progress and splits'}">${icon('back')}</button>
      <div class="ob-id"><span id="ob-number"></span><h1 id="ob-name"></h1></div>
      <div class="ob-times"><small>${mode.split(' ').includes('Ranked')?'Ranked':'Practice'}</small><time id="ob-time"></time></div>
      <button class="ob-audio" aria-label="Toggle sound" aria-pressed="false">${icon('muted')}</button>
      <button class="ob-how" aria-label="How to play">${icon('help')}</button>
      <button class="ob-full" aria-keyshortcuts="F"></button>
    </div>
    <div class="ob-vitals"><div id="ob-hearts"></div><div class="ob-energy"><b>⚡</b> <strong id="ob-power"></strong><span id="ob-target"></span></div></div>
    <div id="ob-goal"></div>
    <div class="ob-bottom">
      <div class="ob-counter"><small>Time left</small><strong id="ob-left"></strong></div>
      <div id="ob-message" role="status"></div>
      <button class="ob-reset" aria-label="Retry sector">${icon('reset')}</button>
    </div>
    <div id="ob-banner" role="status" hidden></div>
    <div class="ob-display-tip" role="status" hidden></div>
    <div id="ob-radar" class="ob-sr"></div>
    <dialog class="ob-info">
      <small>Agent Arena &nbsp; / &nbsp; Round 07</small>
      <h2>Orbit Breaker</h2>
      <p>Hold WASD or the arrow keys to run. On a phone, drag anywhere on the field. Release to stop. Your blades keep spinning.</p>
      <p>Press F or use the corner button for full screen. If your browser blocks it, compact view moves the controls to the edges. Press F again to return.</p>
      <p>Run through glowing orbs to increase blade power. Brush the ring against a truck to wear down its armor. Break any opening and head north.</p>
      <p>Collect the power shown beside ⚡ to break the rival’s shield. Keep the outer edge of your blades on the rival while avoiding its core. Dodge red patrols and leave red circles before impact.</p>
      <p>Each sector gives you three hearts and 90 seconds from your first movement. R restarts this sector. The race clock continues during retries and help.</p>
      <button class="ob-primary">Back to field</button>
    </dialog>`;
  const canvas=$('canvas'),view=orbitView(canvas);
  document.body.append(root);
  const display=displayControl(root);
  const help=$('.ob-info'),pressed=new Set(),banner=$('#ob-banner');
  let s,index,locked,dead=false,drag=null,direction=0,start=0,raf,delay,notice='',audio,sound=false,chime=0;
  const stamp=()=>$('#ob-time').textContent=clock();
  const timer=setInterval(stamp,100);
  const clean=()=>{pressed.clear();drag=null;direction=0;view.aim(null)};
  function effects(k,o,n){
    view.event(k,o,n);
    if(!sound || !audio || k==='shield')return;
    const at=audio.currentTime;
    if(k==='hit'&&at<chime+.07)return;
    chime=at;
    const osc=audio.createOscillator(),gain=audio.createGain();
    const f=k==='gain'?660:k==='hit'?180:k==='hurt'?135:95;
    osc.type=k==='gain'?'sine':k==='hit'?'square':'triangle';
    osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(k==='gain'?1150:34,at+.15);
    gain.gain.setValueAtTime(k==='hit'?.012:.055,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.21);
    osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.22);
  }
  function wanted(){
    const has=(a,b)=>Number(pressed.has(a)||pressed.has(b));
    return drag?direction:steer(has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),has('KeyW','ArrowUp')-has('KeyS','ArrowDown'));
  }
  function nearest(){
    if(ready(s))return s.boss;
    let best=null,dist=Infinity;
    for(const d of s.drops)if(!d.used){
      const score=Math.hypot(d.x-s.x,d.y-s.y)+(d.y<s.y-100?100:0);
      if(score<dist){best=d;dist=score}
    }
    return best||s.boss;
  }
  function hud(){
    $('#ob-power').textContent=s.power;
    $('#ob-target').textContent=' / '+s.target;
    $('#ob-hearts').textContent='♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts);
    $('#ob-hearts').setAttribute('aria-label',s.hearts+' hearts');
    const seconds=Math.ceil((LIMIT-s.step)/30);
    $('#ob-left').textContent=pad(Math.floor(seconds/60))+':'+pad(seconds%60);
    const target=nearest(),angle=Math.round(Math.atan2(target.x-s.x,target.y-s.y)*4/Math.PI);
    const arrow='↑↗→↘↓↙←↖'[(angle+8)%8];
    $('#ob-goal').textContent=ready(s)?arrow+'  Defeat '+s.bossName+'  ·  '+s.boss.hp+' HP':arrow+'  Collect '+(s.target-s.power)+' power';
    const text=notice||(!s.step?'Drag to run  ·  WASD / arrows':s.blast?'Dodge the red circle!':
      s.immune>s.step?'Hit! Keep your distance':ready(s)?'Strike with your outer blades':'Cut through the convoy');
    if($('#ob-message').textContent!==text)$('#ob-message').textContent=text;
    $('#ob-message').classList.toggle('warning',!!s.blast);
    // Screen reader description of the same local features and HUD.
    const rel=o=>(o.x-s.x)+' east, '+(o.y-s.y)+' north';
    const local=o=>Math.abs(o.x-s.x)<230&&Math.abs(o.y-s.y)<325;
    $('#ob-radar').textContent='Position '+s.x+' east, '+s.y+' north. Target '+rel(target)+'. '+
      s.drops.filter(d=>!d.used&&local(d)).map(d=>'Orb +'+d.add+' at '+rel(d)).join('. ')+'. '+
      s.walls.filter(v=>v.hp&&local(v)).map(v=>'Truck '+v.hp+' at '+rel(v)).join('. ')+'. '+
      s.patrols.filter(local).map(p=>'Patrol '+rel(p)).join('. ')+(s.blast?' Blast '+rel(s.blast):'');
  }
  function show(i){
    if(dead)return;
    index=i;clean();clearTimeout(delay);
    s=newRun(levels[i],seed[i]);start=0;locked=false;notice='';
    if(!root.open)root.showModal();
    banner.hidden=true;canvas.focus({preventScroll:true});
    $('#ob-number').textContent='Orbit Breaker · '+pad(i+1)+'/03';
    $('#ob-name').textContent=s.name;
    stamp();hud();view.build(s);
  }
  function frame(now){
    if(dead)return;
    raf=requestAnimationFrame(frame);
    if(!s||locked)return;
    const key=wanted();
    if(!start){
      if(!key)return;
      start=now;firstMove?.();
    }
    const target=Math.floor((now-start)/STEP)+1;
    if(target<=s.step)return;
    while(!s.ended&&s.step<target)advance(s,key,effects);
    hud();
    if(!s.ended)return;
    locked=true;clean();banner.hidden=false;
    if(s.won){
      banner.textContent=s.bossName+' defeated!';
      cleared(index,s);
    }else{
      banner.textContent=s.hearts?'Time up · Retrying':'Out of hearts · Retrying';
      delay=setTimeout(()=>show(index),1300);
    }
  }
  function onKey(e){
    if(help.open||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='KeyF'&&!e.repeat){e.preventDefault();display.toggle();return}
    if(locked)return;
    if(e.code==='KeyR'&&!e.repeat){e.preventDefault();show(index);return}
    if(!allowed.includes(e.code)||e.repeat)return;
    e.preventDefault();e.stopPropagation();pressed.add(e.code);
  }
  root.addEventListener('keydown',onKey);
  root.addEventListener('keyup',e=>pressed.delete(e.code));
  window.addEventListener('blur',clean);
  canvas.onpointerdown=e=>{
    if(locked||drag)return;
    canvas.focus();canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};view.aim({...drag,dx:0,dy:0});
  };
  canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y),scale=32/Math.max(32,d);
    direction=d>7?steer(x,-y):0;view.aim({...drag,dx:x*scale,dy:y*scale});
  };
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)clean()};
  const explain=()=>{if(!locked){clean();help.showModal()}};
  root.oncancel=e=>{e.preventDefault();if(!display.escape()&&!document.fullscreenElement&&!document.webkitFullscreenElement)explain()};
  $('.ob-how').onclick=explain;
  $('.ob-info button').onclick=()=>{help.close();canvas.focus()};
  $('.ob-exit').onclick=()=>{clean();exit()};
  $('.ob-reset').onclick=()=>{if(!locked)show(index)};
  $('.ob-audio').onclick=async e=>{
    try{
      audio??=new AudioContext();await audio.resume();sound=!sound;
      const btn=$('.ob-audio');btn.innerHTML=icon(sound?'audio':'muted');btn.setAttribute('aria-pressed',String(sound));
    }catch{$('.ob-audio').hidden=true}
  };
  raf=requestAnimationFrame(frame);
  return {show,
    notice(msg){notice=msg;hud()},
    results(splits,fmt,replay){
      clearInterval(timer);stamp();cancelAnimationFrame(raf);view.hide();
      if(help.open)help.close();
      const tip=$('.ob-display-tip');
      root.innerHTML=`<div class="ob-result">
       <small>Practice complete · 3 / 3</small>
       <h2>Convoy cleared!</h2>
       <p>All three rivals defeated. Times include retries.</p>
       ${splits.map(item=>`<div class="ob-split"><b>${item.name}</b><span>⚡ ${item.power}</span><time>${fmt(item.elapsed,1)}</time></div>`).join('')}
       <button class="ob-primary">Play again</button> ${arcade?'<button class="ob-arcade">Island Arcade →</button>':'<a href="./index.html">Agent Arena →</a>'}</div>`;
      root.append(display.button,tip);
      if(arcade)$('.ob-arcade').onclick=exit;
      $('.ob-result button').onclick=replay||(()=>location.reload());
      $('.ob-result button').focus();
    },
    close(){
      dead=true;clearInterval(timer);clearTimeout(delay);cancelAnimationFrame(raf);
      display.dispose();
      window.removeEventListener('blur',clean);audio?.close();view.dispose();root.close();root.remove();
    }
  };
}
