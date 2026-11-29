import { expect, test } from "@playwright/test";
import { chartRegions } from "../data/world";
import { auditRoute, routeLength, sailingRoute } from "../scenes/sailing-route";

test.use({ launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-logging"] } });

test("chart clearance covers the Going Merry hull and a margin through Reverse Mountain", () => {
  expect(chartRegions).toHaveLength(6);
  expect(auditRoute()).toMatchObject({ clearance: 10, navigable: true });
  expect(auditRoute().shallowest).toBeLessThan(-3);
  expect(routeLength).toBeGreaterThan(1000);
  const route = sailingRoute.getSpacedPoints(100);
  for (const z of [-120, 0, 120]) {
    expect(route.some(point => Math.abs(point.x) < 16 && Math.abs(point.z - z) < 10)).toBeTruthy();
  }
});

test("loads the ship on demand and pauses sailing when the canvas leaves the viewport", async ({ page }, info) => {
  test.setTimeout(100_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  let shipRequests = 0;
  page.on("request", request => { if (request.url().endsWith("/going-merry-preview.glb")) shipRequests++; });
  await page.goto("/#home", { waitUntil: "domcontentloaded" });
  expect(shipRequests).toBe(0);
  const stage = page.locator(".journey-stage");
  const canvas = stage.locator("canvas");
  await expect(canvas).toHaveCount(0);
  const shipResponse = page.waitForResponse(response => response.url().endsWith("/going-merry-preview.glb"));
  await stage.scrollIntoViewIfNeeded();
  expect((await shipResponse).ok()).toBeTruthy();
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35_000 });
  await expect(canvas).toHaveAttribute("data-route", "clear");
  await expect(stage).toHaveAttribute("data-quality", info.project.name === "mobile" ? "compact" : "full");
  const camera = page.getByLabel("Camera", { exact: true });
  await camera.selectOption("follow");
  await expect(canvas).toHaveAttribute("data-view", "follow");
  await page.getByRole("button", { name: "Start voyage", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause voyage" })).toBeVisible();
  await page.mouse.move(8, 4);
  await expect.poll(async () => Number(await canvas.getAttribute("data-progress")), { timeout: 46000 }).toBeGreaterThan(2);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(stage).toHaveAttribute("data-active", "false");
  const frame = await canvas.getAttribute("data-frames");
  await page.waitForTimeout(320);
  await expect(canvas).toHaveAttribute("data-frames", frame!);
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-active", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { get: () => "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(stage).toHaveAttribute("data-active", "false");
  const backgroundFrame = await canvas.getAttribute("data-frames");
  await page.waitForTimeout(250);
  await expect(canvas).toHaveAttribute("data-frames", backgroundFrame!);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "visibilityState");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(stage).toHaveAttribute("data-active", "true");
  await page.getByRole("button", { name: "Pause voyage" }).click();
  await expect(stage).toHaveAttribute("data-playing", "false");
  const position = await canvas.getAttribute("data-progress");
  await page.waitForTimeout(320);
  await expect(canvas).toHaveAttribute("data-progress", position!);
  await camera.selectOption("passage");
  await expect(canvas).toHaveAttribute("data-view", "passage");
  await expect(page.locator("#journey-title")).toHaveText("The Grand Line");
  await expect(page.locator("#journey")).toHaveCSS("background-color", "rgb(16, 43, 56)");
  expect(await stage.evaluate(element => Math.abs(element.getBoundingClientRect().width - document.documentElement.clientWidth) < 1)).toBeTruthy();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();
  expect(shipRequests).toBe(1);
  expect(errors).toEqual([]);
});

test("reduced motion keeps the initial scene still and manual camera changes immediate", async ({ page }) => {
  test.setTimeout(75_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  await stage.scrollIntoViewIfNeeded();
  const canvas = stage.locator("canvas");
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35_000 });
  await expect(stage).toHaveAttribute("data-reduced", "true");
  await expect(canvas).toHaveAttribute("data-progress", "0.00");
  const camera = page.getByLabel("Camera", { exact: true });
  await camera.focus();
  await camera.press("End");
  await expect(camera).toHaveValue("shore");
  await expect(canvas).toHaveAttribute("data-view", "shore");
  await expect(canvas).toHaveAttribute("data-settled", "true");
  await expect(page.getByRole("button", { name: "Start voyage", exact: true })).toBeEnabled();
  await expect(canvas).toHaveAttribute("data-progress", "0.00");
});

test("without WebGL the region descriptions and HTML journey remain available", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-status", "unavailable");
  await expect(stage.locator("canvas")).toHaveCount(0);
  await expect.poll(() => stage.locator(".journey-poster img").evaluate(image => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await page.getByText("Chart of the Six Regions").click();
  await expect(page.locator("#journey dt")).toHaveCount(6);
  await expect(page.getByRole("heading", { name: "Ports of call" })).toBeAttached();
  await expect(page.locator("#journey .route li").first()).toBeAttached();
});

test("a missing ship leaves the world and timeline available", async ({ page }) => {
  await page.route("**/going-merry-preview.glb", route => route.fulfill({ status: 404, body: "Unavailable" }));
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-status", "model-error", { timeout: 20000 });
  await expect(page.getByRole("button", { name: "Start voyage", exact: true })).toBeDisabled();
  await page.getByLabel("Camera", { exact: true }).selectOption("aerial");
  await expect(stage.locator("canvas")).toHaveAttribute("data-view", "aerial");
  await expect(page.getByRole("heading", { name: "Ports of call" })).toBeAttached();
});

test("a lost context offers a fresh view and releases the interrupted canvas", async ({ page }) => {
  test.setTimeout(100_000);
  await page.goto("/#journey");
  const stage = page.locator(".journey-stage");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35000 });
  const canvas = stage.locator("canvas");
  await canvas.evaluate(element => {
    const extension = (element as HTMLCanvasElement).getContext("webgl2")?.getExtension("WEBGL_lose_context");
    if (!extension) throw new Error("Context loss extension was unavailable");
    extension.loseContext();
  });
  await expect(stage).toHaveAttribute("data-status", "context-lost");
  await expect(canvas).toHaveCount(0);
  await page.getByRole("button", { name: "Reload 3D view" }).click();
  await expect(stage).toHaveAttribute("data-status", "ready", { timeout: 35000 });
  await expect(canvas).toHaveAttribute("data-progress", "0.00");
});
