// Heuristic inventory of every reachable Git blob. Never print matched text, paths or secrets.
import {execFileSync} from "node:child_process";
import {writeFileSync,mkdirSync} from "node:fs";
const git=args=>execFileSync("git",args,{encoding:"utf8",maxBuffer:64*1024*1024});
if(git(["rev-parse","--is-shallow-repository"]).trim()!=="false")throw Error("full history required");
const refs=git(["rev-list","--objects","--all","HEAD"]).trim().split("\n");
const unique=[...new Set(refs.map(line=>line.split(" ")[0]))];
const types=execFileSync("git",["cat-file","--batch-check=%(objectname) %(objecttype) %(objectsize)"],{input:unique.join("\n")+"\n",encoding:"utf8",maxBuffer:64*1024*1024}).trim().split("\n");
const counts={blobs:0,textBlobs:0,binaryBlobs:0,oversizedBlobs:0,homePathBlobs:0,credentialMarkerBlobs:0,privateKeyMarkerBlobs:0,deviceIdentifierFieldBlobs:0,privateFilenameRefs:0};
const privateName=/(?:^|\/)(?:\.env(?:\.[^/]+)?|id_rsa|id_ed25519|[^/]+\.(?:pem|p12|pfx)|credentials\.json)(?:$|\/)/i;
for(const line of refs){
  const path=line.slice(line.indexOf(" ")+1);if(line.includes(" ")&&privateName.test(path)&&!path.endsWith(".example"))counts.privateFilenameRefs++;
}
for(const line of types){
  const [oid,type,size]=line.split(" ");if(type!=="blob")continue;counts.blobs++;
  if(Number(size)>8*1024*1024){counts.oversizedBlobs++;continue;}
  const body=execFileSync("git",["cat-file","blob",oid],{maxBuffer:9*1024*1024});
  if(body.includes(0)){counts.binaryBlobs++;continue;}
  counts.textBlobs++;
  const s=body.toString("utf8");
  if(/\/(?:Users|home)\/[a-z0-9_.-]+\//i.test(s))counts.homePathBlobs++;
  if(/(?:gh[pousr]_|github_pat_|sk_live_|AKIA)[A-Za-z0-9_]{16,}/.test(s))counts.credentialMarkerBlobs++;
  if(/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/.test(s))counts.privateKeyMarkerBlobs++;
  if(/"(?:serialNumber|hardwareUUID|deviceUUID|hostname|username)"\s*:\s*"[^"]+"/i.test(s))counts.deviceIdentifierFieldBlobs++;
}
const report={schemaVersion:1,commit:git(["rev-parse","HEAD"]).trim(),refCount:git(["for-each-ref","--format=%(refname)"]).trim().split("\n").filter(Boolean).length,commitCount:Number(git(["rev-list","--count","--all","HEAD"]).trim()),...counts,scope:"Reachable refs available to full clone; flags require human disposition. Binary metadata and GitHub artifacts, issue/PR text and unfetched/deleted refs need separate review."};
mkdirSync("test-results/publication",{recursive:true});writeFileSync("test-results/publication/history-inventory.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
if(counts.oversizedBlobs||counts.credentialMarkerBlobs||counts.privateKeyMarkerBlobs||counts.privateFilenameRefs)process.exitCode=1;
