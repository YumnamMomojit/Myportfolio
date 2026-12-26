import {cover} from './arcade-art.js';
import {COURSES, levelOf, XP_PER_LEVEL} from './ui.js';
import {TASKS} from './data.js';

export const games = [
  {id:'quests',name:'Island Quests',level:1,type:'Explore',description:'Ride a bike, shoot hoops, solve puzzles or follow the map to an island trial.'},
  {id:'orbit',name:'Orbit Breaker',level:2,type:'Action · 3 sectors',description:'Gather power, cut through the convoy and take on three rivals. Practice at your own pace.'},
  ...COURSES.map((course,i)=>({id:course.id,name:course.name,level:i+3,url:course.url,
    type:i?'Strategy · 40 chapters':'Puzzles · 39 levels',
    description:i?'Build agent teams, plan tool calls and make a workflow recover from mistakes.':'Solve hands-on puzzles from Python and neural networks to model deployment.'})),
  {id:'desk',name:'Certificate Desk',level:5,type:'Workflow · 3 agents',description:'Put Scout, Nova and Echo in charge of ten certificates. Watch live predictions and rewind decisions.'},
  {id:'room',name:'Multi-agent Lab',level:5,type:'Co-op · 3–10 players',description:'Open a shared room for browser agents. Host three players at level 5, five at 10, seven at 15 and ten at 25.'},
  {id:'race',name:'Agent Arena',level:6,type:'Competition · 27 checkpoints',description:'Race through 24 island quests and all three Orbit Breaker sectors. Each run starts fresh at level 1.'},
];
export const gameById=id=>games.find(game=>game.id===id);
const lock='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="8" width="12" height="9" rx="2"/><path d="M6.5 8V6a3.5 3.5 0 0 1 7 0v2M10 11v3"/></svg>';
const icon='<svg viewBox="0 0 30 26" aria-hidden="true"><path d="M10 5h10q5 0 6 6l2 9q0 5-4 3l-5-5h-8l-5 5q-4 2-4-3l2-9q1-6 6-6Z"/><path d="M7 12h6M10 9v6M19 13h.5M22 10h.5"/></svg>';

