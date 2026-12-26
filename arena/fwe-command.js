import {crew} from './fwe-common.js';

const roles=Object.keys(crew);
const agents=roles.map(role=>crew[role].name);
const icon=(path,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const symbol=icon('M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4M8 10v4M16 16v4',21);
const rewind=icon('M3 12l8-7v14zM12 12l9-7v14z');
const robot=icon('M12 2v4M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2M9 11v3m6-3v3M1 11v4m22-4v4',21);
const models={registry:'Decision tree',review:'Decision tree',attendance:'Linear regression'};
const stamp=ms=>String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0');
const duration=n=>n===null?'—':n<.001?'<0.01 ms':n.toFixed(n<10?2:1)+' ms';
const team=roles.map(key=>{
  const {name,title,color}=crew[key];
  return `<div class="fc-agent" style="--ink:${color}">
    <div><i>${robot}</i>
     <select id="fc-pilot-${key}" aria-label="${title} agent">${agents.map(agent=>
       '<option'+(name===agent?' selected':'')+'>'+agent+'</option>').join('')}</select>
     <span>${title}</span></div>
    <select id="fc-${key}" aria-label="${title} decision engine">
    <option value="model">${models[key]} · Local</option><option value="rule">Rules only</option>
   </select></div>`;
}).join('');
const layout=`
 <div class="fc-heading">${symbol}<h3>Agent Command Centre</h3>
   <button id="fc-collapse" aria-label="Hide Command Centre">${icon('M6 6l12 12M6 18 18 6')}</button></div>
 <nav aria-label="Command Centre views">
  <button data-page="team">Team</button>
  <button data-page="metrics">Inference</button>
  <button data-page="rewind" disabled>Rewind</button>
 </nav>
 <section id="fc-team">
    <div class="fc-row"><b>Desk assignments</b><span>3 agents</span></div>
    ${team}
    <div class="fc-row"><label for="fc-budget">Prediction budget</label><output id="fc-cap"></output></div>
    <input type="range" min="0" max="30" step="3" value="30" id="fc-budget">
    <p id="fc-explain"></p>
    <p class="fc-note" id="fc-lock">Local models run in this browser. No API key or cloud tokens required.</p>
 </section>
 <section id="fc-metrics" hidden>
   <div class="fc-row"><b>Live inference</b><span id="fc-state"></span></div>
   <div class="fc-pair">
     <div>Predictions<strong id="fc-total"></strong></div>
     <div>Mean latency<strong id="fc-mean"></strong></div>
   </div>
   <div class="fc-plot">
    <svg viewBox="0 0 300 64" role="img" aria-label="Prediction latency by call" preserveAspectRatio="none">
      <path d="M1 4H299 M1 31H299 M1 59H299" stroke="#ffffff24" stroke-dasharray="3 4" fill="none"/>
      <g id="fc-chart"></g>
    </svg>
    <div class="fc-row"><span>Worker round trip</span><span id="fc-peak"></span></div>
   </div>
   <div id="fc-usage"></div>
   <div class="fc-network">
     <div class="fc-row"><span>Workflow requests</span><b id="fc-http"></b></div>
     <div class="fc-row"><span>Rule decisions</span><b id="fc-rules"></b></div>
     <div class="fc-row"><span>LLM tokens</span><b>0 · On device</b></div>
   </div>
   <div class="fc-row"><b>Activity</b><span id="fc-progress"></span></div>
   <ol id="fc-trace"></ol>
 </section>
 <section id="fc-rewind" hidden>
   <div class="fc-row"><b>Agent Rewind</b><span id="fc-mark"></span></div>
   <div id="fc-point"></div>
   <input type="range" id="fc-slider" aria-label="Saved step" min="0" value="0">
   <div class="fc-controls">
    <button id="fc-back" aria-label="Previous step">${icon('M7 5v14M19 5l-9 7 9 7z')}</button>
    <button id="fc-play">Play steps</button>
    <button id="fc-next" aria-label="Next step">${icon('M17 5v14M5 5l9 7-9 7z')}</button>
   </div>
   <div id="fc-jumps"></div>
   <div class="fc-branch">
     <b>Change the late credit</b>
     <p id="fc-original"></p>
     <div class="fc-options">
       <select id="fc-credit" aria-label="Alternative attendance credit">${[0,5,10,15,20].map(n=>'<option value="'+n+'">+'+n+' min</option>').join('')}</select>
       <button id="fc-fork">Run what-if</button>
     </div>
     <p id="fc-comparison" aria-live="polite">Reuse both reports and rerun Review. The original score stays unchanged.</p>
   </div>
   <button id="fc-return">Return to result</button>
 </section>`;

// A timeline of immutable browser observations, independent of the judge's clock.
export function createCommand(dialog,actions) {
  const panel=document.createElement('aside');
  panel.id='fc-panel';
  panel.setAttribute('aria-label','Agent Command Centre');
  panel.innerHTML=layout;
  dialog.append(panel);
  const get=id=>panel.querySelector('#fc-'+id);
  const buttons=[...panel.querySelectorAll('nav button')];
  const open=document.createElement('button');
  open.id='fc-open';open.innerHTML=symbol+'<span>Command Centre</span>';
  open.setAttribute('aria-label','Open Command Centre');
  dialog.querySelector('.fw-tools').prepend(open);
  const go=document.createElement('button');
  go.id='fc-go';go.innerHTML=rewind+' Rewind';
  dialog.querySelector('.fw-buttons').prepend(go);
  const small=matchMedia('(max-width:1030px), (max-height:610px)');
  let page='team',journal=[],cursor=0,amend=-1,playing,mode='ready',rootResult;
  let stats,available={},forking=false;
  function toggle(on){
    dialog.classList.toggle('fc-wide',on&&!small.matches);
    panel.hidden=!on;open.hidden=on;
    open.setAttribute('aria-expanded',String(on));
  }
  small.addEventListener('change',()=>toggle(!small.matches));
  get('collapse').onclick=()=>{toggle(false);open.focus();};
  open.onclick=()=>toggle(true);
  function stop(){
    clearInterval(playing);playing=null;get('play').textContent='Play steps';
  }
  function show(pageId){
    if(pageId!=='rewind')stop();
    page=pageId;
    for(const b of buttons){
      const active=b.dataset.page===page;
      b.setAttribute('aria-pressed',String(active));
      get(b.dataset.page).hidden=!active;
    }
    if(page==='metrics')render();
  }
  for(const b of buttons)b.onclick=()=>{
    if(b.dataset.page==='rewind')inspect();
    else { if(mode==='replay'||mode==='compare')restore(false); show(b.dataset.page); }
  };
  function config(){
    const selected=roles.filter(role=>get(role).value==='model');
    const cap=Math.min(Number(get('budget').value),selected.length*10);
    const policies={};
    for(const role of roles){
      const i=selected.indexOf(role);
      policies[role]={model:i!==-1,limit:i<0?0:Math.floor(cap/selected.length)+Number(i<cap%selected.length)};
    }
    return {policies,cap};
  }
  function explain(){
    const {policies,cap}=config();
    get('cap').textContent=cap+' / 30';
    get('explain').textContent=roles.map(r=>crew[r].name+' '+policies[r].limit).join(' · ')+'. Rules handle remaining rows.';
  }
  get('team').oninput=explain;
  get('team').onchange=explain;
  // A swap is atomic. Even after reassignment each desk has exactly one pilot.
  function assign(){
    for(const role of roles){
      const select=get('pilot-'+role);
      select.value=crew[role].name;
      select.closest('.fc-agent').style.setProperty('--ink',crew[role].color);
      actions.assign(role);
    }
    explain();
  }
  for(const role of roles)get('pilot-'+role).onchange=e=>{
    const other=roles.find(key=>crew[key].name===e.target.value);
    if(mode==='ready'&&other&&other!==role){
      for(const key of ['name','color']){
        [crew[role][key],crew[other][key]]=[crew[other][key],crew[role][key]];
      }
    }
    assign();
  };
  function lock(yes){
    for(const role of roles){
      get(role).disabled=yes||available[role]===false;
      get('pilot-'+role).disabled=yes;
    }
    get('budget').disabled=yes;
    get('lock').textContent=yes?'Configuration locked for this run. Use New run to change it.':
      'Local models run in this browser. No API key or cloud tokens required.';
  }
  function reset(){
    stop();mode='ready';rootResult=null;forking=false;available={};journal=[];cursor=0;amend=-1;
    stats={samples:[],rules:0,errors:0,calls:0,http:0,activity:[],done:0};
    buttons[2].disabled=true;
    buttons[0].disabled=buttons[1].disabled=false;
    go.hidden=true;
    get('credit').value='5';
    get('comparison').textContent='Reuse both reports and rerun Review. The original score stays unchanged.';
    lock(false);explain();show('team');toggle(!small.matches);
  }
  function availability(role,ready){
    actions.assign(role);
    available[role]=ready;
    if(!ready){
      get(role).value='rule';get(role).disabled=true;
      get('lock').textContent='A worker could not load. Its desk will use rules.';
      explain();
    }
  }
  function begin(){
    lock(true);mode='live';show('metrics');
    if(small.matches)toggle(false);
    return config().policies;
  }
  function net({ms,ok}){
    stats.calls++;stats.http+=ms;
    if(!ok)stats.errors++;
    if(page==='metrics')renderNetwork();
  }
  function record(label,snap,data={}) {
    const {role,source,ms}=data;
    if(data.type==='entry'){
      stats.done++;
      if(source==='model') stats.samples.push({role,ms});
      else stats.rules++;
    }
    stats.activity.unshift({label,time:snap.time,role});
    stats.activity.length=Math.min(5,stats.activity.length);
    if(!forking){
      if(data.type==='amend')amend=journal.length;
      journal.push(structuredClone({label,snap,stats,kind:data.type}));
    }
    if(page==='metrics')render();
  }
  function renderNetwork(){
    const {calls,http,errors}=stats;
    get('http').textContent=calls+' · '+(calls?Math.round(http/calls)+' ms avg':'—')+(errors?' · '+errors+' failed':'');
  }
  function render(){
    const {samples,rules,done,activity}=stats;
    open.querySelector('span').textContent=mode==='live'?samples.length+' calls':'Command Centre';
    open.classList.toggle('fc-count',mode==='live');
    const n=samples.length, cap=config().cap;
    get('state').textContent=({ready:'Ready',live:'● Live',complete:'Finished',error:'Stopped',branch:'What-if',compare:'What-if',replay:'Replay'})[mode];
    get('total').textContent=n+' / '+cap;
    get('mean').textContent=duration(n?samples.reduce((s,x)=>s+x.ms,0)/n:null);
    const peak=Math.max(0,...samples.map(x=>x.ms));
    get('peak').textContent=n?'Peak '+duration(peak):'No calls yet';
    get('chart').innerHTML=samples.map(({ms,role},i)=>{
      const h=Math.max(2,54*ms/(peak||1));
      return '<rect x="'+(i*10+1)+'" y="'+(59-h)+'" width="7" rx="2" height="'+h+'" fill="'+crew[role].color+'"/>';
    }).join('');
    get('usage').innerHTML=roles.map(role=>{
      const agent=crew[role],calls=samples.filter(x=>x.role===role).length;
      const policy=config().policies[role];
      return '<div class="fc-row" style="--ink:'+agent.color+'"><b>'+agent.name+'</b><span>'+
        (policy.model?models[role]:'Rules')+'</span><strong>'+calls+' / '+policy.limit+'</strong></div>';
    }).join('');
    renderNetwork();
    get('rules').textContent=rules;
    get('progress').textContent=done+' / 30 decisions';
    get('trace').replaceChildren(...activity.map(event=>{
      const item=document.createElement('li'),time=document.createElement('time');
      time.textContent=stamp(event.time);item.append(time,event.label);
      item.style.color=crew[event.role]?.color||'#e3f3ff';
      return item;
    }));
  }
  function display(i) {
    if(forking||!journal.length)return;
    cursor=Math.max(0,Math.min(i,journal.length-1));
    mode='replay';
    const {label,snap,stats:at}=journal[cursor];
    stats=structuredClone(at);
    get('slider').value=String(cursor);
    get('point').textContent=stamp(snap.time)+'   ·   '+label;
    get('mark').textContent='Step '+(cursor+1)+' / '+journal.length;
    get('back').disabled=cursor===0;
    get('next').disabled=cursor===journal.length-1;
    for(const b of get('jumps').children)b.setAttribute('aria-pressed',String(+b.dataset.step===cursor));
    actions.seek(structuredClone(snap),journal[cursor].kind==='locked'?stats.activity[0]?.role:null);
  }
  function inspect() {
    if(!rootResult||forking)return;
    stop();show('rewind');toggle(true);
    display(amend>=0?amend:0);
  }
  go.onclick=inspect;
  get('slider').oninput=()=>{stop();display(+get('slider').value);};
  get('back').onclick=()=>{stop();display(cursor-1);};
  get('next').onclick=()=>{stop();display(cursor+1);};
  get('play').onclick=()=>{
    if(playing){stop();return;}
    if(cursor===journal.length-1)display(0);
    get('play').textContent='Pause';
    playing=setInterval(()=>{display(cursor+1);if(cursor===journal.length-1)stop();},totalStepMs);
  };
  const totalStepMs=800;
  function complete(view,extra){
    rootResult=view;mode='complete';
    if(amend>=0&&extra) {
      buttons[2].disabled=false;go.hidden=false;
      get('slider').max=journal.length-1;
      get('original').textContent=extra[0]+' received +'+extra[1]+' minutes in the original run.';
      const handoff=journal.findIndex(x=>x.kind==='locked');
      const jumps=[['Opening',0],['Handoff',handoff],['Correction',amend],['Finish',journal.length-1]];
      get('jumps').replaceChildren(...jumps.filter(([,i])=>i>=0).map(([text,i])=>{
        const b=document.createElement('button');b.dataset.step=i;b.textContent=text;
        b.onclick=()=>{stop();display(i);};return b;
      }));
    }
    if(page==='metrics')render();
  }
  function restore(metrics=true) {
    if(forking||!rootResult)return;
    stop();mode='complete';stats=structuredClone(journal.at(-1).stats);
    actions.restore(rootResult,structuredClone(journal.at(-1).snap));
    if(metrics)show('metrics');
    if(small.matches)toggle(false);
  }
  get('return').onclick=()=>restore();
  function block(value) {
    forking=value;
    for(const b of panel.querySelectorAll('#fc-rewind button,#fc-rewind input,#fc-rewind select,nav button'))b.disabled=value;
  }
  get('fork').onclick=()=>{
    if(forking||amend<0)return;
    stop();display(amend);block(true);mode='branch';
    get('comparison').textContent='Rechecking all ten records from the saved handoff…';
    actions.branch(Number(get('credit').value));
    if(small.matches)toggle(false);
  };
  function compared(detail) {
    block(false);mode='compare';get('comparison').textContent=detail;
    get('mark').textContent='What-if';get('point').textContent='Review rerun · Original score preserved';
    get('slider').value=String(cursor=journal.length-1);
    get('next').disabled=true;
    for(const b of get('jumps').children)b.setAttribute('aria-pressed','false');
  }
  function error(){stop();block(false);buttons[2].disabled=!rootResult;mode='error';render();}
  return {reset,begin,availability,net,record,complete,error,compared,restore,stop,
    get expanded(){return dialog.classList.contains('fc-wide')?panel.getBoundingClientRect().width+32:0;}};
}
