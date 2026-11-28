import { expect, test } from "@playwright/test";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resumeHref } from "../data/resume";

test.use({video:"on"});

test("the cabin integrates its artwork, portrait and book controls",async({page},info)=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error") errors.push(m.text());});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/#home");
  await page.getByRole("link",{name:"Begin the Voyage"}).click();
  await expect(page).toHaveURL(/#about$/);
  const cabin=page.getByRole("region",{name:"The Captain"});
  const poster=cabin.getByRole("link",{name:"Enlarge wanted poster"});
  const log=cabin.getByRole("article",{name:"Captain’s Log"});
  const next=log.getByRole("button",{name:"Next entry"});
  await expect(log.getByText(/Computer Engineering student/)).toBeVisible();
  await expect(cabin.getByRole("link",{name:"Connect on LinkedIn"})).toHaveAttribute("href",/linkedin\.com/);
  await expect(cabin.getByRole("link",{name:"Explore GitHub"})).toHaveAttribute("href",/github\.com/);
  await expect(cabin.getByRole("link",{name:"Recruiter Mode"})).toHaveAttribute("href","/recruiter");
  for(const entry of ["The Craft","The Alliances","Beyond the Horizon"]) {
    await next.click();
    await expect(log.getByRole("heading",{name:entry,exact:true})).toBeVisible();
    if (entry==="The Alliances") {
      await expect(log).toContainText("Organizer · August 2026 to present");
      await expect(log).toContainText("Operations member · August 2025");
      await expect(log).toContainText("Junior Software Developer · June 2026 to present");
    }
  }
  await expect(next).toBeDisabled();
  await log.getByRole("button",{name:"Previous entry"}).press("Enter");
  await expect(log.getByRole("heading",{name:"The Alliances"})).toBeVisible();
  await log.getByLabel("Logbook entry").selectOption("0");
  await expect(log.getByRole("heading",{name:"Captain’s Log"})).toBeVisible();
  await expect(log.locator(".logbook-turn")).toHaveCSS("opacity","0");

  if (info.project.name==="mobile") await poster.tap();
  else {await poster.focus();await page.keyboard.press("Enter");}
  const viewer=page.getByRole("dialog",{name:"Wanted poster"});
  await expect(viewer.getByRole("button",{name:"Close wanted poster"})).toBeFocused();
  await viewer.getByRole("button",{name:"View portrait"}).click();
  await expect(viewer.getByAltText("Portrait of Chandrabhanu Prusty")).toBeVisible();
  if(info.project.name==="mobile") await viewer.getByRole("button",{name:"Close wanted poster"}).tap();
  else await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(poster).toBeFocused();

  await poster.evaluate(element=>element.blur());
  const snapshotStyle=".mast,.pose,.skip{visibility:hidden}";
  if(info.project.name==="desktop"){
    for(const [width,height] of [[2560,1440],[1920,1080],[1792,1008],[1600,900],[1440,900],[1366,768],[1280,800],[1024,768],[768,1024],[390,844]]) {
      await page.setViewportSize({width,height});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      const backdrop = await cabin.locator(".cabin-backdrop").boundingBox();
      expect(backdrop!.x).toBeLessThanOrEqual(0);
      expect(backdrop!.width).toBeGreaterThanOrEqual(width);
      if (width > 576) {
        const spreadBox = await log.locator(".logbook-spread").boundingBox();
        const pages = await log.locator('.logbook-entry[data-current="true"] > div').evaluateAll(els =>
          els.map(el => el.getBoundingClientRect().toJSON()));
        for (const p of pages) {
          expect(p.left).toBeGreaterThanOrEqual(spreadBox!.x);
          expect(p.right).toBeLessThanOrEqual(spreadBox!.x + spreadBox!.width);
          expect(p.top).toBeGreaterThanOrEqual(spreadBox!.y);
          expect(p.bottom).toBeLessThanOrEqual(spreadBox!.y + spreadBox!.height);
        }
      }
      if ([2560,1920,1440,1024,768,390].includes(width)) {
        await cabin.screenshot({path:info.outputPath(`cabin-${width}.png`),style:snapshotStyle});
      }
    }
  } else await cabin.screenshot({path:info.outputPath("cabin-touch.png"),style:snapshotStyle});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await log.getByRole("button",{name:"Next entry"}).click();
  await expect(log.getByRole("heading",{name:"The Craft"})).toBeVisible();
  await expect(log.locator(".logbook-turn")).toHaveCSS("opacity","0");
  expect(errors).toEqual([]);
});

test("the dossier opens the actual PDF and offers the same file for download",async({page,request})=>{
  await page.goto("/#about");
  const dossier=page.locator(".captain-dossier");
  await dossier.locator("summary").press("Enter");
  const view=dossier.getByRole("link",{name:"View Résumé"});
  await expect(view).toHaveAttribute("href","/documents/resume.pdf");
  const response=await request.get("/documents/resume.pdf");
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0,5).toString()).toBe("%PDF-");
  await expect(view).toHaveAttribute("target","_blank");
  const requested=page.context().waitForEvent("request",{
    predicate:req=>new URL(req.url()).pathname==="/documents/resume.pdf" && req.isNavigationRequest(),
  });
  const opened=page.waitForEvent("popup");
  await view.click();
  const [pdf,pdfRequest]=await Promise.all([opened,requested]);
  expect(pdfRequest.method()).toBe("GET");
  if (!pdf.isClosed()) await pdf.close();
  const downloaded=page.waitForEvent("download");
  await dossier.getByRole("link",{name:"Download Résumé"}).click();
  const file=await downloaded;
  expect(file.suggestedFilename()).toBe("Chandrabhanu-Prusty-Resume.pdf");
  expect(await file.failure()).toBeNull();
  expect(await readFile((await file.path())!)).toEqual(await response.body());
  await dossier.locator("summary").click();
  await expect(view).toBeHidden();
  await page.goto("/recruiter");
  await expect(page.getByRole("link",{name:"View Résumé"})).toHaveAttribute("href","/documents/resume.pdf");
});

test("a missing résumé resolves to the dossier fallback",async()=>{
  const emptyRoot=await mkdtemp(join(tmpdir(),"captain-missing-"));
  expect(resumeHref(emptyRoot)).toBeNull();
});

test("the complete logbook and artwork fallback remain accessible without JavaScript",async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:"reduce"});
  try {
    const page=await context.newPage();
    await page.goto(new URL("/#about",baseURL).href);
    const log=page.getByRole("article",{name:"Captain’s Log"});
    await expect(log.getByText(/Computer Engineering student/)).toBeVisible();
    await expect(log.getByRole("heading",{name:"Beyond the Horizon"})).toBeVisible();
    await expect(page.getByRole("link",{name:"Enlarge wanted poster"})).toHaveAttribute("href","/portraits/captain-wanted.png");
  } finally {await context.close();}
});
