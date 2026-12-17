import { expect, test, type Locator } from "@playwright/test";

async function tilt(element: Locator) {
  return element.evaluate((node: HTMLElement) => [
    parseFloat(node.style.getPropertyValue("--tilt-x")),
    parseFloat(node.style.getPropertyValue("--tilt-y")),
  ]);
}

async function transform(element: Locator) {
  return element.evaluate((node) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform);
    return { x: matrix.m41, y: matrix.m42, scale: matrix.m11 };
  });
}

async function hoverProjectCorner(card: Locator) {
  await expect.poll(() => tilt(card)).toEqual([0, 0]);
  await card.scrollIntoViewIfNeeded();
  // A positioned locator.hover() can scroll the corner a second time and
  // move the card out from under the pointer. Use its actual viewport position.
  const box = (await card.boundingBox())!;
  await card.page().mouse.move(box.x + box.width - 50, box.y + 50);
}

test("desktop tilt stays bounded and resets; project thumbnails zoom on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const card = page.locator(".project-card").first();
  await hoverProjectCorner(card);
  await expect.poll(async () =>
    (await tilt(card)).every((angle) => Math.abs(angle) > 1 && Math.abs(angle) <= 3),
  ).toBe(true);
  const thumbnail = card.locator(".project-thumbnail img");
  await expect.poll(async () => (await transform(thumbnail)).scale).toBeCloseTo(1.035, 3);
  await page.screenshot({
    path: "artifacts/projects-interaction.png",
    animations: "disabled",
  });
  await page.mouse.move(10, 10);
  await expect.poll(() => tilt(card)).toEqual([0, 0]);
  await expect.poll(async () => (await transform(thumbnail)).scale).toBe(1);
  await expect.poll(async () => (await transform(card)).y).toBe(0);
});

test("keyboard project focus gives lift and outline; live links keep their targets", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.mouse.move(10, 10);
  await page.keyboard.press("Tab");
  const card = page.locator(".project-card").first();
  const link = card.getByRole("link", { name: "Live Demo" });
  await link.focus();
  await expect(link).toBeFocused();
  await expect.poll(async () => (await transform(card)).y).toBe(-4);
  expect(await link.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe("solid");
  expect((await transform(card.locator("img"))).scale).toBe(1);
  const links = page.getByRole("link", { name: "Live Demo" });
  const urls = [
    "https://khmer-code-academy-kf62.vercel.app/",
    "https://heang.site/",
    "https://biggdoqq.com/",
  ];
  for (const [index, url] of urls.entries()) {
    await expect(links.nth(index)).toHaveAttribute("href", url);
    await expect(links.nth(index)).toHaveAttribute("target", "_blank");
    await expect(links.nth(index)).toHaveAttribute("rel", "noopener noreferrer");
  }
});

test("skill/software cards and CTA arrows give subtle hover feedback", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const cta = page.getByRole("link", { name: "View Projects", exact: true });
  // Hover after the entrance has settled so Playwright won't scroll a moving target.
  await expect(page.locator(".hero-content > div").last()).toHaveCSS("transform", "none");
  await expect(cta).toBeInViewport({ ratio: 1 });
  await cta.hover();
  await expect.poll(async () => (await transform(cta.locator("svg"))).x).toBe(3);
  for (const [cardSelector, iconSelector] of [
    [".skill-card", ".skill-icon"],
    [".software-project-card", ".software-project-icon"],
  ]) {
    const card = page.locator(cardSelector).first();
    await card.hover();
    await expect.poll(async () => (await transform(card)).y).toBe(-3);
    await expect.poll(async () => (await transform(card.locator(iconSelector))).y).toBe(-2);
    await page.mouse.move(10, 10);
    await expect.poll(async () => (await transform(card)).y).toBe(0);
  }
});

for (const width of [375, 1440]) {
  test(`touch at ${width}px leaves cards static and links usable`, async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width, height: 1000 },
      baseURL: "http://localhost:3000",
    });
    const page = await context.newPage();
    await page.goto("/");
    expect(await page.evaluate(() => matchMedia("(pointer: fine)").matches)).toBe(false);
    const card = page.locator(".project-card").first();
    // Let the project enter before tapping. A corner tap can trigger another
    // smooth scroll and move the Live Demo link during touch activation.
    const entry = page.locator(".projects-grid > div").first();
    await entry.scrollIntoViewIfNeeded();
    await expect(entry).toHaveAttribute("data-arrived", "true");
    await expect(entry).toHaveCSS("transform", "none");
    await card.locator(".project-thumbnail").tap();
    expect(await tilt(card)).toEqual([0, 0]);
    expect((await transform(card)).y).toBe(0);
    expect((await transform(card.locator("img"))).scale).toBe(1);
    // Intercept only the outgoing demo so this checks touch activation without
    // depending on a third-party site's uptime or making changes there.
    await context.route("https://khmer-code-academy-kf62.vercel.app/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>Live demo</title>" }),
    );
    const popupPromise = page.waitForEvent("popup");
    await card.getByRole("link", { name: "Live Demo" }).tap();
    const popup = await popupPromise;
    await expect(popup).toHaveURL("https://khmer-code-academy-kf62.vercel.app/");
    await context.close();
  });
}

