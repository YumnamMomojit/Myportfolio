import { TASKS } from '../js/data.js';
import { esc } from '../js/utils.js';
import { agentColor, agentName, createPeers, landingSpot } from './peers.js';

const params = new URLSearchParams(location.search);
const guest = params.get('lab') === 'join';
const tierURL = new URL('./lab.json',import.meta.url);
const endpoint = new URL('./lab.php',import.meta.url);
const questName = id => TASKS.find(q=>q.id===id)?.title || '';
const formatTime = seconds => Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

async function send(message, keepalive=false) {
  const response = await fetch(endpoint,{
    method:'POST', headers:{'Content-Type':'application/json','X-Island-Lab':'1'},
    body:JSON.stringify(message), keepalive, signal:AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error),{status:response.status});
  return data;
}

export function installLab({scene,world,player,canvas,state,setTag,levelOf,toast,spawnAgent,openWorkflow,deskLevel}) {
  const peers = createPeers(scene,player);
  if (guest) {
    document.querySelector('#btn-reset').hidden=true;
    document.querySelector('#rename-form').hidden=true;
  }
  const chip = document.createElement('button');
  chip.id='lab-chip';
  chip.className='glass';
  chip.setAttribute('aria-haspopup','dialog');
  chip.innerHTML='<span><i></i> Agent mode</span><b></b>';
  document.querySelector('.player-card').after(chip);
  const dialog = document.createElement('dialog');
  dialog.id='agent-lab';
  dialog.setAttribute('aria-labelledby','lab-title');
  dialog.innerHTML=`
    <header><div><small class="lab-kicker">Cloud Island &nbsp; / &nbsp; Unranked</small>
    <h2 id="lab-title">Agent mode</h2></div><button id="lab-close" aria-label="Return to island">×</button></header>
    <p id="lab-status" role="status"></p>
    <section id="lab-entry">
      <button type="button" id="lab-fwe"><span>Certificate Desk<small>Agent Command Centre · Live inference &amp; rewind</small></span><b aria-hidden="true">→</b></button>
      <p>Create a room, then use <strong>Spawn agent</strong> to add a robot in a new tab. Each agent has its own camera and controls.</p>
      <div id="lab-tiers"></div><p id="lab-level"></p>
      <form id="lab-form"><label for="lab-name">Your room alias</label>
      <div class="lab-actions"><input id="lab-name" maxlength="20" placeholder="Agent 01" autocomplete="off" spellcheck="false">
      <button class="lab-primary" type="submit">Create room</button></div></form>
      <p class="lab-note">People with the invite can see your alias, location, level and quest progress. Your other saved data stays private.</p>
      <div class="lab-actions">
        <button id="lab-play" class="lab-primary">Explore to level 5</button>
        <a href="./island.html">Change mode</a>
      </div>
    </section>
    <section id="lab-room" hidden>
      <div id="lab-summary"></div>
      <div id="lab-share"><div class="lab-actions">
        <a id="lab-spawn" class="lab-primary" target="_blank" rel="noopener noreferrer">+ Spawn agent ↗</a>
        <button id="lab-copy">Copy invite</button></div>
        <input readonly id="lab-link" aria-label="Agent invitation link">
        <p class="lab-note">Open the invite once per agent in a separate browser. Keep the host tab open.</p>
      </div>
      <label for="lab-target">My next quest</label>
      <select id="lab-target"></select>
      <div class="lab-head"><b>Connected agents</b><span>Quests</span></div>
      <ol id="lab-roster" aria-label="Connected agents"></ol>
      <details><summary id="lab-tally"></summary><ul id="lab-left"></ul></details>
      <div class="lab-actions"><button id="lab-return" class="lab-primary">Back to island</button>
      <button id="lab-leave"></button></div>
    </section>
    <section id="lab-retry" hidden>
      <button id="lab-rejoin" class="lab-primary">Retry connection</button>
      <a href="./arena/index.html">Return to arena</a>
    </section>`;
  document.body.append(dialog);
  const el = id=>dialog.querySelector('#lab-'+id);
  const status = message=>{ el('status').textContent=message; };
  const hostLevel = ()=>levelOf(state().xp);
  let tiers, session, board, timer, failures=0, starting=false, target='', initial=new Set();
  let previousRoster='', previousTally='';
  const seat = ()=>board?.agents.find(a=>a.slot===board.slot);
  const identity = ()=>seat() && {color:agentColor(board.slot), name:agentName(seat()), alias:seat().alias};

  function updateChip() {
    chip.classList.toggle('active',!!board);
    chip.querySelector('b').textContent = board ?
      (failures ? 'Reconnecting…' : board.agents.length+' / '+board.capacity+' online') :
      (hostLevel()<5 ? 'Unlock at LV 5' : 'Create room');
  }
  function entry() {
    const level=hostLevel();
    const locked=level<5;
    const deskLocked=level<deskLevel;
    el('fwe').toggleAttribute('data-locked',deskLocked);
    el('fwe').querySelector('small').textContent=deskLocked?
      'LV '+deskLevel+' · View unlock requirements':'Agent Command Centre · Live inference & rewind';
    el('form').hidden=locked;
    el('play').hidden=!locked;
    el('level').textContent=locked ? 'You’re at level '+level+'. Earn '+(1000-state().xp)+' more XP to host.' :
      'Level '+level+' · Up to '+(tiers?.filter(t=>level>=t.level).at(-1)?.capacity || '…')+' characters, including you.';
    if (tiers) el('tiers').innerHTML=tiers.map(t=>
      `<div class="${level>=t.level?'earned':''}"><small>LV ${t.level}</small><b>${t.capacity}</b> agents</div>`).join('');
  }
  function open() {
    if (!dialog.open) dialog.showModal();
    if (board || guest) return;
    entry();
    if (!tiers) fetch(tierURL).then(r=>r.json()).then(data=>{tiers=data;entry();})
      .catch(()=>{el('tiers').textContent='LV 5 · 3 agents    /    LV 10 · 5    /    LV 15 · 7    /    LV 25 · 10';});
  }
  function updateBoard(data) {
    if (board && data.capacity>board.capacity) toast('Agent limit increased',data.capacity+' characters can now play together.','level','↗');
    board=data;
    peers.update(data.agents,data.slot);
    updateChip();
    const host=data.agents[0];
    const full=data.agents.length>=data.capacity;
    const mine=seat();
    el('summary').textContent=`${data.agents.length}/${data.capacity} online  ·  Host LV ${levelOf(host.xp)}  ·  ${formatTime(data.now-data.started)}${full?'  ·  Full':''}`;
    el('share').hidden=guest || full;
    const rows=data.agents.map(a=>{
      const label = a.slot===data.slot?' · You':a.slot===1?' · Host':'';
      const distance = a.pose && mine.pose && a!==mine ? ' · '+Math.round(Math.hypot(a.pose[0]-mine.pose[0],a.pose[2]-mine.pose[2]))+' m' : '';
      return `<li style="--agent:${agentColor(a.slot)}"><i>${a.slot}</i>
        <div><b>${esc(a.alias+label)}</b><small>LV ${levelOf(a.xp)} · ${esc(a.zone)}${distance}</small>
        ${a.target?'<small>→ '+esc(questName(a.target))+'</small>':''}</div><strong>${a.done.length}</strong></li>`;
    }).join('');
    if (rows!==previousRoster) el('roster').innerHTML=previousRoster=rows;
    const tally=data.completed.join(',');
    if (tally!==previousTally) {
      previousTally=tally;
      const remaining=TASKS.filter(t=>!data.completed.includes(t.id));
      el('tally').textContent=data.completed.length+' / '+TASKS.length+' team quests · '+(remaining.length?'View remaining':'All complete!');
      el('left').innerHTML=remaining.map(t=>'<li>'+esc(t.title)+'</li>').join('');
    }
  }
  function payload(action) {
    const p=player.pos;
    const done=state().done.filter(id=>!initial.has(id));
    if (done.includes(target)) target=el('target').value='';
    return {action, ...session, xp:state().xp, pose:[p.x,p.y,p.z,player.yaw%(2*Math.PI)].map(n=>+n.toFixed(3)),
      ground:player.onGround, ride:player.vehicle, zone:document.querySelector('#zone-name').textContent,
      done,target};
  }
  async function sync() {
    const current=session;
    if (!current) return;
    let delay=240;
    try {
      const data=await send(payload('sync'));
      if (current!==session) return;
      if (failures) status('');
      failures=0;
      updateBoard(data);
      if (data.agents.length===1 && !dialog.open) delay=950;
    } catch (err) {
      if (current!==session) return;
      if ([403,410,422].includes(err.status)) return disconnect(err.message);
      delay=Math.min(7000,500*2**(++failures));
      updateChip();
      status('Connection interrupted. Reconnecting…');
    }
    timer=setTimeout(sync,document.hidden?Math.max(1400,delay):delay);
  }
  function disconnect(message='') {
    clearTimeout(timer);
    session=board=null;
    peers.clear();
    setTag();
    updateChip();
    el('room').hidden=true;
    el('retry').hidden=!guest;
    el('entry').hidden=guest;
    el('close').hidden=guest;
    status(message);
    if (guest) {
      el('rejoin').hidden=true;
      open();
    } else {
      if (message) toast('Agent mode',message,'info','↗');
      entry();
    }
  }
  async function connect() {
    if (starting || session) return;
    starting=true;
    status(guest?'Joining the room…':'Opening room…');
    el('form').querySelector('button').disabled=true;
    el('retry').hidden=true;
    if (guest) {
      el('entry').hidden=el('close').hidden=true;
      open();
    }
    initial=new Set(state().done);
    previousTally=previousRoster=null;
    failures=0;
    target='';
    try {
      const alias=guest ? params.get('agent') || '' : el('name').value.trim();
      const data=await send({...payload(guest?'join':'create'),room:location.hash.slice(1),alias});
      session={room:data.room,key:data.key};
      const mine=data.agents.find(a=>a.slot===data.slot);
      if (guest) spawnAgent(mine,landingSpot(world,data.agents,data.slot));
      el('entry').hidden=true;
      el('room').hidden=el('close').hidden=false;
      el('share').hidden=guest;
      if (!guest) {
        const link=new URL('./island.html?lab=join',location.href);
        link.hash=data.room;
        el('link').value=el('spawn').href=link.href;
      }
      el('leave').textContent=guest?'Leave room':'Close room';
      el('target').replaceChildren(new Option('Free exploration',''),...TASKS.filter(t=>!initial.has(t.id)).map(t=>new Option(t.title,t.id)));
      status('');
      updateBoard(data);
      setTag(identity());
      if (guest) {
        dialog.close();
        toast('Joined as '+mine.alias,'Open Agent mode to pick a quest and see the team.','info','↗');
      }
      sync();
    } catch (err) {
      status(err.status ? err.message : 'Could not reach the lab. Check the connection and retry.');
      el('retry').hidden=!guest;
    } finally {
      starting=false;
      el('form').querySelector('button').disabled=false;
    }
  }
  function leave() {
    if (!session) return;
    const request={action:'leave',...session};
    disconnect(guest?'You left the room.':'Room closed. You can keep exploring.');
    send(request,true).catch(()=>{}); // The server also expires abandoned seats.
  }
  chip.onclick=open;
  el('fwe').onclick=async()=>{
    el('fwe').disabled=true;
    try {
      await openWorkflow(open);
      dialog.close();
    } catch(err) {
      console.error(err);
      status('Certificate Desk could not load. Please retry.');
    } finally { el('fwe').disabled=false; }
  };
  el('form').onsubmit=e=>{e.preventDefault();connect();};
  el('close').onclick=el('play').onclick=el('return').onclick=()=>dialog.close();
  el('rejoin').onclick=connect;
  el('target').onchange=e=>{target=e.target.value;};
  el('copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(el('link').value);
      status('Invitation copied.');
    } catch {
      el('link').select();
      status('Copy the selected link to invite another agent.');
    }
  };
  el('leave').onclick=()=>{
    if (!guest && board.agents.length>1 && el('leave').textContent==='Close room') {
      el('leave').textContent='Confirm close';
      status('Closing disconnects every agent.');
      return;
    }
    leave();
  };
  dialog.oncancel=e=>{if (guest && !session) e.preventDefault();};
  dialog.onclose=()=>{
    if (board && !guest) el('leave').textContent='Close room';
    if (!failures) status('');
    canvas.focus({preventScroll:true});
  };
  addEventListener('pagehide',e=>{
    if (!e.persisted && session) send({action:'leave',...session},true).catch(()=>{});
  });
  updateChip();
  return {
    identity,open,join:connect,
    get inRoom(){return !!session||starting;},
    animate(dt) { if (board) peers.animate(dt); },
    mapPeers:()=>board ? peers.mapPeers() : undefined,
    levelChanged(before,after) {
      if (!board && before<5 && after>=5) toast('Spawning unlocked','Open Agent mode and create a room for three agents.','level','↗');
      updateChip();
      if (!board && dialog.open) entry();
    },
  };
}
