import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {manifest,expectedRank,expectedRecord,assertProgress,releaseVerdict,RANKS} from "./release-regression-model.mjs";
const pack=JSON.parse(await readFile(new URL("../src/content/content-pack.json",import.meta.url)));
const pillars=JSON.parse(await readFile(new URL("../src/content/pillar-lessons.json",import.meta.url)));
test("inventory and exact maximum XP",()=>{
  const m=manifest(pack,pillars);
  assert.equal(m.maximumXp,1585);
  const records=new Map(m.lessons.map(l=>[l.id,expectedRecord(l)]));
  assert.equal(assertProgress({version:1,levels:Object.fromEntries(records)},records),1585);
  assert.equal(expectedRank(1585),"Field CTO");
});
test("rank boundaries and replay records",()=>{
  for(const [i,[name,min]] of RANKS.entries()){
    assert.equal(expectedRank(min),name);
    if(i)assert.equal(expectedRank(min-1),RANKS[i-1][0]);
  }
  const first=manifest(pack,pillars).lessons[0];
  assert.deepEqual(expectedRecord(first,1),{stars:1,xp:25});
  assert.deepEqual(expectedRecord(first),{stars:3,xp:35});
  assert.throws(()=>expectedRecord(first,2));
});
const proof={verified:true,commit:"a".repeat(40),finalCommit:"a".repeat(40),tree:"c".repeat(40),finalTree:"c".repeat(40),lockHash:"d".repeat(64),fingerprint:"b".repeat(64),finalFingerprint:"b".repeat(64)};
const pass=id=>({id,status:"pass",browserVersion:"test-fixture",evidence:{executed:true}});
test("incomplete and failing evidence cannot certify",()=>{
  assert.throws(()=>assertProgress({version:1,levels:{unknown:{stars:3,xp:35}}},new Map()));
  assert.deepEqual(releaseVerdict([pass("a")],["a","b"],proof).missing,["b"]);
  for(const status of ["fail","blocked"])assert.equal(releaseVerdict([{id:"a",status}],["a"],proof).status,"NOT_CERTIFIED");
  assert.equal(releaseVerdict([pass("a")],["a"],proof).status,"PASS");
});
test("duplicates, contradictory and unexpected evidence fail closed",()=>{
  for(const records of [[pass("a"),pass("a")],[pass("a"),{id:"a",status:"fail"}],[{id:"a",status:"blocked"},pass("a")],[pass("a"),pass("other")],[pass("a"),{id:"other",status:"blocked"}]]){
    const verdict=releaseVerdict(records,["a"],proof);
    assert.equal(verdict.status,"NOT_CERTIFIED");assert.ok(verdict.issues.length>0);
  }
});
test("invalid status, malformed result and invalid required matrix fail closed",()=>{
  for(const records of [[{id:"a",status:"success"}],[{id:"a",status:null}],[pass("a"),null],[pass("a"),{id:" a",status:"pass"}],null,{}]){
    assert.equal(releaseVerdict(records,["a"],proof).status,"NOT_CERTIFIED");
  }
  for(const required of [[],["a","a"],["a",""],null])assert.equal(releaseVerdict([pass("a")],required,proof).status,"NOT_CERTIFIED");
});
test("unverified, stale and changed provenance cannot certify even a perfect matrix",()=>{
  for(const p of [undefined,{}, {...proof,verified:false},{...proof,finalCommit:"c".repeat(40)},{...proof,finalFingerprint:"d".repeat(64)},{...proof,commit:"unknown",finalCommit:"unknown"},{...proof,fingerprint:"fake",finalFingerprint:"fake"}]){
    assert.equal(releaseVerdict([pass("a")],["a"],p).status,"NOT_CERTIFIED");
  }
});
test("full matrix order is irrelevant but every scenario must pass once",()=>{
  const required=["chromium","firefox","webkit"].flatMap(b=>["journey","storage","mobile","accessibility","native"].map(c=>b+":"+c)).concat("chromium:graphics");
  assert.equal(required.length,16);
  assert.equal(releaseVerdict(required.map(pass).reverse(),required,proof).status,"PASS");
  assert.equal(releaseVerdict(required.slice(1).map(pass),required,proof).status,"NOT_CERTIFIED");
});
test("a status-only pass or missing browser version is not execution evidence",()=>{
  for(const result of [{id:"a",status:"pass"},{...pass("a"),evidence:{}},{...pass("a"),browserVersion:""},{...pass("a"),evidence:[]}])assert.equal(releaseVerdict([result],["a"],proof).status,"NOT_CERTIFIED");
  for(const p of [{...proof,lockHash:null},{...proof,finalTree:"e".repeat(40)}])assert.equal(releaseVerdict([pass("a")],["a"],p).status,"NOT_CERTIFIED");
});
