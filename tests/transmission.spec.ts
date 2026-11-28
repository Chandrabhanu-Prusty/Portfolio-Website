import {test,expect} from "@playwright/test";
test.use({video:"on"});

test("first transmission, skip, replay, and always-on sound",async({page})=>{
 const errors:string[]=[];
 page.on("pageerror",error=>errors.push(error.message));
 page.on("console",msg=>{if(msg.type()==="error") errors.push(msg.text())});
 await page.goto("/");
 const dialog=page.getByRole("dialog");
 await expect(dialog).toBeVisible();
 await expect(dialog.getByRole("button",{name:/sound/i})).toHaveCount(0);
 await expect(dialog.locator("video")).toHaveJSProperty("muted",false);
 await dialog.getByRole("button",{name:"Skip Intro"}).click();
 await expect(dialog).toHaveCount(0);
 await page.reload();
 await expect(page.getByRole("button",{name:"Replay Intro"})).toBeVisible();
 await expect(dialog).toHaveCount(0);
 await page.getByRole("button",{name:"Replay Intro"}).click();
 await expect(dialog.getByRole("button",{name:/sound/i})).toHaveCount(0);
 await expect(dialog.locator("video")).toHaveJSProperty("muted",false);
 await page.keyboard.press("Escape");
 await expect(dialog).toHaveCount(0);
 expect(errors).toEqual([]);
});

test("direct routes and reduced motion bypass the prologue",async({page})=>{
 for(const route of ["/#journey","/recruiter","/projects/ben"]){
  await page.goto(route);
  await expect(page.locator("main")).toBeVisible();
  await expect(page.locator("dialog.transmission")).toHaveCount(0);
 }
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toBeVisible();
 await expect(page.locator("dialog.transmission")).toHaveCount(0);
});

test.describe("cinematic review",()=>{

 test("video sequence reaches Romance Dawn",async({page},info)=>{
  const errors: string[] = [];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",message=>{if(message.type()==="error") errors.push(message.text())});
  await page.goto("/");
  const dialog=page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.evaluate(root => {
   const observer = new MutationObserver(() => {
    if (root.getAttribute("data-stage") === "wipe") {
     document.documentElement.dataset.testSawWipe = "true";
     observer.disconnect();
    }
   });
   observer.observe(root, { attributes: true, attributeFilter: ["data-stage"] });
  });
  const video = dialog.locator("video");
  await expect(video).toHaveAttribute("poster", "/cinematics/moshi-moshi/poster.webp");
  expect((await page.request.get("/cinematics/moshi-moshi/poster.webp")).ok()).toBe(true);
  await expect(video).toHaveJSProperty("muted",false);
  await expect.poll(async () =>
   (await dialog.getAttribute("data-stage")) === "await-gesture" ||
   (await video.evaluate((v: HTMLVideoElement) => v.currentTime > .2))
  ).toBe(true);
  if ((await dialog.getAttribute("data-stage")) === "await-gesture") {
   await dialog.locator(".cabin").click();
  }
  await expect.poll(()=>video.evaluate((v: HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(.2);
  expect(await video.evaluate((v: HTMLVideoElement)=>[v.videoWidth,v.videoHeight])).toEqual([1920,1080]);
  await expect.poll(()=>video.evaluate((v: HTMLVideoElement & {webkitAudioDecodedByteCount?: number})=>
   v.webkitAudioDecodedByteCount ?? 0)).toBeGreaterThan(0);
  await expect(page.locator("audio")).toHaveCount(0);
  await page.screenshot({path:info.outputPath("opening.png")});
  await expect(dialog).toHaveAttribute("data-stage","dialogue",{timeout:10000});
  const cueTime = await video.evaluate((v: HTMLVideoElement)=>v.currentTime);
  expect(cueTime).toBeGreaterThanOrEqual(6.10);
  expect(cueTime).toBeLessThan(7.07);
  await page.screenshot({path:info.outputPath("cue.png")});
  await expect(dialog.locator(".typed")).toHaveText("Moshi Moshi~");
  expect(await video.evaluate((v: HTMLVideoElement)=>v.currentTime)).toBeGreaterThanOrEqual(7.07);
  await expect(dialog.locator(".typed")).toBeVisible();
  if (await video.count()) {
   await video.evaluate((v: HTMLVideoElement)=>v.pause()).catch(()=>{});
   await page.screenshot({path:info.outputPath("established.png")});
   if (await video.count()) {
    await video.evaluate((v: HTMLVideoElement)=>v.play()).catch(()=>{});
   }
  }
  await expect(dialog).toHaveCount(0,{timeout:10000});
  await expect(page.locator("html")).toHaveAttribute("data-test-saw-wipe","true");
  await page.screenshot({path:info.outputPath("homepage.png")});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.getByLabel("Log Pose chapter navigation")).toBeVisible();
  await expect(page.locator("video")).toHaveCount(0);
  expect(errors).toEqual([]);
 });
});


test("an unavailable clip falls back and keeps Skip working",async({page})=>{
 await page.route("**/cinematics/moshi-moshi/intro.mp4",route=>route.abort());
 await page.goto("/");
 const dialog=page.getByRole("dialog");
 await expect(dialog).toHaveAttribute("data-visual","procedural");
 await dialog.getByRole("button",{name:"Skip Intro"}).click();
 await expect(dialog).toHaveCount(0);
});
