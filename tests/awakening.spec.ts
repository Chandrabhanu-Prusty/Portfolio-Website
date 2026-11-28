import { expect, test, type Locator, type Page } from "@playwright/test";
import { crew } from "../data/crew";

test.use({video:"on"});

async function hit(actor: Locator) {
  return actor.evaluate(node => {
    const button = node.querySelector("button")!;
    const r = button.getBoundingClientRect();
    for (const fy of [.4,.25,.55,.15,.7,.85]) {
      for (const fx of [.5,.4,.6,.3,.7,.2,.8]) {
        const x = r.left + r.width*fx, y = r.top + r.height*fy;
        if (document.elementFromPoint(x,y)?.closest("button")===button) return {x,y};
      }
    }
    throw new Error("No exposed silhouette on "+node.getAttribute("data-crew"));
  });
}
async function openDeck(page: Page) {
  await page.goto("/#home");
  await expect(page.locator(".crew-control").first()).toBeEnabled();
}
test("all ten silhouettes awaken through pointer or touch",async({page},info)=>{
  test.setTimeout(85000);
  const touch=info.project.name==="mobile";
  const errors:string[]=[];
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("pageerror",e=>errors.push(e.message));
  await openDeck(page);
  await page.screenshot({path:info.outputPath("normal.png")});
  for(const member of [...crew].sort((a,b)=>Number(b.id==="luffy")-Number(a.id==="luffy"))) {
    const actor=page.locator(`[data-crew="${member.id}"]`);
    const {x,y}=await hit(actor);
    if(touch) await page.touchscreen.tap(x,y);
    else await page.mouse.move(x,y);
    if(!touch && member.id==="luffy") {
      await expect(actor).toHaveAttribute("data-state","reveal");
      const mask=actor.locator(".mask-disc").first();
      const before=await mask.getAttribute("transform");
      await page.mouse.move(x+3,y+3);
      await expect.poll(()=>mask.getAttribute("transform")).not.toBe(before);
      await page.screenshot({path:info.outputPath("partial.png")});
    }
    await expect(actor).toHaveAttribute("data-state","powered");
    await expect(actor.getByRole("button")).toHaveAttribute("aria-pressed","true");
    await expect(page.locator(".crew-caption")).toContainText(member.ability);
    await expect(page.locator(".crew-control[aria-pressed=true]")).toHaveCount(1);
    const print=actor.locator(".powered-print");
    const yGround=await print.evaluate((el,foot)=>Number(el.getAttribute("y"))+Number(el.getAttribute("height"))*foot/100,member.powered.footY);
    expect(yGround).toBeCloseTo(member.normal.footY,1);
    await page.screenshot({path:info.outputPath(member.id+".png")});
    if(touch && member.id==="luffy") {
      await page.touchscreen.tap(x,y);
      await expect(actor).toHaveAttribute("data-state","normal");
    }
  }
  await page.getByRole("link",{name:"Begin the Voyage"}).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator("[data-painted]")).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("short hover, delayed download and interrupted switches cancel cleanly",async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route("**/luffy-powered.webp",async route=>{await gate;await route.continue();});
  await openDeck(page);
  const luffy=page.locator("[data-crew=luffy]"), zoro=page.locator("[data-crew=zoro]");
  const a=await hit(luffy), b=await hit(zoro);
  await page.mouse.move(a.x,a.y,{steps:2});
  await expect(luffy).toHaveAttribute("data-state","proximity");
  await page.mouse.move(b.x,b.y);release();
  await expect(zoro).toHaveAttribute("data-state",/^(reveal|accumulating|awakening|powered)$/);
  await page.mouse.move(1,1);
  await expect(zoro).toHaveAttribute("data-state","normal");
  await expect(luffy).toHaveAttribute("data-state","normal");
  await page.mouse.move(a.x,a.y,{steps:2});
  await expect(luffy).toHaveAttribute("data-state","awakening");
  await page.mouse.move(b.x,b.y);
  await expect(zoro).toHaveAttribute("data-state","powered");
  await expect(luffy).toHaveAttribute("data-state","normal");
  await page.setViewportSize({width:768,height:1024});
  await page.mouse.move(1,1);
  await expect(zoro).toHaveAttribute("data-state","normal");
});

test("keyboard, reduced motion, and unavailable art",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.route("**/brook-powered.webp",route=>route.fulfill({contentType:"image/webp",body:"invalid image"}));
  await openDeck(page);
  const luffy=page.locator("[data-crew=luffy]");
  await luffy.getByRole("button").focus();
  await page.keyboard.press("Space");
  await expect(luffy).toHaveAttribute("data-state","powered");
  await expect(luffy.locator(".ink-effects")).toHaveCSS("opacity","0");
  await page.keyboard.press("Escape");
  await expect(luffy).toHaveAttribute("data-state","normal");
  const brook=page.locator("[data-crew=brook]");
  await brook.getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".crew-caption")).toContainText("Artwork unavailable");
  await expect(brook).not.toHaveAttribute("data-painted","");
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-crew=jinbe] button")).toBeFocused();
});
test("transparent gaps pass through, and replay releases the active artwork",async({page})=>{
  await page.goto("/#home");
  const luffy=page.locator("[data-crew=luffy]");
  await expect(luffy.getByRole("button")).toBeEnabled();
  expect(await luffy.getByRole("button").evaluate(button=>{
    const r=button.getBoundingClientRect();
    return document.elementFromPoint(r.left+1,r.top+1)?.closest("button")!==button;
  })).toBe(true);
  await luffy.getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(luffy).toHaveAttribute("data-state","powered");
  await page.getByRole("button",{name:"Replay Intro"}).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("[data-painted]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
