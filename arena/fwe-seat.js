import {crew,request,sleep} from './fwe-common.js';

// Each browser desk gets one private worker and a server seat for its role.
// Review receives the submitted reports. A branch never posts a score.
const role=location.hash.slice(1);
const me=crew[role],isReviewer=role==='review';
const el=id=>document.getElementById(id);
const names={active:'Active',cancelled:'Cancelled',hold:'Hold',issue:'Issue'};
document.body.style.setProperty('--c',me.color);
el('name').textContent=me.name;
el('role').textContent=me.title;
let count=0,screen={},started=false,finished=false,runningBranch=false;
let reportView,policy,worker,workerReady=false;

function draw(s) {
  el('record').textContent=s.id;
  el('task').textContent=s.task;
  el('answer').value=s.answer;
  el('count').textContent=s.count+' / 10';
  el('bar').style.width=s.count*10+'%';
}
function show(id,task,answer='') {
  screen={id,task,answer,count};draw(screen);
}
function send(type,body={}) {
  parent.postMessage({type,role,screen,...body},location.origin);
}
const ask=body=>request(body,net=>send('net',{net}));
function stopWorker(){
  workerReady=false;
  worker?.terminate();
}
function prepare() {
  return new Promise(resolve=>{
    let timer;
    const done=ready=>{
      clearTimeout(timer);
      if(!ready) stopWorker();
      workerReady=ready;
      resolve();
    };
    try{
      worker=new Worker(new URL('./fwe-worker.js',import.meta.url),{type:'module'});
      timer=setTimeout(()=>done(false),4500);
      worker.onerror=()=>done(false);
      worker.onmessage=event=>done(event.data==='ready');
    } catch {done(false);}
  });
}
// Time the worker round trip only. Display pacing and network time stay separate.
function predict(row,credit){
  return new Promise(resolve=>{
    const finish=value=>{
      clearTimeout(timer);
      if(!value)stopWorker();
      resolve(value);
    };
    const timer=setTimeout(()=>finish(null),1800);
    worker.onerror=()=>finish(null);
    worker.onmessage=e=>finish(e.data);
    worker.postMessage({role,row,credit});
  });
}
function rule([a,b],credit,threshold){
  if(role==='registry')return b;
  if(role==='attendance')return String(a+b);
  return a==='active'&&b+credit>=threshold?'issue':'hold';
}
async function processRows(view,branch=false) {
  const ids=Object.keys(view.rows);
  let used=0;
  count=0;
  if(isReviewer) {
    const [changed,amount]=view.extra;
    ids.splice(ids.indexOf(changed),1);
    ids.unshift(changed);
    show(changed,'Late credit','+'+amount+' min');
    send('amend',{extra:view.extra,total:view.rows[changed][1],threshold:view.threshold});
    await sleep(branch?850:3800);
  } else {
    show('',role==='registry'?'Checking current enrolments':'Adding session minutes');
    send('online');
    await sleep(1900);
  }
  const records={};
  for(const [i,id] of ids.entries()) {
    const row=view.rows[id], [a,b]=row;
    const credit=isReviewer&&id===view.extra[0]?view.extra[1]:0;
    const task=role==='registry'?names[a]+' →':role==='attendance'?a+' + '+b+' min':
      names[a]+' · '+b+(credit?' + '+credit:'')+' min';
    show(id,task);send('read',{id});
    await sleep(branch?90:430);
    let value=null,ms=null,source='rule';
    if(policy.model && used<policy.limit && workerReady) {
      const before=performance.now();
      value=await predict(row,credit);
      ms=performance.now()-before;
      used++;
      source=value?'model':'unavailable';
    } else if(policy.model) source=used>=policy.limit?'budget':'unavailable';
    if(value===null)value=rule(row,credit,view.threshold);
    records[id]=value;
    count=i+1;
    show(id,task,names[value]||value+' min');
    send('entry',{id,index:count,value,task,source,ms});
    await sleep(branch?(i===0?1150:360):isReviewer?(i===0?2650:1340):role==='attendance'?1330:1090);
  }
  return records;
}
function summary(records) {
  const values=Object.values(records);
  return role==='registry'?values.filter(x=>x==='active').length+' active':
    role==='attendance'?values.reduce((s,n)=>s+Number(n),0)+' min total':
    values.filter(x=>x==='issue').length+' approved · '+values.filter(x=>x==='hold').length+' held';
}
async function work(code) {
  show('',isReviewer?'Waiting for both reports':'Joining team…');
  send('online');
  let view;
  do {
    view=await ask({op:'join',code});
    if (view.result)return send('finish',view);
    if (view.started)send('clock',{elapsed:view.elapsed});
    if (!view.rows) {
      if(isReviewer&&view.locked.length&&screen.task!=='1 of 2 reports received'){
        show('','1 of 2 reports received');send('online');
      }
      await sleep(isReviewer?520:240);
    }
  } while(!view.rows);
  if(isReviewer)reportView=view;
  const records=await processRows(view);
  show('','Submitting report…');
  const ack=await ask({op:'submit',code,records});
  show('✓',summary(records),isReviewer?'Graded':'Sent');
  finished=true;
  send('locked',{summary:summary(records),elapsed:ack.elapsed});
  if(ack.result)send('finish',ack);
}
async function branch(amount){
  runningBranch=true;
  const records=await processRows({...reportView,extra:[reportView.extra[0],amount]},true);
  show('✓',summary(records),'What-if');
  runningBranch=false;
  send('compared',{records});
}
addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||!e.data)return;
  const msg=e.data;
  if(msg.type==='assign'&&!started) {
    el('name').textContent=msg.name;
    document.body.style.setProperty('--c',msg.color);
  }
  if(msg.type==='start'&&!started){
    started=true;policy=msg.policy;
    work(msg.code).catch(error=>send('failed',{message:error.message}));
  } else if(finished&&!runningBranch){
    if(msg.type==='replay')draw(msg.screen);
    if(msg.type==='branch'&&isReviewer&&reportView&&[0,5,10,15,20].includes(msg.amount))
      branch(msg.amount).catch(error=>{runningBranch=false;send('failed',{message:error.message});});
  }
});
show('','Ready to start');
await prepare();
send('ready',{workerReady});
