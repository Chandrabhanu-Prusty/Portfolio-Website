import { expect, test } from "@playwright/test";
import { devilFruits, hakiAbilities } from "../data/devil-fruits";

test("seven artifacts map to evidence and support persistent activation, keyboard, touch and rapid switching",async({page},info)=>{
  test.setTimeout(90_000);
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.goto("/#skills");const chapter=page.locator("#skills");
  await expect(chapter.locator(".fruit-button")).toHaveCount(7);
  for(const fruit of devilFruits){
    const button=chapter.getByRole("button",{name:fruit.label,exact:true});await expect(button).toBeEnabled();
    if(info.project.name==="desktop"){
      await button.hover();await expect(chapter.locator(`[data-artifact="${fruit.id}"]`)).toHaveAttribute("data-state","HOVER");
      await page.mouse.move(0,0);await expect(chapter.locator(`[data-artifact="${fruit.id}"]`)).toHaveAttribute("data-state","IDLE");
      await button.focus();await page.keyboard.press("Enter");
    }else await button.tap();
    await expect(button).toHaveAttribute("aria-expanded","true");
    await expect(chapter.locator(".fruit-dossier")).toHaveCount(1);await expect(chapter.locator("#dossier-title")).toHaveText(fruit.name);await expect(chapter.locator("#dossier-title")).toBeFocused();
    await expect(chapter.locator(".dossier-copy h4")).toHaveText(fruit.skill.title);
    await expect(chapter.locator(".dossier-copy .arsenal-project a")).toHaveAttribute("href",fruit.skill.repositoryUrl);
    await expect(chapter.getByRole("link",{name:"View implementation evidence",exact:false})).toHaveAttribute("href",fruit.skill.evidence.source);
    await page.mouse.move(0,0);await expect(button).toHaveAttribute("aria-expanded","true");
    await chapter.locator(".fruit-dossier").screenshot({path:info.outputPath(`${fruit.id}-dossier.png`)});
    await button.scrollIntoViewIfNeeded();await expect(chapter.locator(`[data-artifact="${fruit.id}"]`)).toHaveAttribute("data-state","ACTIVE");
    await chapter.locator(`[data-artifact="${fruit.id}"]`).screenshot({style:".mast,.pose{visibility:hidden}",path:info.outputPath(`${fruit.id}-awakening.png`)});
    await page.keyboard.press("Escape");await expect(chapter.locator(".fruit-dossier")).toHaveCount(0);await expect(button).toBeFocused();
  }
  // Switch synchronously, while previous activation is in flight.
  await chapter.locator(".fruit-button").evaluateAll(buttons=>{for(const button of buttons)(button as HTMLButtonElement).click();});
  await expect(chapter.locator("#dossier-title")).toHaveText(devilFruits[6].name);await expect(chapter.locator('.fruit-button[aria-expanded="true"]')).toHaveCount(1);
  await chapter.getByRole("button",{name:"Close skill dossier"}).click();await expect(chapter.locator(".fruit-dossier")).toHaveCount(0);
  for(const h of hakiAbilities){const button=chapter.getByRole("button",{name:`${h.name} ${h.meaning}`,exact:true});await button.click();await expect(button).toHaveAttribute("aria-expanded","true");await expect(chapter.locator(`#haki-${h.id}-notes`)).toContainText(h.evidence);await chapter.locator(`[data-haki="${h.id}"]`).screenshot({path:info.outputPath(`${h.id}-haki.png`)});await button.click();await expect(button).toHaveAttribute("aria-expanded","false");}
  await chapter.getByText("Browse the technical index",{exact:false}).click();await expect(chapter.locator(".index-entries article")).toHaveCount(7);
  expect(errors).toEqual([]);
});

test("motion pauses offscreen, when hidden and on request; reduced motion retains immediate dossiers",async({page})=>{
  await page.goto("/#skills");const chapter=page.locator("#skills");await expect(chapter).toHaveAttribute("data-motion","running");
  await chapter.getByRole("button",{name:"Pause effects"}).click();await expect(chapter).toHaveAttribute("data-motion","suspended");await chapter.getByRole("button",{name:"Resume effects"}).click();await expect(chapter).toHaveAttribute("data-motion","running");
  await page.evaluate(()=>{Object.defineProperty(document,"hidden",{get:()=>true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));});await expect(chapter).toHaveAttribute("data-motion","suspended");
  await page.evaluate(()=>{Reflect.deleteProperty(document,"hidden");document.dispatchEvent(new Event("visibilitychange"));});await expect(chapter).toHaveAttribute("data-motion","running");
  await page.locator("#contact").scrollIntoViewIfNeeded();await expect(chapter).toHaveAttribute("data-motion","suspended");
  await page.emulateMedia({reducedMotion:"reduce"});await chapter.locator(".vault-scene").scrollIntoViewIfNeeded();await expect(chapter).toHaveAttribute("data-motion","suspended");
  await chapter.getByRole("button",{name:devilFruits[0].label,exact:true}).click();await expect(chapter.locator('[data-artifact="gomu-gomu"]')).toHaveAttribute("data-state","ACTIVE");await expect(chapter.locator(".fruit-dossier")).toBeVisible();
  await expect(page.locator(".journey-stage")).toHaveAttribute("data-active","false");
});

