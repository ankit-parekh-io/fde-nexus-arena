// Package only a byte-for-byte match of a fresh accepted release build.
import assert from "node:assert/strict";
import {readFile,writeFile,mkdir,cp,rm} from "node:fs/promises";
import {resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
import {freshBuild,cleanRevision,fingerprintDirectory} from "./release-provenance.mjs";
import {verifyIntegrated} from "./integrated-acceptance.mjs";
import {releaseVerdict} from "./release-regression-model.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
const ids=["chromium","firefox","webkit"].flatMap(b=>[b+":journey",b+":storage"]);
export function verifyPersistence(report,proof){
  assert.equal(report.schemaVersion,2);assert.equal(report.mode,"persistence");assert.equal(report.state,"complete");assert.deepEqual(report.setupErrors,[]);
  assert.equal(report.tooling.playwright,"1.58.2");assert.equal(report.tooling.axeCore,"4.10.3");
  assert.deepEqual(report.selected,ids);
  assert.equal(report.persistenceVerdict.status,"PASS");
  for(const k of ["commit","tree","lockHash","fingerprint"])assert.equal(report.provenance[k],proof[k],"persistence "+k);
  assert.equal(releaseVerdict(report.results,ids,report.provenance).status,"PASS");
  let reloads=0,writes=0,maxReadP95=0,maxWriteP95=0;
  const p95=a=>{assert.ok(Array.isArray(a)&&a.length===50&&a.every(x=>Number.isFinite(x)&&x>=0));return [...a].sort((a,b)=>a-b)[47];};
  for(const r of report.results){
    const e=r.evidence.persistence;
    assert.equal(e.reloadCycles,50);assert.equal(e.uiSaveCycles,50);assert.equal(e.exactRestored,true);
    assert.ok(Number.isSafeInteger(e.saveBytes)&&e.saveBytes>0&&e.saveBytes<=32768);
    for(const a of [e.readSamplesMs,e.writeSamplesMs,e.appReadSamplesMs,e.appWriteSamplesMs])assert.ok(p95(a)<=20,"p95 budget");
    maxReadP95=Math.max(maxReadP95,p95(e.appReadSamplesMs));maxWriteP95=Math.max(maxWriteP95,p95(e.appWriteSamplesMs));
    if(r.id.endsWith(":storage"))for(const k of ["legacyV1","quotaRecovery","visibleStorageWarnings","corruptBackup","storageDenied","quotaFailure"])assert.equal(r.evidence[k],true,k);
    reloads+=e.reloadCycles;writes+=e.uiSaveCycles;
  }
  return {scenarios:ids.length,reloads,writes,maxReadP95,maxWriteP95};
}
export function verifyCandidate(report,persistence,proof,actual){
  const integrated=verifyIntegrated(report,proof);
  assert.equal(integrated.fingerprint,actual.fingerprint,"candidate differs from accepted build");
  assert.deepEqual(report.provenance.files,actual.files,"candidate file manifest differs");
  for(const name of ["index.html","privacy.txt","third-party-notices.txt","license.txt","license-policy.txt"])assert.ok(actual.files.some(f=>f.path===name),"missing distribution file "+name);
  const checks=verifyPersistence(persistence,proof);
  return {schemaVersion:1,status:"CANDIDATE_VERIFIED_NOT_AUTHORIZED_FOR_PUBLICATION",source:{commit:proof.commit,tree:proof.tree,lockHash:proof.lockHash},build:actual,integrated:{runId:report.runId,scenarios:integrated.scenarios,bytes:integrated.bytes,jsBytes:integrated.jsBytes},persistence:{runId:persistence.runId,...checks},manualAccessibility:"PENDING",physicalPerformance:"DEFERRED_NOT_ACCEPTED",originalCodeLicense:"MIT_OWNER_APPROVED",publicationRights:"OWNER_APPROVAL_REQUIRED",publication:"HOLD"};
}
async function main(){
  const readReport=async name=>JSON.parse(await readFile(join(root,"test-results",name,"report.json"),"utf8"));
  const [report,persistence]=await Promise.all([readReport("release-regression"),readReport("persistence")]);
  const output=join(root,"test-results","launch");
  await rm(output,{recursive:true,force:true});
  const fresh=await freshBuild(root);
  try{
    const actual=await fingerprintDirectory(fresh.dist),manifest=verifyCandidate(report,persistence,fresh.proof,actual);
    await mkdir(output,{recursive:true});
    await cp(fresh.dist,join(output,"site"),{recursive:true,errorOnExist:true,force:false});
    assert.deepEqual(await fingerprintDirectory(join(output,"site")),actual,"copied artifact changed");
    assert.deepEqual(cleanRevision(root),{commit:fresh.proof.commit,tree:fresh.proof.tree});
    await writeFile(join(output,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
    console.log(JSON.stringify({status:manifest.status,commit:manifest.source.commit,fingerprint:actual.fingerprint,bytes:manifest.integrated.bytes,persistence:manifest.persistence},null,2));
  }catch(e){await rm(output,{recursive:true,force:true});throw e;}
  finally{await fresh.cleanup();}
}
if(process.argv[1]===fileURLToPath(import.meta.url))await main();
