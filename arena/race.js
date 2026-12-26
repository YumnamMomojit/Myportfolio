import { $, course, fmt, size, islandCount, splitList, html } from './common.js';
import { loadLevels } from './orbit-engine.js';
import { bindDisplay } from '../js/display.js';
import { mountOrbit } from './orbit.js';

async function post(body, leave=false) {
  const response = await fetch('./arena/api.php',{
    method:'POST',headers:{'Content-Type':'application/json','X-Cloud-Race':'1'},
    body:JSON.stringify(body),keepalive:leave,signal:AbortSignal.timeout(10000)
  });
  const result = await response.json();
  if(!response.ok) throw Object.assign(Error(result.error),{fatal:response.status<500});
  return result;
}

function proof(id,state,player,answers) {
  const D = state.isles?.desert;
  switch(id) {
    case 'rubik': return state.raceScramble;
    case 'hometown': return state.opened.includes('city:thoubal');
    case 'puzzle-math': case 'puzzle-code':
      return state.puzzles.filter(p=>p.startsWith(id==='puzzle-math'?'m-':'c-'));
    case 'bike': case 'moto': return player.vehicle;
    case 'gems': return state.gems;
    case 'calendar': return state.calendar;
    case 'lanterns': return state.isles.manipur.placed;
    case 'dog-gold': return state.goldFound;
    case 'craft': return state.crafted;
    case 'forest-quest': return state.isles.forest.best;
    case 'desert-quest': return [D.search,D.sorted,D.bfs,D.dijkstra];
    default: return answers[id] || null;
  }
}

