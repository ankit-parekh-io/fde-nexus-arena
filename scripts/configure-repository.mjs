// Operator-only GitHub configuration. Default = inspect/plan, never publish.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const config=JSON.parse(readFileSync(new URL("../.github/launch-repository-settings.json",import.meta.url),"utf8"));
export function plan(meta,branch,settings=config){
  assert.equal(meta.full_name,settings.repository,"wrong repository");
  assert.equal(meta.default_branch,settings.defaultBranch,"unexpected default branch");
  assert.equal(meta.private,true,"publication requires a separate authorization");
  assert.equal(meta.has_pages,false,"Pages unexpectedly enabled");
  assert.equal(meta.license?.spdx_id,"MIT","MIT license must be merged");
  const topics=[...new Set([...(meta.topics??[]),...settings.topics])].sort();
  assert.ok(topics.length<=20,"topic limit: review existing topics manually");
  const metadata={description:settings.description};
  const protection=branch.protected?null:{
    required_status_checks:{strict:true,contexts:[settings.requiredCheck]},
    enforce_admins:true,
    required_pull_request_reviews:{dismiss_stale_reviews:true,require_code_owner_reviews:false,required_approving_review_count:0,require_last_push_approval:false},
    restrictions:null,
    required_linear_history:false,allow_force_pushes:false,allow_deletions:false,required_conversation_resolution:true
  };
  return {metadata,topics,protection};
}
const api=(endpoint,method="GET",body)=>{
  const args=["api","--hostname","github.com","--method",method,endpoint];
  if(body!==undefined)args.push("--input","-");
  const output=execFileSync("gh",args,{encoding:"utf8",input:body===undefined?undefined:JSON.stringify(body),stdio:["pipe","pipe","pipe"]});
  return output.trim()?JSON.parse(output):null;
};
function main(){
  const flags=process.argv.slice(2);
  assert.ok(flags.length<=1&&flags.every(x=>["--apply-metadata","--protect-main"].includes(x)),"Use no flag, --apply-metadata or --protect-main.");
  const endpoint="repos/"+config.repository;
  const meta=api(endpoint),branch=api(endpoint+"/branches/main"),desired=plan(meta,branch);
  console.log(JSON.stringify({repository:meta.full_name,private:meta.private,pages:meta.has_pages,license:meta.license?.spdx_id,main:branch.commit.sha,protected:branch.protected,currentTopics:meta.topics,desired},null,2));
  if(!flags.length){console.log("DRY RUN — no writes.");return;}
  if(flags[0]==="--apply-metadata"){
    api(endpoint,"PATCH",desired.metadata);
    api(endpoint+"/topics","PUT",{names:desired.topics});
    const after=api(endpoint);
    assert.equal(after.description,desired.metadata.description);
    assert.deepEqual([...after.topics].sort(),desired.topics);
    plan(after,api(endpoint+"/branches/main"));
    console.log("VERIFIED: description/topics updated; repository private and Pages disabled.");
  }else{
    if(!desired.protection){console.log("Main is already protected; existing rules preserved. Review manually.");return;}
    // Only explicit operator action; GitHub may reject on private Free repos.
    // No plan upgrade, no visibility change, no replacement of existing protections.
    try{api(endpoint+"/branches/main/protection","PUT",desired.protection);}
    catch(e){console.error("Branch protection not applied. Check GitHub plan/permissions and Settings > Branches. No upgrade or visibility change attempted.");process.exitCode=1;return;}
    const after=api(endpoint+"/branches/main");
    assert.equal(after.protected,true);
    const actual=api(endpoint+"/branches/main/protection");
    assert.ok(actual.required_status_checks?.contexts?.includes(config.requiredCheck));
    assert.equal(actual.required_status_checks.strict,true);
    assert.equal(actual.enforce_admins.enabled,true);
    assert.equal(actual.allow_force_pushes.enabled,false);
    assert.equal(actual.allow_deletions.enabled,false);
    assert.equal(actual.required_conversation_resolution.enabled,true);
    assert.equal(actual.required_pull_request_reviews.required_approving_review_count,0);
    plan(api(endpoint),after);
    console.log("VERIFIED: main protected; CI required; force pushes/deletions blocked.");
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url))main();
