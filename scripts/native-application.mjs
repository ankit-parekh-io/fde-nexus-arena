// Independent direct CDP application adapter. No Playwright page initialization.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {withNative} from './native-visibility-probe.mjs';
import {runHiddenPause,assertHiddenPauseEvidence} from './performance-visibility.mjs';
import {processGroup} from './performance-model.mjs';
import {expectedRecord} from './release-regression-model.mjs';
export const NATIVE_METHOD='independent-cdp/tab-switch';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const hash=s=>createHash('sha256').update(s).digest('hex');
export function assertNativeRun(r,{count,duration,fingerprint,viewport,dpr,backend,browserVersion,saveHash}){
  assert.equal(r.status,'PASS');assert.equal(r.method,NATIVE_METHOD);assert.equal(r.fingerprint,fingerprint);
  assert.equal(r.browser.product,'Chrome/'+browserVersion);assert.equal(r.launch.playwrightPageInitialization,false);assert.equal(r.launch.temporaryProfile,true);
  assert.equal(r.cleanup.status,'PASS');assert.equal(r.cleanup.exit.code,0);assert.equal(r.cleanup.profileRemoved,true);
  assert.deepEqual(r.errors,[]);assert.deepEqual(r.map.viewport,viewport);assert.equal(r.map.dpr,dpr);assert.equal(r.map.backend,backend);assert.equal(r.map.hidden,false);assert.equal(r.map.light,true);assert.equal(r.map.noMotionPreference,true);
  assert.equal(r.saveHash,saveHash);assert.equal(r.finalSaveHash,saveHash);assert.equal(r.pauses.length,count);assert.equal(r.journals.length,count);
  assert.ok(r.journals.every(j=>j.status==='PASS'&&j.cleanupErrors.length===0));
  for(const p of r.pauses){assertHiddenPauseEvidence(p,duration);assert.equal(p.visibility.method,'tab-switch');assert.equal(p.saveHash,saveHash);assert.ok(p.processSamples.length>=2);assert.ok(p.processSamples.every(x=>x.phase==='hidden'));}
  assert.ok(r.samples.length>=2);const samples=[...r.samples,...r.pauses.flatMap(p=>p.processSamples)];
  assert.ok(samples.every(x=>x.pid===r.launch.pid&&Number.isFinite(x.rssKiB)&&x.rssKiB>0&&Number.isFinite(x.cpuPercent)&&x.cpuPercent>=0&&Number.isInteger(x.processes)&&x.processes>=1));
  return Math.max(...samples.map(x=>x.rssKiB));
}
function sampler(pid,phase,errors){
  const samples=[];const take=()=>{try{const s=processGroup(execFileSync('ps',['-axo','pid=,ppid=,rss=,%cpu='],{encoding:'utf8',timeout:5000}),pid);assert.ok(s.rssKiB>0);samples.push({pid,phase,at:new Date().toISOString(),...s});}catch(e){errors.push('Process sample: '+e.message);}};
  take();const timer=setInterval(take,5000);return ()=>{clearInterval(timer);take();return samples;};
}
// All element inspection is read-only; input is real CDP mouse/keyboard dispatch.
function findElement(spec,scroll){
  const root=document.querySelector('fde-journey')?.shadowRoot;if(!root)return null;
  const norm=s=>(s??'').replace(/\s+/g,' ').trim();
  const visible=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&(!scroll||!e.disabled);
  const scope=spec.group?[...root.querySelectorAll(spec.group)].at(-1):root;if(!scope)return null;
  const list=[...scope.querySelectorAll(spec.selector)].filter(e=>visible(e)&&(!spec.text||(spec.prefix?norm(e.textContent).startsWith(spec.text):norm(e.textContent)===spec.text)));
  const e=list.at(spec.index??0);if(!e)return null;if(scroll)e.scrollIntoView({block:'center',inline:'center'});
  const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=root.elementFromPoint(x,y);
  return {count:list.length,text:norm(e.textContent),x,y,hit:!!hit&&(hit===e||e.contains(hit))};
}
export async function runNativeApplication(executable,r,opts){
  const {url,files,expectedSave,lesson,target,viewport,dpr,backend,browserVersion,fingerprint,count,duration,check=()=>{},checkEnvironment=()=>{},isolatedLinuxRoot=false}=opts;
  Object.assign(r,{method:NATIVE_METHOD,status:'RUNNING',fingerprint,pauses:[],journals:[],samples:[],errors:[],actions:[]});
  const root=new URL(url);assert.equal(root.hostname,'127.0.0.1');assert.equal(root.protocol,'http:');
  const allowed=new Set(files.map(f=>new URL(f.path,url).href));allowed.add(url+'?debug');allowed.add(root.origin+'/favicon.ico');
  try{
    await withNative(executable,r,async(cdp,targetId)=>{
      const ev=async(expression)=>{const result=await cdp.send('Runtime.evaluate',{expression,returnByValue:true});if(result.exceptionDetails)throw Error('Runtime evaluation failed');return result.result.value;};
      const until=async(label,fn,predicate=Boolean)=>{const end=performance.now()+10000;while(true){check();const result=await fn();if(predicate(result))return result;if(performance.now()>=end)throw Error(label+' timed out');await sleep(100);}};
      const requestUrls=new Map(),seen=new Set(),pending=new Set();
      const off=cdp.onEvent((method,p)=>{
        if(method==='Fetch.requestPaused'){
          const good=allowed.has(p.request.url);if(!good)r.errors.push('Blocked unexpected request: '+p.request.url.split('?')[0]);
          const promise=cdp.send(good?'Fetch.continueRequest':'Fetch.failRequest',good?{requestId:p.requestId}:{requestId:p.requestId,errorReason:'BlockedByClient'}).catch(e=>r.errors.push(e.message));pending.add(promise);void promise.finally(()=>pending.delete(promise));
        }else if(method==='Network.requestWillBeSent')requestUrls.set(p.requestId,p.request.url);
        else if(method==='Network.responseReceived'&&allowed.has(p.response.url)&&p.response.url!==root.origin+'/favicon.ico'){
          if(p.response.status!==200)r.errors.push('Asset HTTP '+p.response.status);else seen.add(p.response.url);
        }else if(method==='Network.loadingFailed'&&requestUrls.has(p.requestId)&&requestUrls.get(p.requestId)!==root.origin+'/favicon.ico')r.errors.push('Asset load failed: '+p.errorText);
        else if(method==='Runtime.exceptionThrown'||method==='Inspector.targetCrashed')r.errors.push(method);
      });
      const button=(text,prefix=false,selector='button')=>({selector,text,prefix});
      const locate=spec=>ev('('+findElement.toString()+')('+JSON.stringify(spec)+',false)');
      async function click(spec){
        const action={spec,status:'RUNNING'};r.actions.push(action);
        try{const point=await until('actionable '+JSON.stringify(spec),()=>ev('('+findElement.toString()+')('+JSON.stringify(spec)+',true)'),x=>x?.hit);
          await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y});
          for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,x:point.x,y:point.y,button:'left',clickCount:1});action.status='PASS';
        }catch(e){action.status='FAIL';action.error=e.message;throw e;}
      }
      const readSave=()=>ev("localStorage.getItem('fde-arena:journey')");
      const map=()=>ev("({hidden:document.hidden,screen:window.__fde?.app?.screen,backend:window.__fde?.engine?.backend,running:window.__fde?.engine?.running,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,light:matchMedia('(prefers-color-scheme: light)').matches,noMotionPreference:matchMedia('(prefers-reduced-motion: no-preference)').matches})");
      const setup=sampler(r.launch.pid,'setup',r.errors);
      try{
        await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Runtime.enable');await cdp.send('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
        await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'no-preference'}]});
        await cdp.send('Emulation.setDeviceMetricsOverride',{width:viewport[0],height:viewport[1],deviceScaleFactor:dpr,mobile:false});
        const nav=await cdp.send('Page.navigate',{url:url+'?debug'});assert.ok(!nav.errorText,'Native navigation failed: '+nav.errorText);
        await click(button("Let's begin"));await click({selector:'#player-name'});await cdp.send('Input.insertText',{text:'Benchmark Tester'});await click(button('Continue'));await click(button('2–5 years',true));await click(button('Not decided yet'));await click(button('Open the map'));
        r.map=await until('certified native map',map,s=>s.screen==='map'&&s.running===true&&s.hidden===false&&s.backend===backend);assert.deepEqual(r.map.viewport,viewport);assert.equal(r.map.dpr,dpr);
        await click({selector:'button.lvl.open[data-level-id='+JSON.stringify(lesson.id)+']'});
        await until('first lesson title',()=>locate({selector:'#level-title',text:lesson.title}));
        const checks=lesson.blocks.filter(b=>b.type==='check');let answered=0,done=false;
        for(let i=0;i<100;i++){
          if(await locate({selector:'[role="dialog"] h3',text:'Level cleared!'})){assert.equal(answered,checks.length);await click(button('Back to map',false,'[role="dialog"] button'));done=true;break;}
          const next=await locate(button('Continue',false,'[role="dialog"] button'));if(next){await click(button('Continue',false,'[role="dialog"] button'));continue;}
          if(await locate(button('Finish level',false,'[role="dialog"] button'))){await click(button('Finish level',false,'[role="dialog"] button'));continue;}
          const q=checks[answered++];assert.ok(q,'Unexpected lesson step');
          await until('expected question',()=>locate({selector:'[id^="question-"]',text:q.question}));
          const options=await ev("[...document.querySelector('fde-journey').shadowRoot.querySelectorAll('.answers')].at(-1)?Array.from([...document.querySelector('fde-journey').shadowRoot.querySelectorAll('.answers')].at(-1).querySelectorAll('.answer')).map(x=>x.textContent.trim()):[]");
          assert.equal(options.length,q.options.length);for(const [i,t] of q.options.entries())assert.ok(options[i].includes(t));
          await click({selector:'.answer',group:'.answers',text:null,index:q.answer}).catch(e=>{throw Error('Answer selection: '+e.message);});
          await until('correct answer',()=>locate({selector:'.answer.right',group:'.answers'}));
        }
        assert.ok(done,'First lesson step limit');await until('next exact lesson',()=>locate({selector:'button.lvl.open[data-level-id='+JSON.stringify(target.id)+']'}));
        const saved=await readSave(),parsed=JSON.parse(saved);assert.equal(parsed.version,1);assert.deepEqual(Object.keys(parsed.levels),[lesson.id]);assert.deepEqual(parsed.levels[lesson.id],expectedRecord(lesson));assert.deepEqual(parsed,JSON.parse(expectedSave));r.saveHash=hash(saved);assert.equal(r.saveHash,hash(expectedSave));
      }finally{r.samples.push(...setup());}
      try{
        for(let i=0;i<count;i++){
          check();checkEnvironment();if(i||duration>=30000)await sleep(10000);
          const journal={method:NATIVE_METHOD,commands:[]};r.journals.push(journal);let other;
          const call=async(name,params)=>{const entry={name,params};journal.commands.push(entry);try{entry.response=await cdp.send(name,params);return entry.response;}catch(e){entry.error=e.message;throw e;}};
          const win=await call('Browser.getWindowForTarget',{targetId});assert.ok(Number.isInteger(win.windowId));
          await ev("window.__nativeAppEvents=[];window.__nativeAppListener=e=>window.__nativeAppEvents.push({hidden:document.hidden,visibilityState:document.visibilityState,trusted:e.isTrusted,atMs:performance.now()});document.addEventListener('visibilitychange',window.__nativeAppListener);true");
          const pause=await runHiddenPause({method:'tab-switch',observe:()=>ev("({hidden:document.hidden,visibilityState:document.visibilityState,screen:window.__fde?.app?.screen,running:window.__fde?.engine?.running,elapsed:window.__fde?.engine?.elapsed,events:window.__nativeAppEvents})"),hide:async()=>{other=(await call('Target.createTarget',{url:'about:blank',newWindow:false,background:false})).targetId;assert.ok(other&&other!==targetId);assert.equal((await call('Browser.getWindowForTarget',{targetId:other})).windowId,win.windowId);await call('Target.activateTarget',{targetId:other});},restore:async()=>{if(other){assert.equal((await call('Target.closeTarget',{targetId:other})).success,true);other=null;}await call('Target.activateTarget',{targetId});},dispose:async()=>{assert.ok(!other);await ev("document.removeEventListener('visibilitychange',window.__nativeAppListener);delete window.__nativeAppEvents;delete window.__nativeAppListener;true");},startSamples:()=>sampler(r.launch.pid,'hidden',r.errors)},journal,duration,{check});
          assert.equal(await readSave(),expectedSave);assert.deepEqual(await map(),{...r.map,running:true});pause.saveHash=hash(expectedSave);r.pauses.push(pause);checkEnvironment();
        }
        r.finalSaveHash=hash(await readSave());await Promise.all([...pending]);assert.ok(seen.has(url+'?debug'),'No verified main response');assert.ok([...seen].some(x=>x.endsWith('.js')),'No verified JS response');r.responses=[...seen].map(x=>new URL(x).pathname);assert.deepEqual(r.errors,[]);
      }finally{off();}
    },{isolatedLinuxRoot});
    r.status='PASS';r.peakRssKiB=assertNativeRun(r,{count,duration,fingerprint,viewport,dpr,backend,browserVersion,saveHash:hash(expectedSave)});return r;
  }catch(e){r.status='FAIL';r.errors.push(String(e.message));throw e;}
}
