import {loadLevels} from './orbit-engine.js';
import {mountOrbit} from './orbit.js';
import {fmt} from './common.js';

try {
  const levels=await loadLevels();
  let start,finished;
  const splits=[];
  const runtime=()=>finished??(start==null?0:performance.now()-start);
  const simulation=mountOrbit({
    levels, clock:()=>fmt(runtime(),1), mode:'Sector practice',
    seed:crypto.getRandomValues(new Uint8Array(3)),
    firstMove(){start??=performance.now()},
    exit(){location.href='./index.html'},
    cleared(index,board){
      splits.push({name:board.name,power:board.power,elapsed:runtime()});
      if(index===levels.length-1)finished=runtime();
      setTimeout(()=>{
        if(index===levels.length-1)simulation.results(splits,fmt);
        else simulation.show(index+1);
      },700);
    }
  });
  simulation.show(0);
  document.querySelector('.ob-loader').remove();
}catch(err){
  console.error(err);
  document.querySelector('.ob-loader p').textContent='Orbit Breaker could not load the course. Please reload.';
}
