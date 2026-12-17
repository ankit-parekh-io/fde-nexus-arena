import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const visible=s=>s?.hidden===false&&s.visibilityState==='visible'&&s.screen==='map';
const hidden=s=>s?.hidden===true&&s.visibilityState==='hidden'&&s.screen==='map';
const events=(s,sequence)=>Array.isArray(s?.events)&&s.events.length===sequence.length&&s.events.every((e,i)=>e.trusted===true&&e.hidden===sequence[i]&&e.visibilityState===(e.hidden?'hidden':'visible')&&Number.isFinite(e.atMs)&&(i===0||e.atMs>=s.events[i-1].atMs));
export function assertHiddenPauseEvidence(record,duration){
  const {initial,before,after,resumed,visibility}=record;
  assert.ok(visibility&&['chromium-window-minimize','tab-switch'].includes(visibility.method),'Missing real visibility method');
  assert.equal(visibility.durationMs,duration);assert.ok(Number.isFinite(visibility.holdMs)&&visibility.holdMs>=duration);
  assert.ok(visible(initial)&&initial.running===true&&events(initial,[]),'Invalid initial state');
  assert.ok(hidden(before)&&hidden(after)&&events(before,[true])&&events(after,[true]),'Missing uninterrupted trusted hidden transition');
  assert.ok(before.running===false&&after.running===false&&Number.isFinite(before.elapsed)&&before.elapsed===after.elapsed,'Renderer did not remain paused');
  assert.ok(visible(resumed)&&resumed.running===true&&Number.isFinite(resumed.elapsed)&&resumed.elapsed>after.elapsed&&events(resumed,[true,false]),'Missing real restoration/resume');
  assert.ok(resumed.events[1].atMs-resumed.events[0].atMs>=duration,'Hidden interval too short');
  assert.equal(visibility.cleanup,'PASS');
  return true;
}
// Browser adapter supplies actual observations and native actions. Unit tests use explicit fakes only.
export async function runHiddenPause(adapter,journal,duration,{clock=()=>performance.now(),sleep=delay,timeout=5000,pollMs=100,check=()=>{}}={}){
  assert.ok(Number.isFinite(duration)&&duration>0);
  let stage='VISIBILITY_SETUP',restoreNeeded=false,primary=null,stop=null,result;
  journal.status='RUNNING';journal.observations=[];journal.cleanupErrors=[];
  const observe=async label=>{const state=await adapter.observe();journal.observations.push({label,atMs:clock(),state});return state;};
  async function until(label,predicate){
    const deadline=clock()+timeout;
    while(true){check();const state=await observe(label);if(predicate(state))return state;if(clock()>=deadline)throw Error(label+' timed out');await sleep(pollMs);}
  }
  try{
    const initial=await observe('initial');assert.ok(visible(initial)&&initial.running===true&&events(initial,[]),'Initial visible running map required');
    restoreNeeded=true;await adapter.hide();
    await until('wait-hidden',s=>hidden(s)&&events(s,[true]));
    stage='RENDERER_PAUSE';const before=await until('wait-paused',s=>hidden(s)&&events(s,[true])&&s.running===false&&Number.isFinite(s.elapsed));
    stage='HIDDEN_HOLD';stop=adapter.startSamples();const start=clock();await sleep(duration);check();
    const after=await observe('after-hold'),holdMs=clock()-start;
    assert.ok(hidden(after)&&events(after,[true]),'Page did not stay continuously hidden');
    stage='RENDERER_PAUSE';assert.equal(after.running,false);assert.equal(after.elapsed,before.elapsed,'Renderer elapsed advanced while hidden');
    stage='PROCESS_SAMPLING';const finish=stop;stop=null;const processSamples=finish();
    stage='VISIBILITY_RESTORE';await adapter.restore();restoreNeeded=false;
    await until('wait-visible',s=>visible(s)&&events(s,[true,false]));
    stage='RENDERER_RESUME';const resumed=await until('wait-resumed',s=>visible(s)&&events(s,[true,false])&&s.running===true&&Number.isFinite(s.elapsed)&&s.elapsed>after.elapsed);
    result={kind:'hidden',initial,before,after,resumed,processSamples,visibility:{method:adapter.method,durationMs:duration,holdMs,cleanup:'PENDING'}};
  }catch(error){primary=error;journal.failure={stage,error:String(error.message??error)};try{await observe('failure-before-cleanup');}catch(e){journal.failure.observationError=String(e.message??e);}}
  finally{
    if(stop)try{stop();}catch(e){journal.cleanupErrors.push('stop samples: '+e.message);}
    if(restoreNeeded)try{await adapter.restore();await observe('cleanup-restored');}catch(e){journal.cleanupErrors.push('restore: '+e.message);}
    try{await adapter.dispose();}catch(e){journal.cleanupErrors.push('dispose: '+e.message);}
  }
  if(!primary&&journal.cleanupErrors.length){primary=Error(journal.cleanupErrors.join('; '));journal.failure={stage:'CLEANUP',error:primary.message};}
  if(!primary){try{result.visibility.cleanup='PASS';assertHiddenPauseEvidence(result,duration);}catch(e){primary=e;journal.failure={stage:'EVIDENCE_VALIDATION',error:e.message};}}
  if(primary){journal.status='FAIL';throw Error(journal.failure.stage+': '+journal.failure.error,{cause:primary});}
  journal.status='PASS';return result;
}
// Only a cleanly restored setup failure with no hidden event may try another real method.
export function canTryTabAlternative(journal){
  const restored=journal.observations?.findLast(x=>x.label==='cleanup-restored')?.state;
  return journal.status==='FAIL'&&journal.failure?.stage==='VISIBILITY_SETUP'&&journal.cleanupErrors?.length===0&&visible(restored)&&restored.running===true&&events(restored,[])&&journal.observations.every(x=>x.state?.hidden===false&&events(x.state,[]));
}
