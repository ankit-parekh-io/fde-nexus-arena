import test from "node:test";
import assert from "node:assert/strict";
import {EventEmitter} from "node:events";
import {readFile} from "node:fs/promises";
import {observeAssets,waitForAssets,contrastRatio,settledReload} from "./release-ui-checks.mjs";
const css=await readFile(new URL("../src/styles.css",import.meta.url),"utf8");
const ui=await readFile(new URL("../src/journey/ui.ts",import.meta.url),"utf8");
const tokens=block=>Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(m=>[m[1],m[2]]));
const light=tokens(css.match(/:root\s*\{([^}]+)\}/)[1]);
const dark={...light,...tokens(css.match(/:root\[data-theme="dark"\]\s*\{([^}]+)\}/)[1])};
test("WCAG luminance reference and reported failing colors",()=>{
  assert.equal(contrastRatio("#000000","#ffffff"),21);
  assert.equal(contrastRatio("rgb(0, 0, 0)","#000000"),1);
  assert.ok(contrastRatio("#ff8a1a","#fffaf0")<4.5);
  assert.ok(contrastRatio("#7d6fa3","#ffffff")<4.5);
  assert.throws(()=>contrastRatio("transparent","#ffffff"));
});
test("committed light and dark text and control color pairs exceed AA",()=>{
  for(const [theme,t] of Object.entries({light,dark})){
    for(const [fg,bg] of [["eyebrow","panel"],["muted","panel"],["muted","surface"],["muted","card-good"],["muted","soft"],["soft-ink","soft"],["ink","surface"],["primary-ink","primary-fill"],["open-ink","open-fill"],["cleared-ink","cleared-fill"],["cleared-text","surface"],["cleared-text","card-good"]]){
      const ratio=contrastRatio(t[fg],t[bg]);
      assert.ok(ratio>=4.5,theme+" "+fg+"/"+bg+": "+ratio);
    }
  }
  for(const [selector,fill,ink] of [["button.primary","primary-fill","primary-ink"],[".lvl.open .num","open-fill","open-ink"],[".lvl.cleared .num","cleared-fill","cleared-ink"]]){
    const rule=ui.split(selector+" {")[1]?.split("}")[0];
    assert.ok(rule?.includes("background: var(--"+fill+")"),selector);
    assert.ok(rule?.includes("color: var(--"+ink+")"),selector);
  }
});
test("asset tracking waits for completion and retains every local request failure",async()=>{
  const page=new EventEmitter(),base="http://127.0.0.1:1/fde-nexus-arena/",tracker=observeAssets(page,base);
  const request={url:()=>base+"renderer.js",failure:()=>({errorText:"net::ERR_ABORTED"})};
  page.emit("request",request);
  assert.equal(tracker.pending.size,1);
  setTimeout(()=>page.emit("requestfinished",request),5);
  await waitForAssets(tracker,500);
  assert.deepEqual(tracker.failed,[]);
  page.emit("request",request);page.emit("requestfailed",request);
  assert.deepEqual(tracker.failed,[base+"renderer.js net::ERR_ABORTED"]);
  page.emit("response",{url:()=>base+"missing.js",status:()=>404});
  assert.equal(tracker.failed.length,2);
  page.emit("requestfailed",{url:()=>"https://outside.invalid",failure:()=>({errorText:"failed"})});
  assert.equal(tracker.failed.length,2);
  page.emit("request",request);
  await assert.rejects(()=>waitForAssets(tracker,1),/did not settle/);
});
test("reload waits for old and new documents and rejects failed navigation",async()=>{
  const steps=[];
  const settle=async()=>{steps.push("settle-start");await Promise.resolve();steps.push("settle-end");};
  const reset=()=>steps.push("reset");
  const reload=async()=>{steps.push("reload");return {status:()=>200};};
  await settledReload(settle,reset,reload);
  assert.deepEqual(steps,["settle-start","settle-end","reset","reload","settle-start","settle-end"]);
  steps.length=0;
  await assert.rejects(()=>settledReload(settle,reset,async()=>({status:()=>404})),/HTTP 200/);
  assert.deepEqual(steps,["settle-start","settle-end","reset"]);
});
