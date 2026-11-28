import { expect, test } from "@playwright/test";
import { crew } from "../data/crew";

test("the deck retains all ten individual silhouettes across review sizes", async ({ page }, info) => {
  const errors: string[] = [];
  const images = new Set<string>();
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => {
    if (response.ok()) images.add(new URL(response.url()).pathname);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("list", { name: /Thousand Sunny/ }).getByRole("listitem")).toHaveCount(10);
  for (const member of crew) {
    await expect.poll(() => images.has(member.normal.src)).toBe(true);
    expect(images.has(member.powered.src)).toBe(false);
  }
  for (const file of ["sunrise-ocean","sunny-deck-layer","straw-hat-flag"]) {
    expect(images.has(`/environments/romance-dawn/${file}.webp`)).toBe(true);
  }
  for (const [width,height] of [[1920,1080],[1440,900],[1280,800],[768,1024],[390,844]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(() => window.scrollTo({top:0,behavior:"instant"}));
    for (const rect of await page.locator(".crew-figure").evaluateAll(elements =>
      elements.map(element => element.getBoundingClientRect().toJSON()))) {
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(width);
      expect(rect.height).toBeGreaterThan(25);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const cta = page.getByRole("link", { name: "Begin the Voyage" });
    await expect(cta).toBeInViewport();
    expect(await cta.evaluate(link => {
      const box = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(box.right - 4, box.top + box.height / 2));
    })).toBe(true);
    if (info.project.name === "desktop") await page.screenshot({path:`test-results/romance-dawn-${width}.png`});
  }
  await page.getByRole("link",{name:"Begin the Voyage"}).click();
  await expect(page).toHaveURL(/#about$/);
  expect(errors).toEqual([]);
});

test("a failed ocean layer selects the complete ship painting", async ({page}) => {
  await page.route("**/sunrise-ocean.webp", route => route.abort());
  await page.goto("/#home");
  await expect(page.locator("#home")).toHaveAttribute("data-deck-fallback","");
  await expect(page.getByRole("link",{name:"Begin the Voyage"})).toBeVisible();
});
