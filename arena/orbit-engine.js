// The server simulates the same integer steps from a compact steering trace.
// World +Y is north. A steering sample represents 1/30 second of real play.
export const STEP=1000/30, LIMIT=2700;
export const dirs=[[0,0],[0,8],[3,7],[6,6],[7,3],[8,0],[7,-3],[6,-6],[3,-7],
  [0,-8],[-3,-7],[-6,-6],[-7,-3],[-8,0],[-7,3],[-6,6],[-3,7]];
export function steer(x,y){
  return x||y?1+(Math.round(Math.atan2(x,y)*8/Math.PI)+16)%16:0;
}
export async function loadLevels(){
  const offline=document.getElementById('offline-orbit');
  return offline?JSON.parse(offline.textContent):
    (await fetch(new URL('./orbit.json',import.meta.url),{cache:'no-cache'})).json();
}
const wave=(tick,speed,width)=>width-Math.abs(tick*speed%(4*width)-2*width);
export function newRun(level,seed){
  const walls=[],drops=[],patrols=[];
  const sign=i=>seed&(1<<i)?-1:1;
  for(let col=-6;col<=6;col++)walls.push({x:col*64,y:-234,hp:20,max:20});
  level.walls.forEach(([y,soft,hard,weak],i)=>{
    for(let col=-6;col<=6;col++){
      const hp=Math.abs(col-sign(i)*weak)<=1?soft:hard;
      walls.push({x:col*64,y,hp,max:hp,zone:i});
    }
    if(i>0)patrols.push({x:sign(i)*wave(i*34,3+i,299),y:y-206,phase:i*34,speed:3+i,sign:sign(i)});
  });
  for(const [x,y,add] of level.drops){
    const zone=level.walls.filter(w=>y>w[0]).length;
    drops.push({x:x*sign(zone%4),y,add});
  }
  const boss={x:-118*sign(0),y:level.walls.at(-1)[0]+292,hp:level.hp,sign:sign(0)};
  return {...level,walls,drops,patrols,boss,bossName:level.boss,x:0,y:0,dx:0,dy:0,
    power:12,hearts:3,immune:0,path:'',step:0,kills:0,blast:null,ended:false};
}
const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<=r*r;
export const reach=s=>96+Math.min(39,Math.floor(s.power/7));
export const strength=s=>3+Math.floor(s.power/6);
export const ready=s=>s.power>=s.target;
export function advance(s,key,emit=()=>{}){
  if(s.ended)return;
  const t=++s.step;
  s.path+=key.toString(17);
  const [dx,dy]=dirs[key],boss=s.boss;
  const x=s.x,y=s.y;
  s.x=Math.max(-380,Math.min(380,x+dx));
  for(const c of s.walls)if(c.hp>0&&Math.abs(c.x-s.x)<48&&Math.abs(c.y-y)<43)s.x=x;
  s.y=Math.max(-155,Math.min(boss.y+163,y+dy));
  for(const c of s.walls)if(c.hp>0&&Math.abs(c.x-s.x)<48&&Math.abs(c.y-s.y)<43)s.y=y;
  s.dx=s.x-x;s.dy=s.y-y;
  for(const d of s.drops)if(!d.used&&near(s,d,49)){
    d.used=true;s.power+=d.add;
    emit('gain',d,d.add);
  }
  boss.x=boss.sign*wave(t,s.speed,118);
  for(const p of s.patrols)p.x=p.sign*wave(t+p.phase,p.speed,299);
  if(t%4===0){
    for(const c of s.walls)if(c.hp>0&&near(s,c,reach(s)+24)){
      c.hp=Math.max(0,c.hp-strength(s));c.flash=t;
      if(!c.hp)s.kills++;
      emit(c.hp?'hit':'break',c);
    }
    if(near(s,boss,reach(s)+60)){
      if(ready(s)){
        boss.hp=Math.max(0,boss.hp-strength(s));boss.flash=t;
        emit(boss.hp?'hit':'break',boss);
        if(!boss.hp){s.ended=true;s.won=true;return}
      }else if(t%30===0)emit('shield',boss);
    }
  }
  // The targeted impact is announced at a fixed location. Staying still is risky.
  if(t%s.pulse===s.pulse-s.warning && s.y>160)s.blast={x:s.x,y:s.y,due:t+s.warning};
  const explodes=s.blast?.due===t;
  if(explodes)emit('blast',s.blast);
  if(t>=s.immune && ((explodes&&near(s,s.blast,81))||near(s,boss,91)||s.patrols.some(p=>near(s,p,81)))){
    s.immune=t+42;s.hearts--;emit('hurt',s);
  }
  if(explodes)s.blast=null;
  if(!s.hearts||t>=LIMIT){s.ended=true;s.lost=true}
}
