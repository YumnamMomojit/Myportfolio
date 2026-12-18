import * as THREE from 'three';
import { drawCanvas, mulberry32 } from './utils.js';
import { mesh, std, waterMaterial, fallsMaterial, softSpriteTexture } from './helpers.js';
import { PROFILE } from './data.js';

const { PI, sin, cos, sqrt, abs } = Math;
const TAU = PI * 2;
const V = THREE.Vector3;
const pick = (items, rand) => items[Math.floor(rand() * items.length)];

// Batch the permanent pieces by shape. A grove, a railing or an entire wall
// of individual timbers costs a single draw per material and primitive.
function kit(parent) {
  const shapes = {
    timber: new THREE.BoxGeometry(), stone: new THREE.DodecahedronGeometry(1),
    crown: new THREE.IcosahedronGeometry(1, 0), fir: new THREE.ConeGeometry(1, 1, 9),
    post: new THREE.CylinderGeometry(1, 1, 1, 12), light: new THREE.BoxGeometry(),
    ball: new THREE.SphereGeometry(1,12,8),
  };
  const work = new Map(), o = new THREE.Object3D();
  function add(type, color, x,y,z, sx,sy,sz, rx=0,ry=0,rz=0) {
    o.position.set(x,y,z);
    if (rx?.isQuaternion) o.quaternion.copy(rx);
    else o.rotation.set(rx,ry,rz,'YXZ');
    o.scale.set(sx,sy,sz);
    o.updateMatrix();
    if (!work.has(type)) work.set(type,[]);
    work.get(type).push([o.matrix.clone(), new THREE.Color(color)]);
  }
  function beam(a,b,d,col) {
    const dir = new V().subVectors(b,a);
    const c = a.clone().lerp(b,.5);
    const length = dir.length();
    add('timber',col,c.x,c.y,c.z,d,length,d,new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
  }
  function finish() {
    for (const [kind,entries] of work) {
      const lamp = kind==='light';
      const m = new THREE.InstancedMesh(shapes[kind],lamp ? new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.55,1.1)}) : std('#ffffff'),entries.length);
      entries.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
      m.receiveShadow = m.castShadow = !lamp;
      parent.add(m);
    }
  }
  return {add,beam,finish};
}

// Hand-coloured faceted ridgelines. The summits, rock faces and snowline are
// built in world space, so the horizon changes as the explorer travels.
export function buildHorizon(scene,W) {
  const random = mulberry32(9715);
  const positions=[], colors=[];
  function face(a,b,c,far) {
    const normal = new V().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();
    const h=(a.y+b.y+c.y)/3;
    const sun=THREE.MathUtils.clamp(.5+normal.x*.64+normal.z*.21,0,1);
    const ice = h > (far ? 83 : 47) + 13*sin(a.x*.037)+13*random()-10*abs(normal.y);
    const color = new THREE.Color(ice?'#a4b9d4':'#425878').lerp(new THREE.Color(ice?'#fff1d8':'#ae8990'),sun);
    color.lerp(new THREE.Color('#f6d4bc'), (far ? .27 : .09) + .48*(1-THREE.MathUtils.smoothstep(h,0,67)));
    color.multiplyScalar(.88+random()*.19 + (ice?.17:0));
    for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b)}
  }
  for(let band=0;band<2;band++){
    const n=band?352:286;
    let last;
    for(let j=0;j<=6;j++){
      let row=[];
      for(let i=0;i<n;i++){
        const a=TAU*i/n;
        const ridge=(band?99:46)+sin(a*7+band)*19+cos(a*17)*12+sin(a*31)*7+cos(a*49)*4;
        const r=(band?458:325)-j*(band?15:12)+15*sin(8*a)+random()*11;
        const h=ridge*(1-j/6)-j*5+(random()-.5)*13;
        const b=a+sin(i*.4+j*.33)*.013+(random()-.5)*.009;
        row.push(new V(sin(b)*r,h,-cos(b)*r));
      }
      if(last)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        face(last[i],row[i],last[k],band);face(last[k],row[i],row[k],band);
      }
      last=row;
    }
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const range=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,fog:false}));
  scene.add(range);W.ridge=range;
  for (const [x,y,z,s,c] of [[25,18,-27,1,'#eb592d'],[-24,22,-3,.95,'#e04a1e'],[-86,30,48,1.25,'#287687'],[73,28,71,1.12,'#dd6334']]) {
    hotAirBalloon(scene,W,x,y,z,s,c);
  }
  const birds=[];
  const wing=new THREE.BufferGeometry();
  wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.23, 0,0,.24, 1.18,.2,.14, .52,.11,-.13],3));
  wing.setIndex([0,1,2,0,2,3]);
  const dark=new THREE.MeshBasicMaterial({color:'#433638',side:THREE.DoubleSide});
  for(let i=0;i<8;i++){
    const body=new THREE.Group();
    const left=mesh(wing,dark,0,0,0,false),right=left.clone();
    left.scale.x=-1;
    body.add(left,right);
    scene.add(body);birds.push(body);
  }
  W.updaters.push(t=>birds.forEach((b,i)=>{
    const a=t*.061+i*.047;
    b.position.set(-29+45*sin(a),16+i%3+sin(a*4+i),-25+25*cos(a)+abs(i-4)*2);
    b.rotation.y=-PI/2-a;
    b.children[0].rotation.z=-(b.children[1].rotation.z=.4*sin(4.2*t-i)*(.6+.4*cos(t+i))+.08);
  }));
}

