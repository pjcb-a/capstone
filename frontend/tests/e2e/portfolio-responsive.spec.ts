import { expect, test } from "@playwright/test";

const routes = [
  "/", "/projects", "/projects/kasundo", "/projects/streako", "/projects/gohan",
  "/about", "/experience", "/contact", "/health", "/chat", "/motion-lab",
];

for (const width of [375, 768, 1280]) {
  test(`portfolio routes fit at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 812 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.ok(), route).toBeTruthy();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, route).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}

test("mobile menu opens, closes with Escape and closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.locator(".mobile-navigation");
  const toggle = menu.locator("summary");
  await toggle.click();
  await expect(menu).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await menu.getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(menu).not.toHaveAttribute("open", "");
});

test("project links and artwork load", async ({ page }) => {
  await page.goto("/");
  const image = page.locator("img[alt='']");
  await expect(image).toHaveJSProperty("complete", true);
  expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("link", { name: "View all projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.getByRole("link", { name: /Kasundo/ }).click();
  await expect(page.getByRole("heading", { name: "Kasundo" })).toBeVisible();
  await page.getByRole("link", { name: "Back to projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
});

test("each published internal link opens its destination", async ({ page, baseURL }) => {
  test.setTimeout(180_000);
  const origin = new URL(baseURL!).origin;
  const checked = new Set<string>();
  await page.setViewportSize({ width: 1280, height: 900 });

  for (const route of routes) {
    await page.goto(route);
    const links = await page.locator("a[href]:not(.skip-link)").filter({ visible: true }).evaluateAll(elements =>
      elements.map(element => ({ raw: element.getAttribute("href")!, url: (element as HTMLAnchorElement).href })));

    for (const link of links) {
      const destination = new URL(link.url);
      if (destination.origin !== origin || checked.has(destination.href)) continue;
      checked.add(destination.href);
      await page.goto(route);
      await page.locator(`a[href=${JSON.stringify(link.raw)}]`).filter({ visible: true }).first().click();
      const expectedPath = destination.pathname === "/motion-lab" ? "/motion-lab/index.html" : destination.pathname;
      await expect(page).toHaveURL(url => url.pathname === expectedPath && url.hash === destination.hash);
      if (destination.hash) {
        expect(await page.evaluate(hash => Boolean(document.getElementById(decodeURIComponent(hash.slice(1)))), destination.hash)).toBeTruthy();
      }
    }
  }
});

test("keyboard users can skip to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});
