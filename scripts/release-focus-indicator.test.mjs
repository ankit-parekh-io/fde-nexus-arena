import test from "node:test";
import assert from "node:assert/strict";
import {focusRingFailures} from "./release-focus-indicator.mjs";
const good={inside:true,focused:true,index:1,count:3,visible:true,opacity:1,outline:"solid",outlineWidth:3,outlineContrast:5,focusVisible:true};
test("actual ring passes independently of the UA focus-visible heuristic",()=>{
  for(const focusVisible of [true,false])assert.deepEqual(focusRingFailures({...good,focusVisible},1,3),[]);
});
test("reject missing focus, escape, wrong order and changed candidate count",()=>{
  for(const bad of [{inside:false},{focused:false},{index:2},{count:4}])assert.notEqual(focusRingFailures({...good,...bad},1,3).length,0);
});
test("reject absent or weak rings even when the UA reports focus-visible",()=>{
  for(const bad of [{visible:false},{opacity:0},{opacity:0.5},{outline:"none"},{outline:"dashed"},{outlineWidth:2},{outlineWidth:NaN},{outlineContrast:2.99},{outlineContrast:NaN}])assert.notEqual(focusRingFailures({...good,...bad},1,3).length,0);
});
