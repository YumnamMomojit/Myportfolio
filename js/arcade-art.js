import * as THREE from 'three';
import { drawCanvas, mulberry32 } from './utils.js';
import { std, mesh, groundDisc, glowRing } from './helpers.js';

// A single pixel-art palette and sprite sheet for the cabinet and its game selector.
const sprites = {
  quests: [
    '      kk       ', '     kyykk     ', '   kkyooyyk    ', '  kyyowwooyk   ', ' koooooooooyk  ',
    'kkyyyyyyyyyykk ', 'kykkkwwkkkkyyk ', 'kykkkwwkkkkyyk ', 'kyyyyyyyyyyyyk ', ' kyyyyyyyyyyk  ',
    '  kyykkkkyyk   ', '  kkk    kkk   '],
  orbit: [
    '      kkkkyyk  ', '    kkwwwyyk   ', '   kwyyyykk  k ', '  kwykkkkykkkyk', '  kyk   kyykkok',
    ' kyyk k  kykyok', ' kokyk  kyyyk  ', ' kokkykkkkyk   ', '  k kyykyyk    ', '   kkwwwyk     ',
    '  kyykkkk      ', '  kk           '],
  'ai-engineer':[
    '  kkkkkkkkkkk  ', ' kwwwwwwwwwwwk ', ' kwkkkkkkkkkwk ', ' kwkggkkkkkkwk ', ' kwkkkggkkkkwk ',
    ' kwkggkkgggkwk ', ' kwkkkkkkkkkwk ', ' kwwwwwwwwwgwk ', '  kkkyyyykkk   ', ' kwwwwwwwwwwk  ',
    'kwwkkkkkkkyywk ', ' kkkkkkkkkkkk  '],
  'agentic-ai':[
    '      kyk      ', '      kok      ', '       k       ', '   kkkkkkkkk   ', '  kwwwwwwwwwk  ',
    ' kwwkkkkkkkwwk ', 'kgwkkgkkkgkkwgk', 'kgwkkgkkkgkkwgk', ' kwwkkkkkkkwwk ', '  kwwwwwwwwwk  ',
    '   kgggggggk   ', '    kkkkkkk    '],
  desk: [
    '  kkkkkkkkkkk  ', ' kywwwwwwwwwyk ', ' kywooooooowyk ', ' kywwwwwwwwwyk ', ' kywkkkkkwwwyk ',
    ' kywwwwwwwwwyk ', ' kywkkkwgggwyk ', ' kywwwwgwwwgyk ', ' kywwwwgwywgyk ', ' kywwwwgwwwgyk ',
    '  kkkkkkgggkk  ', '        o o    '],
  room: [
    '      kyk      ', '    kkkkkkk    ', '    kgwgwgk    ', '    kkkkkkk    ', '       k       ',
    '   kkkkkkkkk   ', '   k       k   ', ' kkkkk   kkkkk ', 'kwwwwwk kyyyyyk', 'kwkkkwk kykkkyk',
    'kwgkgwk kywkwwk', ' kkkkk   kkkkk '],
  race:[
    '   kkkkkkkkk   ', '  kywwwwwwyyk  ', 'kkyyyyyyyyyyykk', 'kykyyyywyyykyyk', 'kykyyywwwyykyyk',
    ' kkkoyyyyyokkk ', '    kooyook    ', '     kyyyk     ', '      kyk      ', '     koook     ',
    '   kyyyyyyyk   ', '  kkkkkkkkkkk  '],
};
const palette = {k:'#122238',y:'#ffce55',g:'#5bf3c8',w:'#fff8de',o:'#fa784b'};
export function cover(c, id) {
  const width=c.canvas.width, height=c.canvas.height;
  const sky={
    quests:['#2361ae','#92eddc'],orbit:['#6b337d','#ff9568'],
    'ai-engineer':['#2950a7','#a3cef9'],'agentic-ai':['#086979','#6ce4ae'],
    desk:['#204499','#85e5ee'],room:['#574399','#faaca0'],race:['#9e452c','#ffc067']
  }[id];
  const grad=c.createLinearGradient(0,0,0,height);
  grad.addColorStop(0,sky[0]);grad.addColorStop(1,sky[1]);c.fillStyle=grad;c.fillRect(0,0,width,height);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  const random=mulberry32(7024);
  for(let i=0;i<62;i++)rect(random()*width,random()*height*.69,1,1,'#fff9');
  for(const [x,y] of [[6,26],[41,9],[162,17],[187,37]]) {
    for(const [a,b,w,h] of [[-12,0,28,3],[-7,-3,19,3],[-3,-6,11,3]])
      rect(x+a,y+b,w,h,'#ffeac9aa');
  }
  for(let i=0;i<2;i++)for(let x=0;x<width;x+=2){
    const y=height-16+i*10-(6+5*i)*Math.sin(x*.062+i)-3*Math.cos(x*.17+i)-random()*2;
    rect(x,y,2,height,i?'#12304a':'#1b49679c');
  }
  for (const side of [-1,1]){
    for(let n=0;n<6;n++){
      const x=width/2+side*(38+n*11);
      const y=height-9-Math.floor(random()*16);
      rect(x-1,y,2,32,'#102839');
      for(let i=0;i<5;i++)rect(x-i-1,y+i*2,2*i+2,3,'#102839');
    }
  }
  for (const [x,y] of [[66,35],[135,24],[46,46],[156,44],[72,12]]) {
    rect(x-2,y,5,1,'#ffeeb0');rect(x,y-2,1,5,'#ffeeb0');
  }
  const draw=(kind,x,y,size)=>{
    sprites[kind].forEach((line,j)=>[...line].forEach((p,i)=>{
      if (p!==' ')rect(x+i*size,y+j*size,size,size,palette[p]);
    }));
  };
  const size=id==='desk'?3:4, x=width/2-7.5*size;
  rect(width/2-28,height-6,56,3,'#051d32');
  draw(id,x,(height-12*size)/2,size);
  if(id==='desk'){
    draw('agentic-ai',width/2-55,29,2);
    draw('agentic-ai',width/2+25,29,2);
  }
}