function hotAirBalloon(scene,W,x,y,z,scale,stripe) {
  const g=new THREE.Group();
  const pos=[],col=[];
  const profile=[[.85,-5],[1.1,-4.35],[1.85,-3.45],[3.12,-2],[3.82,-.6],[4,.8],[3.84,2.1],[3.3,3.2],[2.36,4.05],[1.25,4.5],[0,4.68]];
  const point=(i,j)=>{
    const a=TAU*i/80;
    const [r,h]=profile[j],lobe=r*(1+.047*sin(PI*(i%4)/4));
    return [lobe*cos(a),h,lobe*sin(a)];
  };
  for(let i=0;i<80;i++)for(let j=0;j<profile.length-1;j++){
    const color=new THREE.Color((Math.floor(i/4)%2===0 || j===0)?stripe:'#fff1c8');
    for(const [u,v] of [[i,j],[i,j+1],[i+1,j],[i,j+1],[i+1,j+1],[i+1,j]]){
      pos.push(...point(u,v));col.push(color.r,color.g,color.b);
    }
  }
  const b=new THREE.BufferGeometry();
  b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  b.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  b.computeVertexNormals();
  g.add(mesh(b,std('#fff',{vertexColors:true,side:THREE.DoubleSide}),0,0,0,false));
  const k=kit(g);
  for(const u of [-1,1])for(const v of [-1,1])k.beam(new V(u*.58,-5,v*.58),new V(u*.51,-6.52,v*.51),.045,'#3d2925');
  k.add('timber','#784628',0,-6.83,0,1.18,.88,1.18);
  k.add('timber','#be7c43',0,-6.41,0,1.27,.14,1.27);
  k.add('light','#ffb13b',0,-5.25,0,.36,.47,.36);
  k.finish();
  g.scale.setScalar(scale);scene.add(g);
  W.updaters.push(t=>{
    g.position.set(x+sin(t*.12+z)*3,y+.76*sin(t*.42+x),z+cos(t*.15)*2);
    g.rotation.set(.04*sin(t*.3),t*.037,.05*cos(t*.26+z));
  });
}

// A colour field with soft grounded shadows beneath plantings and structures.
export function meadow(scene,trees){
  const rng=mulberry32(949);
  const ground=drawCanvas(1536,1536,(ctx,w,h)=>{
    ctx.fillStyle='#88ae62';ctx.fillRect(0,0,w,h);
    function shade(x,z,r,c){
      x=w/2+x*12;z=h/2+z*12;r*=12;
      const gr=ctx.createRadialGradient(x,z,0,x,z,r);
      gr.addColorStop(0,c);gr.addColorStop(1,'transparent');
      ctx.fillStyle=gr;ctx.fillRect(x-r,z-r,2*r,2*r);
    }
    for(let i=0;i<260;i++)shade((rng()-.5)*128,(rng()-.5)*128,2+rng()*12,pick(['#f4cc6670','#bdd97480','#27684666','#65a35280'],rng));
    for(let i=0;i<25000;i++){
      ctx.fillStyle=i%2?'#f2e48838':'#22453c1c';ctx.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng());
    }
    for(const [x,z,s] of trees)shade(x,z,s*2.6,'#173727bc');
    for(const [x,z,r] of [[0,16,9],[7.6,15,6],[-11,21,6],[0,0,6],[-30,21,8],[30,21,8]])shade(x,z,r,'#233e32ad');
  });
  const turf=new THREE.Mesh(new THREE.CircleGeometry(64,112).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:ground,roughness:1}));
  turf.position.y=.006;turf.receiveShadow=true;scene.add(turf);
}

