import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifyIntegrated,REQUIRED} from "./integrated-acceptance.mjs";
const expected={commit:"a".repeat(40),tree:"b".repeat(40),lockHash:"c".repeat(64)};
const fixture=()=>{
  const files=[{path:"assets/index.js",bytes:1000,sha256:"d".repeat(64)},{path:"index.html",bytes:100,sha256:"e".repeat(64)}];
  const fingerprint=createHash("sha256").update(JSON.stringify(files)).digest("hex");
  return {schemaVersion:2,mode:"release",state:"complete",setupErrors:[],required:[...REQUIRED],selected:[...REQUIRED],tooling:{playwright:"1.58.2",axeCore:"4.10.3"},provenance:{...expected,files,fingerprint,verified:true,finalCommit:expected.commit,finalTree:expected.tree,finalFingerprint:fingerprint},verdict:{status:"PASS"},results:REQUIRED.map(id=>({id,status:"pass",browserVersion:"fixture",evidence:id.endsWith(":journey")?{levels:37,checks:66,maximumXp:1585,fixtureProgress:false}:{fixture:true}}))};
};
test("passing matrix leaves manual/physical/publication gates open",()=>{
  const r=verifyIntegrated(fixture(),expected);assert.equal(r.scenarios,16);assert.equal(r.physicalPerformance,"DEFERRED_NOT_ACCEPTED");assert.equal(r.publication,"HOLD");
});
test("reject missing, duplicated, filtered, failed, stale or setup-error evidence",()=>{
  for(const change of [r=>r.results.pop(),r=>r.results.push(r.results[0]),r=>r.selected.pop(),r=>r.results[0].status="fail",r=>r.provenance.commit="f".repeat(40),r=>r.setupErrors.push("bad"),r=>r.provenance.files[0].bytes++,r=>r.results[0].evidence.levels=36]){const r=fixture();change(r);assert.throws(()=>verifyIntegrated(r,expected));}
});
test("reject authentic manifest exceeding JS and total raw budgets",()=>{
  for(const [js,html] of [[1237167,1],[1237166,2440]]){
    const r=fixture();r.provenance.files[0].bytes=js;r.provenance.files[1].bytes=html;
    r.provenance.fingerprint=r.provenance.finalFingerprint=createHash("sha256").update(JSON.stringify(r.provenance.files)).digest("hex");
    assert.throws(()=>verifyIntegrated(r,expected),/budget/);
  }
});
