import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifyCandidate} from "./launch-candidate.mjs";
import {REQUIRED} from "./integrated-acceptance.mjs";
const fixture=()=>{
  const files=["assets/index.js","index.html","license-policy.txt","license.txt","privacy.txt","third-party-notices.txt"].map(path=>({path,bytes:100,sha256:"a".repeat(64)}));
  const fingerprint=createHash("sha256").update(JSON.stringify(files)).digest("hex");
  const proof={commit:"a".repeat(40),tree:"b".repeat(40),lockHash:"c".repeat(64),fingerprint,files,verified:true,finalCommit:"a".repeat(40),finalTree:"b".repeat(40),finalFingerprint:fingerprint};
  const common={schemaVersion:2,state:"complete",setupErrors:[],required:REQUIRED,tooling:{playwright:"1.58.2",axeCore:"4.10.3"},provenance:proof,verdict:{status:"PASS"}};
  const report={...common,mode:"release",selected:REQUIRED,runId:"release-fixture",results:REQUIRED.map(id=>({id,status:"pass",browserVersion:"fixture",evidence:id.endsWith(":journey")?{levels:37,checks:66,maximumXp:1585,fixtureProgress:false}:{fixture:true}}))};
  const selected=REQUIRED.filter(id=>/:(journey|storage)$/.test(id));
  const persistence={...common,mode:"persistence",selected,persistenceVerdict:{status:"PASS"},runId:"persistence-fixture",results:selected.map(id=>({id,status:"pass",browserVersion:"fixture",evidence:{legacyV1:true,quotaRecovery:true,visibleStorageWarnings:true,corruptBackup:true,storageDenied:true,quotaFailure:true,persistence:{reloadCycles:50,uiSaveCycles:50,exactRestored:true,saveBytes:100,readSamplesMs:Array(50).fill(1),writeSamplesMs:Array(50).fill(1),appReadSamplesMs:Array(50).fill(2),appWriteSamplesMs:Array(50).fill(1)}}}))};
  return {report,persistence,proof,actual:{fingerprint,files}};
};
const verify=x=>verifyCandidate(x.report,x.persistence,x.proof,x.actual);
test("exact build and complete persistence package remains private candidate",()=>{
  const r=verify(fixture());assert.equal(r.integrated.scenarios,16);assert.equal(r.persistence.reloads,300);assert.equal(r.persistence.writes,300);assert.equal(r.publication,"HOLD");
});
test("reject stale, missing or tampered evidence and artifacts",()=>{
  for(const change of [x=>x.actual.fingerprint="bad",x=>x.actual.files=[...x.actual.files].slice(0,-1),x=>x.persistence.provenance={...x.proof,commit:"other"},x=>x.persistence.results.pop(),x=>x.persistence.results[0].evidence.persistence.appReadSamplesMs.fill(21),x=>x.persistence.results[1].evidence.quotaRecovery=false,x=>x.report.results.pop()]){
    const x=fixture();change(x);assert.throws(()=>verify(x));
  }
});