// Profile lodge. The reading point stays at the original profile coordinates.
export function lodge(scene,W,circle,box,interact){
  const g=new THREE.Group();scene.add(g);
  const k=kit(g), add=k.add;
  const wood='#a4532d', honey='#df9048', cedar='#793b25', trim='#512e29', steel='#273e44', cream='#f4e3ba';
  const slab=(c,x,y,z,w,h,d,angle=0)=>add('timber',c,x,y,z,w,h,d,0,0,angle);
  // Stone footing, glass curtain wall and side veranda.
  slab('#645650',0,.27,15.35,9.2,.56,6.15);
  slab('#163842',0,3.15,15.14,8.6,5.26,5.81);
  for(let j=0;j<26;j++){
    for(const s of [-1,1])slab(j%2?wood:'#af6234',s*4.35,.64+j*.2,15.13,.13,.195,5.88);
    slab(j%2?wood:'#aa562b',0,.64+j*.2,12.18,8.75,.194,.16);
  }
  for(let i=-4;i<=4;i++){
    slab(cedar,i*1.065,3.24,18.18,.17,5.74,.29);
    slab(honey,i*1.065,3.24,18.34,.08,5.74,.05);
    if(i===4)continue;
    const x=(i+.5)*1.065;
    for(let j=0;j<2;j++){
      const warm=(j===0&&[0,1,6,7].includes(i+4))||(j===1&&[-3,2].includes(i));
      const y=1.83+2.65*j;
      add(warm?'light':'timber',warm?'#ffb74d':(i%3===0?'#265265':'#326075'),x,y,18.07,.968,2.43,.06);
      slab(steel,x,y+.57,18.135,.98,.075,.08);
    }
  }
  for(const y of [.6,3.16,5.82])slab(wood,0,y,18.28,9.24,.31,.31);
  for(let j=0;j<17;j++){
    const d=(1-j/17)*9.15;
    slab(j%2?wood:'#c27538',0,5.94+j*.2,15.19,d,.199,6.05);
  }
  // Gabled roof with individual standing seams, broad eaves and ridge.
  const alpha=Math.atan2(3.95,5.5);
  for(const s of [-1,1]){
    slab('#a33721',2.75*s,7.36,15.32,6.81,.32,8.52,-s*alpha);
    for(let i=0;i<=25;i++)slab('#e36731',2.75*s,7.56,11.08+i*.337,6.79,.094,.067,-s*alpha);
    for(const z of [11,19.61]){
      slab(cedar,2.75*s,7.28,z,6.97,.47,.24,-s*alpha);
      slab('#ffb054',2.75*s,7.43,z+.13,6.98,.12,.07,-s*alpha);
    }
    slab(wood,s*4.37,3.02,19.3,.31,6.05,.32);
    for(let i=0;i<8;i++)slab(cedar,4.8*s,5.53,11.82+i*1.03,1.22,.15,.17,-s*alpha);
    slab(trim,4.72*s,5.37,15.35,.32,.29,8.3);
    k.beam(new V(s*4.38,3.96,19.3),new V(s*2.84,5.94,19.3),.2,honey);
    k.beam(new V(s*3.38,6,19.31),new V(0,8.79,19.31),.16,honey);
  }
  slab(honey,0,5.95,19.3,9.5,.23,.2);
  slab('#ec8841',0,9.49,15.32,.32,.18,8.65);
  slab(cedar,0,7.4,19.29,.23,3,.18);
  for(const [r,z,c] of [[.98,19.4,trim],[.85,19.46,cream],[.75,19.52,'#1b3c47']])
    add('post',c,0,7.14,z,r,.14,r,PI/2);
  for(const a of [0,PI/2])slab(honey,0,7.14,19.64,1.51,.09,.1,a);
  // Wraparound wood deck, balcony and stairs.
  slab(cedar,0,.36,18.6,10,.22,2.85);
  for(let i=0;i<6;i++)slab(i%2?honey:'#b46a37',0,.5,18.24+i*.346,10,.1,.33);
  for(let i=0;i<3;i++)slab(i%2?honey:wood,0,.085+i*.16,20.73-i*.32,3.95,.16,.4);
  slab(trim,0,3.21,18.89,9.74,.19,1.65);
  for(let i=-13;i<=13;i++){
    slab(cedar,i*.342,3.84,19.69,.084,1.08,.087);
    if(abs(i)>6)slab(cedar,i*.36,1.04,19.91,.11,1,.11);
  }
  for(let s of [-1,1])slab(wood,3.49*s,1.55,19.91,2.75,.15,.19);
  slab(honey,0,4.36,19.69,9.34,.14,.14);
  for(const x of [-1.49,1.49]){
    slab('#3d302b',x,1.87,18.7,.21,2.67,.29);
    add('light','#ffcf73',x,2.37,18.96,.24,.46,.24);
    slab(steel,x,2.64,18.96,.4,.09,.37);
    slab(steel,x,2.11,18.96,.32,.06,.3);
  }
  slab('#204047',0,1.8,18.48,2.67,2.56,.19);
  for(let i=-4;i<=4;i++)slab(i===0?trim:wood,i*.282,1.27,18.62,.262,1.44,.18);
  slab(cream,0,2.11,18.62,2.5,.08,.13);
  // Readable, physical nameplate on the balcony.
  slab('#56311c',0,3.39,19.85,5.32,1.17,.2);
  const sign=drawCanvas(1024,192,(c,w,h)=>{
    c.fillStyle='#193432';c.fillRect(0,0,w,h);
    c.lineWidth=4;c.strokeStyle='#d4a570';c.strokeRect(10,10,w-20,h-20);
    c.textAlign='center';c.fillStyle='#fff3d4';c.font='bold 76px system-ui';
    c.fillText(PROFILE.name,w/2,103,930);
    c.fillStyle='#ffba68';c.font='bold 34px system-ui';c.fillText('R E S E A R C H    L O D G E',w/2,158);
  });
  g.add(mesh(new THREE.PlaneGeometry(5.18,1.03),new THREE.MeshBasicMaterial({map:sign}),0,3.39,19.97,false));
  slab('#695448',-2.86,7.74,13.1,.85,4.44,.82);
  for(let j=0;j<9;j++)slab(j%2?'#735841':'#8f6953',-2.86,7.22+j*.34,13.1,.9,.32,.88);
  slab('#453735',-2.86,10.06,13.1,1.12,.23,1.11);
  k.finish();
  box(-4.49,4.49,12,18.8,8.95);
  for(const s of [-1,1])circle(s*4.37,19.3,.25,5.9);
  interact({id:'about',zone:'about',label:'Read profile',x:0,z:20.5,r:3.85,object:g});
  W.platforms.push({x:0,z:19.07,r:1.89,top:.50});
  const steam = new THREE.Group(),smoke=softSpriteTexture();
  for(let i=0;i<8;i++){
    const p=new THREE.Sprite(new THREE.SpriteMaterial({map:smoke,transparent:true,depthWrite:false}));
    steam.add(p);
  }
  g.add(steam);
  W.updaters.push(t=>steam.children.forEach((p,i)=>{
    const age=(t*.19+i/8)%1;
    p.position.set(-2.86-2.9*age*age,10.22+age*4.15,13.1+.34*sin(age*9));
    p.material.opacity=.57*(1-age);p.scale.setScalar(.75+age*3.2);
  }));
  const dome=new THREE.Group();dome.position.set(8.2,0,15.6);scene.add(dome);
  const metal='#28404a';
  const drum=(r,h,y,c)=>{
    const part=mesh(new THREE.CylinderGeometry(r,r,h,36),std(c),0,y,0);
    dome.add(part);
  };
  drum(3.36,.54,.27,'#7a7a69');drum(3.05,4.83,2.93,'#e2c8a1');
  drum(3.12,1.25,4.33,'#234458');
  for(const y of [.65,3.58,5.05,5.52])drum(3.26,.2,y,metal);
  const frame=kit(dome);
  for(let i=0;i<20;i++){
    const a=i*TAU/20;
    frame.add('timber',wood,3.13*sin(a),4.33,3.13*cos(a),.16,1.35,.19,0,a);
  }
  frame.add('timber',metal,0,1.76,3.02,1.56,2.48,.19);
  frame.add('light','#ffc069',0,2.34,3.15,1.15,.79,.12);
  frame.finish();
  const head=new THREE.Group();head.position.y=5.55;dome.add(head);
  head.add(mesh(new THREE.SphereGeometry(3.12,36,14,0,TAU,0,PI*.5),std('#f5efe3',{flatShading:false}),0,0,0));
  const slot=new THREE.SphereGeometry(3.165,10,20,PI*.5-.26,.52,0,PI*.5);
  head.add(mesh(slot,std('#1a303f'),0,0,0));
  for(const s of [-1,1]){
    const arch=new THREE.TorusGeometry(3.17,.074,6,26,PI*.5).rotateY(-PI/2+s*.26);
    head.add(mesh(arch,std(metal),0,0,0));
  }
  const telescope=new THREE.Group();telescope.rotation.x=PI*.32;head.add(telescope);
  for(const [r,y,h,c] of [[.51,3.53,3.24,metal],[.56,4.2,.32,cream],[.67,5.07,.6,wood],[.62,5.38,.064,'#081924'],[.39,5.43,.065,'#266587']])
    telescope.add(mesh(new THREE.CylinderGeometry(r,r,h,22),std(c),0,y,0));
  circle(8.2,15.6,3.2,8.8);
  W.updaters.push(t=>head.rotation.y=.77+.42*sin(t*.29));
  W.landmarks=[{object:g,box:new THREE.Box3(new V(-5.1,.3,11.2),new V(5.1,8.3,19.76))},
    {object:dome,box:new THREE.Box3(new V(5.05,.2,12.4),new V(11.35,8,18.8))}];
}

