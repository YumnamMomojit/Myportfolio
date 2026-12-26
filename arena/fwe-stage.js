import * as THREE from 'three';
import { Player } from '../js/player.js';
import { crew } from './fwe-common.js';

// A temporary observation deck off Fun Park. It uses the island's scene,
// lighting, sky, real Player rigs and renderer, without moving the explorer.
export function makeStage(scene,world) {
  const deck=new THREE.Group();
  deck.position.set(5,8,84);
  deck.visible=false;
  const foreground=new THREE.Scene();
  foreground.add(deck,new THREE.HemisphereLight('#ebfbff','#b09579',1.72));
  const key=new THREE.DirectionalLight('#ffe4be',2.32);
  key.position.copy(world.sunDir);
  foreground.add(key);
  let refresh=true;
  // Fixed spectator camera. Capture only the distant scenery on a resize.
  // Independent agent clocks and avatar animation remain live on slower GPUs.
  function render(renderer) {
    if(refresh) {
      refresh=false;
      const hidden=[];
      scene.traverse(o=>{
        if(o.isSprite && o.visible) { o.visible=false;hidden.push(o); }
      });
      try { renderer.render(scene,camera); }
      finally { for(const o of hidden)o.visible=true; }
      const source=renderer.domElement;
      const canvas=document.createElement('canvas');
      canvas.width=source.width;canvas.height=source.height;
      const ctx=canvas.getContext('2d');
      ctx.filter='blur(3px) saturate(.85) brightness(.86)';
      ctx.drawImage(source,-6,-6,canvas.width+12,canvas.height+12);
      foreground.background?.dispose();
      foreground.background=new THREE.CanvasTexture(canvas);
      foreground.background.colorSpace=THREE.SRGBColorSpace;
    }
    renderer.render(foreground,camera);
  }
  const camera=new THREE.PerspectiveCamera(48,1,.1,1100);
  const soft=matchMedia('(prefers-reduced-motion: reduce)');
  const metal=new THREE.MeshStandardMaterial({color:0x254357,metalness:.35,roughness:.48});
  const shell=new THREE.MeshStandardMaterial({color:0xe6f1ee,roughness:.55});
  const base=new THREE.MeshStandardMaterial({color:0x102836,roughness:.5});
  const basic=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,toneMapped:false,opacity,
    transparent:opacity<1,depthWrite:opacity===1});
  const mesh=(parent,geo,mat,x,y,z)=>{
    const o=new THREE.Mesh(geo,mat);
    parent.add(o);o.position.set(x,y,z);return o;
  };
  const box=(obj,mat,w,h,d,x,y,z)=>mesh(obj,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  const pad=(obj,mat,r,y,h)=>mesh(obj,new THREE.CylinderGeometry(r,r*.95,h,48),mat,0,y,0);
  const ring=(obj,mat,r,y)=>mesh(obj,new THREE.TorusGeometry(r,.028,6,54),mat,0,y,0).rotateX(Math.PI/2);
  const bots={};
  for (const [i,[role,agent]] of Object.entries(crew).entries()) {
    const group=new THREE.Group();deck.add(group);
    const side=i-1, lit=basic(agent.color);
    pad(group,base,1.8,-.37,.54);
    pad(group,lit,1.83,-.19,.105);
    pad(group,metal,1.88,-.08,.17);
    pad(group,base,1.54,.006,.03);
    ring(group,lit,1.67,.022);
    ring(group,lit,1.06,.025);
    pad(group,basic('#061722',.6),.65,.031,.01);
    const terminal=new THREE.Group();
    group.add(terminal);
    terminal.position.set(0,.94,.85);
    box(terminal,metal,.25,1,.22,0,-.48,0);
    box(terminal,shell,1.96,.13,.75,0,0,0);
    box(terminal,base,1.85,.18,.73,0,-.11,0);
    box(terminal,lit,1.51,.045,.03,0,-.1,.38);
    box(terminal,metal,1.44,.06,.57,0,.08,0);
    for(let k=-3;k<=3;k++) box(terminal,lit,.15,.03,.3,k*.19,.119,0);
    const panel=new THREE.Group();
    terminal.add(panel);panel.position.set(0,.31,.38);panel.rotation.x=-.18;
    box(panel,base,1.8,.6,.08,0,0,0);
    const bars=[];
    for(let j=0;j<10;j++) bars.push(box(panel,lit,.106,.28,.025,(j-4.5)*.156,0,.047));
    const bot=new Player(group);bot.setColor(agent.color);
    const packet=new THREE.Group();deck.add(packet);
    box(packet,shell,.5,.63,.06,0,0,0);
    for(let j=0;j<3;j++)box(packet,metal,.32,.033,.02,0,.09-.1*j,.04);
    box(packet,lit,.5,.125,.075,0,.25,0);
    packet.visible=false;
    bots[role]={group,bot,bars,side,packet,lit,color:agent.color};
  }
  let width=0,height=0,spacing=4.8,distance=13,unit=80;
  let panelWidth=0;
  function fit(panel) {
    refresh=true;
    const w=innerWidth-panel,h=innerHeight;
    width=innerWidth;height=h;panelWidth=panel;
    const portrait=w<=640 && h>565;
    const compact=h<520;
    const area=Math.min(w-28,1120);
    unit=Math.min(area/14.7,h/(portrait?9.0:compact?10.7:9.35));
    spacing=area/(3*unit);
    distance=14;
    const y=portrait?Math.max(130,(h-340)*.54):compact?h*.35:Math.min(h*.398,(h-208)*.55);
    camera.fov=2*Math.atan(h/(2*unit*distance))*180/Math.PI;
    camera.aspect=innerWidth/h;
    camera.setViewOffset(innerWidth,h,panel/2,h/2-y,innerWidth,h);
    camera.position.set(0,4.85,distance).add(deck.position);
    camera.lookAt(deck.position.x,deck.position.y+1.3,deck.position.z);
    camera.updateProjectionMatrix();
    for(const {group,side} of Object.values(bots))group.position.x=side*spacing;
  }
  let reduced=false;
  function animate(t,dt,states,active,panel) {
    if(width!==innerWidth || height!==innerHeight || panel!==panelWidth)fit(panel);
    reduced=soft.matches;
    world.sky.position.copy(camera.position);
    for(const [role,{bot,bars,side,packet,lit,group}] of Object.entries(bots)) {
      if(bots[role].color!==crew[role].color){
        bots[role].color=crew[role].color;
        bot.setColor(crew[role].color);
        lit.color.set(crew[role].color);
      }
      const {count,locked,work,transfer,finished}=states[role];
      const busy=work&&!locked;
      const approach=active&&!reduced?Math.max(0,1-active/1.85):0;
      const lift=reduced?0:.048*Math.sin(t*1.5+side);
      group.position.y=lift;
      const z=-approach*2.5;
      bot.vel.set(0,0,approach*6);
      bot.pos.set(0,.04,z);
      const tx=(t-transfer)/1.8;
      packet.visible=!!(side&&transfer&&tx<1&&!reduced);
      if(packet.visible) {
        const a=tx*tx*(3-2*tx);
        packet.position.set(side*spacing*(1-a),1.5+2.3*Math.sin(a*Math.PI),1.4);
        packet.rotation.set(.04,a*Math.PI*2,(.5-a)*side*.4);
      }
      bot.yaw=-side*(locked?.38:.07);
      bot.animate(dt);
      bot.sync();
      const {arms,head,body}=bot.rig;
      const wave=reduced?0:Math.sin(t*(busy?9:1.9)+side*.8);
      const checking=role==='review' && !busy && !locked;
      head.rotation.y=checking?(reduced?0:.44*Math.sin(t*1.7)):0;
      head.rotation.x=busy?.25+wave*.045:-.025;
      body.position.y+=reduced?0:.03*wave;
      if(!approach) {
        arms[0].rotation.x=busy?-1.23+.22*wave:-.17;
        arms[1].rotation.x=busy?-1.23-.22*wave:-.17;
        arms[0].rotation.z=finished?-2.4+wave*.18:0;
        arms[1].rotation.z=finished?2.4-wave*.18:0;
      }
      bars.forEach((bar,i)=>{
        bar.material=i<count?lit:metal;
        bar.scale.y=busy&&i===count&&!reduced?1+.38*wave:1;
      });
    }
  }
  return {deck,render,animate,reset(){width=0;foreground.background?.dispose();foreground.background=null;}};
}
