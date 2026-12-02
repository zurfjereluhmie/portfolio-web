import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/about");
});

test("has title", async ({ page }) => {
  await expect(page).toHaveTitle("About Me | Jérémie Zurflüh");
  await page.goto("/fr/about");
  await expect(page).toHaveTitle("À propos de moi | Jérémie Zurflüh");
});

test.describe("links", () => {
  test("internal links resolve", async ({ page, request }) => {
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute("href") ?? ""),
      );

    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of new Set(hrefs)) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }
  });

  test("external links use https", async ({ page }) => {
    const hrefs = await page
      .locator("a")
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute("href") ?? ""),
      );

    for (const href of hrefs) {
      if (href.startsWith("http")) {
        expect(href).toMatch(/^https:\/\//);
      }
    }
  });
});
