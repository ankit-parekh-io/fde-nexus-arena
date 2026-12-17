// Browser smoke checks for FDE Campus against the production build (vite preview).
// Playwright role locators reach into the game's shadow DOM, so these drive the real UI.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";

const pack=JSON.parse(await readFile(new URL("../src/content/content-pack.json",import.meta.url),"utf8"));
const levels=pack.lessons.filter(l=>l.id!=="o5");
const pillarLessons=JSON.parse(await readFile(new URL("../src/content/pillar-lessons.json",import.meta.url),"utf8"));
const buildings={software:"Engineering Tower",data:"Data Center",security:"Security Ops Center",decomp:"Strategy Studio",client:"Client HQ"};
const server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port","4173","--strictPort"],{stdio:"inherit"});
const url="http://127.0.0.1:4173/";
const KEY="fde-arena:journey";
let browser;

const click=(p,name)=>p.getByRole("button",{name,exact:true}).click();
const waitHeading=(p,name)=>p.getByRole("heading",{name,exact:true}).waitFor();
const journey=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);

async function onboard(p,name,background){
  await waitHeading(p,"Welcome, future Forward Deployed Engineer");
  await click(p,"Let's begin");
  await p.getByRole("textbox",{name:"Your name"}).fill(name);
  await click(p,"Continue");
  await p.getByRole("button",{name:new RegExp(`^${background}`)}).click();
  await click(p,"Not decided yet");
  await click(p,"Open the map");
  await waitHeading(p,"FDE Academy");
}

// Steps through a level, answering every checkpoint correctly, and returns at "Level cleared!".
async function playLevel(p,lesson,{invalidKey=false,wrongFirst=false}={}){
  await waitHeading(p,lesson.title);
  const checks=lesson.blocks.filter(b=>b.type==="check");
  let answered=0;
  for(let guard=0;guard<60;guard++){
    if(await p.getByRole("heading",{name:"Level cleared!"}).isVisible())return;
    const next=p.getByRole("button",{name:/^(Continue|Finish level)$/});
    if(await next.isVisible()){await next.click();continue;}
    const check=checks[answered++];
    assert.ok(check,`unexpected checkpoint in ${lesson.id}`);
    if(answered===1 && invalidKey){
      await p.keyboard.press("9");
      assert.equal(await p.locator(".answer.wrong").count(),0,"invalid shortcut must not count as wrong");
    }
    if(answered===1 && wrongFirst){
      const wrong=check.answer===0?1:0;
      await p.keyboard.press(String(wrong+1));
      await p.locator(".answer.wrong").waitFor();
      assert.equal(await p.locator(".answer.wrong").count(),1,"valid wrong shortcut must count once");
    }
    await p.getByRole("button",{name:new RegExp(`${check.options[check.answer].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}$`)}).click();
  }
  throw new Error(`Level ${lesson.id} did not finish`);
}

