import { expect, test } from "@playwright/test";
import { projects } from "../data/projects";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".walk")).not.toHaveAttribute("data-mode", "pending", { timeout: 20000 });
});

test("the 3D guide waves, pauses and opens the first room", async ({ page, isMobile }) => {
  const canvas = page.locator("canvas.rendered");
  await expect(canvas).toBeVisible({ timeout: 35000 });
  const clip = isMobile
    ? { x: 145, y: 200, width: 100, height: 120 }
    : { x: 910, y: 310, width: 220, height: 230 };
  const photo = () => page.screenshot({ clip });
  const first = await photo();
  await expect.poll(async () => !(await photo()).equals(first)).toBe(true);
  await page.getByRole("button", { name: "Reduced motion" }).click();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  const still = await photo();
  await page.waitForTimeout(340);
  expect((await photo()).equals(still)).toBe(true);
  if (isMobile) await page.touchscreen.tap(195, 267);
  else await page.mouse.click(1020, 406);
  await expect(canvas).toHaveAttribute("data-progress", "0.0000");
  await expect(page.locator("h1")).toHaveText("Raakh");
});

test("all nine departments, cases, samples and artwork", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const nav = page.getByRole("navigation");
  await expect(nav.locator(".strip button")).toHaveCount(9);
  for (const p of projects) {
    const link = nav.getByRole("button", { name: p.department, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
    await expect(page.locator(".info p")).toContainText("Concept Work");
    await page.getByRole("button", { name: "View case study" }).click();
    const panel = page.getByRole("dialog");
    await expect(panel).toHaveAccessibleName(p.title);
    await expect(panel.locator(".eyebrow")).toContainText("Concept work");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText([
      "Brief",
      "Creative approach",
      "Deliverables",
      p.sample.label,
    ]);
    await expect(panel.getByRole("listitem")).toHaveCount(p.deliverables.length);
    await expect
      .poll(() => panel.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    for (const [label, copy] of p.sample.steps) {
      await panel.getByRole("button", { name: label, exact: true }).click();
      await expect(panel.locator(".samples p")).toHaveText(copy);
    }
    await panel.getByRole("button", { name: "Close" }).click();
  }
  expect(errors).toEqual([]);
});

test("index, deep links, modal sequence and keyboard", async ({ page }) => {
  if (!(await page.locator(".bio-link").isVisible())) await page.locator(".browse").click();
  await page.getByRole("button", { name: "About", exact: true }).click();
  await page.getByText("Browse projects").click();
  await expect(page.locator(".listing button")).toHaveCount(9);
  await page.getByRole("button", { name: /Email Marketing Forma/ }).click();
  await expect(page.locator("h1")).toHaveText("Forma");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("h1")).toHaveText("Nival");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("h1")).toHaveText("Raakh");
  await page.locator(".cta").click();
  await page.getByText("Next case study").click();
  await expect(page).toHaveURL(/#paid-ads\/case$/);
  await page.reload();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Stryde");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Home");
  await page.getByRole("button", { name: "Previous exhibit" }).click();
  await expect(page.locator("h1")).toHaveText("Nival");
  await page.getByRole("button", { name: "Next exhibit" }).click();
  await expect(page.locator("h1")).toHaveText("Raakh");
  await page.getByRole("button", { name: "Index", exact: true }).click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("system reduced motion, explicit preference, camera and playback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const motion = page.getByRole("button", { name: "Reduced motion" });
  await expect(motion).toHaveAttribute("aria-pressed", "true");
  await page.locator(".strip button").nth(4).click();
  await expect(page.locator(".walk")).toHaveAttribute("data-room", "4");
  await expect(page.locator("h1")).toHaveText("Parallax");
  await page.locator(".cta").click();
  await expect(page.locator(".title-film")).toHaveCount(0);
  await page.locator(".play").click();
  await expect(page.locator(".title-film")).toBeVisible();
  await page.locator(".play").click();
  await expect(page.locator(".title-film")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await motion.click();
  await page.reload();
  await expect(motion).toHaveAttribute("aria-pressed", "false");
});

test("@mouse walk, turn, select the projector and reach all nine physical exhibits", async ({ page }) => {
  const canvas = page.locator("canvas.rendered");
  await expect(canvas).toBeVisible({ timeout: 25000 });
  const progress = () => canvas.evaluate((el) => Number(el.dataset.progress));
  await expect(page.locator(".skills button")).toHaveCount(9);
  await page.getByRole("button", { name: "Explore SEO" }).click();
  await expect(page.locator("h1")).toHaveText("Saanjh");
  await page.locator(".signature").click();
  await expect.poll(progress).toBe(-1);
  await page.locator(".entrance .cta").click();
  await expect.poll(progress).toBe(0);
  await page.mouse.click(816, 486);
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Raakh");
  await page.keyboard.press("Escape");
  await page.mouse.click(1050, 480);
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Raakh");
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, 822);
  await expect.poll(progress, { timeout: 9000 }).toBeGreaterThan(0.44);
  expect(await progress()).toBeLessThan(0.6);
  await expect(canvas).toHaveAttribute("data-gait", "0.000");
  await page.locator(".strip button").nth(1).click();
  await expect(page.locator("h1")).toHaveText("Stryde");
  for (let i = 1; i < 9; i++) {
    await page.locator(".walk").evaluate((el, i) => {
      el.scrollTop = ((el.scrollHeight - el.clientHeight) * (i + 1)) / 9;
    }, i);
    await expect.poll(progress, { timeout: 10000 }).toBe(i);
    await expect(page.locator("h1")).toHaveText(projects[i].title);
    const shot = () => page.screenshot({ clip: { x: 950, y: 305, width: 345, height: 324 } });
    const before = await shot();
    await expect.poll(async () => !(await shot()).equals(before)).toBe(true);
    if (i === 1) {
      await page.mouse.click(749, 338);
      await expect(page.getByRole("dialog")).toHaveAccessibleName("Stryde");
      await page.keyboard.press("Escape");
    }
  }
});
test("return from Analytics and pivot again mid-corridor", async ({ page }) => {
  const canvas = page.locator("canvas.rendered");
  await expect(canvas).toBeVisible({ timeout: 30000 });
  await page.locator(".strip button").last().click();
  await expect(canvas).toHaveAttribute("data-progress", "8.0000");
  const scroll = async (amount: number) => {
    await page.mouse.wheel(0, amount);
    await expect.poll(async () => Number(await canvas.getAttribute("data-gait"))).toBeGreaterThan(0.05);
    await expect(canvas).toHaveAttribute("data-gait", "0.000");
  };
  await scroll(-650);
  await expect(canvas).toHaveAttribute("data-returning", "1.000");
  await scroll(325);
  await expect(canvas).toHaveAttribute("data-returning", "0.000");
});

test("@mouse retry without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...rest: unknown[]) {
        return type === "webgl2" ? null : Reflect.apply(get, this, [type, ...rest]);
      },
    });
  });
  await page.reload();
  await expect(page.locator(".walk")).toHaveAttribute("data-mode", "unsupported", { timeout: 15000 });
  await page.getByRole("button", { name: "Branding", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Kori");
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
  await expect(page.locator(".room img")).toHaveCount(0);
});

