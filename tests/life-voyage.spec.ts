import { expect, test } from "@playwright/test";
import { checkpoints } from "../data/checkpoints";
import { voyagePorts } from "../data/voyage-ports";
import { createVoyage, voyageTiming } from "../lib/voyage-controller";
import { voyageLegs, voyageRouteAudits } from "../scenes/sailing-route";

test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-logging"] } });

test("all six checkpoints have the requested order, exact docks and surveyed approaches", () => {
  expect(checkpoints.map(({ id }) => id)).toEqual(["birth", "school", "secondary", "college", "isa", "gdg"]);
  expect(checkpoints[1].date).toBeUndefined();
  expect(checkpoints[2].date).toBeUndefined();
  expect(checkpoints[5].date?.value).toBe("2026-08");
  expect(voyageRouteAudits().every(route => route.navigable)).toBeTruthy();
  for (const [index, leg] of voyageLegs.entries()) {
    expect(leg.path.getPointAt(0).x).toBeCloseTo(voyagePorts[index].dock[0]);
    expect(leg.path.getPointAt(1).x).toBeCloseTo(voyagePorts[index + 1].dock[0]);
    expect(leg.path.getPointAt(1).z).toBeCloseTo(voyagePorts[index + 1].dock[1]);
  }
});

test("the single clock pauses reading and ends the voyage after six arrivals", () => {
  const controller = createVoyage(checkpoints.map(entry => entry.dwell));
  controller.start();
  controller.start();
  for (const [index, entry] of checkpoints.entries()) {
    expect(controller.snapshot()).toMatchObject({ phase: "arriving", index });
    controller.tick(voyageTiming.title, 0);
    expect(controller.snapshot().phase).toBe("revealing");
    controller.tick(voyageTiming.panel, 0);
    expect(controller.snapshot().phase).toBe("dwelling");
    expect(controller.elapsed()).toBe(0);
    controller.tick(2, 0);
    controller.pause();
    controller.tick(9, 0);
    controller.resume();
    controller.read(true);
    controller.tick(9, 0);
    expect(controller.elapsed()).toBe(2);
    controller.read(false);
    controller.tick(2.99, 0);
    expect(controller.snapshot().phase).toBe("dwelling");
    controller.tick(.02, 0);
    if (index < 5) {
      expect(controller.snapshot().phase).toBe("leaving");
      controller.tick(voyageTiming.exit, 0);
      expect(controller.snapshot().phase).toBe("departing");
      const duration = voyageLegs[index].duration;
      controller.tick(.6, duration);
      expect(controller.speedFraction).toBeLessThan(1);
      controller.tick(duration - 1.1, duration);
      expect(controller.snapshot().phase).toBe("approaching");
      controller.tick(1, duration);
    } else {
      expect(entry.id).toBe("gdg");
      expect(controller.snapshot()).toMatchObject({ phase: "completed", visited: 63 });
    }
  }
  controller.tick(20, 0);
  expect(controller.snapshot().phase).toBe("completed");
  controller.start();
  controller.select(4);
  controller.select(2);
  controller.tick(20, 0);
  expect(controller.snapshot()).toMatchObject({ phase: "dwelling", index: 2, manual: true });
  controller.continue(true);
  expect(controller.snapshot()).toMatchObject({ index: 3, manual: true });
});

test("manual log navigation, pause, expanded reading and completion survive input and resize", async ({ page }) => {
  test.setTimeout(125000);
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  const canvas = stage.locator("canvas");
  await stage.evaluate(node => node.scrollIntoView({ block: "nearest", behavior: "instant" }));
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35000 });
  const log = page.getByRole("navigation", { name: "Voyage Log Pose" });
  await expect(log.getByRole("button")).toHaveCount(6);
  await stage.evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(stage).toHaveAttribute("data-active", "true");
  await expect(stage.locator(".voyage-labels span:visible")).toHaveCount(6, { timeout: 15000 });
  await page.getByRole("button", { name: "Start voyage", exact: true }).click();
  await expect(stage).toHaveAttribute("data-phase", "dwelling", { timeout: 20000 });
  await expect(stage.getByRole("heading", { name: "The Beginning" })).toBeVisible();
  await page.getByRole("button", { name: "Pause voyage" }).click();
  const elapsed = await canvas.getAttribute("data-elapsed");
  await page.waitForTimeout(550);
  await expect(canvas).toHaveAttribute("data-elapsed", elapsed!);
  await page.getByRole("button", { name: "Resume voyage" }).click();
  await expect.poll(async () => Number(await canvas.getAttribute("data-elapsed"))).toBeGreaterThan(Number(elapsed));
  await log.getByRole("button", { name: "04 College" }).click();
  await log.getByRole("button", { name: "05 ISA" }).click();
  await expect(canvas).toHaveAttribute("data-position", "330.00,67.00");
  await expect(stage.getByRole("heading", { name: "ISA", exact: true })).toBeVisible();
  await stage.getByText("Read more", { exact: true }).click();
  await expect(stage.getByText(/Prompt to Product/)).toBeVisible();
  const before = await canvas.getAttribute("data-position");
  await page.setViewportSize({ width: 760, height: 950 });
  await expect(canvas).toHaveAttribute("data-position", before!);
  await log.getByRole("button", { name: "04 College" }).click();
  await stage.getByRole("button", { name: "Continue voyage" }).click();
  await page.mouse.move(8, 4);
  await expect(stage).toHaveAttribute("data-checkpoint", "isa", { timeout: 20000 });
  await expect(stage).toHaveAttribute("data-phase", "dwelling", { timeout: 20000 });
  await stage.getByText("Read more", { exact: true }).click();
  await page.mouse.move(8, 4);
  await stage.getByText("Read more", { exact: true }).evaluate(node => (node as HTMLElement).blur());
  const holdStarted = await canvas.getAttribute("data-elapsed");
  await page.waitForTimeout(5500);
  await expect(stage).toHaveAttribute("data-phase", "dwelling");
  expect(Number(await canvas.getAttribute("data-elapsed")) - Number(holdStarted)).toBeLessThan(.3);
  await log.getByRole("button", { name: "06 GDG" }).click();
  await expect(stage.getByText("Promoted to Organizer in August 2026.")).toBeVisible();
  await stage.getByRole("button", { name: "Continue voyage" }).click();
  await expect(stage).toHaveAttribute("data-phase", "completed");
  await expect(stage.getByText("The voyage has only just begun.")).toBeVisible();
  await expect(stage.getByRole("link", { name: "Continue to Devil Fruit Arsenal" })).toHaveAttribute("href", "#skills");
  await expect(canvas).toHaveAttribute("data-speed", "0.00");
});

test("reduced motion changes ports directly and keeps the current checkpoint still", async ({ page }) => {
  test.setTimeout(55000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  await stage.evaluate(node => node.scrollIntoView({ block: "nearest", behavior: "instant" }));
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35000 });
  await page.getByRole("button", { name: "Start voyage", exact: true }).click();
  await expect(stage).toHaveAttribute("data-phase", "dwelling");
  await page.getByRole("navigation", { name: "Voyage Log Pose" }).getByRole("button", { name: "03 Higher Secondary" }).click();
  const canvas = stage.locator("canvas");
  await expect(canvas).toHaveAttribute("data-position", "-15.00,230.00");
  const heave = await canvas.getAttribute("data-heave");
  await page.waitForTimeout(400);
  await expect(canvas).toHaveAttribute("data-heave", heave!);
  await expect(stage.getByRole("heading", { name: "Higher Secondary Education" })).toBeVisible();
});
