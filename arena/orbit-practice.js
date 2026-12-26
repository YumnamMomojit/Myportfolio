import {loadLevels} from './orbit-engine.js';
import {mountOrbit} from './orbit.js';
import {fmt} from './common.js';

export async function practiceOrbit(onExit) {
  const levels=await loadLevels();
  function play(){
  let start,finished,next;
  const splits=[];
  const runtime=()=>finished??(start==null?0:performance.now()-start);
  const simulation=mountOrbit({
    levels, clock:()=>fmt(runtime(),1), mode:'Sector practice',
    seed:crypto.getRandomValues(new Uint8Array(3)),
    firstMove(){start??=performance.now()},
    arcade:!!onExit,
    exit(){
      clearTimeout(next);
      simulation.close();
      if(onExit)onExit();else location.href='./index.html';
    },
    cleared(index,board){
      splits.push({name:board.name,power:board.power,elapsed:runtime()});
      if(index===levels.length-1)finished=runtime();
      next=setTimeout(()=>{
        if(index===levels.length-1)simulation.results(splits,fmt,()=>{simulation.close();play();});
        else simulation.show(index+1);
      },700);
    }
  });
  simulation.show(0);
  }
  play();
}

if(document.querySelector('.ob-loader'))try {
  await practiceOrbit();
  document.querySelector('.ob-loader').remove();
}catch(err){
  console.error(err);
  document.querySelector('.ob-loader p').textContent='Orbit Breaker could not load the course. Please reload.';
}
