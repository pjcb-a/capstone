import { expect, test } from "@playwright/test";
import { chatStream, streamHeaders, textReply } from "../fixtures/chat-stream";
import { lookupPortfolioSection } from "../../lib/portfolio-sections";

test("a visitor asks for Projects, follows the result, and restores the conversation", async ({ page }) => {
  let releaseFirstResponse!: () => void;
  const firstResponse = new Promise<void>((resolve) => { releaseFirstResponse = resolve; });
  let requests = 0;
  await page.route("**/api/chat", async (route) => {
    requests++;
    expect(route.request().method()).toBe("POST");
    const body = route.request().postDataJSON();
    expect(body.messages.at(-1).parts[0].text).toBe(requests === 1 ? "Where can I find the projects section?" : "What is published?");
    if (requests === 1) {
      await firstResponse;
      const body = chatStream([
        { type: "start", messageId: "assistant-projects" },
        { type: "tool-input-available", toolCallId: "projects-lookup", toolName: "getPortfolioSection", input: { section: "projects" } },
        { type: "tool-output-available", toolCallId: "projects-lookup", output: lookupPortfolioSection("projects") },
        { type: "text-start", id: "answer" },
        { type: "text-delta", id: "answer", delta: "The Projects page is ready to explore." },
        { type: "text-end", id: "answer" },
        { type: "finish", finishReason: "stop" },
      ]);
      await route.fulfill({ headers: streamHeaders, body });
    } else {
      await route.fulfill({ headers: streamHeaders, body: textReply("Projects is published.") });
    }
  });

  await page.goto("/");
  await page.getByRole("link", { name: "AI Guide" }).click();
  await expect(page).toHaveURL(/\/chat$/);
  await expect(page.getByRole("heading", { name: "Portfolio guide" })).toBeVisible();
  await page.getByRole("button", { name: "Where can I find the projects section?" }).click();
  await expect(page.getByRole("status", { name: "Portfolio guide is preparing a reply" })).toBeVisible();
  releaseFirstResponse();
  await expect(page.getByText("The Projects page is ready to explore.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Projects" })).toHaveAttribute("href", "/projects");
  await page.getByRole("textbox", { name: "Message the portfolio guide" }).fill("What is published?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Projects is published.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Projects is published.")).toBeVisible();
  await page.getByRole("link", { name: "Open Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  expect(requests).toBe(2);
});