// The same profile drives both the decking and the collision surface.
export function riverside(scene,W,quality){
  const k=kit(scene),r=mulberry32(7527);
  const rocks=['#8d7766','#b5ac92','#615d58','#9c9484','#6d746a'];
  const rock=(x,y,z,s)=>k.add('stone',pick(rocks,r),x,y,z,s,s*(.38+.39*r()),s*.8,.2,r()*TAU,r()*.36);
  const course=x=>24.5+sin(x*.33)*.53;
  const width=x=>Math.sqrt(Math.max(0,1-(x/14.1)**4))*(1.56+sin(x*.55)**2+.42*cos(x*.7));
  const verts=[],uv=[],idx=[];
  const n=112;
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*28.2,z=course(x);
    for(const s of [-1,1]){
      const zz=z+s*width(x);
      verts.push(x,.098,zz);uv.push((s+1)/2,i/n);
      if(abs(x)>1.96){
        if(i%2===0)rock(x,.065,zz,.24+r()*.47);
        if(i%3===0){
          const scale=.25+r()*.49;
          k.add('crown',pick(['#93ad49','#527c3a','#286449'],r),x,.11,zz+s*.35,scale*1.4,scale,scale);
        }
      }
    }
    if(i<n)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
    if(i%3===0&&width(x)>1)W.lakes.push({x,z,depth:0,r:width(x)-.23});
  }
  const shape=new THREE.BufferGeometry();
  shape.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
  shape.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));shape.setIndex(idx);
  const river=new THREE.Mesh(shape,waterMaterial({deep:'#00646a',shallow:'#34c8c6',opacity:.98,flow:.52}));
  scene.add(river);
  for(let i=0;i<28;i++){
    const x=-11+(r()-.5)*5,z=21.13+r()*1.42;
    rock(x,.45+r()*1.33,z,.9+r()*1.12);
  }
  W.circle(-11,21.4,2.21,2.5);
  const waterfall=mesh(new THREE.PlaneGeometry(1.58,2.64),fallsMaterial(),-10.84,1.33,23.34,false);
  waterfall.rotation.x=-.18;scene.add(waterfall);
  for(let i=0;i<19;i++)k.add('ball','#c2f5ee',-10.84+(r()-.5)*1.9,.13,23.57+r()*.64,.28,.13+r()*.11,.29);
  // Arched pedestrian crossing with wooden handrails and warm brass lamps.
  const h=t=>.08+.78*sin(t*PI);
  // Continuation of the bridge in a circular timber landing.
  for(let j=-8;j<=8;j++){
    const d=j*.30;
    k.add('timber',j%2?'#b27645':'#cd9159',0,.049,31+d,2*sqrt(6.76-d*d),.046,.286);
  }
  W.decks.push({ax:0,az:20.85,dx:0,dz:1,len:7.4,w:3.35,h,enabled:true});
  for(let i=0;i<29;i++){
    const t=i/28;
    k.add('timber',pick(['#a56138','#b87442','#c18852'],r),0,h(t)-.08,20.85+7.4*t,3.55,.154,.26,-.315*cos(t*PI));
  }
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const t=j/8,x=s*1.64,y=h(t),z=20.85+7.4*t;
      k.add('post','#693d29',x,y+.22,z,.107,1.89,.107);
      k.add('post','#e59a46',x,y+1.19,z,.14,.105,.14);
      if(j===0||j===8){
        k.add('light','#ffca59',x,y+1.415,z,.235,.34,.235);
        k.add('fir','#293d3c',x,y+1.716,z,.29,.25,.29);
      }
      if(j)for(const off of [1.05,.47,-.16]){
        k.beam(new V(x,y+off,z),new V(x,h(t-.125)+off,z-.925),off<0?.23:.105,'#703c21');
      }
    }
    W.colliders.push({type:'seg',ax:s*1.64,az:21,bx:s*1.64,bz:28.16,r:.092,top:1.32,bottom:-1});
  }
  for(const x of [-1,1])for(let j=0;j<25;j++){
    const a=j/24,z=21.16-a*11.8;
    const xx=x*(1.9+sin(a*PI)*4.3);
    if(x>0 && a>.19 && a<.83)continue;
    k.add('stone','#cbb18a',xx,.023,z,.85,.049,.55,0,r()*.6);
  }
  for(let j=0;j<(quality==='high'?440:170);j++){
    const x=(r()-.5)*30,z=12+r()*19;
    if(abs(x)<3 || abs(z-course(x))<width(x)+.45 || (abs(x)<5&&z<20) || Math.hypot(x-5,z-28)<2)continue;
    const height=.12+r()*.25;
    for(let i=-1;i<2;i++)k.add('fir',pick(['#688937','#397449','#93bd58'],r),x+.055*i,height*.44,z,.066,height,.064,0,0,-i*.41);
    if(j%2)k.add('crown',pick(['#ffb319','#ffd379','#fff7de','#ff724d','#ef8b4a'],r),x,height,z,.081,.09,.081);
  }
  k.finish();
}

