// Integrated cloud acceptance: verify report structure, exact checkout, artifact manifest and size.
// This is NOT a physical-device or manual-accessibility certification.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {releaseVerdict} from "./release-regression-model.mjs";
export const REQUIRED = ["chromium","firefox","webkit"].flatMap(browser =>
  ["journey","storage","mobile","accessibility","native","graphics"]
    .filter(task=>task!=="graphics"||browser==="chromium").map(task=>browser+":"+task));
export function verifyIntegrated(report, expected) {
  assert.equal(report.schemaVersion,2);
  assert.equal(report.mode,"release");
  assert.equal(report.state,"complete");
  assert.deepEqual(report.setupErrors,[]);
  assert.deepEqual(report.required,REQUIRED);
  assert.deepEqual(report.selected,REQUIRED);
  assert.equal(report.tooling.playwright,"1.58.2");
  assert.equal(report.tooling.axeCore,"4.10.3");
  const p=report.provenance;
  assert.equal(p.commit,expected.commit);
  assert.equal(p.tree,expected.tree);
  assert.equal(p.lockHash,expected.lockHash);
  assert.equal(releaseVerdict(report.results,REQUIRED,p).status,"PASS");
  assert.equal(report.verdict.status,"PASS");
  const files=p.files;
  assert.ok(Array.isArray(files)&&files.length>0);
  const names=new Set();
  for(const f of files){
    assert.equal(typeof f.path,"string");assert.ok(f.path&&!f.path.startsWith("/")&&!f.path.split("/").includes(".."));
    assert.ok(!names.has(f.path));names.add(f.path);
    assert.ok(Number.isSafeInteger(f.bytes)&&f.bytes>0);
    assert.match(f.sha256,/^[0-9a-f]{64}$/);
  }
  assert.ok(names.has("index.html"));
  assert.deepEqual(files.map(f=>f.path),[...names].sort());
  assert.equal(createHash("sha256").update(JSON.stringify(files)).digest("hex"),p.fingerprint);
  const bytes=files.reduce((a,f)=>a+f.bytes,0);
  const jsBytes=files.filter(f=>f.path.endsWith(".js")).reduce((a,f)=>a+f.bytes,0);
  assert.ok(jsBytes>0&&jsBytes<=1237166,"raw JS exceeds 1,237,166-byte budget");
  assert.ok(bytes<=1239605,"raw build exceeds 1,239,605-byte budget");
  for(const result of report.results.filter(r=>r.id.endsWith(":journey"))){
    assert.equal(result.evidence.levels,37);assert.equal(result.evidence.checks,66);
    assert.equal(result.evidence.maximumXp,1585);assert.equal(result.evidence.fixtureProgress,false);
  }
  return {status:"CLOUD_INTEGRATED_PASS_MANUAL_GATES_PENDING",scenarios:16,bytes,jsBytes,commit:p.commit,tree:p.tree,fingerprint:p.fingerprint,physicalPerformance:"DEFERRED_NOT_ACCEPTED",manualAccessibility:"PENDING",publication:"HOLD"};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const git=args=>execFileSync("git",args,{encoding:"utf8"}).trim();
  const expected={commit:git(["rev-parse","HEAD"]),tree:git(["rev-parse","HEAD^{tree}"]),lockHash:createHash("sha256").update(readFileSync("package-lock.json")).digest("hex")};
  const report=JSON.parse(readFileSync(process.argv[2]||"test-results/release-regression/report.json","utf8"));
  console.log(JSON.stringify(verifyIntegrated(report,expected),null,2));
}