test("tablet mouse input never enables desktop tilt or screenshot zoom", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  await page.locator(".hero-portrait").hover({ position: { x: 25, y: 25 } });
  expect((await transform(page.locator(".portrait-frame"))).scale).toBe(1);
  expect((await transform(page.locator(".portrait-photo"))).scale).toBe(1);
  const card = page.locator(".project-card").first();
  await card.hover({ position: { x: 25, y: 25 } });
  expect(await tilt(card)).toEqual([0, 0]);
  expect((await transform(card)).y).toBe(0);
  expect((await transform(card.locator("img"))).scale).toBe(1);
});

test("changing to reduced motion immediately resets tilt, zoom and all hover movement", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const card = page.locator(".project-card").first();
  await hoverProjectCorner(card);
  await expect.poll(async () =>
    (await tilt(card)).some((angle) => Math.abs(angle) > 1),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => tilt(card)).toEqual([0, 0]);
  await expect.poll(async () => (await transform(card)).y).toBe(0);
  expect((await transform(card.locator("img"))).scale).toBe(1);
  await expect(page.locator(".hero-portrait")).toHaveAttribute("data-playing", "false");
  await expect(page.locator(".portrait-birds path").first()).toHaveCSS("animation-name", "none");
  for (const [cardSelector, iconSelector] of [
    [".skill-card", ".skill-icon"],
    [".software-project-card", ".software-project-icon"],
  ]) {
    const target = page.locator(cardSelector).first();
    await target.hover();
    expect((await transform(target)).y).toBe(0);
    expect((await transform(target.locator(iconSelector))).y).toBe(0);
  }
  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect.poll(() =>
    page.locator(".hero-content > div").evaluateAll((blocks) =>
      blocks.every((node) =>
        getComputedStyle(node).opacity === "1"
        && new DOMMatrixReadOnly(getComputedStyle(node).transform).m42 === 0,
      ),
    ),
  ).toBe(true);
});

test("the Ink Wash introduction settles on the photo and pointer strokes dry away", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const portrait = page.locator(".hero-portrait");
  await expect(portrait).toBeEnabled();
  await expect(portrait).toHaveAttribute("data-view", "painting");
  await expect(portrait).toHaveAttribute("data-view", "photo");
  await expect(portrait.locator(".portrait-photo")).toHaveCSS("opacity", "1");
  await expect(portrait.locator("button")).toHaveCount(0);
  const box = (await portrait.boundingBox())!;
  await page.mouse.move(box.x + box.width * .45, box.y + box.height * .32);
  await expect(portrait).toHaveAttribute("data-view", "painting");
  const canvas = portrait.locator("canvas");
  await expect(canvas).toHaveCSS("opacity", "1");
  const [corner, center] = await canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!;
    return [
      ctx.getImageData(0, 0, 1, 1).data[3],
      ctx.getImageData(el.width / 2, el.height / 2, 1, 1).data[3],
    ];
  });
  expect(corner).toBe(0);
  // Filtered transparent PNG pixels can land just below full opacity.
  expect(center).toBeGreaterThan(245);
  await expect(portrait).toHaveAttribute("data-view", "photo");
  await page.mouse.move(10, 10);
  await expect.poll(async () => (await transform(portrait.locator(".portrait-frame"))).x).toBe(0);
});

test("touch and keyboard switch the whole portrait without a separate control", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  await page.goto("http://localhost:3000/");
  const portrait = page.getByRole("button", { name: "Ink Wash portrait of Heang" });
  await expect(portrait).toHaveAttribute("data-view", "photo");
  await portrait.tap();
  await expect(portrait).toHaveAttribute("aria-pressed", "true");
  await expect(portrait).toHaveAttribute("data-view", "ink");
  await expect(portrait.locator(".portrait-ink")).toHaveCSS("opacity", "1");
  await portrait.press("Enter");
  await expect(portrait).toHaveAttribute("data-view", "photo");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await portrait.press("Space");
  await expect(portrait).toHaveAttribute("data-view", "ink");
  await expect(portrait.locator("canvas")).toHaveCSS("opacity", "0");
  await page.close();
});

