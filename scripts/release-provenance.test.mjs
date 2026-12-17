import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {cleanRevision,fingerprintDirectory,compareProvenance,verifyAsset,freshBuild} from "./release-provenance.mjs";

async function temporary(fn){
  const dir=await mkdtemp(join(tmpdir(),"fde-proof-test-"));
  try{await fn(dir);}finally{await rm(dir,{recursive:true,force:true});}
}
test("fingerprint includes paths, bytes and contents, is order-independent and rejects stale assets",()=>temporary(async dir=>{
  await mkdir(join(dir,"assets"));
  await writeFile(join(dir,"index.html"),"hello");
  await writeFile(join(dir,"assets","app.js"),"abc");
  const first=await fingerprintDirectory(dir);
  assert.equal((await fingerprintDirectory(dir)).fingerprint,first.fingerprint);
  const entry=first.files.find(f=>f.path==="assets/app.js");
  await verifyAsset(await readFile(join(dir,"assets","app.js")),entry);
  await writeFile(join(dir,"assets","app.js"),"abd");
  await assert.rejects(()=>verifyAsset(Buffer.from("abd"),entry));
  assert.notEqual((await fingerprintDirectory(dir)).fingerprint,first.fingerprint);
  await writeFile(join(dir,"assets","extra.js"),"x");
  const extra=await fingerprintDirectory(dir);
  await rm(join(dir,"assets","extra.js"));
  assert.notEqual((await fingerprintDirectory(dir)).fingerprint,extra.fingerprint);
  await rm(join(dir,"index.html"));
  await assert.rejects(()=>fingerprintDirectory(dir),/lacks index/);
}));
test("rejects symlink assets",()=>temporary(async dir=>{
  await writeFile(join(dir,"index.html"),"x");
  await symlink(join(dir,"index.html"),join(dir,"link.html"));
  await assert.rejects(()=>fingerprintDirectory(dir),/Unsupported build entry/);
}));
test("rejects changes in commit, tree, or build fingerprint",()=>{
  const initial={commit:"a",tree:"t",fingerprint:"f"};
  assert.equal(compareProvenance(initial,{commit:"a",tree:"t"},{fingerprint:"f"}).verified,true);
  for(const revision of [{commit:"b",tree:"t"},{commit:"a",tree:"u"}])assert.throws(()=>compareProvenance(initial,revision,{fingerprint:"f"}),/Source revision changed/);
  assert.throws(()=>compareProvenance(initial,{commit:"a",tree:"t"},{fingerprint:"g"}),/Build fingerprint changed/);
});
test("requires clean committed Git provenance, rejects tracked and untracked changes",()=>temporary(async dir=>{
  const git=(...args)=>execFileSync("git",args,{cwd:dir,stdio:"ignore"});
  git("init");git("config","user.name","Release test");git("config","user.email","test@example.invalid");
  await writeFile(join(dir,"source.txt"),"original");git("add","source.txt");git("commit","-m","fixture");
  const revision=cleanRevision(dir);assert.match(revision.commit,/^[a-f0-9]{40}$/);
  await writeFile(join(dir,"source.txt"),"modified");assert.throws(()=>cleanRevision(dir),/clean checkout/);
  git("restore","source.txt");await writeFile(join(dir,"untracked.txt"),"unexpected");
  assert.throws(()=>cleanRevision(dir),/clean checkout/);
  await rm(join(dir,"untracked.txt"));assert.deepEqual(cleanRevision(dir),revision);
}));
test("fresh build uses committed source and ignores stale checkout dist and ignored environment files",()=>temporary(async dir=>{
  const git=(...args)=>execFileSync("git",args,{cwd:dir,stdio:"ignore"});
  git("init");git("config","user.name","Release test");git("config","user.email","test@example.invalid");
  await writeFile(join(dir,".gitignore"),"dist/\n.env\nnode_modules/\n");
  await writeFile(join(dir,"package.json"),JSON.stringify({name:"release-fixture",version:"1.0.0",scripts:{build:"node build.cjs"}}));
  await writeFile(join(dir,"package-lock.json"),JSON.stringify({name:"release-fixture",version:"1.0.0",lockfileVersion:3,requires:true,packages:{"":{name:"release-fixture",version:"1.0.0"}}}));
  await writeFile(join(dir,"build.cjs"),'const fs=require("node:fs");if(fs.existsSync(".env"))throw Error("leaked env");fs.mkdirSync("dist");fs.writeFileSync("dist/index.html",fs.readFileSync("source.txt"));');
  await writeFile(join(dir,"source.txt"),"committed build");
  git("add",".");git("commit","-m","fixture");
  await mkdir(join(dir,"dist"));await writeFile(join(dir,"dist","index.html"),"stale");
  await writeFile(join(dir,".env"),"IGNORED=1");
  const build=await freshBuild(dir);
  try{
    assert.equal(await readFile(join(build.dist,"index.html"),"utf8"),"committed build");
    assert.equal(await readFile(join(dir,"dist","index.html"),"utf8"),"stale");
    assert.equal(compareProvenance(build.proof,cleanRevision(dir),await fingerprintDirectory(build.dist)).verified,true);
  }finally{await build.cleanup();}
}));
