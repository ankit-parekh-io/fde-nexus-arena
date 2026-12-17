import test from 'node:test';
import assert from 'node:assert/strict';
import {environmentFailures,selectCohorts,targetLesson,measurementStatus,runStep,PROTOCOL} from './performance-reliability.mjs';
const opts={confirmed:true,refreshHz:60},ac={power:'AC',lowPower:'off'};
const state={hidden:false,dialog:false,zone:'FDE Academy',screen:'map',levels:[{id:'first',open:false,disabled:false,visible:true},{id:'second',open:true,disabled:false,visible:true}]};
test('full run requires observed AC and disabled low power as well as owner metadata',()=>{
  assert.deepEqual(environmentFailures(opts,ac),[]);assert.equal(environmentFailures(opts,{...ac,power:'BATTERY'}).length,1);assert.equal(environmentFailures(opts,{}).length,2);assert.equal(environmentFailures({},ac).length,2);assert.deepEqual(environmentFailures({diagnostic:'native-desktop'},{}),[]);
});
test('diagnostic selection does not mutate full cohort plan',()=>{
  const configs=[{id:'native-desktop'},{id:'fallback-desktop'}];assert.deepEqual(selectCohorts(configs,null),configs);assert.deepEqual(selectCohorts(configs,'native-desktop'),[configs[0]]);assert.throws(()=>selectCohorts(configs,'unknown'));assert.equal(configs.length,2);
});
test('stable unlocked row rejects wrong zone, hidden map, modal, missing or changed lesson',()=>{
  assert.equal(targetLesson(state),'second');assert.equal(targetLesson(state,'second'),'second');for(const bad of [{zone:'Data Center'},{hidden:true},{dialog:true},{screen:'level'},{levels:[]},{levels:[{...state.levels[1],disabled:true}]},{levels:[{...state.levels[1],visible:false}]}])assert.throws(()=>targetLesson({...state,...bad},'second'));assert.throws(()=>targetLesson(state,'first'));assert.throws(()=>targetLesson({...state,levels:[state.levels[1],{...state.levels[1],id:'third'}]}));
});
test('diagnostic and incomplete or duplicate matrix can never satisfy full measurement gate',()=>{
  const required=['a','b'],cohorts=required.map(id=>({id,status:'MEASURED'}));assert.equal(PROTOCOL,4);assert.equal(measurementStatus(required,cohorts,[],null),'COMPLETE');assert.equal(measurementStatus(required,cohorts,[],'a'),'DIAGNOSTIC_ONLY');assert.equal(measurementStatus(required,[cohorts[0]],[],null),'INCOMPLETE');assert.equal(measurementStatus(required,[cohorts[0],cohorts[0]],[],null),'INCOMPLETE');assert.equal(measurementStatus(required,cohorts,['error'],null),'INCOMPLETE');
});
test('failed action records state and original error without retry or suppression',async()=>{
  const journal=[];let attempts=0;const failure=Error('missing row');await assert.rejects(runStep(journal,'select',async()=>{attempts++;throw failure;},async()=>state),e=>e===failure);assert.equal(attempts,1);assert.equal(journal[0].status,'FAIL');assert.equal(journal[0].state,state);assert.equal(journal[0].error,'missing row');assert.equal(await runStep(journal,'next',async()=>42,async()=>state),42);assert.equal(journal[1].status,'PASS');
});
test('observation failure retains the original action failure',async()=>{
  const journal=[];await assert.rejects(runStep(journal,'close',async()=>{throw Error('original');},async()=>{throw Error('page closed');}),/original/);assert.equal(journal[0].observationError,'page closed');assert.equal(journal[0].error,'original');
});
