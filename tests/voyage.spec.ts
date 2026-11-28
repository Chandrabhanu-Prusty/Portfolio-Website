import {test,expect} from "@playwright/test";
test("chapter navigation, project notes and archive filters",async({page},info)=>{
 await page.goto("/#home");
 for(const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[390,844]]){
  await page.setViewportSize({width,height});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(info.project.name==="desktop" && [390,1440].includes(width)) await page.screenshot({path:"test-results/voyage-"+width+".png"});
 }
 await page.getByLabel("Log Pose chapter navigation").click();
 await page.getByRole("navigation",{name:"Log Pose"}).getByText("Projects",{exact:true}).click();
 await page.getByRole("button",{name:"Next project"}).click();
 await expect(page.locator("#projects h3")).toHaveText("Project BEN");
 await page.getByRole("link",{name:"Read project notes"}).click();
 await expect(page.getByRole("heading",{level:1})).toHaveText("Project BEN");
 await page.goto("/#archive");
 await page.getByLabel("Search repositories").fill("devops");
 await expect(page.locator("#archive li")).toHaveCount(1);
 await page.getByRole("combobox",{name:/Language/}).selectOption("Python");
 await page.getByLabel("Search repositories").fill("no-such-repository");
 await expect(page.getByText("0 repositories")).toBeVisible();
 await page.goto("/recruiter");
 await expect(page.getByRole("heading",{name:"Education"})).toBeVisible();
});