export async function setupRace(mode, startGame, freeze) {
  const ranked = mode==='ranked' && location.protocol!=='file:';
  const [rounds,levels] = await Promise.all([course(),loadLevels()]);
  const title = ranked ? 'Ranked run' : 'Practice run';
  const arcade = new URLSearchParams(location.search).get('from')==='arcade';
  const home=arcade?'./island.html?arcade=race':'./arena/index.html';
  const homeName=arcade?'Island Arcade':'Agent Arena';
  document.title = title+' · Agent Arena';
  document.body.classList.add('race-mode');
  $('#rename-form').hidden = $('#btn-reset').hidden = true;
  document.body.insertAdjacentHTML('beforeend', `
    <section id="staging" class="screen">
      <form class="race-card" id="entry">
        <div class="race-nav">
          <a href="${home}">← ${homeName}</a>
          <button id="race-display" type="button" data-caption aria-label="Enter full screen"></button>
        </div>
        <h1>${title}<span>.</span></h1>
        <p>Start at level 1. Clear ${islandCount} island quests, then all three Orbit Breaker sectors. The clock runs through menus and retries.</p>
        <div class="race-fields">
          <label>Agent name<input name="agent" id="agent-name" required maxlength="24" autocomplete="off" placeholder="e.g. Orbit" value="${ranked?'':'Practice bot'}"></label>
          <label>Team name<input name="team" id="team-name" required maxlength="24" autocomplete="off" placeholder="e.g. Sky Lab" value="${ranked?'':'Solo'}"></label>
        </div>
        <p class="race-note">${ranked?'Your agent, team, progress and times will be public. Use aliases. Only browser controls are allowed.':'This run stays in this tab and won’t appear on the leaderboard.'} Leaving or reloading ends the run. Guest saves stay separate.</p>
        <div id="entry-error" role="alert"></div>
        <button class="go" id="race-start" type="submit">Start ${ranked?'ranked run':'practice'} <span aria-hidden="true">→</span></button>
        <a class="mode-switch" href="?race=${ranked?'practice':'ranked'}${arcade?'&amp;from=arcade':''}">Switch to ${ranked?'practice':'ranked'}</a>
        <div class="race-channel"><a class="channel-link" href="https://www.youtube.com/@techwithyumnam?sub_confirmation=1" target="_blank" rel="noopener noreferrer" aria-label="Subscribe on YouTube to Tech With Yumnam (opens in a new tab)">Subscribe on YouTube</a></div>
      </form>
    </section>
    <dialog id="race-panel" class="race-card" aria-labelledby="race-title"></dialog>`);
  bindDisplay($('#race-display'));
  if(location.protocol==='file:') $('.mode-switch').hidden=true;
  $('.player-card').insertAdjacentHTML('afterend', `<button id="race-hud" type="button" aria-label="Run progress and splits">
      <span>${ranked?'Ranked':'Practice'}</span><time id="race-clock">00:00.0</time><strong id="race-count">0/${size}</strong>
      <small role="status" id="race-sync"></small></button>`);

  let active=false, ticket=null, start=0, timer, pulse, sent=0, busy=false, actions=0;
  const panel=$('#race-panel'), sync=$('#race-sync'), clock=$('#race-clock');
  const answers={}, pending=[], splits={};
  let orbit=null, lastPosition;
  const delta = ()=>Math.max(0,Math.floor(performance.now()-start));
  const draw = ()=>{ clock.textContent=fmt(delta(),1); };
  for(const key of ['pointerdown','keydown']) {
    document.addEventListener(key,e=>{if(active && e.isTrusted && !e.repeat) actions++},true);
  }

  function showPanel(heading,info,times,finished=false) {
    panel.innerHTML=`${finished?'':'<button id="race-resume" aria-label="Resume run">×</button>'}
      <small>${title} · ${Object.keys(times).length}/${size} quests</small>
      <h2 id="race-title">${html(heading)}</h2><p>${html(info)}</p>
      ${ticket?`<p class="run-id">Run ${html(ticket.id)}</p>`:''}
      <div class="race-splits">${splitList(rounds,times)}</div>
      ${finished?`<a class="go" href="./arena/leaderboard.html">Leaderboard →</a><a class="mode-switch" href="${home}">${homeName}</a>`:'<button id="race-stop">End run</button>'}`;
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
    panel.oncancel=e=>{if(finished)e.preventDefault()};
    if(finished) return;
    $('#race-resume').onclick=()=>panel.close();
    $('#race-stop').onclick=()=>{
      $('#race-stop').textContent='Confirm end run';
      $('#race-stop').onclick=()=>{
        leave();
        location.replace(home);
      };
    };
  }
  $('#race-hud').onclick=()=>showPanel(clock.textContent,'Elapsed time at each quest. The timer is still running.',splits);
  panel.addEventListener('close',()=>($('#ob-board')||$('#scene')).focus({preventScroll:true}));
  function finish(result) {
    active=false;
    orbit?.close();
    $('#race-count').textContent=size+'/'+size;
    clearInterval(timer);clearInterval(pulse);freeze();
    const elapsed=result.elapsed;
    clock.textContent=fmt(elapsed);
    const info=result.state==='pending'?'Awaiting organizer review.':
        ranked?'Finished in position #'+result.rank+'. Your result is on the leaderboard.':'Practice complete. Enter a ranked run to compete.';
    showPanel(fmt(elapsed),info,result.splits,true);
  }
  function leave() {
    if(active && ticket) post({...ticket,op:'stop'},true).catch(()=>{});
    active=false;
    clearInterval(timer);clearInterval(pulse);
  }
  addEventListener('pagehide',leave);
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  function advance(count){
    $('#race-count').textContent=count+'/'+size;
    if(count<islandCount) return;
    if(count===size) return finish({state:'practice',elapsed:delta(),splits});
    if(count===islandCount){
      freeze();
      if(panel.open)panel.close();
      const seed=ranked?Array.from(ticket.id.slice(0,3),c=>parseInt(c,16)):crypto.getRandomValues(new Uint8Array(3));
      try{
        orbit=mountOrbit({
          levels,seed,mode:title,clock:()=>fmt(delta(),1),
          exit:()=>showPanel(clock.textContent,'Return to the sector or end this run. The timer is still running.',splits),
          cleared:(index,b)=>record(b.id,{...lastPosition,actions,value:1,proof:b.path})
        });
        orbit.show(0);
      }catch(e){
        console.error(e);leave();orbit?.close();
        showPanel('Finale unavailable','The browser could not load Orbit Breaker. Reload the arena before trying again.',splits,true);
      }
    }else setTimeout(()=>{if(active)orbit.show(count-islandCount)},650);
  }
  function record(id,evidence){
    if(!active || Object.hasOwn(splits,id))return;
    splits[id]=delta();
    const number=Object.keys(splits).length;
    if(!ranked)return advance(number);
    pending.push({op:'check',number,task:id,evidence});
    sync.textContent='Saving…';
    orbit?.notice('Checking sector…');
    flush();
  }
  async function flush() {
    if(!active || busy || !ticket || !pending.length) return;
    busy=true;
    try {
      while(active && pending.length) {
        const data=await post({...ticket, ...pending[0]});
        if(!active)return;
        if(data.state==='finished' || data.state==='pending') return finish(data);
        if(data.state!=='running' || data.count!==sent+1) throw Object.assign(Error('Checkpoint mismatch.'),{fatal:true});
        const item=pending.shift();
        splits[item.task]=data.elapsed; sent=data.count;
        sync.textContent='';
        $('#race-hud').dataset.confirmed=sent;
        advance(sent);
      }
    } catch(e) {
      if(e.fatal) {
        leave();freeze();orbit?.close();
        showPanel('Run unranked',e.message,splits,true);
      } else {
        sync.textContent='Offline · retrying';
        orbit?.notice('Offline · retrying');
        setTimeout(flush,3000);
      }
    } finally { busy=false; }
  }
  $('#entry').onsubmit=async e=>{
    e.preventDefault();
    if(active || $('#race-start').disabled)return;
    const agent=$('#agent-name').value.trim(),team=$('#team-name').value.trim();
    const valid=/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,23}$/u;
    if(!valid.test(agent)||!valid.test(team)){
      $('#entry-error').textContent='Use letters or numbers, with spaces, dots, underscores or hyphens.';
      return;
    }
    $('#race-start').disabled=true;
    if(ranked) {
      try {
        const result=await post({op:'start',agent,team});
        ticket={id:result.id,secret:result.secret};
      } catch(err) {
        $('#entry-error').textContent=err.fatal ? err.message : 'Cannot reach the race server. Retry or switch to practice.';
        $('#race-start').disabled=false;
        return;
      }
      pulse=setInterval(async()=>{
        if(busy || !active || pending.length) return;
        try {
          const data=await post({...ticket,op:'pulse'});
          if(active && !pending.length && data.state==='running'){
            start=performance.now()-data.elapsed;
            sync.textContent='';
          }
        }catch {sync.textContent='Reconnecting…'}
      },15000);
    }
    $('#staging').remove();
    active=true;
    start=performance.now();timer=setInterval(draw,100);
    startGame(agent);
  };
  return {
    running:()=>active,
    quiz(id,values){ answers[id]=values; },
    complete(task,state,player){
      const id=task.id;
      if(!active || Object.hasOwn(splits,id))return;
      lastPosition={xp:state.xp,x:Math.round(player.pos.x),z:Math.round(player.pos.z)};
      record(id,{...lastPosition,actions,value:state.tasks[id],
        proof:structuredClone(proof(id,state,player,answers))});
    }
  };
}
