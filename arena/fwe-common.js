export const crew = {
  registry:   {name:'Scout', title:'Registry',   color:'#57ecc4'},
  review:     {name:'Nova',  title:'Review',     color:'#ffb672'},
  attendance: {name:'Echo',  title:'Attendance', color:'#83c8ff'}
};
export const sleep = ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function request(body,measure=()=>{}) {
  // Retrying the same locked report is safe. Creating a team is never retried.
  for (let i=0;i<3;i++) {
    const start=performance.now();
    let ok=false;
    try {
      const res = await fetch(new URL('./fwe.php',import.meta.url),{
        method:'POST',headers:{'Content-Type':'application/json','X-Island-FWE':'1'},
        body:JSON.stringify(body), signal:AbortSignal.timeout(7000)
      });
      const data=await res.json();
      if (!res.ok) throw Object.assign(new Error(data.error),{permanent:res.status<500});
      ok=true;
      return data;
    } catch(err) {
      if (err.permanent || body.op==='create' || i===2) throw err;
    } finally {
      measure({ok,ms:performance.now()-start});
    }
    await sleep(650*(i+1));
  }
}
