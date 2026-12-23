import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/portfolio");
});

test("has title", async ({ page }) => {
  await expect(page).toHaveTitle("Portfolio | Jérémie Zurflüh");
  await page.goto("/fr/portfolio");
  await expect(page).toHaveTitle("Portfolio | Jérémie Zurflüh");
});

test("archived projects are not listed", async ({ page }) => {
  for (const url of ["/portfolio", "/fr/portfolio", "/", "/fr"]) {
    await page.goto(url);
    await expect(page.locator(".app-card").first()).toBeAttached();
    await expect(page.locator('.app-card[href*="todoapp"]')).toHaveCount(0);
  }
});

test("project cards render their images", async ({ page }) => {
  const images = page.locator(".app-card img");
  const count = await images.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const image = images.nth(i);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate(
          (element: HTMLImageElement) =>
            element.complete && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("detail pages do not scroll horizontally", async ({ page }) => {
    const hrefs = await page
      .locator(".app-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("href")));

    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of hrefs) {
      if (!href) continue;
      await page.goto(href);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, href).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("portfolio", () => {
  test.skip("check all article links", async ({ page }) => {
    const links = await page.locator(".app-card").all();
    const linksHref = await Promise.all(
      links.map(async (link) => await link.getAttribute("href")),
    );
    const englishLinksCount = linksHref.length;
    for (const link of linksHref) {
      if (!link) continue;
      const response = await page.goto(link);
      expect(response?.status()).toBe(200);
    }
    await page.goto("/fr/portfolio");
    const frenchLinks = await page.locator(".app-card").all();
    const frenchLinksHref = await Promise.all(
      frenchLinks.map(async (link) => await link.getAttribute("href")),
    );
    expect(frenchLinksHref.length).toBe(englishLinksCount);

    for (const link of frenchLinksHref) {
      if (!link) continue;
      const response = await page.goto(link);
      expect(response?.status()).toBe(200);
    }
  });
});
