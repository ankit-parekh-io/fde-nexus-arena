// Independent diagnostic only: no Playwright page initialization or visibility emulation.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir,writeFile,rename,realpath,access} from 'node:fs/promises';
import {tmpdir,platform,arch} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let interrupted=false;
const check=()=>{if(interrupted)throw Error('Interrupted by operator');};
export function endpoint(port,path){
  assert.match(String(port),/^\d+$/);assert.ok(Number(port)>0&&Number(port)<=65535);assert.match(path,/^\/devtools\/(browser|page)\/[a-zA-Z0-9-]+$/);return `ws://127.0.0.1:${port}${path}`;
}
export function validateTrace(initial,held,restored,duration){
  const matches=(s,hidden)=>s.hidden===hidden&&s.visibilityState===(hidden?'hidden':'visible');
  assert.ok(matches(initial,false)&&matches(held,true)&&matches(restored,false),'Real visible/hidden/visible states required');
  assert.deepEqual(initial.events,[]);assert.equal(held.events.length,1);assert.equal(restored.events.length,2);
  for(const [i,e] of restored.events.entries())assert.ok(e.trusted===true&&e.hidden===(i===0)&&e.visibilityState===(i===0?'hidden':'visible')&&Number.isFinite(e.atMs),'Invalid trusted event');
  assert.deepEqual(held.events,[restored.events[0]]);assert.ok(restored.events[1].atMs-restored.events[0].atMs>=duration,'Hidden interval too short');return true;
}
export async function connect(url){
  const ws=new WebSocket(url),pending=new Map(),listeners=new Set();let id=0;
  const fail=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('CDP connection closed'));}pending.clear();};
  ws.addEventListener('close',fail);ws.addEventListener('error',fail);
  ws.addEventListener('message',e=>{let msg;try{msg=JSON.parse(e.data);}catch{return;}if(msg.method){for(const fn of listeners)fn(msg.method,msg.params);return;}const p=pending.get(msg.id);if(!p)return;pending.delete(msg.id);clearTimeout(p.timer);if(msg.error)p.reject(Error(p.method+': '+msg.error.message));else p.resolve(msg.result);});
  try{await new Promise((ok,fail)=>{const t=setTimeout(()=>fail(Error('CDP connection timed out')),5000);ws.addEventListener('open',()=>{clearTimeout(t);ok();},{once:true});ws.addEventListener('error',()=>{clearTimeout(t);fail(Error('CDP connection failed'));},{once:true});});}catch(e){ws.close();throw e;}
  return {onEvent(fn){listeners.add(fn);return ()=>listeners.delete(fn);},send(method,params={}){return new Promise((resolve,reject)=>{const key=++id,timer=setTimeout(()=>{pending.delete(key);reject(Error(method+' timed out'));},5000);pending.set(key,{resolve,reject,timer,method});try{ws.send(JSON.stringify({id:key,method,params}));}catch(e){clearTimeout(timer);pending.delete(key);reject(e);}});},close(){ws.close();}};
}
async function until(label,fn,accept,ms=5000){const deadline=performance.now()+ms;while(true){const value=await fn();if(accept(value))return value;if(performance.now()>=deadline)throw Error(label+' timed out');await sleep(100);}}
export async function withNative(executable,report,work,{isolatedLinuxRoot=false}={}){
  const profile=await mkdtemp(join(tmpdir(),'fde-native-visibility-'));let child,cdp,exit,spawnError;
  try{
    const args=['--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'];
    if(isolatedLinuxRoot){assert.ok(platform()==='linux'&&process.getuid?.()===0,'Linux root diagnostic flag only');args.unshift('--no-sandbox','--disable-dev-shm-usage');}
    child=spawn(executable,args,{stdio:'ignore',detached:true});child.once('error',e=>{spawnError=e;});child.once('exit',(code,signal)=>{exit={code,signal};});
    report.launch={pid:child.pid,temporaryProfile:true,playwrightPageInitialization:false,flags:args.map(a=>a.startsWith('--user-data-dir=')?'--user-data-dir=<temporary>':a)};
    const port=await until('owned debugging endpoint',async()=>{if(spawnError||exit)throw spawnError??Error('Chromium exited during startup');try{return (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch{return null;}},v=>/^\d+$/.test(v??''),10000);
    const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(5000)})).json();
    const target=targets.find(t=>t.type==='page'&&t.url==='about:blank');assert.ok(target,'Owned blank target missing');
    const wsUrl=new URL(target.webSocketDebuggerUrl);assert.equal(wsUrl.hostname,'127.0.0.1');assert.equal(wsUrl.port,port);assert.equal(wsUrl.pathname,'/devtools/page/'+target.id);
    cdp=await connect(endpoint(port,wsUrl.pathname));report.browser=await cdp.send('Browser.getVersion');await work(cdp,target.id);
  }finally{
    if(cdp){try{await cdp.send('Browser.close');}catch{}cdp.close();}
    if(child?.pid&&!exit){try{await until('browser exit',async()=>exit,Boolean,3000);}catch{try{process.kill(-child.pid,'SIGTERM');}catch(e){if(e.code!=='ESRCH')throw e;}try{await until('owned process exit',async()=>exit,Boolean,3000);}catch{try{process.kill(-child.pid,'SIGKILL');}catch(e){if(e.code!=='ESRCH')throw e;}await until('owned process killed',async()=>exit,Boolean,3000);}}}
    if(child?.pid&&!exit)throw Error('Owned browser did not exit; temporary profile retained');
    await rm(profile,{recursive:true,force:true});report.cleanup={status:'PASS',exit:exit??null,profileRemoved:true};
  }
}
export async function runProbe(cdp,target,method,record,duration=2000){
  const call=async(name,params={})=>{const entry={name,params,at:new Date().toISOString()};record.commands.push(entry);try{const response=await cdp.send(name,params);entry.response=response;return response;}catch(e){entry.error=e.message;throw e;}};
  const ev=async expression=>{const r=await cdp.send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error('Runtime evaluation failed');return r.result.value;};
  const observe=async label=>{const state=await ev('({hidden:document.hidden,visibilityState:document.visibilityState,events:window.__nativeVisibilityEvents})');record.observations.push({label,state});return state;};
  record.method=method;record.durationMs=duration;record.commands=[];record.observations=[];record.status='RUNNING';let other,win,changed=false,primary;
  try{
    await call('Target.activateTarget',{targetId:target});
    await ev("window.__nativeVisibilityEvents=[];window.__nativeVisibilityListener=e=>window.__nativeVisibilityEvents.push({hidden:document.hidden,visibilityState:document.visibilityState,trusted:e.isTrusted,atMs:performance.now()});document.addEventListener('visibilitychange',window.__nativeVisibilityListener);true");
    const initial=await observe('initial');assert.equal(initial.hidden,false);assert.deepEqual(initial.events,[]);
    win=await call('Browser.getWindowForTarget',{targetId:target});assert.ok(Number.isInteger(win.windowId)&&['normal','maximized','fullscreen'].includes(win.bounds.windowState));
    if(method==='tab-switch'){other=(await call('Target.createTarget',{url:'about:blank',newWindow:false,background:false})).targetId;assert.ok(other!==target);assert.equal((await call('Browser.getWindowForTarget',{targetId:other})).windowId,win.windowId);await call('Target.activateTarget',{targetId:other});}
    else{assert.equal(method,'chromium-window-minimize');changed=true;await call('Browser.setWindowBounds',{windowId:win.windowId,bounds:{windowState:'minimized'}});await until('native minimized state',()=>call('Browser.getWindowBounds',{windowId:win.windowId}),v=>v.bounds.windowState==='minimized');}
    await until('trusted hidden',()=>observe('wait-hidden'),s=>s.hidden===true&&s.events.length===1&&s.events[0].trusted===true);
    check();const start=performance.now();await sleep(duration);check();const held=await observe('held');record.holdMs=performance.now()-start;assert.ok(record.holdMs>=duration);
    await restore();const restored=await until('trusted visible',()=>observe('wait-visible'),s=>s.hidden===false&&s.events.length===2);validateTrace(initial,held,restored,duration);record.initial=initial;record.held=held;record.restored=restored;
  }catch(e){primary=e;record.error=e.message;try{await observe('failure-before-cleanup');}catch{}}
  finally{try{await restore();await ev("document.removeEventListener('visibilitychange',window.__nativeVisibilityListener);delete window.__nativeVisibilityEvents;delete window.__nativeVisibilityListener;true");record.cleanup='PASS';}catch(e){record.cleanup='FAIL';record.cleanupError=e.message;primary??=e;}}
  record.status=primary?'FAIL':'PASS';if(primary)throw primary;return record;
  async function restore(){
    if(other){assert.equal((await call('Target.closeTarget',{targetId:other})).success,true);other=null;}
    if(changed){await call('Browser.setWindowBounds',{windowId:win.windowId,bounds:{windowState:'normal'}});const restoredWindow=await until('unminimized window',()=>call('Browser.getWindowBounds',{windowId:win.windowId}),v=>v.bounds.windowState==='normal'||v.bounds.windowState===win.bounds.windowState);if(restoredWindow.bounds.windowState!==win.bounds.windowState){await call('Browser.setWindowBounds',{windowId:win.windowId,bounds:{windowState:win.bounds.windowState}});await until('original window',()=>call('Browser.getWindowBounds',{windowId:win.windowId}),v=>v.bounds.windowState===win.bounds.windowState);}changed=false;}
    await call('Target.activateTarget',{targetId:target});
  }
}
async function main(){
  const args=process.argv.slice(2),exe=args.find(a=>a.startsWith('--executable=')),rootFlag=args.includes('--isolated-linux-root');assert.ok(args.every(a=>a===exe||a==='--isolated-linux-root')&&args.length===(exe?1:0)+(rootFlag?1:0),'Unsupported option');
  const root=fileURLToPath(new URL('../',import.meta.url)),dir=resolve(root,'test-results/l3/native-visibility'),id=randomUUID();await mkdir(dir,{recursive:true});
  const report={schemaVersion:1,runId:id,startedAt:new Date().toISOString(),platform:platform(),arch:arch(),node:process.version,status:'RUNNING',acceptance:'DIAGNOSTIC_ONLY_NOT_CERTIFIED',attempts:[],errors:[]};
  const publish=async()=>{for(const name of [id+'.json','report.json']){const path=join(dir,name),temp=path+'.'+id+'.tmp';await writeFile(temp,JSON.stringify(report,null,2)+'\n');await rename(temp,path);}};
  await publish();
  const interrupt=()=>{interrupted=true;};process.on('SIGINT',interrupt);process.on('SIGTERM',interrupt);
  try{
    // Import only to resolve the existing pinned binary. Never connect Playwright to the process.
    let executable;if(exe){executable=await realpath(exe.slice(13));report.binarySource='explicit diagnostic binary';}else{const {chromium}=await import('playwright');executable=chromium.executablePath();report.binarySource='Playwright-distributed Chromium executable only';}await access(executable);
    await withNative(executable,report,async(cdp,target)=>{for(const method of ['tab-switch','chromium-window-minimize']){check();const record={};report.attempts.push(record);try{await runProbe(cdp,target,method,record);}catch(e){report.errors.push(method+': '+e.message);}await publish();if(record.cleanup!=='PASS')break;}},{isolatedLinuxRoot:rootFlag});
    check();report.status=report.attempts.length===2&&report.attempts.every(r=>r.status==='PASS')&&report.cleanup?.status==='PASS'&&!report.errors.length?'PASS':'FAIL';
  }catch(e){report.status='FAIL';report.errors.push(e.message);}
  finally{process.removeListener('SIGINT',interrupt);process.removeListener('SIGTERM',interrupt);report.finishedAt=new Date().toISOString();await publish();console.log('Independent native visibility: '+report.status+' | '+join(dir,'report.json'));if(report.status!=='PASS')process.exitCode=1;}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
