import assert from "node:assert/strict";
export const ZONES = [["orientation","FDE Academy"],["software","Engineering Tower"],["data","Data Center"],["security","Security Ops Center"],["decomp","Strategy Studio"],["client","Client HQ"]];
export const RANKS = [["Recruit",0],["Field Associate",300],["Deployed Engineer",650],["Field Lead",1000],["Field CTO",1400]];
export function manifest(pack,pillars) {
  const zones=ZONES.map(([id,name])=>({id,name,lessons:id==="orientation"?pack.lessons.filter(l=>l.id!=="o5"):pillars[id]}));
  const lessons=zones.flatMap(z=>z.lessons), checks=lessons.flatMap(l=>l.blocks.filter(b=>b.type==="check"));
  assert.equal(lessons.length,37);
  assert.equal(new Set(lessons.map(l=>l.id)).size,37);
  assert.equal(checks.length,66);
  assert.equal(pack.xp.lesson,25); assert.equal(pack.xp.check,10);
  for(const c of checks)assert.ok(Number.isInteger(c.answer)&&c.answer>=0&&c.answer<c.options.length);
  return {zones,lessons,checks,maximumXp:lessons.length*25+checks.length*10};
}
export function expectedRank(xp){return RANKS.filter(([,min])=>min<=xp).at(-1)?.[0]}
export function expectedRecord(lesson,wrongFirst=0){
  const count=lesson.blocks.filter(b=>b.type==="check").length;
  assert.ok(Number.isInteger(wrongFirst)&&wrongFirst>=0&&wrongFirst<=count);
  const first=count-wrongFirst;
  return {stars:first===count?3:first*2>=count?2:1,xp:25+first*10};
}
export function assertProgress(save,completed){
  assert.equal(save.version,1);
  assert.deepEqual(Object.keys(save.levels).sort(),[...completed.keys()].sort(),"unexpected completion IDs");
  for(const [id,record] of completed)assert.deepEqual(save.levels[id],record,id);
  return [...completed.values()].reduce((sum,r)=>sum+r.xp,0);
}
// Only exactly one valid result per required scenario can certify the matrix.
export function releaseVerdict(results,required,provenance){
  const issues=[], missing=[], failed=[], counts=new Map();
  const validId=id=>typeof id==="string"&&id.length>0&&id.trim()===id;
  const expected=new Set();
  if(!Array.isArray(required)||required.length===0)issues.push("empty or invalid required matrix");
  for(const id of Array.isArray(required)?required:[]){
    if(!validId(id)||expected.has(id))issues.push("invalid or duplicate required scenario: "+String(id));
    else expected.add(id);
  }
  if(!Array.isArray(results))issues.push("invalid results collection");
  for(const result of Array.isArray(results)?results:[]){
    if(!result||typeof result!=="object"||Array.isArray(result)||!validId(result.id)){
      issues.push("malformed scenario result");continue;
    }
    const {id,status}=result;
    counts.set(id,(counts.get(id)||0)+1);
    if(!expected.has(id))issues.push("unexpected scenario: "+id);
    if(!["pass","fail","blocked"].includes(status))issues.push("invalid status: "+id);
    if(status!=="pass")failed.push(id);
    else if(typeof result.browserVersion!=="string"||!result.browserVersion.trim()||!result.evidence||typeof result.evidence!=="object"||Array.isArray(result.evidence)||Object.keys(result.evidence).length===0)issues.push("missing browser execution evidence: "+id);
  }
  for(const [id,count] of counts)if(count!==1)issues.push("duplicate scenario: "+id);
  for(const id of expected)if(!counts.has(id))missing.push(id);
  if(provenance?.verified!==true)issues.push("build provenance not verified");
  const hex=(value,length)=>typeof value==="string"&&value.length===length&&/^[0-9a-f]+$/.test(value);
  if(!hex(provenance?.commit,40)||!hex(provenance?.tree,40)||!hex(provenance?.lockHash,64)||!hex(provenance?.fingerprint,64))issues.push("missing commit, tree, lockfile or build fingerprint");
  if(provenance?.commit!==provenance?.finalCommit||provenance?.tree!==provenance?.finalTree||provenance?.fingerprint!==provenance?.finalFingerprint)issues.push("commit, tree or build changed during run");
  return {status:issues.length||missing.length||failed.length?"NOT_CERTIFIED":"PASS",missing,failed:[...new Set(failed)],issues};
}
