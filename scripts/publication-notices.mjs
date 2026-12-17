// Collect exact third-party notice files from npm ci installed production dependencies.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync,writeFileSync,existsSync,lstatSync,mkdirSync,copyFileSync} from "node:fs";
import {resolve,join,relative} from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const sha=b=>createHash("sha256").update(b).digest("hex");
const noticeName=n=>/^(?:licen[cs]e|copying|notice|third[-_ ]party[-_ ](?:notices?|licen[cs]es?)|copyright)(?:[._ -].*)?$/i.test(n);
export function collectNotices(dir){
  const result=[];
  function walk(path){
    for(const name of readdirSync(path).sort()){
      if(name==="node_modules"||name===".git")continue;
      const file=join(path,name),stat=lstatSync(file);
      if(stat.isSymbolicLink())continue;
      if(stat.isDirectory())walk(file);
      else if(stat.isFile()&&noticeName(name)){
        const raw=readFileSync(file),text=raw.toString("utf8");
        assert.ok(raw.length>0&&raw.length<2*1024*1024&&!text.includes("\u0000"),"invalid notice file");
        result.push({path:relative(dir,file).split("\\").join("/"),sha256:sha(raw),text});
      }
    }
  }
  walk(dir);return result;
}
const rootLicense=n=>!n.path.includes("/")&&/^(?:licen[cs]e|copying)(?:[._ -].*)?$/i.test(n.path);
export function approvedUpstreamNotice(rootDir,e,meta,notices) {
  if(notices.some(rootLicense))return notices;
  const manifest=JSON.parse(readFileSync(join(rootDir,"THIRD-PARTY-NOTICES/lit-upstream-provenance.json")));
  const entry=Object.hasOwn(manifest.packages,meta.name)?manifest.packages[meta.name]:null;
  if(!entry||entry.version!==e.version||entry.integrity!==e.integrity||e.license!==manifest.license||meta.license!==manifest.license)return notices;
  const bytes=readFileSync(join(rootDir,"THIRD-PARTY-NOTICES/lit-upstream-BSD-3-Clause.txt"));
  const gitBlob=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  assert.equal(gitBlob,manifest.sourceLicenseBlob,"upstream license byte integrity");
  return [...notices,{path:"LICENSE.upstream.txt",sha256:sha(bytes),text:bytes.toString("utf8"),source:"upstream-tagged-license",sourceRepo:manifest.sourceRepo,sourceRef:manifest.sourceRef,sourceLicensePath:manifest.sourceLicensePath,sourceLicenseBlob:manifest.sourceLicenseBlob,sourcePackagePath:entry.sourcePackagePath,sourcePackageBlob:entry.sourcePackageBlob}];
}
export function verifyInstalled(e,meta,notices){
  assert.equal(meta.name,e.path.split("node_modules/").at(-1),"installed name mismatch");
  assert.equal(meta.version,e.version,"installed version mismatch");
  assert.equal(meta.license,e.license,"installed license mismatch");
  assert.ok(["MIT","BSD-3-Clause"].includes(e.license),"new production license requires review");
  assert.ok(notices.some(n=>!n.path.includes("/")&&/^(?:licen[cs]e|copying)(?:[._ -].*)?$/i.test(n.path)),"missing root license: "+meta.name);
}
export function generate(rootDir=root){
  const lockBytes=readFileSync(join(rootDir,"package-lock.json")),lock=JSON.parse(lockBytes);
  const entries=Object.entries(lock.packages).filter(([path])=>path).map(([path,p])=>({path,version:p.version,license:p.license,integrity:p.integrity,resolved:p.resolved,dev:!!p.dev,optional:!!p.optional}));
  for(const e of entries){
    assert.ok(e.path.startsWith("node_modules/")&&!e.path.split("/").includes(".."));
    assert.match(e.integrity,/^sha(?:256|384|512)-/);
    assert.ok(e.resolved.startsWith("https://registry.npmjs.org/"),"unreviewed registry");
  }
  const output=["FDE Nexus Arena — third-party distribution notices","Generated from locked production package license files, version-bound upstream license exceptions, and the committed learning-content notice. Conservative inclusion does not imply every package is bundled. Original Arena code is MIT-licensed; see license.txt and license-policy.txt."];
  const learning=readFileSync(join(rootDir,"THIRD-PARTY-NOTICES/learning-content-MIT.txt"));
  assert.equal(createHash("sha1").update("blob "+learning.length+"\0").update(learning).digest("hex"),"6bf28679d8ee1679bcbc47ef218443b618c9afd5","pinned upstream learning notice changed; review source revision and attribution");
  output.push("=== FDE Nexus learning content (MIT) ===\n"+learning.toString("utf8"));
  const production=[];
  for(const e of entries.filter(e=>!e.dev)){
    const dir=resolve(rootDir,e.path),meta=JSON.parse(readFileSync(join(dir,"package.json"))),notices=approvedUpstreamNotice(rootDir,e,meta,collectNotices(dir));
    verifyInstalled(e,meta,notices);
    for(const n of notices)output.push("=== "+meta.name+"@"+meta.version+" / "+n.path+" ===\n"+n.text);
    production.push({...e,notices:notices.map(({text,...n})=>n)});
  }
  const noticeText=output.join("\n\n")+"\n",dist=join(rootDir,"dist");
  assert.ok(existsSync(join(dist,"index.html")),"build missing");
  writeFileSync(join(dist,"third-party-notices.txt"),noticeText);
  copyFileSync(join(rootDir,"PRIVACY.md"),join(dist,"privacy.txt"));
  copyFileSync(join(rootDir,"LICENSE"),join(dist,"license.txt"));
  copyFileSync(join(rootDir,"LICENSE-POLICY.md"),join(dist,"license-policy.txt"));
  return {schemaVersion:1,lockSha256:sha(lockBytes),learningNoticeSha256:sha(learning),totalLocked:entries.length,production,inventory:entries,noticeBytes:Buffer.byteLength(noticeText),noticeSha256:sha(noticeText),scope:"Installed production package root/nested notices plus explicitly version/integrity-bound upstream Lit license when package root is absent; lock metadata for all packages; source/asset ownership separately reviewed."};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=generate();
  if(process.argv.includes("--report")){
    const dir=join(root,"test-results/publication");mkdirSync(dir,{recursive:true});
    writeFileSync(join(dir,"dependency-notices.json"),JSON.stringify(report,null,2)+"\n");
  }
  console.log("Distribution notices: "+report.production.length+" production packages, "+report.noticeBytes+" bytes");
}
