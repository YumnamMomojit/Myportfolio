import {crew, request} from './fwe-common.js';
import {makeStage} from './fwe-stage.js';
import {createCommand} from './fwe-command.js';

const roles=Object.keys(crew);
const sec=ms=>(ms/1000).toFixed(2)+'s';
const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);

export function createWorkflow(scene,world) {
  const stage=makeStage(scene,world);
  const dialog=document.createElement('dialog');
  dialog.id='fwe';
  dialog.setAttribute('aria-labelledby','fwe-title');
  dialog.innerHTML=`
   <div class="fw-top">
     <div><small>Cloud Island <span> / </span> FWE Practice</small>
       <h2 id="fwe-title">Certificate Desk</h2></div>
     <div class="fw-tools">
       <time id="fw-clock">00:00</time>
       <button id="fw-full" aria-label="Enter full screen" title="Enter full screen">
        <svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="2" fill="none"><path/></svg></button>
       <button id="fw-exit" title="Return to Agent mode" aria-label="Return to Agent mode">×</button>
     </div>
   </div>
   <div id="fw-notice" hidden></div>
   <section class="fw-dock">
     <div id="fw-seats"></div>
     <div class="fw-board">
       <div class="fw-message" aria-live="polite">
         <small id="fw-phase"></small>
         <strong id="fw-action"></strong>
         <p id="fw-info"></p>
       </div>
       <div class="fw-buttons">
         <button id="fw-history" hidden>View records</button>
         <button id="fw-begin">Start 3 agents →</button>
       </div>
     </div>
   </section>
   <div id="fw-audit" hidden>
    <section>
      <div class="fw-row"><h3>Team record</h3><button id="fw-dismiss" aria-label="Close records">×</button></div>
      <p id="fw-rule"></p>
      <table><thead><tr><th>ID</th><th>Registry</th><th>Minutes</th><th>Review</th></tr></thead><tbody></tbody></table>
      <ol id="fw-log"></ol>
    </section>
   </div>`;
  document.body.append(dialog);
  const el=id=>dialog.querySelector('#fw-'+id);
  const frames={};
  let original,branchAmount;
  let returnTo,exitLabel;
  const command=createCommand(dialog,{
    assign(role){
      frames[role].title=crew[role].name+' · '+crew[role].title;
      frames[role].contentWindow.postMessage({type:'assign',name:crew[role].name,color:crew[role].color},location.origin);
    },
    seek(snap,transfer){
      phase='replay';
      paint(snap);
      if(transfer)states[transfer].transfer=seconds;
      message('Agent Rewind   /   '+snap.heading,snap.action,snap.info);
      el('begin').hidden=el('history').hidden=true;
      dialog.querySelector('#fc-go').hidden=true;
      el('restore').hidden=false;
    },
    restore(view,snap){
      paint(snap);
      finish(view,false);
      el('restore').hidden=true;
      dialog.querySelector('#fc-go').hidden=false;
    },
    branch(amount){
      phase='branch';branchAmount=amount;
      el('restore').hidden=true;
      frames.review.contentWindow.postMessage({type:'branch',amount},location.origin);
    }
  });
  const back=document.createElement('button');
  back.id='fw-restore';back.textContent='Return to result';back.hidden=true;
  dialog.querySelector('.fw-buttons').append(back);
  back.onclick=()=>command.restore();
  function paint(snap) {
    states=snap.states;
    started=0;
    for(const role of roles) {
      const state=states[role];
      state.transfer=0;
      frames[role].contentWindow.postMessage({type:'replay',screen:state.screen},location.origin);
    }
    clock(snap.time);
  }
  function save(label,data={},time=null) {
    const ms=time??(clockAt?Math.max(0,performance.now()-clockAt):0);
    command.record(label,{states,time:ms,heading:el('phase').textContent,
      action:el('action').textContent,info:el('info').textContent},data);
  }
  let states,ready,phase,started,epoch=0,records,amendment,clockAt=0;
  let wall=0,seconds=0,issued=0,confirming=false,timeout;
  function message(label,title,detail) {
    el('phase').textContent=label;
    el('action').textContent=title;
    el('info').textContent=detail;
  }
  function displayMode() {
    const btn=el('full');
    btn.title=full()?'Exit full screen':'Enter full screen';
    btn.setAttribute('aria-label',btn.title);
    btn.querySelector('path').setAttribute('d',full()?
      'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6':'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6');
    if (full()) el('notice').hidden=true;
  }
  document.addEventListener('fullscreenchange',displayMode);
  document.addEventListener('webkitfullscreenchange',displayMode);
  el('full').onclick=async()=>{
    const page=document.documentElement;
    const enter=page.requestFullscreen||page.webkitRequestFullscreen;
    const leave=document.exitFullscreen||document.webkitExitFullscreen;
    try {
      if (!enter||!leave) throw new Error('Full screen is unavailable in this browser');
      if (full()) await leave.call(document);
      else {
        if (!document.hasFocus()) window.focus();
        await enter.call(page);
      }
    } catch (error) {
      console.warn('Certificate Desk display:',error.name,error.message,document.hasFocus()?'focused':'unfocused');
      el('notice').textContent=full()?'Use Esc to leave full screen':
        'Full screen unavailable here · Using the entire browser pane';
      el('notice').hidden=false;
      setTimeout(()=>el('notice').hidden=true,4200);
    }
    displayMode();
  };
  function setup() {
    epoch++;
    command.reset();original=null;
    el('restore').hidden=true;
    phase='ready';started=clockAt=issued=0;
    ready=new Set();records=new Map();amendment=null;
    confirming=false;
    el('clock').textContent='00:00';
    el('seats').replaceChildren();
    states={};
    el('history').hidden=true;el('audit').hidden=true;
    el('begin').hidden=false;el('begin').disabled=true;
    el('begin').textContent='Start 3 agents →';
    el('exit').title=exitLabel;
    el('exit').setAttribute('aria-label',exitLabel);
    for(const role of roles) {
      states[role]={work:false,locked:false,count:0,transfer:0,finished:false,
        screen:{id:'',task:'Ready to start',answer:'',count:0}};
      const frame=document.createElement('iframe');
      frames[role]=frame;
      frame.title=crew[role].name+' · '+crew[role].title;
      frame.src=new URL('./fwe-seat.html#'+role,import.meta.url).href;
      el('seats').append(frame);
    }
    message('01   /   Workshop operations','Verify 10 workshop certificates',
      '3 agents · 5 minutes · Parallel checks with a late correction');
    clearTimeout(timeout);
    timeout=setTimeout(()=>{if(ready.size<3)fail('A desk did not load.');},15000);
  }
  function fail(text) {
    command.error();
    phase='error';
    clearTimeout(timeout);
    el('begin').hidden=false;el('begin').disabled=false;el('begin').textContent='Try again';
    message('Practice interrupted','Could not finish this mission',text);
  }
  async function start() {
    if(phase!=='ready')return;
    const current=epoch;
    const policies=command.begin();
    phase='joining';el('begin').hidden=true;
    message('Connecting','Opening three private desks','Waiting for the server to release the case…');
    try {
      const {seats}=await request({op:'create'},net=>{if(epoch===current)command.net(net);});
      if(epoch!==current)return;
      started=performance.now();
      phase='running';
      for(const role of roles) frames[role].contentWindow.postMessage({type:'start',code:seats[role],policy:policies[role]},location.origin);
      message('01   /   Parallel checks',crew.registry.name+' and '+crew.attendance.name+' are checking the register',
        crew.registry.name+' verifies enrolment. '+crew.attendance.name+' adds both sessions. '+crew.review.name+' waits for the two reports.');
      save('Three desks connected',{type:'open'},0);
    } catch (e) { if(epoch===current)fail(e.message); }
  }
  function clock(ms) {
    const n=Math.floor(ms/1000);
    el('clock').textContent=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
  }
  function makeLedger(view) {
    const table=dialog.querySelector('tbody');table.replaceChildren();
    for(const [id,row] of [...records.entries()].sort()) {
      const tr=table.insertRow();
      const bonus=amendment?.[0]===id?' + '+amendment[1]:'';
      for(const value of [id,row.registry,row.attendance+bonus,row.review])tr.insertCell().textContent=value;
      if (bonus) tr.className='fw-changed';
    }
    el('rule').textContent='Active with at least 75 minutes · Late credit highlighted · Run '+view.id;
    el('log').replaceChildren(...view.events.map(([ms,label])=>{
      const li=document.createElement('li');li.textContent=sec(ms)+'  ·  '+label;return li;
    }));
  }
  function finish(view,capture=true) {
    phase='complete';
    const result=view.result;
    const ok=result.score!==null;
    clock(result.elapsed);
    for(const state of Object.values(states)) state.finished=ok;
    const score=ok?' · #'+view.rank+' in 7-day practice':'';
    message(result.status+score, result.accuracy!==undefined?
      result.accuracy+'% accuracy  ·  '+issued+' approved  ·  '+(10-issued)+' held':'Time limit reached',
      'Team time '+sec(result.elapsed)+(ok?'  ·  Adjusted '+sec(result.score):'')+
      (amendment?'  ·  '+amendment[0]+' received +'+amendment[1]+' min':''));
    el('begin').textContent='New run';el('begin').hidden=false;
    el('begin').disabled=false;
    if(result.accuracy!==undefined) {makeLedger(view);el('history').hidden=false;}
    if(capture) {
      original=new Map([...records].map(([id,row])=>[id,{...row}]));
      save(result.status+' · '+(result.accuracy??0)+'% accuracy',{type:'finish'},result.elapsed);
      command.complete(view,amendment);
    }
  }
  addEventListener('message',e=>{
    if (!dialog.open || e.origin!==location.origin) return;
    const role=roles.find(key=>frames[key]?.contentWindow===e.source);
    const data=e.data;
    if (!role || data?.role!==role)return;
    const st=states[role];
    if(data.type==='ready'&&phase==='ready') {
      command.availability(role,data.workerReady);
      ready.add(role);
      if(ready.size===3) {
        clearTimeout(timeout);
        el('begin').disabled=false;
      }
      return;
    }
    if(phase!=='running'&&phase!=='branch')return;
    const whatIf=phase==='branch';
    if(whatIf&&role!=='review')return;
    if(data.type==='net') {command.net(data.net);return;}
    if(data.screen)st.screen=data.screen;
    if (data.type==='failed')return fail(data.message);
    if (data.type==='clock'&&!clockAt) clockAt=performance.now()-data.elapsed;
    if (data.type==='read') st.work=true;
    if (data.type==='entry') {
      st.count=data.index;
      if(!whatIf) {
        if(!records.has(data.id))records.set(data.id,{});
        records.get(data.id)[role]=data.value;
      }
      if (role==='review') {
        if(!whatIf&&data.value==='issue')issued++;
        message((whatIf?'What-if   /   Review':'03   /   Final review')+'   ·   '+data.index+' of 10',
          data.id+'   ·   '+(data.value==='issue'?'Approve certificate':'Hold certificate'),
          data.task+'   ·   Requires active enrolment and at least 75 minutes.');
      }
      const engine=({model:'model',rule:'rule',budget:'budget → rule',unavailable:'fallback'})[data.source];
      save(crew[role].name+' · '+data.id+' → '+data.value+' · '+engine,data);
    }
    if (data.type==='locked') {
      st.locked=true;
      if(role!=='review'&&!amendment) {
        st.transfer=seconds;
        message('02   /   Report handoff',crew[role].name+' sent the '+crew[role].title.toLowerCase()+' report',
            data.summary+'   ·   '+(states.registry.locked&&states.attendance.locked?crew.review.name+' has both reports.':'Waiting for the second report.'));
      }
      save(crew[role].name+' · '+data.summary,data,data.elapsed);
    }
    if(data.type==='amend') {
      if(!whatIf)amendment=data.extra;
      const [id,amount]=data.extra;
      message(whatIf?'What-if   /   Late correction':'02   /   Late correction',id+'   ·   '+data.total+' + '+amount+' = '+(data.total+amount)+' minutes',
        crew.review.name+' applies the credit once before checking the '+data.threshold+'-minute rule.');
      save(id+' · Late credit +'+amount+' min',data);
    }
    if(data.type==='compared'&&whatIf){
      phase='compare';st.locked=true;st.work=false;
      const id=amendment[0];
      const changed=Object.keys(data.records).filter(key=>original.get(key).review!==data.records[key]).length;
      const decision=value=>value==='issue'?'Approved':'Held';
      const text=id+' · '+decision(original.get(id).review)+' → '+decision(data.records[id]);
      const detail=original.get(id).attendance+' + '+branchAmount+' min · '+changed+' of 10 decisions changed';
      message('What-if   /   Unscored',text,detail+' · Original score saved');
      command.compared(text+'. '+detail+'.');
      el('restore').hidden=false;
    }
    if(data.type==='finish')finish(data);
  });
  el('begin').onclick=()=>{
    if(phase==='ready')start();
    else setup();
  };
  el('history').onclick=()=>{el('audit').hidden=false;el('dismiss').focus();};
  el('dismiss').onclick=()=>{el('audit').hidden=true;el('history').focus();};
  function exit() {
    if(!el('audit').hidden){el('dismiss').click();return;}
    if(['running','joining'].includes(phase)&&!confirming) {
      confirming=true;el('notice').hidden=false;
      el('notice').textContent='Exit this practice attempt? Press × again to leave.';
      setTimeout(()=>{confirming=false;el('notice').hidden=true;},4000);
      return;
    }
    clearTimeout(timeout);epoch++;
    command.stop();
    el('seats').replaceChildren();
    stage.deck.visible=false;
    stage.reset();
    document.body.classList.remove('fw-open');
    dialog.close();
    returnTo();
  }
  el('exit').onclick=exit;
  dialog.oncancel=e=>{e.preventDefault();exit();};
  return {
    open(onExit=()=>document.getElementById('lab-chip')?.click(),label='Return to Agent mode'){
      returnTo=onExit;exitLabel=label;
      wall=performance.now();seconds=.01;
      displayMode();setup();
      stage.deck.visible=true;
      document.body.classList.add('fw-open');
      el('notice').hidden=true;
      // A modal already in the top layer can disappear behind a newly
      // fullscreen root. Keep the board and canvas in one stacking context.
      dialog.show();
    },
    get active(){return dialog.open;},
    render:stage.render,
    update(dt) {
      const now=performance.now();
      seconds=(now-wall)/1000;
      if (clockAt&&phase==='running')clock(Math.max(0,now-clockAt));
      stage.animate(seconds,dt,states,started?(now-started)/1000:0,command.expanded);
    }
  };
}