export function createArcade({state,blocked,play,back}){
  const dialog=document.createElement('dialog');
  dialog.id='island-arcade';
  dialog.setAttribute('aria-labelledby','arc-title');
  dialog.innerHTML=`
    <header><h2 id="arc-title">${icon} Island Arcade</h2>
      <span id="arc-stats"></span><button id="arc-close" aria-label="Close arcade">×</button>
    </header>
    <div class="arc-layout">
      <nav aria-label="Games by island level"></nav>
      <section class="arc-detail">
        <canvas width="200" height="78" aria-hidden="true"></canvas>
        <div id="arc-info" aria-live="polite"></div>
        <div id="arc-controls"></div>
        <div id="arc-error" role="alert"></div>
      </section>
    </div>`;
  document.body.append(dialog);
  const el=selector=>dialog.querySelector(selector);
  const nav=el('nav'), controls=el('#arc-controls');
  let chosen='quests',busy=false;
  function show(id) {
    const game=gameById(id);
    if(!game)return;
    chosen=game.id;
    for(const button of nav.children)button.setAttribute('aria-pressed',String(button.dataset.game===chosen));
    cover(el('canvas').getContext('2d'),chosen);
    const {xp,done}=state(),remaining=(game.level-1)*XP_PER_LEVEL-xp;
    const reason=blocked(id);
    el('#arc-error').textContent='';
    const type=id==='quests'?done.length+' / '+TASKS.length+' quests cleared':game.type;
    el('#arc-info').innerHTML=`<small>LV ${game.level} &nbsp; / &nbsp; ${type}</small>
      <h3>${game.name}</h3><p>${game.description}</p>`;
    if(reason){
      controls.innerHTML='<p class="arc-lock"></p><button data-action="back">Back to island</button>';
      el('.arc-lock').textContent=reason;
    }else if(remaining>0){
      controls.innerHTML=`<div class="arc-lock">${lock} Earn ${remaining} more XP for level ${game.level}</div>
        <button data-action="quests">Find quests →</button>`;
    }else if(id==='quests'){
      controls.innerHTML=`<button data-action="tasks">Quest board →</button>
        <div class="arc-links"><button data-action="park">Fun Park</button><button data-action="arena">Brain Arena</button>
        <button data-action="lab">AI Lab</button><button data-action="map">Island map</button></div>`;
    }else if(id==='race'){
      controls.innerHTML='<button data-action="practice">Practice run →</button><button data-action="ranked">Ranked lobby →</button>';
    }else{
      const label=id==='room'?'Open Agent mode':id==='desk'?'Open Command Centre':'Play '+game.name;
      controls.innerHTML=`<button data-action="start">${label} →</button>`;
    }
  }
  function open(id=chosen){
    const current=levelOf(state().xp);
    const next=games.find(g=>g.level>current);
    el('#arc-stats').textContent='LV '+current+'  ·  '+(next?((next.level-1)*XP_PER_LEVEL-state().xp)+' XP to LV '+next.level:'All games open');
    nav.innerHTML=games.map(g=>{
      const locked=g.level>current;
      return `<button data-game="${g.id}" class="${locked?'arc-locked':''}" aria-label="${g.name}, level ${g.level}${locked?', locked':''}">
        <span>LV ${g.level}</span>${g.name}${locked?lock:'<b aria-hidden="true">›</b>'}</button>`;
    }).join('');
    show(id);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    el('[aria-pressed="true"]').focus({preventScroll:true});
  }
  function dismiss(){
    if(busy)return;
    dialog.close();
    back();
  }
  el('#arc-close').onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();dismiss();};
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const {left,right,top,bottom}=dialog.getBoundingClientRect();
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dismiss();
  };
  nav.onclick=e=>{
    const item=e.target.closest('[data-game]');
    if(item&&!busy){
      show(item.dataset.game);
      if(matchMedia('(max-width:700px)').matches)dialog.scrollTop=0;
    }
  };
  controls.onclick=async e=>{
    const button=e.target.closest('[data-action]');
    if(!button||busy)return;
    const action=button.dataset.action;
    if(action==='quests'){show('quests');el('[data-game="quests"]').focus({preventScroll:true});return;}
    if(action==='back')return dismiss();
    const game=gameById(chosen);
    if(levelOf(state().xp)<game.level||blocked(chosen))return show(chosen);
    busy=true;
    dialog.setAttribute('aria-busy','true');
    try {
      await play(game,action,()=>dialog.close());
    }catch(error){
      console.error(error);
      open(game.id);
      el('#arc-error').textContent='Could not start this game. Please try again.';
    }finally{busy=false;dialog.removeAttribute('aria-busy');}
  };
  return {open,get active(){return dialog.open;},levelChanged(before,after,toast){
    const unlocked=games.filter(g=>g.level>before&&g.level<=after);
    if(unlocked.length)toast('New in Island Arcade',unlocked.map(g=>g.name).join(' · '),'achieve','🎮');
    if(dialog.open)open();
  }};
}

// Keep the explorer and the course's own progress store intact, including on mobile.
export function openSaga(game,back){
  const shell=document.createElement('dialog');
  shell.id='arc-course';
  shell.setAttribute('aria-label',game.name);
  shell.innerHTML='<header><button>← Island Arcade</button><strong></strong></header><iframe></iframe>';
  shell.querySelector('strong').textContent=game.name;
  const frame=shell.querySelector('iframe');
  frame.title=game.name;
  frame.src=game.url;
  function exit(){shell.close();shell.remove();back();}
  shell.querySelector('button').onclick=exit;
  shell.oncancel=e=>{e.preventDefault();exit();};
  frame.onload=()=>{
    // The shell owns navigation. Do not load the entire portfolio inside the course.
    const home=frame.contentDocument?.querySelector('#map-hud .back');
    if(home)home.style.visibility='hidden';
  };
  document.body.append(shell);
  shell.showModal();
}
