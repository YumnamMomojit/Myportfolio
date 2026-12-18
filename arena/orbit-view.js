import {art,stamp,paint} from './blade-art.js';
import {ground} from './blade-ground.js';
import {reach,ready} from './orbit-engine.js';

const TAU=2*Math.PI,rand=Math.random;
const tone=n=>n>=250?3:n>=120?2:n>=32?1:0;
const tints=['#d0ecff','#ffce32','#ea67ff','#45ffa7','#ff2942'];
export function orbitView(canvas){
  const c=canvas.getContext('2d',{alpha:false}),a=art();
  const {oval,path,radial}=paint(c);
  let w,h,z,world,s,camX,camY,shake=0,flare=0,runCycle=0,facing=1,elapsed=0,last=0,paused=false,background;
  let bits=[],bubbles=[],tracks=[],frame,aim=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shade=(x,y,r)=>{c.save();c.translate(x,y);c.scale(1,.56);oval(0,0,r,r,radial(0,0,r,'#15152b9e','#15192357','#10201000'));c.restore()};
  const label=(str,x,y,size=27,col='#fff')=>{
    c.font='1000 '+size+'px Impact, "Arial Black", Geist, sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.lineWidth=Math.max(3,size*.17);c.strokeStyle='#14111d';c.strokeText(str,x,y+1);
    c.fillStyle=col;c.fillText(str,x,y);
  };
  function ring(x,y,radius, metal,phase,count,size=1){
    c.save();c.translate(x,y);c.scale(1,.94);
    c.shadowColor=tints[metal];c.shadowBlur=metal===4?12:7;
    oval(0,0,radius,radius,null,tints[metal]+'69',8);
    c.shadowBlur=0;
    for(let i=0;i<count;i++){
      const p=phase+TAU*i/count;
      stamp(c,a.blades[metal],Math.cos(p)*radius,Math.sin(p)*radius,size,p+2.59);
    }
    c.restore();
  }
  function runner(x,y,t){
    const moving=!!(s.dx||s.dy),stride=moving?Math.sin(runCycle):0;
    if(s.dx)facing=Math.sign(s.dx);
    c.save();c.translate(x,y);
    shade(3,31,43);
    if(s.immune>s.step&&s.step%6<3)c.globalAlpha=.55;
    c.scale(facing,1);
    const bob=moving?-5*Math.abs(stride):Math.cos(t*3)*1.3;
    c.translate(0,bob);c.rotate(moving?.08:0);
    const ribbon=-49-(moving?19:0);
    path('M-8 -4 Q-34 -17 '+ribbon+' '+(3+Math.cos(t*9)*6)+'L-43 8L-56 15Q-32 14 -9 4Z','#f65521','#501d1c',2);
    path('M-10 -2Q-33 -8 -48 5',null,'#ffc044',3);
    for(const side of [-1,1])stamp(c,a.boot,side*9,20+side*stride*7,.92,-side*.1-stride*side*.46);
    stamp(c,a.body,0,7,1);
    for(const side of [-1,1])stamp(c,a.glove,side*20,8-side*stride*6,.94,-side*.3+side*stride*.55);
    stamp(c,a.head,1,-17,.96,.05+stride*.055);
    c.restore();
    const rad=reach(s)-17;
    ring(x,y,rad,tone(s.power),t*3.45,15+Math.min(7,Math.floor(s.power/35)),.92);
    if(s.power>=210)ring(x,y,rad-29,1,-t*3,12,.68);
  }
  function rival(p,boss,t){
    const x=p.x,y=-p.y;
    shade(x,y+28,boss?113:72);
    const dy=Math.sin(t*5+p.y)*4;
    const radius=boss?94:64;
    ring(x,y,radius,4,-t*2.5,boss?18:13,boss?1.08:.84);
    if(boss)ring(x,y,124,2,t*2.4,22,1);
    c.save();
    if(p.flash && s.step-p.flash<2)c.filter='brightness(1.8)';
    stamp(c,a.bug,x,y+dy,boss?1.34:.86,Math.sin(t*3)*.12);
    c.restore();
    if(boss){
      label(s.bossName,x,y-171,19,'#fff2be');
      label(ready(s)?String(p.hp):'⚡ '+s.target,x,y-142,30,ready(s)?'#fff':'#ffe85c');
      c.fillStyle='#271523';c.fillRect(x-62,y-126,124,10);
      c.fillStyle=ready(s)?'#ff354b':'#ffcd34';c.fillRect(x-60,y-124,120*p.hp/s.hp,6);
    }
  }
  function scatter(x,y,k,n){
    for(let i=0;i<n;i++){
      const a=rand()*TAU,r=(k==='hit'?65:135)*(rand()+.5);
      bits.push({x,y,vx:Math.cos(a)*r,vy:Math.sin(a)*r*.72,vz:60+rand()*150,kind:k,time:0,
        life:k==='hit'?.18+rand()*.14:.4+rand()*.45,col:k==='gain'?tints[tone(s.power)]:k==='hurt'?'#f7373c':i%3===0?'#fff':i%3===1?'#ffac24':'#ff6332'});
    }
    if(bits.length>230)bits.splice(0,bits.length-230);
  }
  function event(k,o,n){
    const x=o.x,y=-o.y;
    if(k==='break')tracks.push([x,y]);
    if(k==='gain'||k==='hurt'||k==='shield'){
      bubbles.push({x,y:y-34,t:0,text:k==='gain'?'+'+n:k==='hurt'?'−1 ♥':'Need '+s.target+' power',col:k==='gain'?'#ffe054':'#ff8477'});
    }
    if(k==='shield')return;
    if(k==='hurt')flare=1;
    if(k==='break'||k==='blast'||k==='hurt')shake=5;
    if(k==='hit'||k==='break'){
      const f=Math.min(.5,28/(Math.hypot(x-s.x,y+s.y)||1));
      scatter(x+(s.x-x)*f,y+(-s.y-y)*f,k,k==='hit'?5:15);
    }else scatter(x,y,k,17);
  }
  function particles(dt){
    bits=bits.filter(b=>{
      const t=b.time+=dt;
      if(t>b.life)return false;
      const x=b.x+t*b.vx,y=b.y+t*b.vy,h=Math.max(0,b.vz*t-280*t*t),f=1-t/b.life;
      c.globalAlpha=f;
      if(b.kind==='break' || b.kind==='blast'){
        if(h>0)oval(x,y,4,2,'#37272288');
        oval(x-t*b.vx*.7,y-h*.5,14*(1-f)+6,12*(1-f)+6,'#46383161');
        c.save();c.translate(x,y-h);c.rotate(t*11);
        c.fillStyle=b.vx>0?'#242436':'#b1bcd3';c.fillRect(-4,-3,9,6);c.restore();
      }
      c.strokeStyle=b.col;c.lineWidth=3;
      c.beginPath();c.moveTo(x,y-h);c.lineTo(x-b.vx*.09,y-h-b.vy*.07);c.stroke();
      if(t<.1)oval(x,y,9,9,radial(x,y,9,'#ffffff','#ffb72b00'));
      c.globalAlpha=1;
      return true;
    });
    bubbles=bubbles.filter(b=>{
      b.t+=dt;if(b.t>.92)return false;
      c.globalAlpha=Math.min(1,(1-b.t)*3);
      label(b.text,b.x,b.y-b.t*73,30,b.col);c.globalAlpha=1;return true;
    });
  }
  function resize(){
    const dpr=Math.min(2,devicePixelRatio||1);
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    z=Math.min(w/462,h/780);
    c.setTransform(dpr,0,0,dpr,0,0);
  }
  function render(now){
    if(paused)return;
    frame=requestAnimationFrame(render);
    if(!s||!w||!h||now-last<13)return;
    const dt=Math.min(.06,(now-last)/1000);last=now;
    const t=elapsed+=dt;
    if(s.dx||s.dy)runCycle+=dt*15;
    const lag=1-Math.exp(-dt*14);
    camX+=(s.x*Math.max(.22,Math.min(1,820*z/w))-camX)*lag;
    camY+=(-s.y-camY)*lag;
    shake*=Math.exp(-dt*13);flare*=Math.exp(-dt*6);
    c.fillStyle='#375739';c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h*.531);c.scale(z,z);
    c.translate(-camX+(reduced?0:shake*(rand()-.5)),-camY+(reduced?0:shake*(rand()-.5)));
    const viewW=w/z,viewH=h/z,ox=world.cv.width/2,oy=world.oy;
    c.drawImage(world.cv,camX+ox-viewW/2-8,camY+oy-viewH*.531-8,viewW+16,viewH+16,
      camX-viewW/2-8,camY-viewH*.531-8,viewW+16,viewH+16);
    const visible=(x,y,r)=>Math.abs(y+camY)<viewH*.54+r&&Math.abs(x-camX)<viewW/2+r;
    for(const [x,y] of tracks)if(visible(x,-y,66)){
      shade(x,y,49);
      for(let k=0;k<10;k++)oval(x+Math.cos(k*13)*k*4,y+Math.sin(k*2.8)*k*2,4,2,'#25273390');
    }
    for(const v of s.walls)if(v.hp>0&&visible(v.x,v.y,90)){
      const x=v.x,y=-v.y,hit=v.flash&&s.step-v.flash<2;
      shade(x+3,y+19,57);
      stamp(c,a.car,x,y-(hit?5:0),1.05,hit?-.055:0);
      if(hit)oval(x,y,45,38,radial(x,y,45,'#ffed9899','#ffc02c00'));
    }
    for(const v of s.walls)if(v.hp>0&&visible(v.x,v.y,90))label(v.hp,v.x,-v.y-36,28,v.hp<v.max?'#ffdc62':'#fff');
    for(const d of s.drops)if(!d.used&&visible(d.x,d.y,60)){
      const dy=Math.sin(t*3+d.x)*3;
      shade(d.x,-d.y+18,29);
      stamp(c,a.orbs[d.add>=48?4:d.add>=24?2:d.add>=16?1:3],d.x,-d.y+dy-2,.92);
      label('+'+d.add,d.x,-d.y+15+dy,19,'#fffcd4');
    }
    if(s.blast){
      const b=s.blast,f=(b.due-s.step)/s.warning;
      oval(b.x,-b.y,81,81,'#ff142a54','#ffefca',2);
      oval(b.x,-b.y,81*f,81*f,null,'#ff152f',6);
      label('!',b.x,-b.y,30,'#ff2d2d');
    }
    for(const p of s.patrols)if(visible(p.x,p.y,116))rival(p,false,t);
    if(s.boss.hp&&visible(s.boss.x,s.boss.y,203))rival(s.boss,true,t);
    runner(s.x,-s.y,t);
    particles(dt);
    c.restore();
    if(aim){
      const {x,y,dx,dy}=aim;
      oval(x,y,48,48,'#0a132942','#ffffffac',2);
      oval(x+dx,y+dy,20,20,'#fff9','#fff',2);
    }
    if(flare>.015&&!reduced){
      const g=c.createRadialGradient(w/2,h/2,h*.28,w/2,h/2,h*.82);
      g.addColorStop(0,'#ff382000');g.addColorStop(1,'rgba(255,35,20,'+flare+')');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  return {
    build(run){
      s=run;
      if(background!==s.id){world=ground(s);background=s.id}
      bits=[];bubbles=[];tracks=[];camX=0;camY=0;shake=0;flare=0;aim=null;
      resize();
      if(!frame)frame=requestAnimationFrame(render);
    },
    event,aim(v){aim=v},
    hide(){paused=true;cancelAnimationFrame(frame)},
    dispose(){paused=true;observer.disconnect();cancelAnimationFrame(frame);world=null}
  };
}
