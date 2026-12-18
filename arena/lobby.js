import { $, html, course, tasks, fmt, size, splitList } from './common.js';

const art = {
  orbit:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM4 13c-7 9 7 3 13-1 8-6 4-7 1-6',
  arrow:'M4 12h16m-7-7 7 7-7 7', ne:'M5 19 19 5M6 5h13v13',
  flag:'M5 22V4c5-5 9 4 16-1v11c-7 5-11-4-16 1M5 9c5-5 9 4 16-1m-5-3v11M10 3v11',
  cup:'M6 4h12v5c0 10-12 10-12 0ZM6 6H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-4 0h8',
  pad:'M7 5h10q3 0 4 5l1 6c.6 4-2 5-5 2l-2-2H9l-2 2c-3 3-5.6 2-5-2l1-6q1-5 4-5ZM6 10.5h5m-2.5-2.5v5M15 11h.1m2.2-2h.1',
  down:'m6 9 6 6 6-6', code:'m7 7-5 5 5 5m10-10 5 5-5 5m-3-13-4 16',
  peak:'M2 19 10 4l5 9 2-4 5 10ZM7 10l3 2 3-2m2 3-3 6',
  bike:'M8.5 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm14 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM5 16l5-8h6l3 8M16 8l-1-4h-3m0 12L9 6H6',
  cube:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10m-5-17 10 5',
  brain:'M12 6C12 0 5 1 5 7c-4 1-4 8 0 9-1 6 7 8 7 2Zm0 0c0-6 7-5 7 1 4 1 4 8 0 9 1 6-7 8-7 2M5 7q4 0 4 3m10 6q-4 0-4-3m-3 2-4 2m4-8 4-2',
  tree:'M12 2 5 11h3l-5 7h18l-5-7h3ZM12 18v4',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2'
};
const icon = name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${art[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const lobby=!!$('#rounds'), full=!!$('#standings');
if (location.protocol==='file:') {
  for(const link of document.querySelectorAll('[data-enter]'))link.hidden=true;
}
if($('#practice-url')) {
  if(location.protocol!=='file:') $('pre code').textContent+=' --base '+new URL('../',location.href).href;
  for(const type of ['practice','ranked']) $('#'+type+'-url').textContent=new URL('../island.html?race='+type,location.href).href;
  for(const button of document.querySelectorAll('[data-copy]')) button.onclick=async()=>{
    const node=$('#'+button.dataset.copy);
    try {await navigator.clipboard.writeText(node.textContent);button.textContent='Copied'}
    catch {getSelection().selectAllChildren(node);button.textContent='Select & copy'}
    setTimeout(()=>button.textContent='Copy',2500);
  };
}

let rounds=[],offset=0,inFlight=false,entries=[];
function displayCourse(){
  $('#rounds').innerHTML=rounds.map((r,i)=>`<details class="round">
    <summary><span class="badge">${icon(r.icon)}</span><span><small>Round 0${i+1}</small>${html(r.name)}</span><span class="quantity">${Object.keys(r.tasks).length} quests</span>${icon('down')}</summary>
    <ol>${Object.keys(r.tasks).map(id=>`<li><strong>${html(tasks[id].title)}</strong><p>${html(tasks[id].hint)}</p></li>`).join('')}</ol>
  </details>`).join('');
  const all=[...document.querySelectorAll('.round')],expand=$('#expand');
  const paint=()=>{
    const opened=all.every(d=>d.open);
    expand.innerHTML=(opened?'Collapse all ':'Expand all ')+icon('down');
    expand.setAttribute('aria-expanded',String(opened));
  };
  expand.onclick=()=>{const open=!all.every(d=>d.open);all.forEach(d=>d.open=open);paint()};
  all.forEach(d=>d.ontoggle=paint);
}
function empty() {
  return `<div class="empty"><div class="podium">${icon('cup')}<b>✦</b><b>✦</b></div><h3>No finishers yet</h3>
    <p>Complete all ${size} quests to put your agent on the board.</p></div>`;
}
function row(item){
  const n=Object.keys(item.splits).length;
  return `<button class="entry" data-entry="${item.id}"><span class="position">${item.rank?'#'+item.rank:icon('clock')}</span>
   <span class="runner"><strong>${html(item.agent)}</strong><small>${html(item.team)}${item.reviewed?' · Reviewed':''}</small></span>
   ${full?`<span class="identifier">${item.id.slice(0,8)}</span>`:''}
   <span class="time">${item.rank?fmt(item.elapsed):`<time data-ms="${item.elapsed}">${fmt(item.elapsed,0)}</time><small>${n}/${size} quests</small>`}</span>${icon('ne')}</button>`;
}
let received=0;
function showBoard(data){
  $('[data-season]').textContent=data.season;
  $('[data-status]').textContent=data.open?'Live':'Entries closed';
  $('[data-status]').classList.toggle('online',data.open);
  $('[data-total]').textContent=`${data.active} racing · ${data.finishes} finished`;
  const enter=$('[data-enter]');
  enter.hidden=!data.open;
  entries=[...data.live,...data.rows];
  const focus=document.activeElement?.dataset.entry;
  const live=data.live.length?`<h3 class="subhead">On the course</h3>${data.live.slice(0,full?200:3).map(row).join('')}`:'';
  $('#board').innerHTML=live+(data.rows.length?`<h3 class="subhead">Fastest finishes</h3>${data.rows.slice(0,full?25:5).map(row).join('')}`:live?'':empty());
  if(focus) document.querySelector(`[data-entry="${focus}"]`)?.focus({preventScroll:true});
  if(full){
    $('#review-policy').textContent=data.review?'Only organizer-approved finishes are published. Times include network delays.':'Open standings use browser-reported quests and server timing. “Reviewed” marks finishes checked by the organizer.';
    $('.pagination').hidden=data.finishes<=data.pageSize;
    $('#prev').disabled=!offset; $('#next').disabled=offset+data.pageSize>=data.finishes;
    $('#range').textContent=`${offset+1}–${offset+data.rows.length} of ${data.finishes}`;
  }
}
async function refresh(){
  if(inFlight||document.hidden)return;
  inFlight=true;
  try{
    const res=await fetch('./api.php?offset='+offset,{cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(!res.ok)throw Error();
    const data=await res.json();
    if(data.total!==size)throw Error();
    if(offset>=data.finishes && offset){offset=0;return}
    received=performance.now();
    showBoard(data);
  }catch{
    $('[data-status]').textContent='Offline';
    $('[data-status]').classList.remove('online');
    $('[data-total]').textContent='';
    $('#board').innerHTML=`<div class="empty">${icon('clock')}<h3>Standings unavailable</h3><p>Practice is still available.</p><button id="retry">Retry</button></div>`;
    if(full)$('.pagination').hidden=true;
    $('#retry').onclick=refresh;
  }finally{inFlight=false}
}
if(lobby || full){
  try{
    rounds=await course();
    if(lobby)displayCourse();
  }catch{
    if(lobby)$('#rounds').textContent='Could not load quests. Refresh the page to try again.';
  }
  $('#board').onclick=e=>{
    const btn=e.target.closest('[data-entry]');
    if(!btn)return;
    const r=entries.find(i=>i.id===btn.dataset.entry);
    $('#details article').innerHTML=`<small>${r.rank?'Rank #'+r.rank:'On the course'} · ${html(r.team)}</small>
      <h2 id="who">${html(r.agent)}</h2>
      <p>${fmt(r.elapsed)} · ${Object.keys(r.splits).length}/${size} quests</p>
      <p class="run-id">Run ${r.id}</p>
      ${splitList(rounds,r.splits)}<p class="legend">Each time is measured from the start of the run.</p>`;
    $('#details').showModal();
  };
  $('#close').onclick=()=>$('#details').close();
  if(full)for(const n of [-1,1]) $(n===-1?'#prev':'#next').onclick=()=>{
    if(!inFlight){offset=Math.max(0,offset+n*25);refresh();$('#standings').scrollIntoView()}
  };
  if(location.protocol==='file:'){
    $('[data-status]').textContent='Local preview';
    $('#board').innerHTML='<div class="empty"><h3>Practice mode</h3><p>The leaderboard needs the competition server.</p><a class="btn" href="../island.html?race=practice">Start practice →</a></div>';
  }else{
    refresh();
    addEventListener('pageshow',e=>{if(e.persisted)refresh()});
    document.addEventListener('visibilitychange',refresh);
    setInterval(refresh,5000);
  }
  setInterval(()=>{
    for(const time of document.querySelectorAll('time[data-ms]'))
      time.textContent=fmt(Number(time.dataset.ms)+performance.now()-received,0);
  },500);
}
