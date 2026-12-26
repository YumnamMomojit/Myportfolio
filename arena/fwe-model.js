// Tiny, inspectable models for the synthetic workshop. Fit only on examples
// defined here. No grade, server answer key, or future case enters training.
const labelledRegistry = [
  [0,0,'cancelled'],[1,0,'cancelled'],[0,1,'active'],[1,1,'active']
];
const labelledReview = [
  [0,0,'hold'],[0,50,'hold'],[0,74,'hold'],[0,75,'hold'],[0,90,'hold'],[0,110,'hold'],
  [1,0,'hold'],[1,58,'hold'],[1,74,'hold'],[1,75,'issue'],[1,90,'issue'],[1,110,'issue']
];
function fitTree(rows) {
  const labels=new Set(rows.map(r=>r[2]));
  if(labels.size===1)return rows[0][2];
  let best;
  function impurity(group) {
    const n=group.length;
    const hits=group.filter(r=>r[2]===rows[0][2]).length;
    return 2*hits*(n-hits)/n;
  }
  for (const axis of [0,1]) {
    const values=[...new Set(rows.map(r=>r[axis]))].sort((a,b)=>a-b);
    for(let i=1;i<values.length;i++) {
      const split=(values[i]+values[i-1])/2;
      const lo=rows.filter(r=>r[axis]<split),hi=rows.filter(r=>r[axis]>=split);
      const score=impurity(lo)+impurity(hi);
      if(!best||score<best.score)best={axis,split,score,lo,hi};
    }
  }
  const {axis,split,lo,hi}=best;
  return {axis,split,lo:fitTree(lo),hi:fitTree(hi)};
}
function predict(tree,features) {
  while(typeof tree!=='string')tree=features[tree.axis]<tree.split?tree.lo:tree.hi;
  return tree;
}
// Fit y = ax + bz without intercept using two-variable least squares.
function fitMinutes(samples){
  let xx=0,xz=0,zz=0,xy=0,zy=0;
  for(const [x,z,y] of samples) {xx+=x*x;xz+=x*z;zz+=z*z;xy+=x*y;zy+=z*y;}
  const d=xx*zz-xz*xz;
  return [(xy*zz-zy*xz)/d,(zy*xx-xy*xz)/d];
}
const registry=fitTree(labelledRegistry), review=fitTree(labelledReview);
const [morning,afternoon]=fitMinutes([[5,10,15],[9,7,16],[12,25,37],[30,8,38],[20,20,40]]);
export function infer(role,[a,b],credit) {
  if(role==='registry')return predict(registry,[Number(a==='active'),Number(b==='active')]);
  if(role==='attendance')return String(Math.round(morning*a+afternoon*b));
  return predict(review,[Number(a==='active'),b+credit]);
}
