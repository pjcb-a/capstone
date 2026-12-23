import { expect, test } from "@playwright/test";
import axe from "axe-core";

for (const width of [375, 1280]) {
  test(`portfolio accessibility at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 812 });

    for (const route of ["/", "/projects", "/projects/kasundo", "/about", "/experience", "/contact", "/health", "/chat", "/motion-lab"]) {
      await page.goto(route);
      if (route === "/" && width === 375) {
        await page.locator(".mobile-navigation summary").click();
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
        const finiteAnimations = document.getAnimations().filter(animation =>
          Number.isFinite(animation.effect?.getComputedTiming().endTime));
        await Promise.all(finiteAnimations.map(animation => animation.finished.catch(() => undefined)));
      });
      await page.evaluate(axe.source);
      const violations = await page.evaluate(async () => {
        const checker = (window as unknown as { axe: typeof axe }).axe;
        const results = await checker.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        });
        return results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }));
      });
      expect(violations, route).toEqual([]);
    }
  });
}
