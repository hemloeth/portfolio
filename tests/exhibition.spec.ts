import { expect, test } from "@playwright/test";
import { projects } from "../data/projects";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".stage")).toHaveAttribute("data-ready", "true");
});

test("all nine departments, cases, samples and artwork", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const nav = page.getByRole("navigation");
  await expect(nav.getByRole("button")).toHaveCount(9);
  for (const p of projects) {
    const link = nav.getByRole("button", { name: p.department, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title);
    await expect(page.locator(".title p")).toContainText("Concept Work");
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
  await page.getByRole("button", { name: "About" }).click();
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
  await page.getByRole("button", { name: "Previous project" }).click();
  await expect(page.locator("h1")).toHaveText("Nival");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(page.locator("h1")).toHaveText("Raakh");
  await page.getByRole("button", { name: "Index", exact: true }).click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("system reduced motion, explicit preference, camera and playback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const motion = page.getByRole("button", { name: "Reduced motion" });
  await expect(motion).toHaveAttribute("aria-pressed", "true");
  await page.locator("nav button").nth(4).click();
  const frame = page.locator("[data-current=true]");
  await expect(frame).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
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

test("@mouse wheel moves the camera and artwork can be picked directly", async ({ page }) => {
  const first = page.locator("[data-frame]").first();
  const before = await first.evaluate((el) => el.style.transform);
  await page.mouse.wheel(0, 150);
  await expect(page.locator("h1")).toHaveText("Stryde");
  await expect.poll(() => first.evaluate((el) => el.style.transform)).not.toEqual(before);
  await page.getByRole("button", { name: /Select Saanjh/ }).click();
  await expect(page.locator("h1")).toHaveText("Saanjh");
  await page.getByRole("button", { name: /Open Saanjh case/ }).click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Saanjh");
});

test("@touch vertical and horizontal swipes", async ({ page }) => {
  const client = await page.context().newCDPSession(page);
  for (const [x, y, title] of [
    [190, 140, "Stryde"],
    [60, 350, "Saanjh"],
  ] as const) {
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 190, y: 350 }],
    });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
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
        bar: rect("nav button").bottom <= innerHeight + 1 && rect(".cta").bottom < rect("nav").top,
        width: document.body.scrollWidth <= innerWidth,
        height: document.body.scrollHeight <= innerHeight + 1,
        label: rect(".stage").top - rect("header").bottom > 13,
        title: rect(".title").bottom < rect(".cta").top,
        action: rect(".cta").bottom < rect("nav").top,
      };
    });
    expect
      .soft(fit, width + "x" + height)
      .toEqual({ bar: true, width: true, height: true, label: true, title: true, action: true });
  }
});
