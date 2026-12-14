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
  const visual = page.locator(".hero-portrait");
  const scene = page.locator(".portrait-frame");
  await expect.poll(() => tilt(scene)).toEqual([0, 0]);
  const heroBox = (await visual.boundingBox())!;
  await visual.hover({ position: { x: heroBox.width - 25, y: 25 } });
  await expect.poll(async () =>
    (await tilt(scene)).every((angle) => Math.abs(angle) > 1 && Math.abs(angle) <= 4),
  ).toBe(true);
  const photo = visual.locator(".portrait-photo");
  await expect.poll(async () => (await transform(photo)).scale).toBeCloseTo(1.025, 3);
  await expect.poll(async () => (await transform(photo)).y).toBeCloseTo(-11, 1);
  await page.mouse.move(10, 10);
  await expect.poll(() => tilt(scene)).toEqual([0, 0]);
  await expect.poll(async () => (await transform(photo)).scale).toBe(1);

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
  expect(await tilt(page.locator(".portrait-frame"))).toEqual([0, 0]);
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
  expect(await page.locator(".portrait-halo").evaluate((node) =>
    getComputedStyle(node).animationName,
  )).toBe("none");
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

test("portrait runs automatically without a playback button and resumes when visible", async ({ page }) => {
  await page.goto("/");
  const portrait = page.locator(".hero-portrait");
  await expect(portrait).toHaveAttribute("data-playing", "true");
  const supportsWebGL = await page.evaluate(() =>
    Boolean(document.createElement("canvas").getContext("webgl2")),
  );
  if (supportsWebGL) {
    // A shader link failure must not silently substitute the static fallback.
    await expect(portrait.locator("canvas")).toHaveAttribute("data-ready", "true");
    await expect(portrait.locator("canvas")).toHaveCSS("opacity", "1");
  } else {
    await expect(portrait.locator(".portrait-orbit-fallback")).toHaveCSS("opacity", "1");
  }

  await expect(portrait.locator("button")).toHaveCount(0);
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect(portrait).not.toBeInViewport();
  await expect(portrait).toHaveAttribute("data-playing", "false");
  await expect(portrait.locator(".code-key")).toHaveCSS("animation-play-state", "paused");
  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect(portrait).toBeInViewport();
  await expect(portrait.locator(".code-key")).toHaveCSS("animation-play-state", "running");
  await expect(portrait).toHaveAttribute("data-playing", "true");
});

test("ambient halo pauses offscreen and responds to tab visibility changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const visual = page.locator(".hero-portrait");
  const halo = page.locator(".portrait-halo");
  await expect(visual).toHaveAttribute("data-playing", "true");
  expect(await halo.evaluate((node) => getComputedStyle(node).animationDuration)).toBe("8s");
  // Headless tabs can remain visible. Exercise the browser visibility event
  // with a controlled hidden state, restoring the native property afterward.
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(visual).toHaveAttribute("data-playing", "false");
  expect(await halo.evaluate((node) => getComputedStyle(node).animationPlayState)).toBe("paused");
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(visual).toHaveAttribute("data-playing", "true");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(visual).toHaveAttribute("data-playing", "false");
  expect(await halo.evaluate((node) => getComputedStyle(node).animationPlayState)).toBe("paused");
  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect(visual).toHaveAttribute("data-playing", "true");
  expect(await halo.evaluate((node) => getComputedStyle(node).animationPlayState)).toBe("running");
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
