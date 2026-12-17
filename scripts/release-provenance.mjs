// Build in a temporary committed snapshot, never serve the checkout's pre-existing dist.
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {mkdtemp,readFile,readdir,rm,lstat} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
const sha256=bytes=>createHash("sha256").update(bytes).digest("hex");
const git=(root,args)=>execFileSync("git",args,{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
export function cleanRevision(root){
  const commit=git(root,["rev-parse","--verify","HEAD"]),tree=git(root,["rev-parse","HEAD^{tree}"]);
  if(!/^[0-9a-f]{40}$/.test(commit)||!/^[0-9a-f]{40}$/.test(tree))throw Error("Unverifiable Git revision");
  if(git(root,["status","--porcelain=v1","--untracked-files=all"]))throw Error("Release requires a clean checkout (tracked and untracked files)");
  return {commit,tree};
}
export async function fingerprintDirectory(root){
  const files=[];
  if(!(await lstat(root)).isDirectory())throw Error("Build output must be a real directory");
  async function visit(dir,prefix=""){
    for(const entry of await readdir(dir,{withFileTypes:true})){
      const name=prefix+entry.name, path=join(dir,entry.name);
      if(entry.isDirectory())await visit(path,name+"/");
      else if(entry.isFile()){const body=await readFile(path);files.push({path:name,bytes:body.length,sha256:sha256(body)});}
      else throw Error("Unsupported build entry: "+name);
    }
  }
  await visit(root);
  files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  if(!files.some(f=>f.path==="index.html"))throw Error("Build output lacks index.html");
  return {fingerprint:sha256(JSON.stringify(files)),files};
}
export function compareProvenance(initial,finalRevision,finalBuild){
  if(initial.commit!==finalRevision.commit||initial.tree!==finalRevision.tree)throw Error("Source revision changed during validation");
  if(initial.fingerprint!==finalBuild.fingerprint)throw Error("Build fingerprint changed during validation");
  return {...initial,finalCommit:finalRevision.commit,finalTree:finalRevision.tree,finalFingerprint:finalBuild.fingerprint,verified:true};
}
export async function verifyAsset(body,entry){
  if(!entry||entry.bytes!==body.length||entry.sha256!==sha256(body))throw Error("Unverified or modified build asset");
}
export async function freshBuild(root){
  const revision=cleanRevision(root);
  const snapshot=await mkdtemp(join(tmpdir(),"fde-release-"));
  try{
    // Archive only the immutable Git tree: ignored .env files and stale dist cannot leak in.
    const archive=execFileSync("git",["archive","--format=tar",revision.commit],{cwd:root,maxBuffer:64*1024*1024});
    execFileSync("tar",["-xf","-","-C",snapshot],{input:archive,stdio:["pipe","inherit","inherit"]});
    const lockHash=sha256(await readFile(join(snapshot,"package-lock.json")));
    const npm=process.platform==="win32"?"npm.cmd":"npm";
    const env={...process.env,NODE_ENV:"production"};
    // npm ci must include build tooling; use the exact committed lockfile.
    execFileSync(npm,["ci","--include=dev"],{cwd:snapshot,env,stdio:"inherit",shell:process.platform==="win32"});
    execFileSync(npm,["run","build"],{cwd:snapshot,env,stdio:"inherit",shell:process.platform==="win32"});
    if(sha256(await readFile(join(snapshot,"package-lock.json")))!==lockHash)throw Error("Lockfile changed during build");
    const dist=resolve(snapshot,"dist"),build=await fingerprintDirectory(dist);
    const after=cleanRevision(root);
    if(after.commit!==revision.commit||after.tree!==revision.tree)throw Error("Checkout changed during build");
    return {snapshot,dist,proof:{...revision,lockHash, ...build,verified:false},cleanup:()=>rm(snapshot,{recursive:true,force:true})};
  }catch(error){await rm(snapshot,{recursive:true,force:true});throw error;}
}
