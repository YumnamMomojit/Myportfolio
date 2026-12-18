import * as THREE from 'three';
import { mulberry32 } from './utils.js';

const $ = selector=>document.querySelector(selector);
const shots=[
  ['Research Lodge',[11.5,5.2,35],[3.2,4.5,30.7],[1,4.22,17]],
  ['Waterfall Lagoon',[-19.6,6.8,41.4],[-26.6,4.7,48.4],[-32.7,3.45,36.8]],
  ['Snow Peak Valley',[-11,10,-31],[-14,12,-45],[-28,5.4,-42]],
  ['Cloud Island',[38,62,95],[81,57,63],[0,1,3]]
];

export function installTour(scene,W,reduceMotion) {
  const start=$('#start'), controls=$('#reel-nav'), pause=$('#pause-tour');
  const state={tour:false,shot:0,elapsed:0,paused:reduceMotion.matches};
  const target = new THREE.Vector3(),end = new THREE.Vector3();
  function setShot(i){
    state.shot=(i+shots.length)%shots.length;state.elapsed=0;
    $('#scene-name').textContent=shots[state.shot][0];
    $('#scene-count').textContent='0'+(state.shot+1)+'   /   0'+shots.length;
    start.style.removeProperty('--film-fade');
  }
  function setPaused(value){
    state.paused=value;
    pause.textContent=value?'▶':'Ⅱ';
    pause.setAttribute('aria-label',value?'Resume tour':'Pause tour');
    if(value)start.style.removeProperty('--film-fade');
  }
  function toggleTour(on){
    state.tour=on;
    start.classList.toggle('touring',on);controls.hidden=!on;
    if(on){
      setShot(0);setPaused(reduceMotion.matches);
      start.scrollTop=0;pause.focus({preventScroll:true});
    } else {
      start.style.removeProperty('--film-fade');$('#tour').focus({preventScroll:true});
    }
  }
  $('#tour').onclick=()=>toggleTour(true);
  $('#prev-scene').onclick=()=>setShot(state.shot-1);
  $('#next-scene').onclick=()=>setShot(state.shot+1);
  $('#leave-tour').onclick=()=>toggleTour(false);
  pause.onclick=()=>setPaused(!state.paused);
  addEventListener('keydown',e=>{
    if(!state.tour||start.classList.contains('hidden'))return;
    if(e.code==='Escape')toggleTour(false);
    if(e.code==='ArrowRight')setShot(state.shot+1);
    if(e.code==='ArrowLeft')setShot(state.shot-1);
  });
  $('#choose-name').onclick=()=>{
    const f=$('#name-form');f.hidden=!f.hidden;
    $('#choose-name').setAttribute('aria-expanded',String(!f.hidden));
    $('#choose-name').textContent=f.hidden?'Use a name':'Cancel';
    if(!f.hidden)$('#explorer-name').focus();
  };
  const full=$('#island-full');
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{full.title='Use your browser’s full screen control'}
  };
  // Fade the light itself. The same scene remains interactive after play begins.
  const sky=W.sky.material.uniforms,hemi=scene.children.find(o=>o.isHemisphereLight);
  const channels=[
    [sky.top.value,'#101742'],[sky.mid.value,'#714e89'],[sky.bottom.value,'#ff9758'],
    [scene.fog.color,'#b994ad'],[W.sun.color,'#ffa071'],[hemi.color,'#96b3ff'],[hemi.groundColor,'#83547d'],
    [W.ridge.material.color,'#67577e']
  ].map(([c,dark])=>[c,c.clone(),new THREE.Color(dark)]);
  const r=mulberry32(2105),dots=[];
  for(let i=0;i<1300;i++){
    const y=.19+r()*.81,a=r()*Math.PI*2,k=480*Math.sqrt(1-y*y);
    dots.push(k*Math.cos(a),480*y,k*Math.sin(a));
  }
  const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dots,3)),new THREE.PointsMaterial({color:'#fff6e3',transparent:true,size:1.45,sizeAttenuation:false,opacity:0,fog:false,depthWrite:false}));
  W.sky.add(stars);
  let dusk=false,mix=0;
  $('#daylight').onclick=()=>{
    dusk=!dusk;
    $('#daylight').setAttribute('aria-pressed',String(dusk));
    $('#daylight').innerHTML=dusk?'<span aria-hidden="true">☀</span> Daylight':'<span aria-hidden="true">☾</span> Dusk';
  };
  W.updaters.push((t,dt)=>{
    if(mix===Number(dusk))return;
    mix=reduceMotion.matches?Number(dusk):THREE.MathUtils.clamp(mix+(dusk?1:-1)*dt,0,1);
    for(const [c,day,night] of channels)c.lerpColors(day,night,mix);
    hemi.intensity=1.48-.36*mix;W.sun.intensity=2.38-1.1*mix;
    stars.material.opacity=.87*mix;
  });
  state.frame=(dt,pos,look,vertical)=>{
    if(!state.paused){
      state.elapsed+=dt;
      if(state.elapsed>=8)setShot(state.shot+1);
      const fade=1-Math.min(1,state.elapsed/.44,(8-state.elapsed)/.44);
      start.style.setProperty('--film-fade',String(Math.max(0,fade)));
    }
    const [,from,to,at]=shots[state.shot];
    target.fromArray(at);
    const p=state.elapsed/8;
    pos.fromArray(from).lerp(end.fromArray(to),.5-.5*Math.cos(Math.PI*p));
    if(vertical)pos.sub(target).multiplyScalar(state.shot===3?1.49:1.39).add(target);
    look.copy(target);
  };
  return state;
}