export function groves(scene,W,trees) {
  outcrops(scene,W);
  const rng=mulberry32(8011),k=kit(scene);
  for(const [x,z,size,deciduous] of trees) {
    k.add('post','#68442e',x,1.38*size,z,.183*size,2.76*size,.183*size);
    if(deciduous){
      const palette=rng()>.5?['#d95424','#e98021','#ffa625','#f79a23']:['#bc591b','#faa627','#ffd044','#ffbc0a'];
      for(let j=0;j<10;j++){
        const a=j*2.4,d=(j===9?0:.9)*size;
        k.add('crown',palette[Math.floor(j/2.51)],x+cos(a)*d,(2.36+j*.16)*size,z+sin(a)*d,size,size*1.18,size,0,a);
      }
    }else{
      const shade=pick([['#134e43','#1b6150','#24735a','#408555','#5d9850'],['#1e4a38','#245639','#397139','#57883e','#82a044'],['#163e43','#1c524c','#236053','#287866','#498660']],rng);
      for(let i=0;i<5;i++){
        const radius=(1.31-i*.174)*size;
        k.add('fir',shade[i],x,(1.93+i*.68)*size,z,radius,(2.41-i*.15)*size,radius,0,i*1.3);
      }
    }
    W.circle(x,z,.27*size,5.6*size);
    for(let j=0;j<3;j++){
      const a=rng()*TAU,d=.55+rng()*.67,s=.33+rng()*.61;
      k.add('crown',pick(['#528433','#94ab3b','#36683d'],rng),x+cos(a)*d,s*.32,z+sin(a)*d,s*1.3,s,s,0,a);
    }
  }
  k.finish();
}

