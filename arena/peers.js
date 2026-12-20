import * as THREE from 'three';
import { Player } from '../js/player.js';
import { SPAWN, WALK_R } from '../js/world.js';
import { makeLabel, dampAngle } from '../js/utils.js';

const colors = ['#5eead4','#ff9866','#9dc5ff','#ff93c5','#ffc95b','#b5a1ff','#a3eb72','#65ddff','#ff7474','#e4ebff'];
export const agentColor = slot => colors[slot-1];
export const agentName = agent => {
  const id = String(agent.slot).padStart(2,'0');
  return agent.alias==='Agent '+id ? agent.alias : id+' · '+agent.alias;
};

// Prefer an empty spot beside the host. Never jump a new agent into a sealed trial.
export function landingSpot(world, agents, slot) {
  const [x,y,z] = agents[0].pose;
  const anchors = [SPAWN];
  if (Math.hypot(x,z)<WALK_R-2 && Math.abs(y)<1) anchors.unshift({x,z});
  for (const anchor of anchors) {
    for (let i=0;i<18;i++) {
      const a = (i+slot-2)*2*Math.PI/9;
      const r = i<9 ? 3.4 : 5.5;
      const p = new THREE.Vector3(anchor.x+Math.cos(a)*r,0,anchor.z+Math.sin(a)*r);
      if (Math.hypot(p.x,p.z)>WALK_R-1 || world.groundAt(p.x,p.z)!==0 || world.resolve(p,0.7)) continue;
      if (!agents.some(other=>other.pose && Math.hypot(other.pose[0]-p.x,other.pose[2]-p.z)<1.6)) return p;
    }
  }
  return SPAWN;
}

function dispose(root) {
  if (!root) return;
  root.removeFromParent();
  const resources = new Set();
  root.traverse(o=>{
    // Sprite quads are shared by Three.js across every label in the scene.
    if (o.isMesh) resources.add(o.geometry);
    if (o.material) {
      if (o.material.map) resources.add(o.material.map);
      resources.add(o.material);
    }
  });
  for (const resource of resources) resource.dispose();
}

export function createPeers(scene, player) {
  const robots = new Map();
  function remove(slot) {
    dispose(robots.get(slot).robot.rig.root);
    robots.delete(slot);
  }
  function update(agents, own) {
    const visible = agents.filter(a=>a.slot!==own && a.pose);
    for (const [slot,entry] of robots) {
      if (!visible.some(a=>a.slot===slot && a.alias===entry.alias)) remove(slot);
    }
    for (const a of visible) {
      const [x,y,z,yaw] = a.pose;
      if (!robots.has(a.slot)) {
        const robot = new Player(scene);
        robot.setColor(agentColor(a.slot));
        robot.place(x,y,z,yaw);
        const tag = makeLabel(agentName(a),{accent:agentColor(a.slot),height:0.38});
        tag.position.y=3.2;
        robot.rig.root.add(tag);
        robots.set(a.slot,{robot, tag, alias:a.alias, target:robot.pos.clone()});
      }
      const entry = robots.get(a.slot);
      const {robot,target} = entry;
      target.set(x,y,z);
      entry.yaw = yaw;
      if (robot.vehicle!==a.ride) {
        dispose(robot.ride?.group);
        dispose(robot.mallet);
        robot.dismount();
        if (a.ride) robot.mount(a.ride,yaw);
      }
      robot.onGround = a.ground;
      if (target.distanceToSquared(robot.pos)>14*14) robot.place(x,y,z,yaw);
    }
  }
  function animate(dt) {
    for (const {robot,tag,target,yaw} of robots.values()) {
      const k = 1-Math.exp(-dt*12);
      robot.vel.subVectors(target,robot.pos).multiplyScalar(k/Math.max(dt,0.001)).clampLength(0,16);
      robot.pos.lerp(target,k);
      robot.yaw = dampAngle(robot.yaw,yaw,12,dt);
      if (robot.vehicle) robot.speedF = robot.speed;
      const d2 = player.pos.distanceToSquared(robot.pos);
      robot.rig.root.visible=d2<110*110;
      tag.visible=d2<45*45;
      if (robot.rig.root.visible) {
        robot.animate(dt);
        robot.sync();
      }
    }
  }
  return {
    update, animate,
    clear() { for (const slot of robots.keys()) remove(slot); },
    mapPeers() {
      return Array.from(robots,([slot,{robot}])=>({slot,color:agentColor(slot),x:robot.pos.x,z:robot.pos.z}));
    },
  };
}
