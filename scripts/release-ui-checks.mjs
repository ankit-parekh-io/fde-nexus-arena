// Release-only assertions: no request failure is ignored, including ERR_ABORTED.
export function observeAssets(page,base){
  const pending=new Set(),failed=[];
  const local=r=>r.url().startsWith(base);
  page.on("request",r=>{if(local(r))pending.add(r);});
  page.on("requestfinished",r=>pending.delete(r));
  page.on("requestfailed",r=>{
    pending.delete(r);
    if(local(r))failed.push(r.url()+" "+r.failure()?.errorText);
  });
  page.on("response",r=>{if(local(r)&&r.status()>=400)failed.push(r.url()+" "+r.status());});
  return {pending,failed};
}
export async function waitForAssets(tracker,timeout){
  const end=Date.now()+timeout;
  while(tracker.pending.size){
    if(Date.now()>=end)throw Error("Production assets did not settle: "+[...tracker.pending].map(r=>r.url()).join(", "));
    await new Promise(resolve=>setTimeout(resolve,20));
  }
}
export function contrastRatio(a,b){
  const luminance=color=>{
    const match=/^#([0-9a-f]{6})$/i.exec(color);
    const rgb=match?match[1].match(/../g).map(v=>parseInt(v,16)):(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(color)?.slice(1).map(Number));
    if(!rgb||rgb.some(v=>v<0||v>255))throw Error("Expected opaque RGB color: "+color);
    const linear=rgb.map(v=>{const s=v/255;return s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4;});
    return linear[0]*0.2126+linear[1]*0.7152+linear[2]*0.0722;
  };
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
// Both documents must settle. A reset cannot reuse the previous document's fallback signal.
export async function settledReload(settle,reset,reload){
  await settle();
  reset();
  const response=await reload();
  if(response?.status()!==200)throw Error("Reload did not return HTTP 200");
  await settle();
}
