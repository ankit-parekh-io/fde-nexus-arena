import test from 'node:test';
import assert from 'node:assert/strict';
import {quantile,describe,frameStats,processGroup,evaluateBudgets,compareMetrics,sameCohort,BUDGETS} from './performance-model.mjs';
test('nearest rank and medians retain raw sample semantics',()=>{
  assert.equal(quantile([5,1,4,2,3],.5),3);assert.equal(quantile([1,2,3,4,5],.95),5);assert.deepEqual(describe([3,1,2]),{count:3,median:2,p95:3,min:1,max:3});
  for(const values of [[],[NaN],[Infinity]])assert.throws(()=>quantile(values,.5));
});
test('frame intervals yield FPS proxy and long-frame percentage, reject invalid intervals',()=>{
  assert.deepEqual(frameStats([10,10,60,20]),{count:4,p50Ms:10,p95Ms:60,fpsProxy:40,over50Percent:25});assert.throws(()=>frameStats([0,10]));assert.throws(()=>frameStats([]));
});
test('RSS/CPU includes only rooted descendants, independent of ps ordering',()=>{
  assert.deepEqual(processGroup('12 11 30 1.5\n10 1 100 3\n90 1 9999 90\n11 10 50 2',10),{processes:3,rssKiB:180,cpuPercent:6.5});assert.throws(()=>processGroup('90 1 30 0',10));assert.throws(()=>processGroup('10 1 invalid 0',10));assert.throws(()=>processGroup('10 1 30 0\n10 1 30 0',10));
});
test('absolute budgets distinguish failure, unknown, and exact boundary',()=>{
  assert.ok(evaluateBudgets(BUDGETS).every(x=>x.status==='PASS'));const r=evaluateBudgets({coldMs:5001,idleFps:29,warmMs:NaN,peakRssKiB:0});assert.equal(r.find(x=>x.name==='coldMs').status,'FAIL');assert.equal(r.find(x=>x.name==='idleFps').status,'FAIL');assert.equal(r.find(x=>x.name==='warmMs').status,'UNAVAILABLE');assert.equal(r.find(x=>x.name==='peakRssKiB').status,'PASS');
});
test('relative comparison retains tolerance and refuses missing values',()=>{
  const r=compareMetrics({coldMs:1000,idleFps:50,idleP95Ms:10,clickMs:20},{coldMs:1101,idleFps:45,idleP95Ms:15,clickMs:26});assert.equal(r.find(x=>x.name==='coldMs').status,'FAIL');assert.equal(r.find(x=>x.name==='idleFps').status,'PASS');assert.equal(r.find(x=>x.name==='idleP95Ms').status,'PASS');assert.equal(r.find(x=>x.name==='clickMs').status,'FAIL');assert.equal(r.find(x=>x.name==='warmMs').status,'UNAVAILABLE');
});
test('cohort comparison requires every matching environmental field',()=>{
  const a={model:'Mac',arch:'arm64',ramBytes:8589934592,os:'26',browser:'chromium',browserVersion:'145',backend:'WebGL 2',viewport:[1440,900],dpr:2,refreshHz:60,power:'AC',lowPower:'off',conditions:'confirmed',protocol:1};assert.ok(sameCohort(a,{...a}));assert.ok(!sameCohort(a,{...a,backend:'fallback'}));assert.ok(!sameCohort(a,{...a,refreshHz:null}));assert.ok(!sameCohort({},{}));
});
