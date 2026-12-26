// Independent exhaustive parity checks for the two local classifiers and regressor.
// Run from the project root with node tools/test_fwe_models.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const js=await readFile(new URL('../arena/fwe-model.js',import.meta.url),'utf8');
const {infer}=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(js));
const statuses=['active','cancelled'];
let cases=0;
for (const a of statuses) for (const b of statuses) {
  assert.equal(infer('registry',[a,b],0),b);cases++;
}
for (let morning=0;morning<=45;morning++) for(let evening=0;evening<=45;evening++){
  assert.equal(infer('attendance',[morning,evening],0),String(morning+evening));cases++;
}
for (const status of statuses) for(let t=0;t<=90;t++) for(const credit of [0,5,10,15,20]){
  const decision=(status==='active'&&t+credit>=75)?'issue':'hold';
  assert.equal(infer('review',[status,t],credit),decision);cases++;
}
console.log('Passed',cases,'synthetic desk inputs, including the 75-minute threshold.');
