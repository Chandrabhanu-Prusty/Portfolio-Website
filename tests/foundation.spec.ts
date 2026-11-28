import { test, expect } from "@playwright/test";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { projects } from "../data/projects";
import { achievements } from "../data/achievements";
import { characters } from "../data/characters";
import { skills } from "../data/skills";
import { deriveJourney } from "../lib/journey";
test("content joins and journey publication rules",()=>{
 const records=[...education,...experience,...projects,...achievements];
 expect(new Set(records.map(r=>r.id)).size).toBe(records.length);
 for(const project of projects) expect(characters.some(c=>c.id===project.characterId)).toBe(true);
 for(const category of skills) for(const id of category.projectIds) expect(projects.some(p=>p.id===id)).toBe(true);
 const route=deriveJourney(records);
 expect(route.some(r=>r.id==="ltts")).toBe(false);
 expect(route.find(r=>r.id==="gdg-organizer")?.date.value).toBe("2026-08");
 const added={...education[4],id:"new-stop",title:"New milestone"};
 expect(deriveJourney([...records,added]).some(r=>r.id==="new-stop")).toBe(true);
 expect(deriveJourney(records,{vesit:{hidden:true}}).some(r=>r.id==="vesit")).toBe(false);
});
test("foundation is readable, responsive and error-free",async({page},testInfo)=>{
 const errors:string[]=[]; page.on("pageerror",e=>errors.push(e.message)); page.on("console",m=>{ if(m.type()==="error") errors.push(m.text()); });
 await page.addInitScript(() => sessionStorage.setItem("grand-line.transmission.v1","1")); await page.goto("/"); await expect(page).toHaveTitle("Chandrabhanu Prusty — The Grand Line");
 await expect(page.getByRole("heading",{level:1})).toContainText("The Grand Line");
 await expect(page.getByRole("link",{name:"Explore GitHub"})).toHaveAttribute("href","https://github.com/Chandrabhanu-Prusty");
 await page.keyboard.press("Tab"); await expect(page.getByRole("link",{name:"Skip to content"})).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator("main").click();
 await expect(page.locator("#home .dawn-footer")).toContainText("Chandrabhanu Prusty");
 await page.emulateMedia({reducedMotion:"reduce"}); await expect(page.locator("main")).toBeVisible(); expect(errors).toEqual([]);
 await page.screenshot({path:testInfo.outputPath("foundation.png"),fullPage:true});
});
test("content survives disabled JavaScript",async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false}); const page=await context.newPage(); await page.goto("http://127.0.0.1:3100/"); await expect(page.locator("main")).toContainText("Computer Engineering"); await context.close();
});
