import { expect, test } from "@playwright/test";

type FrameSample = { opacity: number; y: number };

test("hero enters in blocks and section reveals run only once", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  // Observe actual rendered frames, including the time before hydration.
  await page.addInitScript(() => {
    const frames: { opacity: number; y: number }[] = [];
    Object.defineProperty(window, "portfolioEntranceFrames", { value: frames });
    const start = performance.now();
    let sawEntrance = false;
    const sample = () => {
      const block = document.querySelector("#hero-title")?.parentElement;
      if (block) {
        const style = getComputedStyle(block);
        const frame = {
          opacity: Number(style.opacity),
          y: new DOMMatrixReadOnly(style.transform).m42,
        };
        frames.push(frame);
        if (frame.opacity < .95 && frame.y > 1) sawEntrance = true;
        if (sawEntrance && frame.opacity === 1 && frame.y === 0) return;
      }
      if (performance.now() - start < 12000) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto("/");
  await expect.poll(async () => {
    const frames: FrameSample[] = await page.evaluate(() =>
      Reflect.get(window, "portfolioEntranceFrames"),
    );
    return frames.some((frame) => frame.opacity < 0.95 && frame.y > 1)
      && frames.at(-1)?.opacity === 1 && frames.at(-1)?.y === 0;
  }, { timeout: 13000 }).toBe(true);

  const reveal = page.locator(".projects-grid > div").first();
  await expect(reveal).not.toBeInViewport();
  await reveal.evaluate((node) => {
    const frames: number[] = [];
    Reflect.set(window, "projectRevealFrames", frames);
    const start = performance.now();
    let sawEntrance = false;
    const sample = () => {
      const opacity = Number(getComputedStyle(node).opacity);
      frames.push(opacity);
      if (opacity < 0.95) sawEntrance = true;
      if (sawEntrance && opacity === 1) return;
      if (performance.now() - start < 12000) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await reveal.scrollIntoViewIfNeeded();
  await expect.poll(async () => {
    const frames: number[] = await page.evaluate(() => Reflect.get(window, "projectRevealFrames"));
    return frames.some((opacity) => opacity < 0.95) && frames.at(-1) === 1;
  }, { timeout: 13000 }).toBe(true);

  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect(reveal).not.toBeInViewport();
  await reveal.scrollIntoViewIfNeeded();
  const secondEntry = await reveal.evaluate((node) =>
    new Promise<number[]>((resolve) => {
      const frames: number[] = [];
      const start = performance.now();
      const sample = () => {
        frames.push(Number(getComputedStyle(node).opacity));
        if (performance.now() - start < 250) requestAnimationFrame(sample);
        else resolve(frames);
      };
      requestAnimationFrame(sample);
    }),
  );
  expect(secondEntry.every((opacity) => opacity === 1)).toBe(true);
});

test("project depth follows scrolling in both directions and stops with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const stage = page.locator(".project-stage").first();
  const preview = stage.locator(".project-window");
  await stage.scrollIntoViewIfNeeded();
  await expect(page.locator(".projects-grid > div").first()).toHaveCSS("transform", "none");
  const scaleAt = async (top: number) => {
    await stage.evaluate((element, y) => {
      window.scrollBy({ top: element.getBoundingClientRect().top - y, behavior: "instant" });
    }, top);
    return preview.evaluate((element) => new Promise<number>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const scale = getComputedStyle(element).scale;
        resolve(scale === "none" ? 1 : parseFloat(scale));
      }));
    }));
  };
  const entering = await scaleAt(810);
  const halfway = await scaleAt(570);
  const settled = await scaleAt(150);
  expect(entering).toBeGreaterThan(0.85);
  expect(entering).toBeLessThan(halfway);
  expect(halfway).toBeLessThan(settled);
  expect(settled).toBeCloseTo(1, 2);
  expect(await scaleAt(810)).toBeCloseTo(entering, 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(preview).toHaveCSS("animation-name", "none");
  expect(await scaleAt(570)).toBe(1);
  await expect(page.locator(".title-line").first()).toHaveCSS("transform", "none");
});

test("the desktop skills title stays in view while the rows scroll past", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto("/#skills");
  const title = page.locator("#skills-title");
  await expect(title).toBeInViewport();
  await expect(title.locator(".title-line")).toHaveCSS("transform", "none");
  await page.locator("#skills").evaluate((section) => {
    window.scrollBy({ top: section.getBoundingClientRect().top, behavior: "instant" });
  });
  const initial = (await title.boundingBox())!;
  const row = page.locator(".skill-card").nth(3);
  const rowBefore = (await row.boundingBox())!;
  await page.evaluate(() => window.scrollBy({ top: 160, behavior: "instant" }));
  expect((await title.boundingBox())!.y).toBeCloseTo(initial.y, 0);
  expect((await row.boundingBox())!.y).toBeLessThan(rowBefore.y - 100);
});
