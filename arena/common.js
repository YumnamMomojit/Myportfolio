import { TASKS } from '../js/data.js';

export const $ = s => document.querySelector(s);
export const html = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const islandCount = TASKS.length;
const orbitTasks = [
  {id:'orbit-1',title:'Sunrise Run',goal:1,hint:'Gather 72 power and break through two convoys. Strike Hornet with the outer edge of your blades.'},
  {id:'orbit-2',title:'Quarry Rush',goal:1,hint:'Reach 156 power, dodge both patrols and break through three walls to defeat Mantis.'},
  {id:'orbit-3',title:'Cinder Pass',goal:1,hint:'Race past three patrols and four convoys. Reach 284 power, escape the red impact zones and defeat Emperor.'}
];
export const tasks = Object.fromEntries([...TASKS,...orbitTasks].map(t=>[t.id,t]));
export const size = Object.keys(tasks).length;
export const fmt = (value, precision=3) => {
  const ms = Math.max(0, Math.floor(value));
  const two = n=>String(Math.floor(n)).padStart(2,'0');
  const h = ms>=3600000 ? two(ms/3600000)+':' : '';
  const frac = precision ? '.'+String(ms%1000).padStart(3,'0').slice(0,precision) : '';
  return h+two(ms/60000%60)+':'+two(ms/1000%60)+frac;
};
export async function course() {
  const embedded = document.getElementById('offline-course');
  const rounds = embedded ? JSON.parse(embedded.textContent) :
    await (await fetch(new URL('./course.json',import.meta.url),{cache:'no-cache'})).json();
  const ids = rounds.flatMap(r=>Object.keys(r.tasks));
  if(ids.length!==size || new Set(ids).size!==size ||
     rounds.some(r=>Object.entries(r.tasks).some(([id,v])=>tasks[id]?.goal!==v))) {
    throw Error('The game and course versions differ. Refresh the page.');
  }
  return rounds;
}
export function splitList(rounds,splits) {
  return rounds.map(r=>{
    const ids = Object.keys(r.tasks);
    const n = ids.filter(id=>Object.hasOwn(splits,id)).length;
    return `<details class="split-set"><summary>${html(r.name)} <b>${n}/${ids.length}</b></summary>${ids.map(id=>
      `<div><span>${html(tasks[id].title)}</span><time>${Object.hasOwn(splits,id)?fmt(splits[id]):'—'}</time></div>`).join('')}</details>`;
  }).join('');
}