test("ink lighting follows local time and reduced motion leaves a still scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("2026-10-01T12:00:00"));
  await page.goto("/");
  const portrait = page.locator(".hero-portrait");
  await expect(portrait).toBeEnabled();
  const elevation = () => portrait.evaluate((el) => el.style.getPropertyValue("--sun-y"));
  const noon = await elevation();
  await expect(portrait.locator(".ink-sun")).toHaveCSS("animation-name", "none");
  await expect(portrait.locator(".valley-mist").first()).toHaveCSS("animation-name", "none");
  const path = portrait.locator(".portrait-birds path").first();
  const still = await path.getAttribute("transform");
  await portrait.hover();
  expect(await path.getAttribute("transform")).toBe(still);
  await page.clock.setFixedTime(new Date("2026-10-01T20:00:00"));
  await page.reload();
  await expect(portrait).toBeEnabled();
  expect(parseFloat(await elevation())).toBeGreaterThan(parseFloat(noon));
});

test("the flock pauses offscreen and responds to tab visibility changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const visual = page.locator(".hero-portrait");
  const wings = page.locator(".portrait-birds path").first();
  await expect(visual).toHaveAttribute("data-playing", "true");
  const position = () => wings.getAttribute("transform");
  const start = await position();
  const pose = await wings.getAttribute("d");
  await expect.poll(position).not.toBe(start);
  await expect.poll(() => wings.getAttribute("d")).not.toBe(pose);
  const mist = page.locator(".high-mist");
  await expect(mist).toHaveCSS("animation-play-state", "running");
  // Headless tabs can remain visible. Exercise the browser visibility event
  // with a controlled hidden state, restoring the native property afterward.
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(visual).toHaveAttribute("data-playing", "false");
  await expect(mist).toHaveCSS("animation-play-state", "paused");
  const hidden = await position();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await position()).toBe(hidden);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(visual).toHaveAttribute("data-playing", "true");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(visual).toHaveAttribute("data-playing", "false");
  await expect(mist).toHaveCSS("animation-play-state", "paused");
  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect(visual).toHaveAttribute("data-playing", "true");
  await expect(mist).toHaveCSS("animation-play-state", "running");
  await expect.poll(position).not.toBe(hidden);
  await page.screenshot({ path: "artifacts/hero-interaction.png", animations: "disabled" });
});

for (const width of [375, 1440]) {
  test(`language icons move right without a button and pause on hover at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const card = page.locator(".skill-languages");
    // A smooth hash scroll can move the strip out from under the pointer.
    await card.scrollIntoViewIfNeeded();
    const list = card.getByRole("list");
    await expect(list).toHaveCount(1);
    await expect(list.getByRole("listitem")).toHaveText([
      "C", "C++", "Python", "JavaScript", "TypeScript", "Dart",
    ]);
    await expect.poll(() => list.locator("img").evaluateAll((images: HTMLImageElement[]) =>
      images.filter((img) => img.complete && img.naturalWidth > 0).length,
    )).toBe(6);
    await expect(list).toHaveCSS("animation-play-state", "running");
    const position = () => list.evaluate((el) => el.getBoundingClientRect().left);
    const start = await position();
    await expect.poll(position).toBeGreaterThan(start + 2);

    await expect(card.locator("button")).toHaveCount(0);
    await card.locator("[data-running]").hover();
    await expect(list).toHaveCSS("animation-play-state", "paused");
    const rows = card.locator("ul");
    await expect(rows).toHaveCount(2);
    const [first, copy] = await rows.evaluateAll((uls) => uls.map((ul) => {
      const rect = ul.getBoundingClientRect();
      const tops = Array.from(ul.children, (child) => child.getBoundingClientRect().top);
      return { left: rect.left, right: rect.right, lines: new Set(tops).size };
    }));
    expect(first.lines).toBe(1);
    expect(first.right).toBeCloseTo(copy.left, 0);
    await page.mouse.move(5, 5);
    await expect(list).toHaveCSS("animation-play-state", "running");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(rows).toHaveCount(1);
    await expect(list).toHaveCSS("animation-name", "none");
    await expect(card.getByRole("button")).toHaveCount(0);
    expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}
