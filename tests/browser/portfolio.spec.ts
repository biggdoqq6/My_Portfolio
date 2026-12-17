import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { hasContactEmail } from "../../src/lib/contact";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const recipient = process.env.CONTACT_EMAIL?.trim() || null;

for (const [name, width, height] of [
  ["mobile", 375, 812],
  ["tablet", 768, 1024],
  ["desktop", 1440, 1000],
] as const) {
  test(`${name}: responsive layout, valid links and no browser errors`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "A curious mind.",
    );
    await expect(
      page.getByText("Heang", { exact: true }).first(),
    ).toBeVisible();
    const portrait = page.getByRole("img", { name: "Portrait of Heang" });
    await expect(portrait).toBeVisible();
    await expect.poll(() =>
      portrait.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
    ).toBe(true);
    await expect(page.locator(".project-card")).toHaveCount(3);
    await expect(page.locator(".skill-card")).toHaveCount(7);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    expect(await page.locator('a[href="#"]').count()).toBe(0);
    const invalidAnchors = await page
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .filter(
            (link) =>
              !document.getElementById(link.getAttribute("href")!.slice(1)),
          )
          .map((link) => link.getAttribute("href")),
      );
    expect(invalidAnchors).toEqual([]);
    // Scroll through the complete page so every reveal and section is inspected.
    for (const section of [
      "about",
      "skills",
      "projects",
      "education",
      "contact",
    ]) {
      await page.locator(`#${section}`).scrollIntoViewIfNeeded();
      await expect(page.locator(`#${section}`)).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await mkdir("artifacts", { recursive: true });
    await page.screenshot({
      path: `artifacts/portfolio-${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
    await page.screenshot({
      path: `artifacts/hero-${name}.png`,
      animations: "disabled",
    });
    expect(errors).toEqual([]);
  });
}

test("desktop CTAs scroll to the correct section and update navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("link", { name: "View Projects", exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Projects", exact: true }),
  ).toHaveAttribute("aria-current", "location");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await expect(page).toHaveURL(/#home$/);
  await page.getByRole("link", { name: "Contact Me", exact: true }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(
    page.getByRole("button", { name: "Prepare email" }),
  ).toBeVisible();
});

test("mobile navigation supports Escape, focus return and link selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeHidden();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Skills", exact: true })
    .click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeHidden();
  await expect(page.locator('.mobile-nav a[href="#skills"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
});

test("contact form validates fields and uses the configured recipient", async ({
  page,
}) => {
  await page.goto("/#contact");
  const form = page.getByRole("form", { name: "Contact form" });
  expect(
    await form.evaluate((element: HTMLFormElement) => element.checkValidity()),
  ).toBe(false);
  await page.getByLabel("Your name", { exact: true }).fill("Test visitor");
  await page.getByLabel("Email address", { exact: true }).fill("invalid-email");
  await page
    .getByLabel("Your message", { exact: true })
    .fill("Hello from the browser test.");
  expect(
    await form.evaluate((element: HTMLFormElement) => element.checkValidity()),
  ).toBe(false);
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  expect(
    await form.evaluate((element: HTMLFormElement) => element.checkValidity()),
  ).toBe(true);
  const submit = form.getByRole("button", { name: "Prepare email" });
  const emailLink = page.locator('#contact a[href^="mailto:"]');
  if (hasContactEmail(recipient)) {
    await expect(emailLink).toHaveAttribute("href", `mailto:${recipient}`);
    await expect(emailLink).toContainText(recipient);
    // Keep the test isolated from the user's clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (value: string) => { Reflect.set(window, "copiedEmail", value); } },
      });
    });
    const copy = page.getByRole("button", { name: "Copy email address" });
    await copy.click();
    await expect(copy).toHaveText("Copied");
    expect(await page.evaluate(() => Reflect.get(window, "copiedEmail"))).toBe(recipient);
    await expect(submit).toBeEnabled();
    await expect(form).toContainText("opens your email app");
    // Exercise the submit handler without opening an external email client.
    await form.getByLabel("Your message").fill("   ");
    await submit.click();
    await expect(form.getByRole("status")).toContainText("Please enter");
  } else {
    await expect(emailLink).toHaveCount(0);
    await expect(submit).toBeDisabled();
    await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
    await expect(form.getByRole("status")).toHaveText("Contact details coming soon");
  }
});

test("reduced motion disables background loops, parallax and smooth scrolling", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-portrait")).toHaveAttribute(
    "data-playing",
    "false",
  );
  expect(
    await page
      .locator(".portrait-birds path").first()
      .evaluate((element) => getComputedStyle(element).animationName),
  ).toBe("none");
  expect(
    await page
      .locator("html")
      .evaluate((element) => getComputedStyle(element).scrollBehavior),
  ).toBe("auto");
  await page.locator(".hero-portrait").hover({ position: { x: 120, y: 120 } });
  await expect(page.locator(".hero-portrait")).toHaveAttribute("data-view", "photo");
  expect(
    await page
      .locator(".portrait-frame")
      .evaluate((element) => getComputedStyle(element).transform),
  ).toBe("none");
});

test("the content remains readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto("http://localhost:3000");
  await expect(page.locator(".portrait-photo")).toHaveCSS("opacity", "1");
  await expect(page.locator(".portrait-ink")).toHaveCSS("opacity", "0");
  expect(
    await page.locator(".hero-content > div").evaluateAll((blocks) =>
      blocks.every((node) => getComputedStyle(node).opacity === "1"),
    ),
  ).toBe(true);
  expect(
    await page.locator(".hero-portrait").evaluate((node) => getComputedStyle(node).opacity),
  ).toBe("1");
  await expect(
    page.getByRole("heading", { name: "A growing toolkit." }),
  ).toBeVisible();
  expect(
    await page
      .locator(".about-story")
      .evaluate((element) => getComputedStyle(element).opacity),
  ).toBe("1");
  await context.close();
});
