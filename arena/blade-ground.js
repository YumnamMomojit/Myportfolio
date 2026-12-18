import {paint} from './blade-art.js';
// Bake grass, irregular paving, tire marks and shaded tree canopies once per sector.
export function ground(s){
  const w=2540,h=s.boss.y+1590,oy=s.boss.y+830;
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d'),{oval,path,radial}=paint(c);
  let r=19271+s.walls.length;
  const random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const grass=[['#85aa57','#587d40','#b9c65f'],['#79a367','#406d52','#d1b64c'],['#939a48','#686733','#ddbf5d']][s.patrols.length-1];
  c.fillStyle=grass[0];c.fillRect(0,0,w,h);
  c.globalAlpha=.18;
  for(let i=0;i<1700;i++){
    const x=random()*w,y=random()*h,z=random()*156+32,m=pick(grass);
    oval(x,y,z,z,radial(x,y,z,m,m+'00'));
  }
  c.globalAlpha=1;
  c.translate(w/2,oy);
  function road(y,width){
    c.save();c.translate(0,y);
    c.fillStyle='#92846acc';c.fillRect(-510,-width/2,1020,width);
    const rows=[];
    for(let row=0;row<=4;row++){
      const points=[];
      for(let i=-7;i<=7;i++)points.push([i*82+random()*22+(row%2)*32,-width/2+row*width/4+random()*22-10]);
      rows.push(points);
    }
    for(let row=0;row<4;row++)for(let i=0;i<14;i++){
      const poly=[rows[row][i],rows[row][i+1],rows[row+1][i+1],rows[row+1][i]];
      const p=new Path2D();
      const [cx,cy]=poly.reduce(([x,y],v)=>[x+v[0]/4,y+v[1]/4],[0,0]);
      poly.forEach(([x,y],j)=>{
        const [a,b]=poly[(j+1)%4];
        const startX=x+(cx-x)*.032,startY=y+(cy-y)*.032;
        if(!j)p.moveTo(startX+(a-x)*.15,startY+(b-y)*.15);
        else p.lineTo(startX+(a-x)*.15,startY+(b-y)*.15);
        p.lineTo(a+(x-a)*.12+(cx-a)*.03,b+(y-b)*.12+(cy-b)*.03);
      });
      p.closePath();c.fillStyle=pick(['#b6ab94','#afa891','#c0b59d','#b7b19d','#c7bca5']);
      c.lineWidth=2;c.strokeStyle='#e0d4b4a6';c.stroke(p);c.fill(p);
      oval(cx+8,cy-9,random()*12+6,random()*4+2,'#cfcbb52a');
    }
    c.restore();
  }
  for(const [i] of s.patrols.entries())road(-387-416*i,290);
  road(-s.boss.y,395);
  road(417,365);
  function clump(x,y,z){
    c.save();c.translate(x,y);c.scale(z,z);
    oval(1,2,10,3,'#1838173a');
    for(let i=0;i<5;i++){
      const x=i*3-5,up=-random()*10-3;
      path('M'+x+' 1l'+(x+random()*4-2)+' '+up+'l'+(-x+3)+' '+(-up)+'Z',pick(['#2c6138a1','#bad358bf','#dad87a9c','#39702e98']));
    }
    c.restore();
  }
  for(let i=0;i<38000;i++){
    const x=(random()-.5)*w,y=random()*h-oy;
    oval(x,y,random()*3+.25,random()*1.3+.25,pick(['#ffffcf20','#2043221a','#ffffbf1f','#2a482512']));
    if(i%28===0)clump(x,y,random()*.95+.3);
    if(i%73===0)for(let j=0;j<5;j++){
      const xx=x+random()*22,yy=y+random()*17;
      oval(xx,yy,random()*2+1,1.7,pick(['#ece6b9b0','#edd36fbb','#f4f9dfc7','#e29569ab']));
    }
  }
  function shrub(x,y,z){
    oval(x+6,y+z*.38,z*1.75,z*1.2,radial(x,y,z*1.7,'#102921ce','#142e238e','#132a1a00'));
    for(let i=0;i<7;i++){
      const a=i*2.4,xx=x+Math.cos(a)*(7-i)*z*.13,yy=y+Math.sin(a)*(7-i)*z*.11,rr=z*(.66-random()*.2);
      oval(xx,yy,rr,rr*.9,radial(xx-rr*.34,yy-rr*.4,rr*1.35,pick(['#acc858','#81ba51','#7db649','#98b941']),'#44833c','#215931','#173e31'));
      for(let j=0;j<8;j++)oval(xx+(random()-.6)*rr,yy+(random()-.8)*rr,rr*.18,rr*.11,'#d7ea6a42');
    }
  }
  for(let i=0;i<1950;i++){
    const x=(random()-.5)*w,y=random()*h-oy;
    if(Math.abs(x)>555||y>445||y<-s.boss.y-425)shrub(x,y,26+random()*63);
  }
  for(const side of [-1,1]){
    for(let y=-s.boss.y-300;y<340;y+=47)shrub(side*(481+random()*56),y,32+random()*37);
    c.fillStyle='#33322f59';c.fillRect(side*433-3,-s.boss.y-210,6,s.boss.y+430);
    for(let y=190;y>=-s.boss.y-210;y-=76){
      const x=side*438;
      oval(x+5,y+8,12,7,'#243a2b6e');
      c.fillStyle='#533d30';c.fillRect(x-6,y-12,12,19);
      c.fillStyle='#f8bd43';c.fillRect(x-6,y-11,12,7);
      oval(x,y-12,7,5,'#f9e9bf','#604328',1.4);
    }
  }
  return {cv,oy};
}
