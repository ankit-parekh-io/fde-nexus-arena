import test from 'node:test';
import assert from 'node:assert/strict';
import {runHiddenPause,assertHiddenPauseEvidence,canTryTabAlternative} from './performance-visibility.mjs';
function fixture(mode='ok'){
  let now=0,hidden=false,running=true,elapsed=10,events=[],restores=0,disposed=0,stops=0;
  const state=()=>({hidden,visibilityState:hidden?'hidden':'visible',screen:'map',running,elapsed,events:structuredClone(events)});
  const transition=value=>{hidden=value;events.push({hidden,visibilityState:hidden?'hidden':'visible',trusted:mode!=='synthetic',atMs:now});};
  const adapter={method:'chromium-window-minimize',observe:async()=>state(),hide:async()=>{
    if(mode==='hide-error')throw Error('CDP rejected');if(mode==='no-hide')return;
    transition(true);running=mode==='no-pause';
  },restore:async()=>{restores++;if(mode==='restore-error')throw Error('restore rejected');if(hidden)transition(false);running=mode!=='no-resume';if(running)elapsed+=1;},dispose:async()=>{disposed++;if(mode==='dispose-error')throw Error('detach failed');},startSamples:()=>()=>{stops++;return [{rssKiB:10}];}};
  const options={clock:()=>now,sleep:async ms=>{now+=ms;if(hidden&&ms>=2000){if(mode==='advance')elapsed+=1;if(mode==='flicker'){transition(false);transition(true);}}},timeout:300,pollMs:100};
  return {adapter,options,journal:{},counts:()=>({restores,disposed,stops})};
}
const run=f=>runHiddenPause(f.adapter,f.journal,2000,f.options);
test('real transition contract requires full hold, exact pause, trusted visibility and resumed advancement',async()=>{
  const f=fixture();const r=await run(f);assert.equal(f.journal.status,'PASS');assert.equal(assertHiddenPauseEvidence(r,2000),true);assert.deepEqual(f.counts(),{restores:1,disposed:1,stops:1});
  assert.throws(()=>assertHiddenPauseEvidence({...r,visibility:{...r.visibility,holdMs:1999}},2000));assert.throws(()=>assertHiddenPauseEvidence({...r,resumed:{...r.resumed,events:[]}},2000));
});
test('missing native transition or untrusted event fails setup, not renderer',async()=>{
  for(const mode of ['no-hide','synthetic','hide-error']){const f=fixture(mode);await assert.rejects(run(f),/VISIBILITY_SETUP/);assert.equal(f.journal.status,'FAIL');assert.equal(f.counts().restores,1);assert.equal(f.counts().disposed,1);assert.equal(f.counts().stops,0);}
});
test('actual hidden page that does not pause fails renderer check without retry',async()=>{
  const f=fixture('no-pause');await assert.rejects(run(f),/RENDERER_PAUSE/);assert.equal(f.journal.failure.stage,'RENDERER_PAUSE');assert.equal(f.counts().restores,1);
});
test('elapsed advancement or intermediate visibility change invalidates hold',async()=>{
  for(const [mode,stage] of [['advance','RENDERER_PAUSE'],['flicker','HIDDEN_HOLD']]){const f=fixture(mode);await assert.rejects(run(f),new RegExp(stage));assert.deepEqual(f.counts(),{restores:1,disposed:1,stops:1});}
});
test('visibility restoration and renderer resume failures remain distinct',async()=>{
  for(const [mode,stage] of [['restore-error','VISIBILITY_RESTORE'],['no-resume','RENDERER_RESUME']]){const f=fixture(mode);await assert.rejects(run(f),new RegExp(stage));assert.equal(f.journal.failure.stage,stage);assert.equal(f.counts().disposed,1);}
});
test('cleanup failure invalidates otherwise good evidence',async()=>{
  const f=fixture('dispose-error');await assert.rejects(run(f),/CLEANUP/);assert.equal(f.journal.status,'FAIL');assert.equal(f.journal.cleanupErrors.length,1);
});
test('alternative permitted only for restored setup failure with no observed hidden event',async()=>{
  for(const [mode,expected] of [['no-hide',true],['hide-error',true],['synthetic',false],['no-pause',false],['advance',false],['restore-error',false]]){
    const f=fixture(mode);await assert.rejects(run(f));assert.equal(canTryTabAlternative(f.journal),expected,mode);
  }
});
