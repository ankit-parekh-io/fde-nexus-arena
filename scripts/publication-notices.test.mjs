import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {collectNotices,verifyInstalled,approvedUpstreamNotice} from "./publication-notices.mjs";
test("includes root and nested exact notices, not code",()=>{
  const d=mkdtempSync(join(tmpdir(),"arena-notices-"));
  try{
    mkdirSync(join(d,"nested"));writeFileSync(join(d,"LICENSE"),"MIT exact\n");writeFileSync(join(d,"nested","NOTICE.txt"),"Third party\n");writeFileSync(join(d,"main.js"),"code");
    const n=collectNotices(d);assert.deepEqual(n.map(x=>x.path),["LICENSE","nested/NOTICE.txt"]);assert.equal(n[0].text,"MIT exact\n");
    verifyInstalled({path:"node_modules/x",version:"1",license:"MIT"},{name:"x",version:"1",license:"MIT"},n);
  }finally{rmSync(d,{recursive:true,force:true})}
});
test("fails closed for missing license, mismatch and unreviewed license",()=>{
  const e={path:"node_modules/x",version:"1",license:"MIT"},m={name:"x",version:"1",license:"MIT"},n=[{path:"LICENSE"}];
  assert.throws(()=>verifyInstalled(e,m,[]),/missing root license/);
  assert.throws(()=>verifyInstalled(e,{...m,version:"2"},n),/version mismatch/);
  assert.throws(()=>verifyInstalled({...e,license:"GPL-3.0-only"},{...m,license:"GPL-3.0-only"},n),/requires review/);
});

test("upstream fallback is restricted to the exact pinned release and tarball integrity",()=>{
  const d=mkdtempSync(join(tmpdir(),"arena-notices-fallback-"));
  try{
    const root=new URL("../",import.meta.url);
    const manifest=JSON.parse(readFileSync(new URL("THIRD-PARTY-NOTICES/lit-upstream-provenance.json",root),"utf8"));
    const bytes=readFileSync(new URL("THIRD-PARTY-NOTICES/lit-upstream-BSD-3-Clause.txt",root));
    mkdirSync(join(d,"THIRD-PARTY-NOTICES"));writeFileSync(join(d,"THIRD-PARTY-NOTICES/lit-upstream-provenance.json"),JSON.stringify(manifest));writeFileSync(join(d,"THIRD-PARTY-NOTICES/lit-upstream-BSD-3-Clause.txt"),bytes);
    const name="@lit-labs/ssr-dom-shim",entry=manifest.packages[name],e={path:"node_modules/"+name,version:entry.version,integrity:entry.integrity,license:"BSD-3-Clause"},meta={name,version:entry.version,license:e.license};
    const result=approvedUpstreamNotice(d,e,meta,[]);assert.equal(result.length,1);assert.equal(result[0].source,"upstream-tagged-license");verifyInstalled(e,meta,result);
    assert.deepEqual(approvedUpstreamNotice(d,{...e,version:"unknown"},meta,[]),[]);
    assert.deepEqual(approvedUpstreamNotice(d,{...e,integrity:"different"},meta,[]),[]);
    writeFileSync(join(d,"THIRD-PARTY-NOTICES/lit-upstream-BSD-3-Clause.txt"),"modified");
    assert.throws(()=>approvedUpstreamNotice(d,e,meta,[]),/byte integrity/);
  }finally{rmSync(d,{recursive:true,force:true})}
});