test("@touch starts in live 3D and moves with a swipe", async ({ page }) => {
  const canvas = page.locator("canvas.rendered");
  await expect(canvas).toBeVisible({ timeout: 25000 });
  await expect(page.locator(".room img")).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-progress", "-1.0000");
  const client = await page.context().newCDPSession(page);
  for (let i = 0; i <= 6; i++) {
    await client.send("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      touchPoints: [{ x: 180, y: 340 - i * 42 }],
    });
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(async () => Number(await canvas.getAttribute("data-progress"))).toBeGreaterThan(-0.95);
  await page.getByRole("button", { name: "Branding", exact: true }).tap();
  await expect(canvas).toHaveAttribute("data-progress", "3.0000");
  await page.locator(".cta").tap();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Kori");
});

test("controls fit small phones, tablets and desktop", async ({ page, isMobile }) => {
  const sizes = isMobile
    ? [
        [320, 568],
        [360, 640],
        [375, 667],
        [390, 844],
        [430, 932],
        [844, 390],
        [667, 375],
        [768, 1024],
        [412, 780],
        [393, 852],
      ]
    : [
        [1280, 720],
        [1366, 768],
        [1440, 900],
        [1920, 1080],
        [1024, 768],
        [900, 600],
        [1536, 864],
      ];
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const fit = await page.evaluate(() => {
      const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      return {
        bar: rect(".stops").bottom <= innerHeight + 1 && rect(".stops").right <= innerWidth + 1,
        width: document.body.scrollWidth <= innerWidth,
        height: document.body.scrollHeight <= innerHeight + 1,
        label: rect(".mast").bottom < rect(".info").top,
        title: rect(".info p").bottom < rect(".cta").top,
        action: rect(".cta").bottom < rect(".stops").top || rect(".cta").right < rect(".stops").left,
      };
    });
    expect
      .soft(fit, width + "x" + height)
      .toEqual({ bar: true, width: true, height: true, label: true, title: true, action: true });
  }
});
