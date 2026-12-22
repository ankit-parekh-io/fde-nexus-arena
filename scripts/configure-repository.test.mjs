import test from "node:test";
import assert from "node:assert/strict";
import {plan} from "./configure-repository.mjs";
const meta={full_name:"ankit-parekh-io/fde-nexus-arena",default_branch:"main",private:true,has_pages:false,license:{spdx_id:"MIT"},topics:["existing-topic"]};
test("preserves existing topics and proposes solo maintainer protections",()=>{
  const p=plan(meta,{protected:false});assert.ok(p.topics.includes("existing-topic"));
  assert.equal(p.protection.required_pull_request_reviews.required_approving_review_count,0);
  assert.deepEqual(p.protection.required_status_checks,{strict:true,contexts:["check"]});
  assert.equal(p.protection.allow_force_pushes,false);assert.equal(p.protection.allow_deletions,false);
  assert.equal(Object.hasOwn(p.metadata,"private"),false);assert.equal(Object.hasOwn(p.metadata,"homepage"),false);
});
test("does not overwrite an existing protection",()=>assert.equal(plan(meta,{protected:true}).protection,null));
test("rejects wrong target, public visibility, enabled Pages, unapproved license and topic overflow",()=>{
  for(const change of [{full_name:"other/repo"},{private:false},{has_pages:true},{license:{spdx_id:"NOASSERTION"}},{topics:Array.from({length:20},(_,i)=>"extra-"+i)}])assert.throws(()=>plan({...meta,...change},{protected:false}));
});
