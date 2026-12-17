import test from 'node:test';
import assert from 'node:assert/strict';
import {endpoint,validateTrace} from './native-visibility-probe.mjs';
const event=(hidden,atMs)=>({hidden,visibilityState:hidden?'hidden':'visible',trusted:true,atMs});
const state=(hidden,events)=>({hidden,visibilityState:hidden?'hidden':'visible',events});
const initial=state(false,[]),held=state(true,[event(true,100)]),restored=state(false,[event(true,100),event(false,2100)]);
test('only owned loopback CDP paths and valid ports accepted',()=>{assert.equal(endpoint('9222','/devtools/page/ABC-123'),'ws://127.0.0.1:9222/devtools/page/ABC-123');for(const [port,path] of [[0,'/devtools/page/abc'],[65536,'/devtools/page/abc'],['1@evil','/devtools/page/abc'],[9222,'//evil'],[9222,'/devtools/page/a?x']])assert.throws(()=>endpoint(port,path));});
test('trusted uninterrupted visible-hidden-visible trace passes exact hold',()=>assert.equal(validateTrace(initial,held,restored,2000),true));
test('rejects synthetic event, missing hidden, short interval, extra transition and mismatched observation',()=>{assert.throws(()=>validateTrace(initial,state(false,[]),restored,2000));assert.throws(()=>validateTrace(initial,held,state(false,[event(true,100),{...event(false,2100),trusted:false}]),2000));assert.throws(()=>validateTrace(initial,held,state(false,[event(true,100),event(false,2099)]),2000));assert.throws(()=>validateTrace(initial,held,state(false,[event(true,100),event(false,1200),event(true,1500),event(false,2200)]),2000));assert.throws(()=>validateTrace(initial,state(true,[event(true,101)]),restored,2000));});
