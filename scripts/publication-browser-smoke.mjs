// Focused security smoke of the exact built site. No external network or real data.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,sep,extname} from "node:path";
import {chromium} from "playwright";
const root=resolve("dist");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".txt":"text/plain; charset=utf-8"};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://127.0.0.1");
    const path=resolve(root,"."+decodeURIComponent(url.pathname==="/" ? "/index.html" : url.pathname));
    if(!path.startsWith(root+sep)||!types[extname(path)]||!(await stat(path)).isFile()){res.writeHead(404).end();return;}
    res.writeHead(200,{"content-type":types[extname(path)],"x-content-type-options":"nosniff"}).end(await readFile(path));
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
let b;
try{
  b=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const ctx=await b.newContext(),page=await ctx.newPage(),external=[],errors=[],posts=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin!==base){external.push(u.origin);return route.abort();}
    if(req.method()!=="GET")posts.push(req.method());
    return route.continue();
  });
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,"gpu",{configurable:true,value:undefined});
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return ["webgpu","webgl2","webgl","experimental-webgl"].includes(type)?null:original.call(this,type,...args);
    };
  });
  const fallback=page.waitForEvent("console",{predicate:m=>m.text().includes("3D campus unavailable")});
  await page.goto(base);
  await fallback;
  await page.getByRole("button",{name:"Let's begin"}).click();
  const nickname="<img src=x onerror=alert(1)>";
  await page.getByRole("textbox",{name:"Your name"}).fill(nickname);
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("button",{name:/^2–5 years/}).click();
  await page.getByRole("button",{name:"Not decided yet",exact:true}).click();
  await page.getByRole("button",{name:"Open the map",exact:true}).click();
  await page.getByRole("heading",{name:"FDE Academy",exact:true}).waitFor();
  assert.equal(await page.locator(".who strong").innerText(),nickname);
  assert.equal(await page.locator("fde-journey img[src=x]").count(),0);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("fde-arena:journey")).profile.name),nickname);
  for(const name of ["third-party-notices.txt","privacy.txt"]){const response=await ctx.request.get(base+"/"+name);assert.equal(response.status(),200);assert.ok((await response.text()).length>200);}
  assert.deepEqual(external,[],"unexpected external requests");assert.deepEqual(posts,[],"unexpected writes to server");assert.deepEqual(errors,[],"page errors");
  console.log("PASS literal nickname rendering, local-only save, no external requests, privacy and notices served");
  await ctx.close();
}finally{if(b)await b.close();await new Promise(r=>server.close(r));}
