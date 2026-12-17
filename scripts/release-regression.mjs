// Opt-in release regression suite. No GitHub workflow is added.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir,writeFile,rename} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {resolve,sep,extname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
import {freshBuild,cleanRevision,fingerprintDirectory,compareProvenance,verifyAsset} from "./release-provenance.mjs";
import {manifest,expectedRank,expectedRecord,assertProgress,releaseVerdict,RANKS} from "./release-regression-model.mjs";
import {observeAssets,waitForAssets,contrastRatio,settledReload} from "./release-ui-checks.mjs";
import {focusRingFailures} from "./release-focus-indicator.mjs";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix="/fde-nexus-arena/",KEY="fde-arena:journey";
const persistenceMode=process.argv.slice(2).includes("--persistence");
const reportDir=resolve(root,persistenceMode?"test-results/persistence":"test-results/release-regression"),runId=randomUUID();
const required=["chromium","firefox","webkit"].flatMap(name=>["journey","storage","mobile","accessibility","native","graphics"].filter(c=>c!=="graphics"||name==="chromium").map(c=>name+":"+c));
const results=[],setupErrors=[];
let selected=[...required],provenance=null,build=null,server=null,url=null,tooling=null;
await mkdir(reportDir,{recursive:true});
async function publish(report){
  const body=JSON.stringify(report,null,2)+"\n";
  // Per-run evidence is never overwritten by another invocation. The latest report is atomic.
  for(const name of [runId+".json","report.json"]){
    const target=resolve(reportDir,name),temp=target+"."+runId+".tmp";
    await writeFile(temp,body);await rename(temp,target);
  }
}
const reportBase=()=>({schemaVersion:2,mode:persistenceMode?"persistence":"release",runId,date:new Date().toISOString(),node:process.version,platform:process.platform,arch:process.arch,url,selected,required,tooling,provenance,results,setupErrors});
await publish({...reportBase(),state:"running",verdict:releaseVerdict(results,required,provenance)});
try{
const [major,minor]=process.versions.node.split(".").map(Number);
if(major<22||(major===22&&minor<18))throw Error("Node 22.18+ required");
const require=createRequire(import.meta.url);
tooling={playwright:require("playwright/package.json").version,axeCore:require("axe-core/package.json").version};
if(tooling.playwright!=="1.58.2"||tooling.axeCore!=="4.10.3")throw Error("Incorrect test tooling versions; see release instructions");
const {chromium,firefox,webkit}=await import("playwright");
const browsers={chromium,firefox,webkit};
const axePath=require.resolve("axe-core/axe.min.js");
const timeout=Number(process.env.RELEASE_TIMEOUT_MS||30000);
assert.ok(Number.isFinite(timeout)&&timeout>0);
const rawArgs=process.argv.slice(2);
assert.ok(rawArgs.filter(arg=>arg==="--persistence").length<=1,"duplicate persistence mode");
const opts=Object.fromEntries(rawArgs.filter(arg=>arg!=="--persistence").map(arg=>{
  const m=/^--(browser|case)=(.+)$/.exec(arg);if(!m)throw Error("Unknown argument: "+arg);return [m[1],m[2]];
}));
const cases=["journey","storage","mobile","accessibility","native","graphics"];
if(opts.browser)assert.ok(Object.hasOwn(browsers,opts.browser),"unknown browser");
if(opts.case)assert.ok(cases.includes(opts.case),"unknown case");
if(persistenceMode)assert.ok(!opts.browser&&!opts.case,"persistence mode requires all three engines");
selected=required.filter(id=>(!opts.browser||id.startsWith(opts.browser+":"))&&(!opts.case||id.endsWith(":"+opts.case))&&(!persistenceMode||/:(journey|storage)$/.test(id)));
assert.ok(selected.length,"no scenarios selected");
build=await freshBuild(root);provenance=build.proof;
const {dist,snapshot}=build;
const pack=JSON.parse(await readFile(resolve(snapshot,"src/content/content-pack.json")));
const pillars=JSON.parse(await readFile(resolve(snapshot,"src/content/pillar-lessons.json")));
const curriculum=manifest(pack,pillars),assets=new Map(provenance.files.map(file=>[file.path,file]));
let assetIntegrityFailed=false;
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".json":"application/json",".png":"image/png",".jpg":"image/jpeg"};
server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    if(!path.startsWith(prefix)){res.writeHead(404).end();return;}
    const relative=path.slice(prefix.length)||"index.html",file=resolve(dist,relative);
    if(!file.startsWith(dist+sep)){res.writeHead(403).end();return;}
    const entry=assets.get(relative);
    if(!entry){res.writeHead(404).end();return;}
    const body=await readFile(file);
    await verifyAsset(body,entry);
    res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream","Cache-Control":"no-store"}).end(body);
  }catch{assetIntegrityFailed=true;if(!res.headersSent)res.writeHead(500);res.end();}
});
await new Promise((ok,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",ok);});
url="http://127.0.0.1:"+server.address().port+prefix;
const click=(p,name)=>p.getByRole("button",{name,exact:true}).click();
const heading=(p,name)=>p.getByRole("heading",{name,exact:true}).waitFor();
const dialog=p=>p.getByRole("dialog");
const save=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
const primary=p=>p.getByRole("button",{name:/^Play level \d+:/});
const rank=async(p,xp)=>assert.equal(await p.locator(".who span").first().innerText(),expectedRank(xp)+" · "+xp+" XP");
function denyGraphics(){
  Object.defineProperty(navigator,"gpu",{configurable:true,value:undefined});
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){
    return ["webgpu","webgl2","webgl","experimental-webgl"].includes(type)?null:original.call(this,type,...args);
  };
}
async function boot(browser,{fallback=true,blocked=false,viewport={width:1440,height:900},touch=false}={}){
  const context=await browser.newContext({viewport,hasTouch:touch,reducedMotion:"reduce",colorScheme:"light"});
  const page=await context.newPage();page.setDefaultTimeout(timeout);
  const errors=[],tracker=observeAssets(page,url);
  page.on("pageerror",e=>errors.push(e.message));
  if(fallback)await page.addInitScript(denyGraphics);
  if(persistenceMode)await page.addInitScript(key=>{
    const samples=[];
    Object.defineProperty(window,"__fdePersistenceSamples",{value:samples});
    const application=[];
    Object.defineProperty(window,"__fdePersistenceApplication",{value:application});
    window.addEventListener("fde:persistence",event=>application.push(event.detail));
    for(const method of ["getItem","setItem"]){
      const original=Storage.prototype[method];
      Storage.prototype[method]=function(...args){
        const start=performance.now();
        const value=Reflect.apply(original,this,args);
        if(args[0]===key)samples.push({method,ms:performance.now()-start});
        return value;
      };
    }
  },KEY);
  if(blocked)await page.addInitScript(()=>Object.defineProperty(window,"localStorage",{configurable:true,get(){throw new DOMException("Blocked","SecurityError");}}));
  let fallbackConfirmed=false;
  page.on("console",m=>{if(m.text().includes("3D campus unavailable"))fallbackConfirmed=true;});
  // A fresh document must settle its own renderer and local requests before any further reload.
  async function settle(){
    const end=Date.now()+timeout;
    while(!fallbackConfirmed&&!(await page.evaluate(()=>!!window.__fde?.engine))){
      if(Date.now()>end)throw Error("Renderer startup did not settle");await new Promise(r=>setTimeout(r,100));
    }
    if(fallback){assert.ok(fallbackConfirmed);assert.equal(await page.locator("body").getAttribute("data-rendering"),"fallback");assert.equal(await page.locator("#scene").isVisible(),false);}
    await waitForAssets(tracker,timeout);
  }
  async function reload(){
    await settledReload(settle,()=>{fallbackConfirmed=false;},()=>page.reload());
  }
  try{
    const response=await page.goto(url+"?debug");assert.equal(response.status(),200);
    await heading(page,"Welcome, future Forward Deployed Engineer");
    await settle();
    return {page,context,errors,tracker,reload,settle};
  }catch(e){await context.close();throw e;}
}
async function onboard(p){
  await click(p,"Let's begin");await p.getByRole("textbox",{name:"Your name"}).fill("Release Tester");await click(p,"Continue");
  await p.getByRole("button",{name:/^2–5 years/}).click();await click(p,"Not decided yet");await click(p,"Open the map");await heading(p,"FDE Academy");
}
async function exitLevel(p){
  await dialog(p).getByRole("button",{name:/Back to map$/}).click();await dialog(p).waitFor({state:"hidden"});
}
async function play(p,lesson,{wrongFirst=false,invalid=false,keyboard=false}={}){
  await heading(p,lesson.title);
  const checks=lesson.blocks.filter(b=>b.type==="check");let answered=0;
  for(let guard=0;guard<100;guard++){
    if(await p.getByRole("heading",{name:"Level cleared!",exact:true}).isVisible()){assert.equal(answered,checks.length,lesson.id);return answered;}
    const next=dialog(p).getByRole("button",{name:/^(Continue|Finish level)$/});
    if(await next.isVisible()){if(keyboard){await next.focus();await p.keyboard.press("Enter");}else await next.click();continue;}
    const check=checks[answered];assert.ok(check,"unexpected check "+lesson.id);
    const group=dialog(p).getByRole("group",{name:"Answers",exact:true}).last(),options=group.locator(".answer");
    await options.first().waitFor();assert.equal(await options.count(),check.options.length);
    await p.getByText(check.question,{exact:true}).last().waitFor();
    for(const [index,option] of check.options.entries())assert.ok((await options.nth(index).innerText()).includes(option),"answer text mismatch");
    if(invalid&&answered===0){
      await p.keyboard.press("9");await p.keyboard.press("0");assert.equal(await group.locator(".answer.wrong").count(),0);
      assert.equal(await group.locator(".answer:not([disabled])").count(),check.options.length);
    }
    if(wrongFirst&&answered===0){
      const wrong=check.answer===0?1:0;await p.keyboard.press(String(wrong+1));await group.locator(".answer.wrong").waitFor();
      await p.keyboard.press(String(wrong+1));assert.equal(await group.locator(".answer.wrong").count(),1);
    }
    if(keyboard)await p.keyboard.press(String(check.answer+1));else await options.nth(check.answer).click();
    await group.locator(".answer.right").waitFor();
    if(invalid&&answered===0){await p.keyboard.press(String(check.answer+1));assert.equal(await group.locator(".answer.right").count(),1,"repeat correct input changed state");}
    answered++;
  }
  throw Error("Step guard exceeded: "+lesson.id);
}
async function healthy(run){await run.settle();assert.deepEqual(run.errors,[],"page errors");assert.deepEqual(run.tracker.failed,[],"production asset errors");}
function persistenceStats(samples,expected){
  if(!Number.isInteger(expected)||expected<=0||!Array.isArray(samples)||samples.length!==expected||samples.some(v=>typeof v!=="number"||!Number.isFinite(v)||v<0))throw Error("Invalid persistence latency samples");
  const sorted=[...samples].sort((a,b)=>a-b);
  const p95=sorted[Math.ceil(sorted.length*.95)-1];
  return {count:samples.length,p95Ms:p95,maxMs:sorted.at(-1),pass:p95<=20};
}
async function persistenceCycles(run,expected,label){
  const p=run.page, count=50;
  const snapshot=()=>p.evaluate(()=>window.__fdePersistenceSamples.slice());
  const appSnapshot=()=>p.evaluate(()=>window.__fdePersistenceApplication.slice());
  const raw=()=>p.evaluate(key=>localStorage.getItem(key),KEY);
  const expectedRaw=await raw();
  assert.deepEqual(JSON.parse(expectedRaw),expected,label+" initial save");
  const bytes=Buffer.byteLength(expectedRaw,"utf8");
  assert.ok(bytes<=32768,label+" save exceeds 32 KiB");
  const reads=[],writes=[],appReads=[],appWrites=[];
  for(let i=0;i<count;i++){
    await run.reload();
    const samples=await snapshot();
    const loads=samples.filter(x=>x.method==="getItem");
    assert.equal(loads.length,1,label+" actual application load count");
    reads.push(loads[0].ms);
    const actual=(await appSnapshot()).filter(x=>x.operation==="load");
    assert.equal(actual.length,1,label+" application load count");assert.equal(actual[0].ok,true);
    appReads.push(actual[0].ms);
    await heading(p,"FDE Academy");
    assert.equal(await raw(),expectedRaw,label+" exact reload "+(i+1));
    await rank(p,Object.values(expected.levels).reduce((sum,record)=>sum+record.xp,0));
  }
  await click(p,"Settings");
  const themes=p.getByRole("group",{name:"Theme",exact:true});
  let current=expected.settings.theme;
  for(let i=0;i<count;i++){
    const next=current==="light"?"dark":"light";
    const before=(await snapshot()).filter(x=>x.method==="setItem").length;
    const appBefore=(await appSnapshot()).filter(x=>x.operation==="write").length;
    await themes.getByRole("button",{name:next==="light"?"Light":"Dark",exact:false}).click();
    const after=(await snapshot()).filter(x=>x.method==="setItem");
    assert.equal(after.length,before+1,label+" actual UI save count");
    writes.push(after.at(-1).ms);
    const appAfter=(await appSnapshot()).filter(x=>x.operation==="write");
    assert.equal(appAfter.length,appBefore+1,label+" application write count");assert.equal(appAfter.at(-1).ok,true);
    appWrites.push(appAfter.at(-1).ms);
    assert.deepEqual(await save(p),{...expected,settings:{...expected.settings,theme:next}},label+" settings-only save");
    current=next;
  }
  if(current!==expected.settings.theme){
    const name={light:"Light",dark:"Dark",system:"System"}[expected.settings.theme];
    await themes.getByRole("button",{name,exact:false}).click();
  }
  await click(p,"Settings");
  assert.equal(await raw(),expectedRaw,label+" exact restored save");
  const readStats=persistenceStats(reads,count),writeStats=persistenceStats(writes,count);
  assert.ok(readStats.pass&&writeStats.pass,label+" raw storage p95 exceeds 20 ms");
  const appReadStats=persistenceStats(appReads,count),appWriteStats=persistenceStats(appWrites,count);
  assert.ok(appReadStats.pass&&appWriteStats.pass,label+" full application storage p95 exceeds 20 ms");
  await healthy(run);
  return {label,reloadCycles:count,uiSaveCycles:count,saveBytes:bytes,exactRestored:true,readSamplesMs:reads,writeSamplesMs:writes,readStats,writeStats,appReadSamplesMs:appReads,appWriteSamplesMs:appWrites,appReadStats,appWriteStats,scope:"Raw Storage calls plus application read/parse/schema validation and write/schema validation/serialization; excludes UI paint"};
}
async function journey(browser){
  const run=await boot(browser),p=run.page,completed=new Map(),reached=new Set();
  try{
    await onboard(p);await rank(p,0);reached.add("Recruit");
    for(const z of curriculum.zones.slice(1))await p.getByRole("button",{name:new RegExp("^"+z.name+"\\s*Locked$")}).waitFor();
    const first=curriculum.lessons[0];await primary(p).click();await heading(p,first.title);
    await dialog(p).getByRole("button",{name:"Continue",exact:true}).focus();await p.keyboard.press("Escape");await dialog(p).waitFor({state:"hidden"});
    assert.equal(await p.evaluate(()=>document.querySelector("fde-journey").shadowRoot.activeElement?.dataset.levelId),first.id,"focus restoration");
    let checks=0;
    for(const z of curriculum.zones){
      await p.getByRole("button",{name:new RegExp("^"+z.name+"\\s*(Open|Cleared)$")}).click();await heading(p,z.name);
      for(const lesson of z.lessons){
        await primary(p).click();const firstRun=lesson.id===first.id;
        checks+=await play(p,lesson,{wrongFirst:firstRun,invalid:firstRun,keyboard:firstRun});
        completed.set(lesson.id,expectedRecord(lesson,firstRun?1:0));
        const xp=assertProgress(await save(p),completed);await exitLevel(p);await rank(p,xp);reached.add(expectedRank(xp));
        if(firstRun){
          const replay=p.locator('[data-level-id="'+lesson.id+'"]');
          await replay.click();await play(p,lesson);await p.getByText("+10 XP",{exact:false}).waitFor();
          completed.set(lesson.id,expectedRecord(lesson));assertProgress(await save(p),completed);await exitLevel(p);
          for(const wrongFirst of [true,false]){
            await replay.click();await play(p,lesson,{wrongFirst});await p.getByText("No additional XP",{exact:false}).waitFor();
            assertProgress(await save(p),completed);await exitLevel(p);
          }
          await run.reload();await heading(p,z.name);assertProgress(await save(p),completed);
        }
      }
      await p.getByText(z.lessons.length+" of "+z.lessons.length+" levels cleared",{exact:true}).waitFor();
    }
    assert.equal(checks,66);assert.equal(completed.size,37);assert.equal(assertProgress(await save(p),completed),1585);await rank(p,1585);
    assert.deepEqual([...reached],RANKS.map(([name])=>name));
    for(const z of curriculum.zones)await p.getByRole("button",{name:new RegExp("^"+z.name+"\\s*Cleared$")}).waitFor();
    assert.equal(await primary(p).count(),0);await run.reload();await heading(p,"FDE Academy");assertProgress(await save(p),completed);
    const persistence=persistenceMode?await persistenceCycles(run,await save(p),"full-37-level"):undefined;
    await healthy(run);return {levels:37,checks,ranks:[...reached],maximumXp:1585,replays:3,fixtureProgress:false,...(persistence?{persistence}:{})};
  }finally{await run.context.close();}
}
async function storage(browser){
  const run=await boot(browser),p=run.page;
  let persistence;
  try{
    await onboard(p);await primary(p).click();await play(p,curriculum.lessons[0]);await exitLevel(p);
    const previous=await save(p);await run.reload();await heading(p,"FDE Academy");assert.deepEqual(await save(p),previous);
    if(persistenceMode){
      persistence=await persistenceCycles(run,previous,"first-level");
      await p.evaluate(key=>{const legacy=JSON.parse(localStorage.getItem(key));delete legacy.settings.theme;localStorage.setItem(key,JSON.stringify(legacy));},KEY);
      await run.reload();await heading(p,"FDE Academy");await rank(p,35);
      await click(p,"Settings");await p.getByRole("button",{name:"System",exact:false}).click();await click(p,"Settings");
      assert.deepEqual(await save(p),{...previous,settings:{...previous.settings,theme:"system"}},"legacy v1 save compatibility");
    }
    await p.evaluate(key=>localStorage.setItem(key,"{broken"),KEY);await run.reload();await heading(p,"Welcome, future Forward Deployed Engineer");
    assert.equal(await p.evaluate(key=>localStorage.getItem(key+":corrupt"),KEY),"{broken");
    await p.getByText("An unreadable save was backed up. A new journey has started.",{exact:true}).waitFor();
    await onboard(p);assert.deepEqual((await save(p)).levels,{});await healthy(run);
  }finally{await run.context.close();}
  const blocked=await boot(browser,{blocked:true});
  try{
    await blocked.page.getByText("Saved progress could not be read. Progress will not be saved this session. Restore browser storage and reload.",{exact:true}).waitFor();
    await onboard(blocked.page);await primary(blocked.page).click();await play(blocked.page,curriculum.lessons[0]);await exitLevel(blocked.page);await rank(blocked.page,35);
    await blocked.reload();await heading(blocked.page,"Welcome, future Forward Deployed Engineer");await healthy(blocked);
  }finally{await blocked.context.close();}
  const quota=await boot(browser);
  try{
    await quota.page.evaluate(()=>{window.__fdeOriginalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException("Quota","QuotaExceededError");};});
    await onboard(quota.page);await primary(quota.page).click();await play(quota.page,curriculum.lessons[0]);await exitLevel(quota.page);await rank(quota.page,35);
    await quota.page.getByText("Progress could not be saved. Keep this tab open; the next change will retry.",{exact:true}).waitFor();
    await quota.page.evaluate(()=>{Storage.prototype.setItem=window.__fdeOriginalSetItem;});
    await click(quota.page,"Settings");await quota.page.getByRole("button",{name:"Dark",exact:false}).click();await click(quota.page,"Settings");
    await quota.page.locator(".storage-notice").waitFor({state:"hidden"});assert.equal((await save(quota.page)).levels[curriculum.lessons[0].id].xp,35);
    await quota.reload();await heading(quota.page,"FDE Academy");await rank(quota.page,35);await healthy(quota);
  }finally{await quota.context.close();}
  return {reload:true,corruptBackup:true,storageDenied:true,quotaFailure:true,quotaRecovery:true,visibleStorageWarnings:true,...(persistence?{persistence,legacyV1:true}:{})};
}
async function noOverflow(p){
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"document overflow");
  assert.ok(await p.evaluate(()=>{const e=document.querySelector("fde-journey").shadowRoot.querySelector(".level.panel");if(!e)return true;const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1;}),"dialog outside viewport");
}
async function mobile(browser){
  const run=await boot(browser,{viewport:{width:390,height:844},touch:true}),p=run.page;
  try{
    await onboard(p);await noOverflow(p);await primary(p).tap();await noOverflow(p);
    await p.setViewportSize({width:844,height:390});await noOverflow(p);await play(p,curriculum.lessons[0]);await noOverflow(p);await exitLevel(p);
    await p.setViewportSize({width:320,height:568});await noOverflow(p);await primary(p).tap();await noOverflow(p);await play(p,curriculum.lessons[1]);await exitLevel(p);
    await healthy(run);return {viewports:["390x844","844x390","320x568"],touch:true};
  }finally{await run.context.close();}
}
async function accessibility(browser){
  const run=await boot(browser),p=run.page,scans=[],controlContrast=[],keyboardStates=[],motion=[],zoom=[];
  // Explicit computed-color checks cover controls for which axe can return incomplete.
  async function control(selector){
    const locator=p.locator(selector).first();
    await locator.waitFor({state:"visible"});
    const colors=await locator.evaluate(el=>{const s=getComputedStyle(el);return {fg:s.color,bg:s.backgroundColor,image:s.backgroundImage};});
    assert.equal(colors.image,"none",selector+" must use an opaque, verifiable surface");
    const ratio=contrastRatio(colors.fg,colors.bg);
    assert.ok(ratio>=4.5,selector+" contrast "+ratio);
    controlContrast.push({selector,...colors,ratio});
  }
  async function focusInfo(){
    const state=await p.evaluate(()=>{
      const root=document.querySelector("fde-journey").shadowRoot,modal=root.querySelector('[role="dialog"]'),active=root.activeElement;
      const tabs=modal?[...modal.querySelectorAll('button:not([disabled]), [tabindex="0"]')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility==="visible"):[];
      const style=active?getComputedStyle(active):null,rect=active?.getBoundingClientRect();
      let surface=null,opacity=1;
      for(let el=active;el;el=el.parentElement)opacity*=Number(getComputedStyle(el).opacity);
      for(let el=parseFloat(style?.outlineOffset||"0")<0?active:active?.parentElement;el;el=el.parentElement){
        const s=getComputedStyle(el);
        if(s.backgroundImage!=="none")break;
        if(s.backgroundColor!=="transparent"&&!/^rgba\([^)]*,\s*0\)$/.test(s.backgroundColor)){surface=s.backgroundColor;break;}
      }
      return {inside:!!modal?.contains(active),focused:!!active?.matches(":focus"),index:tabs.indexOf(active),count:tabs.length,
        focusVisible:!!active?.matches(":focus-visible"),outline:style?.outlineStyle,outlineWidth:parseFloat(style?.outlineWidth||"0"),
        outlineColor:style?.outlineColor,outlineOffset:style?.outlineOffset,surface,opacity,
        visible:!!rect&&rect.width>0&&rect.height>0&&style?.visibility==="visible"&&style?.display!=="none",
        rect:rect?.toJSON(),tag:active?.tagName,classes:active?.className,theme:document.documentElement.dataset.theme,
        activeLabel:(active?.getAttribute("aria-label")||active?.textContent?.trim()||"").slice(0,120),checkpoint:!!active?.matches(".checkpoint")};
    });
    let outlineContrast=null;
    try{outlineContrast=contrastRatio(state.outlineColor,state.surface);}catch{/* invalid or unknown surface must fail, never assume contrast */}
    return {...state,outlineContrast};
  }
  async function tabCycles(name){
    const close=dialog(p).getByRole("button",{name:"Close level",exact:true});
    await close.focus();
    const initial=await focusInfo();assert.ok(initial.inside&&initial.index===0&&initial.count>=3,name+" initial focus");
    let presses=0,uaHeuristicFalse=0,minOutlineContrast=Infinity;
    for(const reverse of [false,true]){
      for(let cycle=0;cycle<20;cycle++)for(let step=1;step<=initial.count;step++){
        await p.keyboard.press(reverse?"Shift+Tab":"Tab");
        const state=await focusInfo(),expected=(initial.count+(reverse?-step:step))%initial.count;
        const failures=focusRingFailures(state,expected,initial.count);
        assert.deepEqual(failures,[],JSON.stringify({stateName:name,direction:reverse?"reverse":"forward",cycle:cycle+1,step,expected,failures,state}));
        if(!state.focusVisible)uaHeuristicFalse++;
        minOutlineContrast=Math.min(minOutlineContrast,state.outlineContrast);
        presses++;
      }
    }
    keyboardStates.push({name,controls:initial.count,forwardCycles:20,reverseCycles:20,keyPresses:presses,escapes:0,uaHeuristicFalse,minOutlineContrast});
  }
  async function focused(locator){
    await locator.waitFor({state:"visible"});
    assert.ok(await locator.evaluate(el=>el.getRootNode().activeElement===el),"expected focused control");
  }
  async function keyboardOnboard(){
    await focused(p.getByRole("button",{name:"Let's begin",exact:true}));
    await p.keyboard.press("Enter");
    const name=p.getByRole("textbox",{name:"Your name"});await focused(name);
    await p.keyboard.type("Release Tester");await p.keyboard.press("Enter");
    await focused(p.getByRole("group",{name:"Where you are starting from"}).getByRole("button").first());
    await p.keyboard.press("Space");
    await focused(p.getByRole("group",{name:"Target company"}).getByRole("button").first());
    await p.keyboard.press("Enter");await focused(p.getByRole("button",{name:"Open the map",exact:true}));
    await p.keyboard.press("Space");await heading(p,"FDE Academy");await focused(p.locator("#zone-title"));
  }
  async function motionState(name,expected){
    await p.waitForFunction(expected=>document.querySelector("fde-journey").hasAttribute("data-reduced-motion")===expected,expected,{timeout});
    const styles=await p.evaluate(()=>{
      const root=document.querySelector("fde-journey").shadowRoot;
      return {animation:getComputedStyle(root.querySelector(".msg")).animationName,
        avatar:getComputedStyle(root.querySelector(".avatar")).animationName,transition:getComputedStyle(root.querySelector("button")).transitionDuration};
    });
    if(expected){assert.equal(styles.animation,"none");assert.equal(styles.avatar,"none");assert.ok(styles.transition.split(",").every(v=>parseFloat(v)===0));}
    else assert.notEqual(styles.animation,"none","normal motion should remain available");
    motion.push({name,reduced:expected,...styles});
  }
  async function starContrast(name){
    const badge=p.locator(".lvl.cleared .stars").first();
    await badge.waitFor({state:"visible"});
    const data=await badge.evaluate(el=>{
      const button=el.closest("button"),s=getComputedStyle(el),b=getComputedStyle(button);
      return {fg:s.color,bg:b.backgroundColor,shape:el.textContent.trim(),decorative:el.getAttribute("aria-hidden"),label:button.getAttribute("aria-label"),off:getComputedStyle(el.querySelector(".off")).color};
    });
    const ratio=contrastRatio(data.fg,data.bg);assert.ok(ratio>=4.5,name+" star contrast");
    assert.equal(data.decorative,"true");assert.match(data.label,/Cleared with [1-3] of 3 stars/);assert.equal(Number(data.label.match(/Cleared with ([1-3])/)[1]),[...data.shape].filter(s=>s==="★").length);
    assert.match(data.shape,/^★+☆*$/);assert.equal(data.shape.length,3);assert.equal(data.off,data.fg);
    controlContrast.push({selector:".lvl.cleared .stars",state:name,...data,ratio});
    controlContrast.push({selector:".lvl.cleared .stars .off",state:name,fg:data.off,bg:data.bg,ratio:contrastRatio(data.off,data.bg)});
  }
  async function zoomCheck(name){
    // Half the baseline CSS viewport is a reflow proxy, NOT actual browser 200% zoom.
    await p.setViewportSize({width:720,height:450});await noOverflow(p);
    const rects=await p.evaluate(()=>{
      const root=document.querySelector("fde-journey").shadowRoot,modal=root.querySelector(".level"),log=modal?.querySelector(".log");
      const controls=modal?.querySelector(".controls");
      return {logHeight:log?.clientHeight??0,controlsBottom:controls?.getBoundingClientRect().bottom??0,viewportHeight:innerHeight};
    });
    assert.ok(rects.logHeight>0&&rects.controlsBottom<=rects.viewportHeight+1,name+" lesson reflow");
    zoom.push({name,viewport:[720,450],proxyOnly:true,...rects});
    await p.setViewportSize({width:1440,height:900});
  }
  async function scan(name){
    if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:axePath});
    const findings=await p.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))};});
    scans.push({name,...findings});
  }
  try{
    await scan("welcome");await control("button.primary");await motionState("os-reduced-welcome",true);
    await keyboardOnboard();await scan("map-system");
    await control("button.primary");await control(".lvl.open .num");
    await primary(p).focus();await p.keyboard.press("Enter");await heading(p,curriculum.lessons[0].title);
    await scan("lesson-light");await control('button[aria-label="Close level"]');await control(".level button.primary[data-autofocus]");
    await tabCycles("light-intro");await zoomCheck("light-lesson");
    await p.keyboard.press("Escape");await dialog(p).waitFor({state:"hidden"});await focused(p.locator('[data-level-id="'+curriculum.lessons[0].id+'"]'));
    await p.emulateMedia({reducedMotion:"no-preference"});await motionState("os-normal-map",false);
    await click(p,"Settings");
    const reduce=p.getByRole("checkbox",{name:"Reduce motion"});await reduce.focus();await p.keyboard.press("Space");
    await motionState("user-reduced-map",true);await p.keyboard.press("Space");await motionState("user-normal-map",false);
    await p.emulateMedia({reducedMotion:"reduce"});await motionState("os-reduced-map",true);
    await p.getByRole("button",{name:"Dark",exact:false}).click();await click(p,"Settings");
    assert.equal(await p.locator("html").getAttribute("data-theme"),"dark");await scan("map-dark");
    await control("button.primary");await control(".lvl.open .num");
    await primary(p).focus();await p.keyboard.press("Space");await heading(p,curriculum.lessons[0].title);
    await scan("lesson-dark");await control('button[aria-label="Close level"]');await control(".level button.primary[data-autofocus]");
    await tabCycles("dark-intro");await zoomCheck("dark-lesson");
    const first=curriculum.lessons[0],check=first.blocks.find(b=>b.type==="check");
    assert.ok(check,"first lesson must contain a check");
    for(let guard=0;guard<100;guard++){
      const next=dialog(p).getByRole("button",{name:/^(Continue|Finish level)$/});
      if(!await next.isVisible())break;
      await next.focus();await p.keyboard.press(guard%2?"Space":"Enter");
    }
    const group=dialog(p).getByRole("group",{name:"Answers",exact:true}).last(),options=group.locator(".answer");
    await options.first().waitFor();assert.equal(await options.count(),check.options.length);
    assert.ok((await focusInfo()).checkpoint,"question should receive initial focus");
    await p.keyboard.press("Tab");await focused(options.first()); // from the programmatic checkpoint to first answer
    await scan("question-dark");await tabCycles("dark-question");
    const wrong=check.answer===0?1:0;await options.nth(wrong).focus();await p.keyboard.press("Space");
    await group.locator(".answer.wrong").waitFor();assert.ok((await focusInfo()).inside,"focus lost when wrong answer disabled");
    await scan("wrong-answer-dark");await tabCycles("dark-wrong-answer");
    await options.nth(check.answer).focus();await p.keyboard.press("Enter");await group.locator(".answer.right").waitFor();
    await focused(dialog(p).getByRole("button",{name:/^(Continue|Finish level)$/}));
    await scan("correct-answer-dark");await tabCycles("dark-correct-answer");
    const finish=dialog(p).getByRole("button",{name:"Finish level",exact:true});await finish.focus();await p.keyboard.press("Enter");
    await heading(p,"Level cleared!");await scan("completed-dark");await tabCycles("dark-completed");
    const earnedText=await dialog(p).locator(".big-stars .sr").textContent();
    const earnedGlyphs=await dialog(p).locator(".big-stars .stars").textContent();
    assert.equal(earnedText.trim(),[...earnedGlyphs].filter(s=>s==="★").length+" of 3 stars earned");
    // Verify the actual opaque two-stop completion gradient and every reported text/glyph target.
    for(const selector of [".done h3",".big-stars .stars",".big-stars .stars .off",".done > p:nth-child(3)"]){
      const colors=await dialog(p).locator(selector).evaluate(el=>{
        const s=getComputedStyle(el),panel=getComputedStyle(el.closest(".done"));
        return {fg:s.color,image:panel.backgroundImage};
      });
      const stops=colors.image.match(/rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g)||[];
      assert.ok(/^linear-gradient\(/.test(colors.image)&&stops.length===2&&!colors.image.includes("rgba("),selector+" expected opaque two-stop gradient: "+colors.image);
      for(const bg of stops){
        const ratio=contrastRatio(colors.fg,bg);assert.ok(ratio>=4.5,selector+" completion contrast "+ratio);
        controlContrast.push({selector,fg:colors.fg,bg,ratio,image:colors.image});
      }
    }
    await dialog(p).getByRole("button",{name:/Back to map$/}).focus();await p.keyboard.press("Space");
    await dialog(p).waitFor({state:"hidden"});await focused(p.locator('[data-level-id="'+first.id+'"]'));
    await control(".lvl.cleared .num");await starContrast("dark");await scan("map-dark-after-clear");
    // Second real unlocked lesson contains a focusable scrollable table.
    const second=curriculum.lessons[1];await primary(p).focus();await p.keyboard.press("Enter");await heading(p,second.title);
    for(let guard=0;guard<100&&!await dialog(p).locator(".table-wrap").first().isVisible();guard++){
      const next=dialog(p).getByRole("button",{name:/^(Continue|Finish level)$/});
      assert.ok(await next.isVisible(),"table must precede first knowledge check");
      await next.focus();await p.keyboard.press("Enter");
    }
    const table=dialog(p).locator(".table-wrap").first();await table.waitFor();await tabCycles("dark-table");
    // Focusable scroll regions retain native Space behavior, not lesson advancement.
    await table.focus();const beforeTable=await dialog(p).getByRole("progressbar",{name:"Level progress"}).getAttribute("aria-valuenow");
    await p.keyboard.press("Space");
    assert.equal(await dialog(p).getByRole("progressbar",{name:"Level progress"}).getAttribute("aria-valuenow"),beforeTable);
    await p.keyboard.press("Escape");await dialog(p).waitFor({state:"hidden"});await focused(p.locator('[data-level-id="'+second.id+'"]'));
    await click(p,"Settings");await p.getByRole("button",{name:"Light",exact:false}).click();await click(p,"Settings");
    await starContrast("light");await scan("map-light-after-clear");await healthy(run);
    const violations=scans.reduce((n,s)=>n+s.violations.length,0);
    return {scans,controlContrast,keyboardStates,motion,zoom,keyboardOnboarding:true,focusRestoration:true,
      manualScreenReader:"PENDING",actualBrowserZoom200:"PENDING",violations,incomplete:scans.reduce((n,s)=>n+s.incomplete.length,0),pass:violations===0};
  }finally{await run.context.close();}
}
async function native(browser){
  const run=await boot(browser,{fallback:false}),p=run.page;
  try{
    await onboard(p);await primary(p).click();await play(p,curriculum.lessons[0]);await exitLevel(p);await healthy(run);
    return {backend:await p.evaluate(()=>window.__fde?.engine?.backend||"2D fallback"),productionSubdirectory:true};
  }finally{await run.context.close();}
}
async function graphics(browser){
  const run=await boot(browser,{fallback:false}),p=run.page;
  try{
    await onboard(p);await p.waitForFunction(()=>window.__fde?.engine&&window.__fde?.map,{},{timeout});
    const before=await p.evaluate(()=>window.__fde.engine.camera.position.toArray());
    await p.getByRole("button",{name:"Zoom in",exact:true}).click();
    await p.waitForFunction(before=>window.__fde.engine.camera.position.toArray().some((v,i)=>Math.abs(v-before[i])>.1),before,{timeout});
    // Geometry is read only to locate real canvas objects. Do not call app.pick or map.onPick.
    const candidates=(kind,id)=>p.evaluate(({kind,id})=>{
      const {engine,map}=window.__fde,cam=engine.camera,canvas=document.querySelector("#scene");
      map.scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);const r=canvas.getBoundingClientRect(),points=[];
      map.scene.traverse(obj=>{
        const pick=obj.userData.pick;if(!obj.isMesh||!pick||pick.kind!==kind||(kind==="zone"?pick.zoneId:pick.lessonId)!==id)return;
        const pos=obj.getWorldPosition(cam.position.clone()).project(cam);if(pos.z < -1||pos.z>1)return;
        const x=r.left+(pos.x+1)*r.width/2,y=r.top+(1-pos.y)*r.height/2;
        if(x>=0&&x<innerWidth&&y>=0&&y<innerHeight&&document.elementFromPoint(x,y)===canvas)points.push({x,y});
      });return points;
    },{kind,id});
    let picked=false;
    for(const point of await candidates("zone","data")){
      await p.mouse.click(point.x,point.y);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));
      if(await p.getByRole("heading",{name:"Data Center",exact:true}).isVisible()){picked=true;break;}
      if(await dialog(p).isVisible())await p.keyboard.press("Escape");
    }
    assert.ok(picked,"real canvas building pick failed");
    await p.getByRole("button",{name:/^FDE Academy/}).click();await heading(p,"FDE Academy");await p.locator('[data-label="play"]').waitFor({state:"visible"});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    let levelPicked=false;
    for(const point of await candidates("level",curriculum.lessons[0].id)){
      await p.mouse.click(point.x,point.y);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r())));
      if(await dialog(p).isVisible()){await heading(p,curriculum.lessons[0].title);levelPicked=true;break;}
    }
    assert.ok(levelPicked,"real canvas level pick failed");await p.keyboard.press("Escape");await dialog(p).waitFor({state:"hidden"});await healthy(run);
    return {backend:await p.evaluate(()=>window.__fde.engine.backend),realBuildingPick:true,realLevelPick:true,cameraZoom:true};
  }finally{await run.context.close();}
}
const tasks={journey,storage,mobile,accessibility,native,graphics};
  for(const [name,engine] of Object.entries(browsers)){
    const ids=selected.filter(id=>id.startsWith(name+":"));if(!ids.length)continue;
    let browser;
    try{browser=await engine.launch({headless:true,...(name==="chromium"?{args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}:{})});}
    catch(e){for(const id of ids)results.push({id,status:"blocked",error:String(e)});continue;}
    try{
      for(const id of ids){
        const started=Date.now();
        try{const evidence=await tasks[id.split(":")[1]](browser),status=evidence.pass===false?"fail":"pass";results.push({id,status,evidence,browserVersion:browser.version(),elapsedMs:Date.now()-started});console.log(status.toUpperCase(),id);}
        catch(e){results.push({id,status:"fail",error:String(e.stack||e),elapsedMs:Date.now()-started});console.error("FAIL",id,e);}
      }
    }finally{await browser.close();}
  }
  if(assetIntegrityFailed)throw Error("A served asset failed integrity validation");
  provenance=compareProvenance(provenance,cleanRevision(root),await fingerprintDirectory(build.dist));
}catch(error){
  setupErrors.push(String(error.stack||error));
  if(provenance)provenance={...provenance,verified:false};
}finally{
  if(server)await new Promise(resolve=>server.close(()=>resolve()));
  if(build)try{await build.cleanup();}catch(error){setupErrors.push("Cleanup: "+String(error));if(provenance)provenance.verified=false;}
  // Setup failures are explicit blocked evidence, not silent omissions or previous successes.
  for(const id of selected)if(!results.some(r=>r.id===id))results.push({id,status:"blocked",error:setupErrors.join("\n")||"Scenario did not execute"});
  const verdict=releaseVerdict(results,required,provenance);
  const persistenceRequired=required.filter(id=>/:(journey|storage)$/.test(id));
  const persistenceVerdict=persistenceMode?releaseVerdict(results,persistenceRequired,provenance):undefined;
  await publish({...reportBase(),state:"complete",verdict,...(persistenceMode?{persistenceVerdict}: {})});
  console.log(JSON.stringify({runId,verdict,setupErrors,results:results.map(({id,status})=>({id,status}))},null,2));
  // Filtered diagnostics can pass locally, but the full release verdict remains NOT_CERTIFIED.
  const diagnostic=releaseVerdict(results,selected,provenance);
  process.exitCode=setupErrors.length||diagnostic.status!=="PASS"?1:0;
}
