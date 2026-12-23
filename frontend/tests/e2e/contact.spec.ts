import { expect, test } from "@playwright/test";

for (const width of [375, 1280]) {
  test(`contact page fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    await expect(page.getByRole("heading", { name: "Connect with me" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("contact form validates, preserves a failed message and retries", async ({ page }) => {
  let submissions = 0;
  await page.route("**/api/contact", async route => {
    submissions++;
    expect(route.request().postDataJSON()).toEqual({
      name: "Test Visitor", email: "visitor@example.com", message: "Local browser test.",
    });
    await route.fulfill(submissions === 1
      ? { status: 502, json: { error: "Your message could not be sent. Please try again." } }
      : { status: 200, json: { ok: true } });
  });

  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByText("Please enter a message.")).toBeVisible();
  expect(submissions).toBe(0);
  await page.getByLabel("Your name").fill("Test Visitor");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("Message", { exact: true }).fill("Local browser test.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message could not be sent. Please try again.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("Local browser test.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Thanks, your message was sent.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");
  expect(submissions).toBe(2);
});