test("vault fills the viewport and remains readable at five sizes and enlarged text",async({page},info)=>{
  test.skip(info.project.name!=="desktop","The matrix includes its own phone viewport.");
  await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/#skills");
  for(const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[390,844]]){
    await page.setViewportSize({width,height});await page.locator(".vault-scene").scrollIntoViewIfNeeded();
    await page.locator("#skills img").evaluateAll(images=>Promise.all(images.map(i=>(i as HTMLImageElement).decode())));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator(".vault-scene").evaluate(el=>Math.abs(el.getBoundingClientRect().width-innerWidth)<1)).toBe(true);
    const boxes=await page.locator(".fruit-button").evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
    for(const b of boxes){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.w).toBeLessThanOrEqual(width+1);expect(b.w).toBeGreaterThan(44);}
    await page.locator(".vault-scene").screenshot({style:".mast,.pose{visibility:hidden}",path:info.outputPath(`vault-${width}.png`)});
    await page.locator(".haki-chapter").screenshot({path:info.outputPath(`haki-${width}.png`)});
  }
  await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>{document.documentElement.style.zoom="1.25";});await page.locator(".vault-scene").scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:info.outputPath("vault-zoom125.png")});
});

test("skills and evidence remain in server HTML with JavaScript disabled",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto("http://127.0.0.1:3100/#skills");await page.locator("#arsenal-index summary").click();for(const f of devilFruits)await expect(page.locator(".index-entries")).toContainText(f.skill.title);await expect(page.locator(".index-entries a[href]")).toHaveCount(21);await context.close();
});

test("record a short collection and encyclopedia interaction",async({browser},info)=>{
  test.skip(info.project.name!=="desktop","One recording covers the shared controller.");
  const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:info.outputPath("recording"),size:{width:1440,height:900}}});const page=await context.newPage();await page.goto("http://127.0.0.1:3100/#skills");await page.locator(".vault-scene").scrollIntoViewIfNeeded();await page.getByRole("button",{name:devilFruits[1].label,exact:true}).hover();await page.waitForTimeout(450);await page.getByRole("button",{name:devilFruits[1].label,exact:true}).click();await page.locator(".fruit-dossier").scrollIntoViewIfNeeded();await page.waitForTimeout(650);await page.getByRole("button",{name:"Close skill dossier"}).click();await page.getByRole("button",{name:/Conqueror’s Haki Bring people together/}).click();await page.waitForTimeout(800);await context.close();
});


test("measure local animation scheduling and asset transfer in the Skills chapter",async({page},info)=>{
  test.skip(info.project.name!=="desktop","Desktop measurement only; this is not a physical-device benchmark.");
  await page.setViewportSize({width:1440,height:900});await page.goto("/#skills");await page.locator(".vault-scene").scrollIntoViewIfNeeded();
  const report=await page.evaluate(async()=>{
    const intervals:number[]=[];let previous=performance.now();await new Promise<void>(done=>{function step(time:number){intervals.push(time-previous);previous=time;if(intervals.length<121)requestAnimationFrame(step);else done();}requestAnimationFrame(step);});intervals.shift();intervals.sort((a,b)=>a-b);
    return {viewport:[innerWidth,innerHeight],sampleFrames:intervals.length,meanFrameIntervalMs:intervals.reduce((a,b)=>a+b,0)/intervals.length,p95FrameIntervalMs:intervals[Math.floor(intervals.length*.95)],oceanActive:(document.querySelector('.journey-stage') as HTMLElement)?.dataset.active,canvasesInSkills:document.querySelectorAll('#skills canvas').length,resources:performance.getEntriesByType('resource').filter(r=>/devil-fruits|haki/.test(r.name)).map(r=>({path:new URL(r.name).pathname,transferBytes:(r as PerformanceResourceTiming).transferSize,durationMs:r.duration}))};
  });
  expect(report.oceanActive).toBe("false");expect(report.canvasesInSkills).toBe(0);await info.attach("local-performance.json",{body:JSON.stringify(report,null,2),contentType:"application/json"}); console.log("ARSENAL_PERFORMANCE "+JSON.stringify(report));
});

