import { expect, test } from "@playwright/test";

test.use({video:"on"});

test("living deck paints, pauses, and keeps Haki under the cursor", async ({page},info) => {
  const errors: string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.goto("/#home");
  const scene=page.locator("#home");
  await expect(scene).toHaveAttribute("data-paint","");
  const sea=scene.locator(".sea-paint");
  const pixels=()=>sea.evaluate(canvas=>(canvas as HTMLCanvasElement).toDataURL());
  const before=await pixels();
  await expect.poll(pixels).not.toBe(before);
  if(info.project.name==="desktop") {
    await page.setViewportSize({width:1440,height:900});
    const actor=scene.locator("[data-crew=luffy]");
    await expect(actor.getByRole("button")).toBeEnabled();
    await page.evaluate(async()=>{
      const image=new Image();
      image.src="/characters/crew/powered/luffy-powered.webp";
      await image.decode();
    });
    const box=await actor.locator(".crew-figure").boundingBox();
    const x=box!.x+box!.width*.49, y=box!.y+box!.height*.45;
    // Sample in the browser as soon as the lens is painted. Polling from
    // Playwright can miss the preview during the subsecond hold.
    await actor.evaluate((node,cursor)=>{
      const mask=node.querySelector<SVGGraphicsElement>(".mask-disc")!;
      const observer=new MutationObserver(()=>{
        if (!["reveal","accumulating"].includes((node as HTMLElement).dataset.state ?? "")) return;
        const matrix=mask.getScreenCTM();
        if (!matrix || !mask.hasAttribute("transform")) return;
        const projected=new DOMPoint(0,0).matrixTransform(matrix);
        node.setAttribute("data-test-lens-error",String(Math.hypot(projected.x-cursor.x,projected.y-cursor.y)));
        observer.disconnect();
      });
      observer.observe(mask,{attributes:true,attributeFilter:["transform"]});
    },{x,y});
    await page.mouse.move(x,y);
    await expect.poll(async()=>Number(await actor.getAttribute("data-test-lens-error") ?? Infinity)).toBeLessThan(2);
    await expect(actor).toHaveAttribute("data-state","powered");
    await expect(actor.locator(".crew-reflection")).toHaveCSS("opacity","0.78");
    await page.screenshot({path:info.outputPath("gear-five.png")});
    await page.keyboard.press("Escape");
    await expect(actor).toHaveAttribute("data-state","normal");
    await page.mouse.move(1,1);
    for(const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[390,844]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.screenshot({path:info.outputPath(`living-${width}.png`)});
    }
  } else {
    await page.screenshot({path:info.outputPath("living-touch.png")});
  }
  await page.getByRole("button",{name:"Pause scene motion"}).click();
  await expect(scene).toHaveAttribute("data-environment","resting");
  const still=await pixels();
  await page.waitForTimeout(150);
  expect(await pixels()).toBe(still);
  await page.getByRole("button",{name:"Resume scene motion"}).click();
  await expect(scene).toHaveAttribute("data-environment","running");
  await page.getByRole("link",{name:"Begin the Voyage"}).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(scene).toHaveAttribute("data-environment","resting");
  expect(errors).toEqual([]);
});

test("static fallbacks retain the scene and its crew controls",async({page})=>{
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
      if(type==="2d" && this.matches(".sea-paint,.flag-cloth"))return null;
      return Reflect.apply(getContext,this,[type,...args]);
    } as typeof getContext;
  });
  await page.goto("/#home");
  await expect(page.locator("#home")).toHaveAttribute("data-environment","running");
  await expect(page.locator(".sea-paint")).toBeHidden();
  await expect(page.locator(".deck-world")).toHaveCSS("background-image",/sunny-deck-layer/);
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.locator("#home")).toHaveAttribute("data-environment","resting");
  await expect(page.getByRole("button",{name:"Pause scene motion"})).toBeHidden();
  await expect(page.locator("[data-crew=luffy] button")).toBeEnabled();
});

test("environment rests during intro replay and starts after skip",async({page})=>{
  await page.goto("/#home");
  const scene=page.locator("#home");
  await expect(scene).toHaveAttribute("data-environment","running");
  await page.getByRole("button",{name:"Replay Intro"}).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(scene).toHaveAttribute("data-environment","resting");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(scene).toHaveAttribute("data-environment","running");
});