try {
  for(let i=0;i<60;i++){
    try{if((await fetch(url)).ok)break;}catch{}
    if(i===59)throw new Error("Preview did not start");
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  browser=await chromium.launch({headless:true});

  // Desktop: onboarding, two levels, replay, resume after reload.
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url);
  await onboard(page,"Playtester","2–5 years");
  let saved=await journey(page);
  assert.deepEqual(saved.profile,{name:"Playtester",background:"mid",target:"undecided"});
  await page.getByRole("button",{name:/^Play level 1:/}).click();
  await waitHeading(page,levels[0].title);
  await page.getByRole("button",{name:"Continue",exact:true}).focus();
  await page.keyboard.press("Escape");
  await waitHeading(page,"FDE Academy");
  assert.equal(await page.evaluate(()=>document.querySelector("fde-journey").shadowRoot.activeElement?.dataset.levelId),levels[0].id,"focus restored to level button");
  await page.getByRole("button",{name:/^Play level 1:/}).click();
  await playLevel(page,levels[0],{invalidKey:true});
  saved=await journey(page);
  assert.equal(saved.levels[levels[0].id].stars,3);
  const firstXp=saved.levels[levels[0].id].xp;
  await click(page,"Next level");
  await playLevel(page,levels[1]);
  await click(page,"Back to map");
  await page.getByRole("button",{name:/^Play level 3:/}).waitFor();
  // Replaying a cleared level never adds XP twice.
  await page.getByRole("button",{name:new RegExp(`^Level 1: .*Cleared`)}).click();
  await playLevel(page,levels[0],{wrongFirst:true});
  await page.getByText(/No additional XP/).waitFor();
  assert.equal((await journey(page)).levels[levels[0].id].xp,firstXp);
  await click(page,"Back to map");
  await page.reload();
  await waitHeading(page,"FDE Academy");
  await page.getByRole("button",{name:/^Play level 3:/}).waitFor();
  assert.equal(errors.length,0,errors.join("\n"));
  const bytes=await page.evaluate(()=>performance.getEntriesByType("resource").reduce((n,r)=>n+r.transferSize,0));
  console.log("Desktop preview resource transfer bytes after resume:",bytes);
  // One 3D page at a time: CI runners draw WebGL in software, and two live campuses starve each other.
  // about:blank parks a page without losing its context's saved journey, which later checks reuse.
  await page.goto("about:blank");

  // Mobile: onboarding and one level on a touch-sized screen.
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  const mobileErrors=[];mobile.on("pageerror",e=>mobileErrors.push(e.message));
  await mobile.goto(url);
  await onboard(mobile,"Mobile Scout","New to tech");
  await mobile.getByRole("button",{name:/^Play level 1:/}).click();
  await playLevel(mobile,levels[0]);
  await click(mobile,"Back to map");
  await mobile.getByRole("button",{name:/^Play level 2:/}).waitFor();
  assert.equal(mobileErrors.length,0,mobileErrors.join("\n"));
  await mobile.goto("about:blank");
  await page.goto(url);

  // A cleared zone: every Orientation level done from a fixture save opens all five pillar buildings.
  const clearOrientation=p=>p.evaluate(({key,records})=>{
    const save=JSON.parse(localStorage.getItem(key));
    for(const [id,record] of records)save.levels[id]=record;
    localStorage.setItem(key,JSON.stringify(save));
  },{key:KEY,records:levels.map(l=>[l.id,{stars:3,xp:pack.xp.lesson+pack.xp.check*l.blocks.filter(b=>b.type==="check").length}])});
  await clearOrientation(page);
  await page.reload();
  await waitHeading(page,buildings.software);
  for(const name of Object.values(buildings))await page.getByRole("button",{name:new RegExp(`^${name}\\s*Open$`)}).waitFor();
  await page.getByRole("button",{name:/^FDE Academy/}).first().click();
  await page.getByText(`${levels.length} of ${levels.length} levels cleared`).waitFor();

  // Pillar buildings: play the first two Engineering Tower levels, then a Security Ops level out of order.
  await page.getByRole("button",{name:/^Engineering Tower/}).first().click();
  await page.getByRole("button",{name:/^Play level 1:/}).click();
  await playLevel(page,pillarLessons.software[0]);
  await click(page,"Next level");
  await playLevel(page,pillarLessons.software[1]);
  await click(page,"Back to map");
  await page.getByText(`2 of ${pillarLessons.software.length} levels cleared`).waitFor();
  await page.getByRole("button",{name:/^Security Ops Center/}).first().click();
  await page.getByRole("button",{name:/^Play level 1:/}).click();
  await playLevel(page,pillarLessons.security[0]);
  await click(page,"Back to map");
  saved=await journey(page);
  for(const lesson of [pillarLessons.software[0],pillarLessons.software[1],pillarLessons.security[0]])assert.equal(saved.levels[lesson.id].stars,3,lesson.id);
  assert.equal(errors.length,0,errors.join("\n"));

  // Mobile: a pillar level with a wide table and a code example must stay inside the screen.
  await page.goto("about:blank");
  await mobile.goto(url);
  await clearOrientation(mobile);
  await mobile.reload();
  await waitHeading(mobile,buildings.software);
  await mobile.getByRole("button",{name:/^Play level 1:/}).click();
  await playLevel(mobile,pillarLessons.software[0]);
  await click(mobile,"Next level");
  await playLevel(mobile,pillarLessons.software[1]);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,"level overflows the mobile screen");
  assert.equal(mobileErrors.length,0,mobileErrors.join("\n"));
  console.log("Desktop, mobile, replay, resume, cleared-zone and pillar building smoke checks passed.");
} finally {
  await browser?.close();
  server.kill();
}