export const ARCADE={x:-5.8,z:28.15,yaw:.74};
export function buildCabinet(scene,W) {
  const {x,z,yaw}=ARCADE;
  const booth=new THREE.Group();
  booth.position.set(x,0,z);booth.rotation.y=yaw;
  const dark=std('#102c38'), trim=std('#2a6266'), yellow=std('#ffb546'), red=std('#ff6246');
  const glow=new THREE.MeshBasicMaterial({color:'#8efbdd',toneMapped:false});
  const plank=(w,h,d,mat,y,z=0,x=0)=>{
    const m=mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z);
    booth.add(m);return m;
  };
  booth.add(groundDisc(2.35,'#405963',.041),glowRing(2.33,.11,'#8efbdd',1,.057));
  plank(3.2,.23,2.1,dark,.15);
  plank(3.06,.09,2,glow,.31);
  plank(2.94,1.07,1.82,trim,.88);
  plank(3.32,.21,2.18,dark,1.45,.17);
  plank(3.39,.08,2.24,yellow,1.59,.17);
  plank(3.06,1.59,1.35,dark,2.39,-.24);
  plank(3.42,.77,1.92,red,3.55,-.05);
  plank(3.51,.12,1.99,yellow,3.99,-.05);
  for(const side of [-1,1]){
    plank(.13,1.68,1.46,yellow,2.39,-.23,1.51*side);
    plank(.08,1.35,.05,glow,2.4,.52,1.51*side);
    plank(.36,.54,.08,dark,.94,.94,.41*side);
    plank(.21,.08,.05,glow,1,1,.41*side);
  }
  const screen=(w,h,texture,y,z)=>{
    const mat=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
    booth.add(mesh(new THREE.PlaneGeometry(w,h),mat,0,y,z,false));
  };
  const game=drawCanvas(200,78,c=>cover(c,'agentic-ai'));
  game.magFilter=THREE.NearestFilter;
  screen(2.7,1.21,game,2.42,.446);
  screen(3.17,.59,drawCanvas(640,120,c=>{
    c.fillStyle='#102938';c.fillRect(0,0,640,120);
    c.fillStyle='#ffdf81';c.textAlign='center';c.font='900 60px Arial';c.fillText('ISLAND ARCADE',320,82,530);
    for(const x of [28,612])for(const y of [32,60,88])c.fillRect(x-6,y-6,12,12);
  }),3.55,.917);
  booth.add(mesh(new THREE.CylinderGeometry(.06,.08,.42,10),dark,-.91,1.8,.91));
  const knob=mesh(new THREE.SphereGeometry(.175,12,10),red,-.91,2.05,.91);booth.add(knob);
  for(const [i,mat] of [glow,red,yellow].entries())
    booth.add(mesh(new THREE.CylinderGeometry(.12,.14,.13,12),mat,.36+i*.34,1.67,.93-i*.06));
  scene.add(booth);
  W.circle(x,z,1.55,4.1);
  W.interactables.push({object:booth,id:'arcade',label:'Open Island Arcade',x:x+Math.sin(yaw)*1.8,z:z+Math.cos(yaw)*1.8,y:0,r:3.4});
  return booth;
}
