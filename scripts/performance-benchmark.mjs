// Opt-in, headed, local-only benchmark. No production instrumentation or scheduled execution.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,rename,access} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import {resolve,sep,extname,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {totalmem,arch,platform} from 'node:os';
import {performance} from 'node:perf_hooks';
import {freshBuild,cleanRevision,fingerprintDirectory,compareProvenance,verifyAsset} from './release-provenance.mjs';
import {manifest,expectedRecord,releaseVerdict} from './release-regression-model.mjs';
import {observeAssets,waitForAssets} from './release-ui-checks.mjs';
import {PLAN,BUDGETS,describe,frameStats,processGroup,evaluateBudgets,compareMetrics,sameCohort} from './performance-model.mjs';
import {PROTOCOL,environmentFailures,selectCohorts,targetLesson,measurementStatus,runStep} from './performance-reliability.mjs';
import {runHiddenPause,assertHiddenPauseEvidence,canTryTabAlternative} from './performance-visibility.mjs';
import {runNativeApplication,assertNativeRun,NATIVE_METHOD} from './native-application.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url)),DIR=resolve(ROOT,'test-results/l3'),KEY='fde-arena:journey',PREFIX='/fde-nexus-arena/';
const CERT='b9d9ca7836fac9ba4426ed1a3f39408fdf05806f',CERT_FP='8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a';
const REQUIRED=['chromium','firefox','webkit'].flatMap(b=>['journey','storage','mobile','accessibility','native','graphics'].filter(c=>c!=='graphics'||b==='chromium').map(c=>b+':'+c));
const runId=randomUUID(),timeout=30000,require=createRequire(import.meta.url),sleep=ms=>new Promise(r=>setTimeout(r,Math.max(0,ms)));
const diagnosticRequested=process.argv.slice(2).some(arg=>arg==='--diagnostic'||arg.startsWith('--diagnostic='));
const latestName=diagnosticRequested?'diagnostic-report.json':'report.json';
const report={schemaVersion:1,protocol:PROTOCOL,workloadPreflight:[],environmentChecks:[],runId,startedAt:new Date().toISOString(),state:'RUNNING',measurementStatus:'INCOMPLETE',acceptance:'NOT_EVALUATED',plan:PLAN,budgets:BUDGETS,cohorts:[],errors:[],provenance:null,manual:{visualRecheck:'PENDING (L3.1.2)',memoryPressureReview:'PENDING',physicalMobile:'NOT_MEASURED',gpuMemory:'UNAVAILABLE',heap:'UNAVAILABLE',devToolsTrace:'NOT_CAPTURED'}};
let build,server,baseUrl,assetFailed=false,browserType,activeServer,interrupted=false;
await mkdir(DIR,{recursive:true});
async function publish(){
  const body=JSON.stringify(report,null,2)+'\n';
  for(const name of [runId+'.json',latestName]){const dest=resolve(DIR,name),tmp=dest+'.'+runId+'.tmp';await writeFile(tmp,body);await rename(tmp,dest);}
}
await publish();
function checkInterrupted(){if(interrupted)throw Error('Interrupted by operator');}
const interrupt=()=>{interrupted=true;void activeServer?.close().catch(()=>{});};
process.on('SIGINT',interrupt);process.on('SIGTERM',interrupt);
const command=(name,args)=>{try{return execFileSync(name,args,{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore']}).trim();}catch{return null;}};
const sysctl=name=>command('sysctl',['-n',name]);
function conditions(){
  const battery=command('pmset',['-g','batt']),live=command('pmset',['-g','live']);
  return {power:battery?.includes("'AC Power'")?'AC':battery?.includes("'Battery Power'")?'BATTERY':null,lowPower:live?.match(/lowpowermode\s+([01])/i)?.[1]==='0'?'off':live?.match(/lowpowermode\s+1/i)?'on':null,swap:sysctl('vm.swapusage'),thermal:command('pmset',['-g','therm']),memoryPressure:command('memory_pressure',['-Q'])};
}
function parseArgs(args){
  const options={browser:'chromium',dpr:2,refreshHz:null,mode:'baseline',confirmed:false,install:false,compare:null,certification:null,diagnostic:null};
  const seen=new Set();
  for(const arg of args){
    const [key,...parts]=arg.split('='),value=parts.join('=');
    assert.ok(!seen.has(key),'Duplicate option '+key);seen.add(key);
    if(key==='--install-browser'&&!parts.length)options.install=true;
    else if(key==='--conditions-confirmed'&&!parts.length)options.confirmed=true;
    else if(key==='--browser'&&['chromium','firefox','webkit'].includes(value))options.browser=value;
    else if(key==='--dpr'&&[1,2].includes(Number(value)))options.dpr=Number(value);
    else if(key==='--refresh-hz'&&Number(value)>=30&&Number(value)<=240)options.refreshHz=Number(value);
    else if(key==='--mode'&&['baseline','candidate'].includes(value))options.mode=value;
    else if(key==='--diagnostic')options.diagnostic=value||'native-desktop';
    else if(key==='--compare'&&value)options.compare=resolve(value);
    else if(key==='--certification'&&value)options.certification=resolve(value);
    else throw Error('Unknown/invalid option '+key);
  }
  if(options.diagnostic)assert.equal(options.mode,'baseline','Diagnostic is separate from candidate acceptance');
  if(options.mode==='candidate')assert.ok(options.compare&&options.certification,'Candidate requires --compare and --certification');
  else assert.ok(!options.compare&&!options.certification,'Baseline uses archived certification; candidate-only options supplied');
  return options;
}
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
function checkCertification(r,proof,exact){
  assert.equal(r.state,'complete');assert.deepEqual(r.required,REQUIRED);assert.deepEqual(r.selected,REQUIRED);
  assert.deepEqual(r.setupErrors,[]);assert.equal(r.tooling.playwright,'1.58.2');assert.equal(r.tooling.axeCore,'4.10.3');
  assert.equal(releaseVerdict(r.results,REQUIRED,r.provenance).status,'PASS');assert.equal(r.verdict.status,'PASS');
  assert.equal(r.provenance.fingerprint,proof.fingerprint);assert.equal(r.provenance.lockHash,proof.lockHash);
  assert.equal(sha256(JSON.stringify(r.provenance.files)),proof.fingerprint);
  if(exact){assert.equal(r.provenance.commit,proof.commit);assert.equal(r.provenance.tree,proof.tree);}
  for(const b of ['chromium','firefox','webkit']){
    const e=r.results.find(x=>x.id===b+':accessibility').evidence;
    assert.deepEqual(e.scans.map(s=>s.name),['welcome','map-system','lesson-light','map-dark','lesson-dark','question-dark','wrong-answer-dark','correct-answer-dark','completed-dark','map-dark-after-clear','map-light-after-clear']);
    assert.ok(e.scans.every(s=>Array.isArray(s.violations)&&s.violations.length===0));assert.equal(e.violations,0);
    assert.deepEqual(e.keyboardStates.map(s=>s.name),['light-intro','dark-intro','dark-question','dark-wrong-answer','dark-correct-answer','dark-completed','dark-table']);
    assert.ok(e.keyboardStates.every(s=>s.forwardCycles===20&&s.reverseCycles===20&&s.escapes===0&&Number.isInteger(s.controls)&&s.controls>0&&s.keyPresses===40*s.controls&&s.minOutlineContrast>=3));
    assert.ok(e.controlContrast.length>=22&&e.controlContrast.every(c=>Number.isFinite(c.ratio)&&c.ratio>=4.5));
    assert.equal(e.keyboardOnboarding,true);assert.equal(e.focusRestoration,true);
  }
  return {runId:r.runId,commit:r.provenance.commit,tree:r.provenance.tree,fingerprint:r.provenance.fingerprint};
}
function verifyEnvironment(opts,phase){
  const observed=conditions(),errors=environmentFailures(opts,observed);
  report.environmentChecks.push({phase,at:new Date().toISOString(),...observed,errors});
  if(errors.length)throw Error('Environment '+phase+': '+errors.join('; '));
  return observed;
}
const readJSON=async path=>JSON.parse(await readFile(path,'utf8'));
const button=(p,name)=>p.getByRole('button',{name,exact:true}),heading=(p,name)=>p.getByRole('heading',{name,exact:true}),dialog=p=>p.getByRole('dialog'),primary=p=>p.getByRole('button',{name:/^Play level \d+:/});
const save=p=>p.evaluate(key=>localStorage.getItem(key),KEY);
async function uiState(p){
  return p.evaluate(()=>{
    const root=document.querySelector('fde-journey')?.shadowRoot;
    const visible=el=>!!el&&el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).display!=='none';
    const modal=root?.querySelector('[role="dialog"]'),hud=root?.querySelector('.hud');
    const levelRows=[...root?.querySelectorAll('button[data-level-id]')??[]];
    const buttons=[...root?.querySelectorAll('button')??[]].filter(visible).map(el=>({name:(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,140),disabled:el.disabled}));
    return {hidden:document.hidden,dialog:visible(modal),screen:window.__fde?.app?.screen??(visible(modal)?'level':visible(hud)?'map':'welcome'),
      zone:root?.querySelector('#zone-title')?.textContent?.trim()??null,
      selectedZone:root?.querySelector('.zone-tab[aria-current="true"]')?.textContent?.trim()??null,
      dialogTitle:modal?.querySelector('#level-title')?.textContent?.trim()??null,
      levels:levelRows.map(el=>({id:el.dataset.levelId,open:el.classList.contains('open'),disabled:el.disabled,visible:visible(el)})),
      buttons,backend:window.__fde?.engine?.backend??'fallback',camera:window.__fde?.engine?.camera?.position.toArray()??null};
  });
}
const step=(s,name,action)=>runStep(s.cohort.actions,name,action,()=>uiState(s.page));
async function ensureLesson(s){
  const p=s.page,state=await uiState(p);
  if(state.hidden||state.dialog||state.screen!=='map')throw Error('Expected foreground map, refusing to dismiss unexpected modal');
  if(state.zone!=='FDE Academy'){
    s.cohort.navigationCorrections.push({at:new Date().toISOString(),before:state});
    await step(s,'restore academy via navigation',async()=>{
      await p.getByRole('navigation',{name:'Campus buildings'}).getByRole('button',{name:/^FDE Academy/}).click({timeout:5000});
      await heading(p,'FDE Academy').waitFor({state:'visible',timeout:5000});
    });
  }
  const id=targetLesson(await uiState(p),s.target.id);
  // Escape-free exact attribute selector; IDs from the verified curriculum are restricted.
  assert.match(id,/^[a-zA-Z0-9_-]+$/);
  const row=p.locator('button.lvl.open[data-level-id="'+id+'"]');
  assert.equal(await row.count(),1,'Expected one exact unlocked row');assert.ok(await row.isEnabled());
  return row;
}
async function verifyOpened(s){
  await dialog(s.page).waitFor({state:'visible',timeout:5000});
  await heading(s.page,s.target.title).waitFor({state:'visible',timeout:5000});
  assert.equal((await uiState(s.page)).dialogTitle,s.target.title,'Wrong lesson opened');
}
function denyGraphics(){
  Object.defineProperty(navigator,'gpu',{configurable:true,value:undefined});
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,...args){return ['webgpu','webgl2','webgl','experimental-webgl'].includes(type)?null:original.call(this,type,...args);};
}
async function closeSession(s){
  if(!s)return;
  try{await s.context?.close();}finally{try{await s.browser?.close();}finally{await s.server?.close();if(activeServer===s.server)activeServer=null;}}
}
async function openSession(config,cohort,opts){
  checkInterrupted();
  const s={errors:[],external:[],fallbackSeen:false,config,cohort,browserName:opts.browser};
  try{
    // launchServer exposes the dedicated browser's actual root process, not a guessed process name.
    s.server=await browserType.launchServer({headless:false,host:'127.0.0.1',...(opts.browser==='chromium'?{ignoreDefaultArgs:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']}: {})});
    activeServer=s.server;s.pid=s.server.process().pid;assert.ok(Number.isInteger(s.pid)&&s.pid>0,'Browser process unavailable');
    s.browser=await browserType.connect(s.server.wsEndpoint());
    s.context=await s.browser.newContext({viewport:{width:config.viewport[0],height:config.viewport[1]},deviceScaleFactor:opts.dpr,hasTouch:config.touch,colorScheme:'light',reducedMotion:'no-preference'});
    // All requests restricted to loopback; HTTP cache is disabled for both cold and warm cohorts.
    await s.context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(baseUrl))return route.continue();s.external.push(url.split('?')[0]);return route.abort();});
    s.page=await s.context.newPage();s.page.setDefaultTimeout(timeout);
    s.page.on('pageerror',error=>s.errors.push(error.message));s.page.on('crash',()=>s.errors.push('PAGE_CRASH'));
    s.page.on('console',m=>{if(m.text().includes('3D campus unavailable'))s.fallbackSeen=true;});
    s.tracker=observeAssets(s.page,baseUrl);if(config.fallback)await s.page.addInitScript(denyGraphics);
    return s;
  }catch(error){await closeSession(s).catch(()=>{});throw error;}
}
function psSample(s,phase){
  const out=command('ps',['-axo','pid=,ppid=,rss=,%cpu=']);
  if(out===null)throw Error('ps unavailable');
  const g=processGroup(out,s.pid);assert.ok(g.rssKiB>0,'Invalid RSS sample');
  return {phase,at:new Date().toISOString(),...g};
}
function startSampler(s,phase){
  const samples=[],errors=[];const take=()=>{try{samples.push(psSample(s,phase));}catch(e){errors.push(String(e.message));}};
  take();const timer=setInterval(take,5000);
  return ()=>{clearInterval(timer);take();s.cohort.processSamples.push(...samples);if(errors.length){s.cohort.processErrors.push(...errors);throw Error('Process group sampling incomplete');}return samples;};
}
async function healthy(s){
  checkInterrupted();await waitForAssets(s.tracker,timeout);assert.deepEqual(s.errors,[],'Page errors/crash');assert.deepEqual(s.external,[],'External request blocked');assert.deepEqual(s.tracker.failed,[],'Local asset errors');assert.ok(!assetFailed,'Asset integrity failed');
}
async function rendererReady(s){
  const until=performance.now()+timeout,p=s.page;
  while(!s.fallbackSeen&&!await p.evaluate(()=>!!window.__fde?.engine&&!!window.__fde?.map)){checkInterrupted();if(performance.now()>until)throw Error('Renderer did not settle');await sleep(50);}
  const actual=await p.evaluate(()=>({backend:window.__fde?.engine?.backend??'fallback',viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,hidden:document.hidden}));
  assert.deepEqual(actual.viewport,s.config.viewport);assert.equal(actual.hidden,false);
  if(s.config.fallback){assert.equal(actual.backend,'fallback');assert.ok(s.fallbackSeen);assert.equal(await p.locator('body').getAttribute('data-rendering'),'fallback');assert.equal(await p.locator('#scene').isVisible(),false);}
  else{assert.ok(['WebGPU','WebGL 2'].includes(actual.backend),'Native backend unavailable; do not substitute fallback');assert.equal(await p.locator('#scene').isVisible(),true);}
  return {...actual,rendererObservedMs:await p.evaluate(()=>performance.now())};
}
async function mapReady(s){
  await heading(s.page,'FDE Academy').waitFor({state:'visible'});await primary(s.page).waitFor({state:'visible'});
  assert.ok(await primary(s.page).isEnabled());const render=await rendererReady(s);await healthy(s);
  await s.page.evaluate(()=>{window.__fdeBenchmarkMapPaint=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__fdeBenchmarkMapPaint=true;}));});
  await s.page.waitForFunction(()=>window.__fdeBenchmarkMapPaint===true&&!document.hidden,null,{polling:100,timeout:5000});return render;
}
async function cold(s,opts){
  const p=s.page,stop=startSampler(s,'cold');
  try{
    assert.equal((await p.goto(baseUrl+'?debug',{waitUntil:'domcontentloaded'})).status(),200);
    await button(p,"Let's begin").waitFor({state:'visible'});assert.ok(await button(p,"Let's begin").isEnabled());
    const welcomeMs=await p.evaluate(()=>performance.now());const pendingRenderer=rendererReady(s);pendingRenderer.catch(()=>{});
    await button(p,"Let's begin").click();await p.getByRole('textbox',{name:'Your name'}).fill('Benchmark Tester');await button(p,'Continue').click();
    await p.getByRole('button',{name:/^2–5 years/}).click();await button(p,'Not decided yet').click();
    const t=performance.now();await button(p,'Open the map').click();const render=await mapReady(s),observed=await pendingRenderer;
    assert.equal(render.backend,observed.backend);assert.equal(render.dpr,opts.dpr);
    const key={...report.environment.cohortBase,browser:opts.browser,browserVersion:s.browser.version(),backend:render.backend,viewport:render.viewport,dpr:render.dpr,protocol:PROTOCOL};
    if(s.cohort.key)assert.deepEqual(key,s.cohort.key,'Cohort changed within run');else s.cohort.key=key;
    return {welcomeMs,mapMs:performance.now()-t,rendererObservedMs:observed.rendererObservedMs,resources:await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname,durationMs:e.duration,transferBytes:e.transferSize,decodedBytes:e.decodedBodySize})))};
  }finally{stop();}
}
async function finishFirst(s,lesson){
  const p=s.page;await primary(p).click();await heading(p,lesson.title).waitFor();
  const checks=lesson.blocks.filter(b=>b.type==='check');let answered=0;
  for(let i=0;i<100;i++){
    if(await heading(p,'Level cleared!').isVisible()){assert.equal(answered,checks.length);await dialog(p).getByRole('button',{name:/Back to map$/}).click();await dialog(p).waitFor({state:'hidden'});const record=JSON.parse(await save(p));assert.equal(record.version,1);assert.deepEqual(Object.keys(record.levels),[lesson.id]);assert.deepEqual(record.levels[lesson.id],expectedRecord(lesson));return;}
    const next=dialog(p).getByRole('button',{name:/^(Continue|Finish level)$/});if(await next.isVisible()){await next.click();continue;}
    const check=checks[answered++];assert.ok(check);const group=dialog(p).getByRole('group',{name:'Answers',exact:true}).last(),options=group.locator('.answer');await options.first().waitFor();assert.equal(await options.count(),check.options.length);
    await p.getByText(check.question,{exact:true}).last().waitFor();
    for(const [index,option] of check.options.entries())assert.ok((await options.nth(index).innerText()).includes(option),'Answer text mismatch');
    await options.nth(check.answer).click();await group.locator('.answer.right').waitFor();
  }
  throw Error('First lesson step limit');
}
async function warm(s,expected){
  const stop=startSampler(s,'warm');
  try{
    assert.equal(await save(s.page),expected);s.fallbackSeen=false;const start=performance.now();
    assert.equal((await s.page.reload({waitUntil:'domcontentloaded'})).status(),200);const render=await mapReady(s);
    assert.equal(render.backend,s.cohort.key.backend);assert.equal(render.dpr,s.cohort.key.dpr);assert.equal(await save(s.page),expected,'Saved journey changed on reload');
    return {mapMs:performance.now()-start,saveBytes:Buffer.byteLength(expected),exactSave:true};
  }finally{stop();}
}
async function frameWindow(s,work,duration=PLAN.frameMs,cycleCount=6){
  const p=s.page;await p.evaluate(duration=>{
    const state={done:false,intervals:[],invalid:null,started:performance.now(),elapsedMs:null};window.__fdeBenchmarkFrames=state;
    let raf,timer,last=null;
    const finish=reason=>{if(state.done)return;state.done=true;state.invalid=reason;state.elapsedMs=performance.now()-state.started;cancelAnimationFrame(raf);clearTimeout(timer);document.removeEventListener('visibilitychange',hidden);};
    window.__fdeBenchmarkStop=()=>finish('Aborted workload');
    const hidden=()=>{if(document.hidden)finish('Hidden during frame sample');};document.addEventListener('visibilitychange',hidden);
    if(document.hidden){finish('Hidden at start');return;}
    timer=setTimeout(()=>finish('Frame timeout'),duration+5000);
    function frame(t){if(last!==null)state.intervals.push(t-last);last=t;if(performance.now()-state.started>=duration)finish(null);else raf=requestAnimationFrame(frame);}
    raf=requestAnimationFrame(frame);
  },duration);
  const start=performance.now(),latency=[];let completed=0;
  try{
    if(work)for(let cycle=0;cycle<cycleCount;cycle++){
      await sleep(start+cycle*5000-performance.now());checkInterrupted();
      assert.ok(performance.now()-start<duration,'Interaction cadence missed window');
      await work(latency);completed++;assert.ok(performance.now()<=start+(cycle+1)*5000+250,'Interaction cadence overrun');
    }
    await p.waitForFunction(()=>window.__fdeBenchmarkFrames?.done,null,{polling:100,timeout:duration+6000});
    const raw=await p.evaluate(()=>window.__fdeBenchmarkFrames);
    assert.equal(raw.invalid,null);assert.ok(raw.elapsedMs>=duration&&raw.elapsedMs<=duration+5000);assert.equal(await p.evaluate(()=>document.hidden),false);
    return {elapsedMs:raw.elapsedMs,intervalsMs:raw.intervals,stats:frameStats(raw.intervals),clickLatencyMs:latency,cycles:completed};
  }catch(error){
    const partial={error:String(error.message),duration,completedCycles:completed,clickLatencyMs:latency};
    try{partial.frames=await p.evaluate(()=>{window.__fdeBenchmarkStop?.();return window.__fdeBenchmarkFrames??null;});}catch(e){partial.observationError=String(e.message);}
    s.cohort.failedWindows.push(partial);throw error;
  }
}
async function clickPaint(p,locator){
  await p.evaluate(()=>{window.__fdeBenchmarkClick=null;document.addEventListener('click',e=>{if(!e.isTrusted)return;const t=performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__fdeBenchmarkClick=performance.now()-t;}));},{capture:true,once:true});});
  await locator.click({timeout:5000});await p.waitForFunction(()=>Number.isFinite(window.__fdeBenchmarkClick),null,{polling:50,timeout:5000});
  return p.evaluate(()=>window.__fdeBenchmarkClick);
}
async function cycleMap(s,latency=[]){
  const p=s.page;
  await step(s,'check academy and target before interaction',()=>ensureLesson(s));
  const measured=async(name,locator)=>step(s,name,async()=>{latency.push(await clickPaint(p,locator));});
  if(!s.config.fallback){
    const before=await p.evaluate(()=>window.__fde.engine.camera.position.toArray());
    await measured('zoom in',button(p,'Zoom in'));
    await step(s,'verify camera movement',()=>p.waitForFunction(before=>window.__fde.engine.camera.position.toArray().some((v,i)=>Math.abs(v-before[i])>.05),before,{timeout:5000}));
    for(const name of ['Zoom out','Move up','Show the whole campus'])await measured(name,button(p,name));
  }else{
    const nav=p.getByRole('navigation',{name:'Campus buildings'});
    await measured('select data center',nav.getByRole('button',{name:/^Data Center/}));await heading(p,'Data Center').waitFor({timeout:5000});
    await measured('select academy',nav.getByRole('button',{name:/^FDE Academy/}));await heading(p,'FDE Academy').waitFor({timeout:5000});
  }
  const row=await step(s,'resolve exact unlocked lesson after camera/navigation',()=>ensureLesson(s));
  await measured('open exact lesson '+s.target.id,row);await step(s,'verify exact lesson dialog',()=>verifyOpened(s));
  await measured('close exact lesson',dialog(p).getByRole('button',{name:'Close level',exact:true}));
  await step(s,'verify map and same unlocked lesson after close',async()=>{await dialog(p).waitFor({state:'hidden',timeout:5000});await ensureLesson(s);});
  return latency;
}
async function sampleFrames(s,phase,work){
  await sleep(PLAN.warmupMs);const stop=startSampler(s,phase);
  try{return await frameWindow(s,work);}finally{stop();}
}
async function engineState(p){
  return p.evaluate(()=>({hidden:document.hidden,running:window.__fde?.engine?.running,elapsed:window.__fde?.engine?.elapsed,screen:window.__fde?.app?.screen}));
}
async function waitRunning(p,expected){await p.waitForFunction(expected=>window.__fde?.engine?.running===expected,expected,{polling:100,timeout:5000});}
// Real native visibility only. Bound individual browser/CDP calls on the host clock.
async function bounded(label,action,ms=5000){
  let timer;try{return await Promise.race([Promise.resolve().then(action),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' timed out')),ms);})]);}
  finally{clearTimeout(timer);}
}
function visibilityAdapter(s,method,journal){
  const p=s.page;let cdp,windowInfo,targetInfo,otherTarget,otherPage,monitor=false,windowChanged=false;
  const commands=journal.commands=[];
  const call=async(name,params={})=>{
    const entry={name,params,at:new Date().toISOString()};commands.push(entry);
    try{const response=await bounded(name,()=>cdp.send(name,params));entry.response=response;return response;}
    catch(e){entry.error=String(e.message);throw e;}
  };
  const pageCall=(name,fn)=>bounded(name,fn);
  async function attach(){
    if(s.browserName!=='chromium')return;
    cdp=await pageCall('open Chromium CDP session',()=>s.context.newCDPSession(p));
    targetInfo=(await call('Target.getTargetInfo')).targetInfo;
    assert.ok(targetInfo?.targetId&&targetInfo?.browserContextId,'Dedicated target/context unavailable');
    windowInfo=await call('Browser.getWindowForTarget',{targetId:targetInfo.targetId});
    assert.ok(Number.isInteger(windowInfo.windowId)&&['normal','maximized','fullscreen'].includes(windowInfo.bounds?.windowState),'Unsupported initial browser window state');
  }
  async function windowState(expected,label){
    const until=performance.now()+5000;
    while(true){
      const response=await call('Browser.getWindowBounds',{windowId:windowInfo.windowId});
      if(response.bounds?.windowState===expected)return;
      if(performance.now()>=until)throw Error(label+': expected window state '+expected);
      await sleep(100);
    }
  }
  return {method,
    observe:()=>pageCall('read actual document visibility and engine state',()=>p.evaluate(()=>{
      if(!window.__fdeBenchmarkVisibility)throw Error('Visibility observation missing');
      return {hidden:document.hidden,visibilityState:document.visibilityState,running:window.__fde?.engine?.running,elapsed:window.__fde?.engine?.elapsed,screen:window.__fde?.app?.screen,events:window.__fdeBenchmarkVisibility.events};
    })),
    async initialize(){
      await pageCall('install read-only visibility listener',()=>p.evaluate(()=>{
        if(window.__fdeBenchmarkVisibility)throw Error('Visibility listener already installed');
        const events=[],listener=e=>events.push({hidden:document.hidden,visibilityState:document.visibilityState,trusted:e.isTrusted,atMs:performance.now()});
        document.addEventListener('visibilitychange',listener);
        window.__fdeBenchmarkVisibility={events,listener};
      }));monitor=true;
      // Discovery errors are part of setup evidence, never a synthetic substitute.
      await attach();
    },
    async hide(){
      if(method==='chromium-window-minimize'){
        windowChanged=true;await call('Browser.setWindowBounds',{windowId:windowInfo.windowId,bounds:{windowState:'minimized'}});
        await windowState('minimized','minimize');
      }else if(s.browserName==='chromium'){
        otherTarget=(await call('Target.createTarget',{url:'about:blank',browserContextId:targetInfo.browserContextId,newWindow:false,background:false})).targetId;
        assert.ok(otherTarget&&otherTarget!==targetInfo.targetId,'Alternate tab not created');
        const otherWindow=await call('Browser.getWindowForTarget',{targetId:otherTarget});
        assert.equal(otherWindow.windowId,windowInfo.windowId,'Alternate target is not in the same native window');
        await call('Target.activateTarget',{targetId:otherTarget});
      }else{
        otherPage=await pageCall('open alternate browser tab',()=>s.context.newPage());await pageCall('activate alternate browser tab',()=>otherPage.bringToFront());
      }
    },
    async restore(){
      if(windowChanged){
        await call('Browser.setWindowBounds',{windowId:windowInfo.windowId,bounds:{windowState:'normal'}});
        await windowState('normal','restore normal');
        const original=windowInfo.bounds.windowState;
        if(original!=='normal'){await call('Browser.setWindowBounds',{windowId:windowInfo.windowId,bounds:{windowState:original}});await windowState(original,'restore original');}
        windowChanged=false;
      }
      if(otherTarget){const response=await call('Target.closeTarget',{targetId:otherTarget});assert.equal(response.success,true,'Alternate tab closure failed');otherTarget=null;}
      if(otherPage){await pageCall('close alternate tab',()=>otherPage.close());otherPage=null;}
      if(cdp&&targetInfo)await call('Target.activateTarget',{targetId:targetInfo.targetId});
      await pageCall('restore original page',()=>p.bringToFront());
    },
    async dispose(){
      const errors=[];
      if(windowChanged||otherTarget||otherPage)errors.push('Native window/tab cleanup incomplete');
      if(monitor)try{await pageCall('remove visibility listener',()=>p.evaluate(()=>{const monitor=window.__fdeBenchmarkVisibility;if(monitor){document.removeEventListener('visibilitychange',monitor.listener);delete window.__fdeBenchmarkVisibility;}}));monitor=false;}catch(e){errors.push(e.message);}
      if(cdp)try{await pageCall('detach CDP session',()=>cdp.detach());}catch(e){errors.push(e.message);}
      if(errors.length)throw Error(errors.join('; '));
    },
    startSamples:()=>startSampler(s,'hidden')
  };
}
async function hiddenPause(s,duration){
  const methods=s.browserName==='chromium'?['chromium-window-minimize','tab-switch']:['tab-switch'];
  for(const method of methods){
    const journal={method,durationMs:duration,startedAt:new Date().toISOString(),status:'RUNNING'};
    s.cohort.visibilityAttempts.push(journal);const adapter=visibilityAdapter(s,method,journal);
    try{
      try{await adapter.initialize();}catch(error){
        journal.status='FAIL';journal.failure={stage:'VISIBILITY_SETUP',error:String(error.message)};
        try{await adapter.dispose();}catch(e){journal.cleanupErrors=[e.message];}
        throw Error('VISIBILITY_SETUP: '+error.message);
      }
      const record=await runHiddenPause(adapter,journal,duration,{check:checkInterrupted});
      journal.finishedAt=new Date().toISOString();
      assert.equal(await s.page.evaluate(()=>document.hidden),false);
      assert.deepEqual(await s.page.evaluate(()=>[innerWidth,innerHeight]),s.config.viewport,'Viewport changed during visibility transition');
      return record;
    }catch(error){
      journal.finishedAt=new Date().toISOString();
      if(journal.status==='PASS'){journal.status='FAIL';journal.failure={stage:'EVIDENCE_VALIDATION',error:String(error.message)};}
      await publish();
      if(method==='chromium-window-minimize'&&canTryTabAlternative(journal)&&!interrupted){
        console.warn('  Native minimize did not establish visibility; trying verified same-window tab switch.');continue;
      }
      throw error;
    }
  }
  throw Error('VISIBILITY_SETUP: no native visibility method established');
}
async function pauseWindow(s,kind,duration=PLAN.frameMs){
  if(kind==='hidden')return hiddenPause(s,duration);
  const p=s.page;let stop;await waitRunning(p,true);
  try{
    await step(s,'pause: open exact lesson',async()=>{const row=await ensureLesson(s);await row.click({timeout:5000});await verifyOpened(s);});
    await waitRunning(p,false);const before=await engineState(p);stop=startSampler(s,kind);await sleep(duration);checkInterrupted();
    const after=await engineState(p);assert.equal(before.running,false);assert.equal(after.running,false);assert.ok(Number.isFinite(before.elapsed));assert.equal(after.elapsed,before.elapsed,'Renderer elapsed advanced while paused');
    assert.equal(before.hidden,false);assert.equal(after.hidden,false);const finish=stop;stop=null;const processSamples=finish();
    await dialog(p).getByRole('button',{name:'Close level',exact:true}).click();await dialog(p).waitFor({state:'hidden'});
    await waitRunning(p,true);await p.waitForFunction(elapsed=>window.__fde.engine.elapsed>elapsed,before.elapsed,{timeout:5000});
    return {kind,before,after,resumed:await engineState(p),processSamples};
  }finally{if(stop)stop();}
}
async function soak(s,expected,opts){
  await sleep(PLAN.warmupMs);const initial=psSample(s,'soak-initial'),observations=[{minute:0,...conditions(),rss:initial}],cycles=[],stop=startSampler(s,'soak');
  const start=performance.now();
  try{
    for(let i=0;i<PLAN.soakCycles;i++){
      checkInterrupted();await sleep(start+i*30000-performance.now());const t=performance.now(),clickLatencyMs=[];
      try{await cycleMap(s,clickLatencyMs);assert.equal(await save(s.page),expected,'Soak changed progression');}
      catch(error){s.cohort.failedSoakCycle={index:i+1,startedMs:t-start,elapsedMs:performance.now()-t,clickLatencyMs,error:String(error.message)};throw error;}
      cycles.push({index:i+1,startedMs:t-start,elapsedMs:performance.now()-t,clickLatencyMs});s.cohort.soakProgress={cycles:[...cycles],observations:[...observations]};
      assert.ok(performance.now()<=start+(i+1)*30000,'Soak cadence overrun');
      if(i%2===1){await sleep(start+(i+1)*30000-performance.now());observations.push({minute:(i+1)/2,...verifyEnvironment(opts,'soak minute '+(i+1)/2),rss:psSample(s,'soak-minute')});s.cohort.soakProgress={cycles:[...cycles],observations:[...observations]};await publish();}
    }
    await sleep(start+PLAN.soakMs-performance.now());await sleep(PLAN.settleMs);const settled=psSample(s,'soak-settled');
    return {initial,settled,cycles,observations,growthKiB:Math.max(0,settled.rssKiB-initial.rssKiB),signedGrowthKiB:settled.rssKiB-initial.rssKiB};
  }finally{s.cohort.soakProgress={cycles:[...cycles],observations:[...observations]};stop();}
}
function frameAggregate(records){
  if(!records.length)return null;
  const runs=records.map(r=>frameStats(r.intervalsMs));
  return {runs,medianAndWorst:Object.fromEntries(['p50Ms','p95Ms','fpsProxy','over50Percent'].map(name=>[name,{...describe(runs.map(x=>x[name])),worst:name==='fpsProxy'?Math.min(...runs.map(x=>x[name])):Math.max(...runs.map(x=>x[name]))}]))};
}
function nativeParams(c,fingerprint,count,duration){
  return {count,duration,fingerprint,viewport:c.key.viewport,dpr:c.key.dpr,backend:c.key.backend,browserVersion:c.key.browserVersion,saveHash:c.expectedSaveHash};
}
function nativePeak(c,fingerprint,count=PLAN.frameRuns,duration=PLAN.frameMs){
  assert.equal(c.playwrightClosedBeforeNative,true,'Independent session overlapped Playwright');
  assert.match(c.expectedSaveHash,/^[a-f0-9]{64}$/);
  assert.deepEqual(c.pause.filter(p=>p.kind==='hidden'),c.nativeVisibility.pauses);
  return assertNativeRun(c.nativeVisibility,nativeParams(c,fingerprint,count,duration));
}
async function independentHidden(c,lesson,target,opts,expected,count,duration){
  assert.equal(c.playwrightClosedBeforeNative,true);
  c.expectedSaveHash=sha256(expected);c.nativeVisibility={};
  await runNativeApplication(browserType.executablePath(),c.nativeVisibility,{url:baseUrl,files:build.proof.files,expectedSave:expected,lesson,target,
    ...nativeParams(c,build.proof.fingerprint,count,duration),check:checkInterrupted,checkEnvironment:()=>verifyEnvironment(opts,c.id+' independent hidden window')});
  c.pause.push(...c.nativeVisibility.pauses);
  c.nativePeakRssKiB=nativePeak(c,build.proof.fingerprint,count,duration);
  assert.ok(!assetFailed,'Native asset integrity failure');
}
function metricsFor(c,fingerprint){
  assert.equal(c.cold.length,5);assert.equal(c.warm.length,5);assert.equal(c.interaction.length,3);
  assert.ok(c.cold.every(x=>[x.welcomeMs,x.mapMs,x.rendererObservedMs].every(v=>Number.isFinite(v)&&v>=0)));
  assert.ok(c.warm.every(x=>x.exactSave===true&&Number.isInteger(x.saveBytes)&&x.saveBytes>0&&Number.isFinite(x.mapMs)&&x.mapMs>=0));
  assert.ok(c.warm.every(x=>x.saveBytes===c.warm[0].saveBytes));
  assert.ok(c.interaction.every(x=>x.cycles===6&&x.elapsedMs>=PLAN.frameMs&&x.elapsedMs<=PLAN.frameMs+5000&&x.clickLatencyMs.length===(c.config.fallback?24:36)&&x.clickLatencyMs.every(v=>Number.isFinite(v)&&v>0)));
  assert.ok(c.processSamples.length>0&&c.processSamples.every(x=>Number.isFinite(x.rssKiB)&&x.rssKiB>0&&Number.isFinite(x.cpuPercent)&&x.cpuPercent>=0&&x.processes>=1));
  assert.deepEqual(c.processErrors,[]);
  const m={coldMs:describe(c.cold.map(x=>x.mapMs)).median,warmMs:describe(c.warm.map(x=>x.mapMs)).median,interactionFps:describe(c.interaction.map(x=>frameStats(x.intervalsMs).fpsProxy)).median,over50Percent:describe(c.interaction.map(x=>frameStats(x.intervalsMs).over50Percent)).median,clickMs:describe(c.interaction.flatMap(x=>x.clickLatencyMs)).median,peakRssKiB:Math.max(...c.processSamples.map(x=>x.rssKiB))};
  if(c.id==='native-desktop'){assert.equal(c.idle.length,3);assert.ok(c.idle.every(x=>x.elapsedMs>=PLAN.frameMs&&x.elapsedMs<=PLAN.frameMs+5000&&x.cycles===0));assert.equal(c.pause.length,6);const hiddenRecords=c.pause.filter(x=>x.kind==='hidden');assert.equal(hiddenRecords.length,3);if(c.key.browser==='chromium')nativePeak(c,fingerprint);for(const x of hiddenRecords)assertHiddenPauseEvidence(x,PLAN.frameMs);assert.equal(new Set(hiddenRecords.map(x=>x.visibility.method)).size,1,'Hidden visibility method changed within cohort');for(const kind of ['lesson','hidden'])assert.equal(c.pause.filter(x=>x.kind===kind&&x.before.running===false&&x.after.running===false&&x.before.elapsed===x.after.elapsed&&x.resumed.running===true&&x.resumed.elapsed>x.before.elapsed).length,3);assert.equal(c.soak.cycles.length,20);assert.equal(c.soak.observations.length,11);assert.ok(c.soak.cycles.every((x,i)=>x.index===i+1&&x.startedMs>=i*30000-10&&x.startedMs+x.elapsedMs<=(i+1)*30000));assert.ok([c.soak.initial,c.soak.settled].every(x=>Number.isFinite(x.rssKiB)&&x.rssKiB>0));m.idleFps=describe(c.idle.map(x=>frameStats(x.intervalsMs).fpsProxy)).median;m.idleP95Ms=describe(c.idle.map(x=>frameStats(x.intervalsMs).p95Ms)).median;m.growthKiB=Math.max(0,c.soak.settled.rssKiB-c.soak.initial.rssKiB);}
  assert.ok(Object.values(m).every(x=>Number.isFinite(x)&&x>=0),'Incomplete numeric metrics');return m;
}
function newCohort(config){return {id:config.id,config,status:'RUNNING',key:null,cold:[],warm:[],idle:[],interaction:[],pause:[],soak:null,processSamples:[],processErrors:[],errors:[],actions:[],navigationCorrections:[],failedWindows:[],visibilityAttempts:[]};}
async function phase(c,opts,name,action){
  c.phase=name;console.log('  '+c.id+' | '+name);verifyEnvironment(opts,c.id+' '+name);
  try{return await action();}finally{await publish();}
}
async function captureFailure(c,s,error){
  c.errors.push(String(error.message));report.errors.push(c.id+' '+c.phase+': '+error.message);
  console.error('  FAILED '+c.id+' | '+c.phase+' | '+error.message);
  if(s?.page)try{c.failureState=await uiState(s.page);}catch(e){c.failureStateError=String(e.message);}
}
async function preflightWorkload(config,lesson,target,opts){
  const c=newCohort(config);report.workloadPreflight.push(c);let s;
  try{
    s=await phase(c,opts,'preflight launch',()=>openSession(config,c,opts));s.target=target;
    c.cold.push(await phase(c,opts,'preflight cold',()=>cold(s,opts)));
    await phase(c,opts,'preflight complete first lesson',()=>finishFirst(s,lesson));
    const expected=await save(s.page);assert.ok(expected);
    c.warm.push(await phase(c,opts,'preflight warm',()=>warm(s,expected)));
    await step(s,'preflight exact target',()=>ensureLesson(s));
    if(config.id==='native-desktop')c.idle.push(await phase(c,opts,'preflight 10-second idle',async()=>{
      const stop=startSampler(s,'preflight-idle');try{return await frameWindow(s,null,10000,0);}finally{stop();}
    }));
    c.interaction.push(await phase(c,opts,'preflight 2 cycles / 10 seconds',async()=>{
      const stop=startSampler(s,'preflight-interaction');
      try{return await frameWindow(s,latency=>cycleMap(s,latency),10000,2);}finally{stop();}
    }));
    if(config.id==='native-desktop')for(const kind of (opts.browser==='chromium'?['lesson']:['lesson','hidden']))c.pause.push(await phase(c,opts,'preflight pause '+kind,()=>pauseWindow(s,kind,2000)));
    assert.equal(await save(s.page),expected);await healthy(s);
    if(config.id==='native-desktop'&&opts.browser==='chromium'){
      await closeSession(s);s=null;c.playwrightClosedBeforeNative=true;await sleep(PLAN.warmupMs);
      await phase(c,opts,'preflight independent native hidden',()=>independentHidden(c,lesson,target,opts,expected,1,2000));
    }
    verifyEnvironment(opts,config.id+' preflight complete');c.status='PASS';
  }catch(e){c.status='FAIL';await captureFailure(c,s,e);}
  finally{await closeSession(s).catch(e=>{c.status='FAIL';report.errors.push('Preflight cleanup: '+e.message);});await publish();}
  console.log('  Preflight '+config.id+': '+c.status);
  return c.status==='PASS';
}
async function measure(config,lesson,target,opts){
  const c=newCohort(config);report.cohorts.push(c);let s;
  try{
    for(let i=0;i<PLAN.startupRuns;i++){
      checkInterrupted();s=await phase(c,opts,'cold '+(i+1)+'/5 launch',()=>openSession(config,c,opts));s.target=target;
      c.cold.push(await phase(c,opts,'cold '+(i+1)+'/5',()=>cold(s,opts)));await publish();
      if(i+1<PLAN.startupRuns){await closeSession(s);s=null;await sleep(PLAN.warmupMs);}
    }
    await phase(c,opts,'complete first lesson',()=>finishFirst(s,lesson));const expected=await save(s.page);assert.ok(expected);
    await step(s,'verify exact next unlocked lesson',()=>ensureLesson(s));
    for(let i=0;i<PLAN.startupRuns;i++){c.warm.push(await phase(c,opts,'warm '+(i+1)+'/5',()=>warm(s,expected)));await publish();}
    if(config.id==='native-desktop')for(let i=0;i<PLAN.frameRuns;i++){c.idle.push(await phase(c,opts,'idle '+(i+1)+'/3',()=>sampleFrames(s,'idle')));await publish();}
    for(let i=0;i<PLAN.frameRuns;i++){c.interaction.push(await phase(c,opts,'interaction '+(i+1)+'/3',()=>sampleFrames(s,'interaction',latency=>cycleMap(s,latency))));assert.equal(await save(s.page),expected);await publish();}
    if(config.id==='native-desktop'){
      for(const kind of (opts.browser==='chromium'?['lesson']:['lesson','hidden']))for(let i=0;i<PLAN.frameRuns;i++){await sleep(PLAN.warmupMs);c.pause.push(await phase(c,opts,'pause '+kind+' '+(i+1)+'/3',()=>pauseWindow(s,kind)));await publish();}
      c.soak=await phase(c,opts,'ten-minute soak',()=>soak(s,expected,opts));
    }
    await healthy(s);assert.equal(await save(s.page),expected);assert.deepEqual(c.processErrors,[]);
    if(config.id==='native-desktop'&&opts.browser==='chromium'){
      await closeSession(s);s=null;c.playwrightClosedBeforeNative=true;await sleep(PLAN.warmupMs);
      await phase(c,opts,'independent native hidden 3 x 30s',()=>independentHidden(c,lesson,target,opts,expected,PLAN.frameRuns,PLAN.frameMs));
    }
    c.metrics=metricsFor(c,build.proof.fingerprint);
    c.summary={welcomeMs:describe(c.cold.map(x=>x.welcomeMs)),coldMapMs:describe(c.cold.map(x=>x.mapMs)),warmMapMs:describe(c.warm.map(x=>x.mapMs)),rendererObservedMs:describe(c.cold.map(x=>x.rendererObservedMs)),clickMs:describe(c.interaction.flatMap(x=>x.clickLatencyMs)),cpuPercent:describe(c.processSamples.map(x=>x.cpuPercent)),rssKiB:describe(c.processSamples.map(x=>x.rssKiB)),idle:frameAggregate(c.idle),interaction:frameAggregate(c.interaction)};
    c.status='MEASURED';
  }catch(e){c.status='INCOMPLETE';await captureFailure(c,s,e);}
  finally{await closeSession(s).catch(e=>{c.status='INCOMPLETE';report.errors.push('Browser cleanup: '+e.message);});await publish();}
}
try{
  const opts=parseArgs(process.argv.slice(2));report.options={...opts,compare:opts.compare?'<provided>':null,certification:opts.certification?'<provided>':null};
  assert.ok(platform()==='darwin'&&arch()==='arm64'&&totalmem()===8589934592,'Target benchmark requires macOS arm64 with 8 GiB RAM; no device measurements claimed');
  assert.equal(process.version,'v24.15.0','Use pinned Node 24.15.0');
  const startConditions=verifyEnvironment(opts,'initial before install/build');
  if(opts.diagnostic)console.log('Diagnostic only: short workload, not a baseline; power='+startConditions.power);
  assert.equal(require('playwright/package.json').version,'1.58.2','Install pinned Playwright first');
  browserType=(await import('playwright'))[opts.browser];
  // Use the actual package directory, not an unexported package subpath.
  if(opts.install){execFileSync(process.execPath,[resolve(dirname(require.resolve('playwright/package.json')),'cli.js'),'install',opts.browser],{stdio:'inherit'});}
  report.preflight={status:'RUNNING',suites:['release-regression-model','release-provenance','release-ui-checks','release-focus','release-focus-indicator','performance-model','performance-reliability','performance-visibility','native-visibility-probe','native-application']};
  await publish();
  execFileSync(process.execPath,['--test',...report.preflight.suites.map(name=>'scripts/'+name+'.test.mjs')],{cwd:ROOT,stdio:'inherit'});
  report.preflight.status='PASS';
  await access(browserType.executablePath());
  report.environment={node:process.version,playwright:'1.58.2',startConditions,cohortBase:{model:sysctl('hw.model'),arch:arch(),ramBytes:totalmem(),os:command('sw_vers',['-productVersion']),refreshHz:opts.refreshHz,power:startConditions.power,lowPower:startConditions.lowPower,conditions:opts.confirmed?'confirmed':'unconfirmed'}};
  build=await freshBuild(ROOT);report.provenance=build.proof;
  if(opts.mode==='baseline'){
    assert.equal(build.proof.fingerprint,CERT_FP,'Baseline application bytes differ from certified build');
    const r=await readJSON(resolve(build.snapshot,'docs/evidence/l3/db45bdee-8512-4063-b70b-afa18c0b69c8.json'));assert.equal(r.provenance.commit,CERT);
    report.certification=checkCertification(r,build.proof,false);
  }else report.certification=checkCertification(await readJSON(opts.certification),build.proof,true);
  const assets=new Map(build.proof.files.map(e=>[e.path,e]));
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
  server=createServer(async(req,res)=>{
    try{
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!path.startsWith(PREFIX))return res.writeHead(404).end();
      const relative=path.slice(PREFIX.length)||'index.html',file=resolve(build.dist,relative),entry=assets.get(relative);
      if(!file.startsWith(build.dist+sep)||!entry)return res.writeHead(404).end();
      const bytes=await readFile(file);await verifyAsset(bytes,entry);
      res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
    }catch{assetFailed=true;if(!res.headersSent)res.writeHead(500);res.end();}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});baseUrl='http://127.0.0.1:'+server.address().port+PREFIX;
  const curriculum=manifest(await readJSON(resolve(build.snapshot,'src/content/content-pack.json')),await readJSON(resolve(build.snapshot,'src/content/pillar-lessons.json')));
  const configs=[{id:'native-desktop',viewport:[1440,900],fallback:false,touch:false},{id:'fallback-desktop',viewport:[1440,900],fallback:true,touch:false}];
  for(const viewport of [[390,844],[844,390],[320,568]])for(const fallback of [false,true])configs.push({id:(fallback?'fallback-':'native-')+viewport.join('x'),viewport,fallback,touch:true});
  const lesson=curriculum.zones[0].lessons[0],target=curriculum.zones[0].lessons[1];assert.ok(lesson&&target);
  report.requiredCohorts=configs.map(c=>c.id);const selected=selectCohorts(configs,opts.diagnostic);report.selectedCohorts=selected.map(c=>c.id);await publish();
  // All required short preflights must pass before any lengthy acceptance workloads.
  for(const config of selected){checkInterrupted();assert.ok(await preflightWorkload(config,lesson,target,opts),'Workload preflight failed: '+config.id);await sleep(PLAN.warmupMs);}
  if(!opts.diagnostic)for(const config of selected){checkInterrupted();console.log('Benchmark cohort: '+config.id);await measure(config,lesson,target,opts);verifyEnvironment(opts,'after '+config.id);await sleep(PLAN.warmupMs);}
  else report.diagnosticStatus='PASS';
  assert.ok(!assetFailed,'Served artifact integrity failure');
  report.provenance=compareProvenance(build.proof,cleanRevision(ROOT),await fingerprintDirectory(build.dist));
  report.environment.endConditions=verifyEnvironment(opts,'final');
  report.measurementStatus=measurementStatus(report.requiredCohorts,report.cohorts,report.errors,opts.diagnostic);
  const native=report.cohorts.find(c=>c.id==='native-desktop');
  report.absoluteBudgets=evaluateBudgets(native?.metrics);
  // Independent Chromium memory is never added to, or substituted for, Playwright group RSS.
  if(opts.browser==='chromium'){
    const value=native?.status==='MEASURED'?nativePeak(native,build.proof.fingerprint):null;
    report.nativeHiddenBudget={method:NATIVE_METHOD,name:'independentPeakRssKiB',target:BUDGETS.peakRssKiB,value,status:value===null?'UNAVAILABLE':value<=BUDGETS.peakRssKiB?'PASS':'FAIL'};
  }
  const gates=[...report.absoluteBudgets,...(report.nativeHiddenBudget?[report.nativeHiddenBudget]:[])];
  report.budgetStatus=gates.every(x=>x.status==='PASS')?'PASS':gates.some(x=>x.status==='FAIL')?'FAIL':'UNAVAILABLE';
  report.environmentReview=opts.confirmed&&opts.refreshHz&&startConditions.power==='AC'&&startConditions.lowPower==='off'&&report.environment.endConditions.power==='AC'&&report.environment.endConditions.lowPower==='off'?'METADATA_RECORDED':'PENDING';
  if(opts.mode==='candidate'){
    const prior=await readJSON(opts.compare);
    assert.equal(prior.schemaVersion,1);assert.equal(prior.protocol,PROTOCOL);assert.equal(prior.options.mode,'baseline');assert.equal(prior.measurementStatus,'COMPLETE');assert.equal(prior.provenance.verified,true);assert.equal(prior.provenance.fingerprint,CERT_FP);assert.equal(prior.provenance.finalFingerprint,CERT_FP);assert.deepEqual(prior.requiredCohorts,report.requiredCohorts);assert.equal(prior.state,'COMPLETE');assert.deepEqual(prior.errors,[]);assert.equal(prior.provenance.commit,prior.provenance.finalCommit);assert.equal(prior.provenance.tree,prior.provenance.finalTree);assert.equal(sha256(JSON.stringify(prior.provenance.files)),CERT_FP);assert.deepEqual(prior.cohorts.map(c=>c.id),prior.requiredCohorts);assert.equal(prior.environmentReview,'METADATA_RECORDED','Baseline environment must be confirmed for matched comparison');assert.deepEqual(prior.workloadPreflight.map(c=>c.id),prior.requiredCohorts);assert.ok(prior.workloadPreflight.every(c=>c.status==='PASS'));assert.ok(prior.environmentChecks.length>0&&prior.environmentChecks.every(c=>c.power==='AC'&&c.lowPower==='off'&&Array.isArray(c.errors)&&c.errors.length===0));
    report.comparison=report.cohorts.map(c=>{
      const a=prior.cohorts.find(x=>x.id===c.id);
      if(c.status!=='MEASURED'||a?.status!=='MEASURED'||!sameCohort(a.key,c.key)||a.key.conditions!=='confirmed')return {id:c.id,status:'UNMATCHED'};
      const before=metricsFor(a,prior.provenance.fingerprint),after=metricsFor(c,build.proof.fingerprint);
      if(c.id==='native-desktop'&&a.pause.find(x=>x.kind==='hidden').visibility.method!==c.pause.find(x=>x.kind==='hidden').visibility.method)return {id:c.id,status:'UNMATCHED',reason:'Native visibility method differs'};
      const checks=compareMetrics(before,after).filter(x=>Object.hasOwn(before,x.name)||Object.hasOwn(after,x.name));
      if(c.id==='native-desktop'&&c.key.browser==='chromium'){
        const b=nativePeak(a,prior.provenance.fingerprint),n=nativePeak(c,build.proof.fingerprint);
        checks.push({name:'independentPeakRssKiB',before:b,after:n,allowance:b*.1,status:n<=b*1.1?'PASS':'FAIL'});
      }
      return {id:c.id,status:checks.every(x=>x.status==='PASS')?'PASS':'FAIL',checks};
    });
    report.comparisonStatus=report.comparison.length===configs.length&&report.comparison.every(x=>x.status==='PASS')?'PASS':'NOT_PASSED';
  }else report.comparisonStatus='PENDING_CANDIDATE';
  // A baseline can be valid despite failing targets. A benchmark never replaces release/manual acceptance.
  report.acceptance=opts.diagnostic?'DIAGNOSTIC_ONLY_NOT_CERTIFIED':report.measurementStatus==='COMPLETE'?(opts.mode==='baseline'?'BASELINE_CAPTURED_REVIEW_PENDING':report.budgetStatus==='PASS'&&report.comparisonStatus==='PASS'&&report.environmentReview==='METADATA_RECORDED'?'CANDIDATE_MEASUREMENTS_PASS_MANUAL_REVIEW_PENDING':'CANDIDATE_NOT_ACCEPTED'):'NOT_ACCEPTED';
}catch(e){console.error('Benchmark failed: '+e.message);report.errors.push(String(e.message));report.acceptance='NOT_ACCEPTED';report.measurementStatus='INCOMPLETE';if(diagnosticRequested)report.diagnosticStatus='FAIL';}
finally{
  if(activeServer)await activeServer.close().catch(e=>report.errors.push('Browser cleanup: '+e.message));
  if(server){server.closeAllConnections?.();await new Promise(ok=>server.close(ok));}
  if(build)await build.cleanup().catch(e=>report.errors.push('Build cleanup: '+e.message));
  if(report.errors.length){report.measurementStatus='INCOMPLETE';report.acceptance='NOT_ACCEPTED';if(diagnosticRequested)report.diagnosticStatus='FAIL';}
  report.state='COMPLETE';report.finishedAt=new Date().toISOString();
  await publish();process.removeListener('SIGINT',interrupt);process.removeListener('SIGTERM',interrupt);
  console.log('Benchmark report: '+resolve(DIR,latestName)+' | '+report.measurementStatus+' | '+report.acceptance);
  if(report.errors.length||(diagnosticRequested?report.diagnosticStatus!=='PASS'||report.measurementStatus!=='DIAGNOSTIC_ONLY':report.measurementStatus!=='COMPLETE'||report.acceptance==='CANDIDATE_NOT_ACCEPTED'))process.exitCode=1;
}
