import {crew,request,sleep} from './fwe-common.js';

// Each desk is a separate browser document with a single server-issued seat.
// No agent reads another frame. Review receives only the two committed reports.
const role=location.hash.slice(1);
const me=crew[role];
const el=id=>document.getElementById(id);
const send=(type,body={})=>parent.postMessage({type,role,...body},location.origin);
const isReviewer=role==='review';
const names={active:'Active',cancelled:'Cancelled',hold:'Hold',issue:'Issue'};
document.body.style.setProperty('--c',me.color);
el('name').textContent=me.name;
el('role').textContent=me.title;

function show(id,task,answer='') {
  el('record').textContent=id;
  el('task').textContent=task;
  el('answer').value=answer;
}
function decide(id,row,view) {
  const [a,b]=row;
  if (role==='registry') return {task:names[a]+' →', value:b};
  if (role==='attendance') return {task:a+' + '+b+' min', value:String(a+b)};
  const bonus=id===view.extra[0]?view.extra[1]:0;
  const total=b+bonus;
  return {task:names[a]+' · '+b+(bonus?' + '+bonus:'')+' min',value:a==='active'&&total>=view.threshold?'issue':'hold'};
}

async function work(code) {
  show('',isReviewer?'Waiting for both reports':'Joining team…');
  let view;
  do {
    view=await request({op:'join',code});
    if (view.result) return send('finish',view);
    if (view.started) send('clock',{elapsed:view.elapsed});
    if (!view.rows) {
      if (isReviewer && view.locked.length) show('','1 of 2 reports received');
      await sleep(isReviewer?400:240);
    }
  } while(!view.rows);

  const ids=Object.keys(view.rows);
  if (isReviewer) {
    // Check the amended record first. The original total stays in the source report.
    const [changed,amount]=view.extra;
    ids.splice(ids.indexOf(changed),1);
    ids.unshift(changed);
    show(changed,'Late credit','+'+amount+' min');
    send('amend',{extra:view.extra,total:view.rows[changed][1],threshold:view.threshold});
    await sleep(3900);
  } else {
    show('',role==='registry'?'Checking current enrolments':'Adding session minutes');
    await sleep(1950);
  }
  const records={};
  for (const [i,id] of ids.entries()) {
    const decision=decide(id,view.rows[id],view);
    show(id,decision.task);
    send('read',{id});
    await sleep(460);
    records[id]=decision.value;
    el('answer').value=names[decision.value] || decision.value+' min';
    el('count').textContent=(i+1)+' / '+ids.length;
    el('bar').style.width=(i+1)/ids.length*100+'%';
    send('entry',{id,index:i+1,value:decision.value,task:decision.task});
    await sleep(isReviewer?(i===0?2700:1360):role==='attendance'?1350:1110);
  }
  show('','Submitting report…');
  const ack=await request({op:'submit',code,records});
  const values=Object.values(records);
  const summary=role==='registry'?values.filter(x=>x==='active').length+' active':
    role==='attendance'?values.reduce((s,n)=>s+Number(n),0)+' min total':
    values.filter(x=>x==='issue').length+' approved · '+values.filter(x=>x==='hold').length+' held';
  show('✓',summary,isReviewer?'Graded':'Sent');
  send('locked',{summary,elapsed:ack.elapsed});
  if (ack.result) send('finish',ack);
}
let started=false;
addEventListener('message',e=>{
  if (e.origin!==location.origin || e.source!==parent || e.data?.type!=='start' || started) return;
  started=true;
  work(e.data.code).catch(error=>send('failed',{message:error.message}));
});
send('ready');