// Rim outcrops sit below the walkable edge. The gaps leave the railway,
// cable car, waterfall and both road crossings clear.
function outcrops(scene,W){
  const rng=mulberry32(7197),k=kit(scene);
  const granite=['#685b52','#564e4d','#736859','#947963','#8c7566'];
  for(let i=0;i<180;i++){
    const a=i/180*TAU;
    const x=63*sin(a),z=63*cos(a);
    if([[-37,52],[59,21],[-12,-62],[-13,62],[38,-51],[-61,15]].some(([u,v])=>Math.hypot(u-x,v-z)<5))continue;
    const h=3+rng()*6,w=2+rng()*2.8;
    k.add('stone',pick(granite,rng),x,-h+.1,z,w,h,2+rng()*3,rng()*.3,a,.12);
    k.add('stone',pick(['#70933f','#7d9a53','#508343'],rng),x,.06,z,w,.59+rng()*.64,2.9,0,a);
    if(i%3===0)k.add('fir','#40693b',x,.84,z,1.06,2.91,1.06);
    if(i%5===0)k.add('stone','#635857',x*1.09,-12-rng()*7,z*1.09,w*.46,h*.45,1,.34,a);
  }
  // Flank the waterfall with layered granite and hanging greenery. Keep
  // the recess immediately behind the falling water open for its hidden gem.
  const at=(d,u)=>[-28-.819*d-.573*u,40-.573*d+.819*u];
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const lateral=side*(2.77+j*.83),height=8.74-j*.79+rng()*1.34;
      const [x,z]=at(8.12+rng()*1.5,lateral);
      const width=1.37+rng()*.86;
      k.add('stone',pick(granite,rng),x,height*.32,z,width,height*.72,width,.11,rng()*3,.09);
      k.add('crown','#668645',x,height*.93,z,width*1.06,.74,width);
      for(let i=0;i<3;i++){
        const [a,b]=at(6.72+rng(),lateral);
        k.add('stone',pick(granite,rng),a,height*(.06+i*.32),b,1.17,1.84,1.02,.17,rng()*3,.08);
        if(j%2===0)k.add('crown',i===2?'#88a340':'#4f7838',a,height*(.06+i*.32)+1.25,b,1.38,.65,1.34);
      }
      const [p,q]=at(10.73,lateral);
      const size=.65+rng()*.71;
      k.add('post','#593721',p,height+size,q,.11,3.55,.11);
      for(let i=0;i<3;i++)k.add('fir',['#164334','#21563f','#337252'][i],p,height+(i+1.2)*size,q,(1.25-i*.23)*size,2.5*size,(1.25-i*.23)*size);
    }
    for(let j=0;j<32;j++){
      const [x,z]=at(5.49+rng()*1.8,(2.34+rng()*6.88)*side);
      const s=.24+rng()*.98;
      k.add('stone',pick(granite,rng),x,.21,z,s,s*.82,s);
    }
  }
  // Glacial spurs behind the flag, clear of the spiral stepping stones.
  for(const [x,z,h,w] of [[-36,-48,11.5,5],[-41,-44,7,4],[-34,-51,8,3.95],[-29,-53,6,4],[-39,-40,4,3.6]]){
    W.circle(x,z,w*.76,h*.67);
    k.add('fir','#656575',x,h/2,z,w,h,w,0,rng()*TAU);
    k.add('fir','#ebf7ff',x,h*.791,z,w*.49,h*.48,w*.49,0,rng()*TAU);
    for(let i=0;i<7;i++){
      const a=i*TAU/7,px=x+.63*w*sin(a),pz=z+.63*w*cos(a),hh=h*(.19+rng()*.31);
      k.add('stone','#8594a4',px,hh*.36,pz,w*.4,hh*.78,w*.42,.12,a,.23);
      k.add('crown','#edf9ff',px,hh,pz,w*.34,hh*.3,w*.36);
    }
  }
  k.finish();
}
