// Pure calculations for the opt-in benchmark; no platform or browser dependencies.
export const BUDGETS=Object.freeze({coldMs:5000,warmMs:2000,idleFps:30,idleP95Ms:50,interactionFps:30,over50Percent:10,clickMs:150,peakRssKiB:1228800,growthKiB:102400});
export const PLAN=Object.freeze({startupRuns:5,frameRuns:3,frameMs:30000,warmupMs:10000,soakMs:600000,soakCycles:20,settleMs:60000});
export function quantile(values,p){
  if(!Array.isArray(values)||!values.length||values.some(v=>!Number.isFinite(v))||!Number.isFinite(p)||p<=0||p>1)throw Error('Invalid sample');
  return [...values].sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
}
export function describe(values){return {count:values.length,median:quantile(values,.5),p95:quantile(values,.95),min:Math.min(...values),max:Math.max(...values)};}
export function frameStats(intervals){
  if(!intervals.length||intervals.some(v=>!Number.isFinite(v)||v<=0))throw Error('Invalid frame intervals');
  return {count:intervals.length,p50Ms:quantile(intervals,.5),p95Ms:quantile(intervals,.95),fpsProxy:1000*intervals.length/intervals.reduce((a,b)=>a+b,0),over50Percent:100*intervals.filter(x=>x>50).length/intervals.length};
}
// ps rows are pid,ppid,rss KiB,%cpu. Do not count unrelated processes or command arguments.
export function processGroup(output,rootPid){
  const rows=output.trim().split(/\n/).filter(Boolean).map(line=>line.trim().split(/\s+/).map(Number));
  if(rows.some(r=>r.length!==4||r.some(v=>!Number.isFinite(v)||v<0)||!Number.isInteger(r[0])||!Number.isInteger(r[1]))||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error('Malformed ps sample');
  const pids=new Set([rootPid]);if(!rows.some(r=>r[0]===rootPid))throw Error('Browser root PID missing');
  let changed=true;while(changed){changed=false;for(const [pid,ppid] of rows)if(pids.has(ppid)&&!pids.has(pid)){pids.add(pid);changed=true;}}
  const group=rows.filter(r=>pids.has(r[0]));return {processes:group.length,rssKiB:group.reduce((n,r)=>n+r[2],0),cpuPercent:group.reduce((n,r)=>n+r[3],0)};
}
export function evaluateBudgets(metrics){
  const lower=new Set(['idleFps','interactionFps']);return Object.entries(BUDGETS).map(([name,target])=>{
    const value=metrics?.[name];return {name,target,operator:lower.has(name)?'>=':'<=',value:Number.isFinite(value)?value:null,status:!Number.isFinite(value)||value<0?'UNAVAILABLE':(lower.has(name)?value>=target:value<=target)?'PASS':'FAIL'};
  });
}
export function compareMetrics(before,after){
  return Object.keys(BUDGETS).map(name=>{
    const a=before?.[name],b=after?.[name],lower=name==='idleFps'||name==='interactionFps';
    const tolerance=['idleP95Ms','clickMs'].includes(name)?5:0;
    if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<0)return {name,status:'UNAVAILABLE'};
    const allowance=Math.max(a*.1,tolerance);return {name,before:a,after:b,allowance,status:(lower?b>=a-allowance:b<=a+allowance)?'PASS':'FAIL'};
  });
}
export function sameCohort(a,b){
  const keys=['model','arch','ramBytes','os','browser','browserVersion','backend','viewport','dpr','refreshHz','power','lowPower','conditions','protocol'];
  return keys.every(k=>a?.[k]!==undefined&&a[k]!==null&&a[k]!==''&&JSON.stringify(a[k])===JSON.stringify(b?.[k]));
}
