import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ChatMessage from "@/components/chat/ChatMessage";
import type { PortfolioMessage } from "@/lib/ai/portfolio-message";
import { lookupPortfolioSection, SECTION_NOT_FOUND_MESSAGE } from "@/lib/portfolio-sections";

const assistant = (parts: PortfolioMessage["parts"]): PortfolioMessage => ({
  id: "assistant-1", role: "assistant", parts,
});

describe("ChatMessage", () => {
  it("shows a pending status for an active assistant with no visible parts", () => {
    render(<ChatMessage message={assistant([])} active slow />);
    const status = screen.getByRole("status", { name: "Portfolio guide is preparing a reply" });
    expect(within(status).getByText(/still working/i)).toBeVisible();
  });

  it("renders no empty article for a completed empty message", () => {
    const { container } = render(<ChatMessage message={assistant([])} active={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("labels user messages and updates streamed assistant text", () => {
    const { rerender } = render(<ChatMessage message={{ id: "user-1", role: "user", parts: [{ type: "text", text: "Where are projects?" }] }} active={false} />);
    expect(within(screen.getByRole("article")).getByText("You")).toBeVisible();
    rerender(<ChatMessage message={assistant([{ type: "text", text: "Open" }])} active />);
    expect(screen.getByText("Open")).toBeVisible();
    rerender(<ChatMessage message={assistant([{ type: "text", text: "Open Projects." }])} active={false} />);
    expect(screen.getByText("Open Projects.")).toBeVisible();
  });

  it("renders mixed text and a completed section lookup in order", () => {
    render(<ChatMessage active={false} message={assistant([
      { type: "text", text: "Here is the route." },
      { type: "tool-getPortfolioSection", toolCallId: "lookup-1", state: "output-available", input: { section: "projects" }, output: lookupPortfolioSection("projects") },
      { type: "text", text: "You can explore it now." },
    ])} />);
    const article = screen.getByRole("article");
    expect(within(article).getByText("Here is the route.")).toBeVisible();
    expect(within(article).getByRole("link", { name: "Open Projects" })).toHaveAttribute("href", "/projects");
    expect(within(article).getByText("You can explore it now.")).toBeVisible();
  });

  it("shows the lookup error and a recovery link", () => {
    render(<ChatMessage active={false} message={assistant([
      { type: "tool-getPortfolioSection", toolCallId: "lookup-2", state: "output-error", input: { section: "services" }, errorText: SECTION_NOT_FOUND_MESSAGE },
    ])} />);
    const alert = screen.getByRole("alert");
    expect(within(alert).getByRole("heading", { name: "Nothing here yet" })).toBeVisible();
    expect(within(alert).getByRole("link", { name: /browse the projects page/i })).toHaveAttribute("href", "/projects");
  });

  it("keeps unsupported SDK parts out of the visible transcript", () => {
    render(<ChatMessage active={false} message={assistant([
      { type: "reasoning", text: "Internal reasoning" },
      { type: "reasoning-file", mediaType: "image/png", url: "https://example.com/reasoning.png" },
      { type: "file", mediaType: "text/plain", url: "https://example.com/file.txt" },
      { type: "source-url", sourceId: "source-1", url: "https://example.com", title: "Hidden source" },
      { type: "source-document", sourceId: "source-2", mediaType: "text/plain", title: "Hidden document" },
      { type: "custom", kind: "provider.example" },
      { type: "dynamic-tool", toolName: "other", toolCallId: "other-1", state: "input-available", input: {} },
      { type: "data-example", data: { value: "internal" } },
      { type: "step-start" },
      { type: "text", text: "Published answer" },
    ])} />);
    expect(screen.getByRole("article")).toHaveTextContent(/^Portfolio guidePublished answer$/);
    expect(screen.queryByText("Internal reasoning")).not.toBeInTheDocument();
  });

  it("updates the section card as the tool streams, checks, and returns", () => {
    const part = { type: "tool-getPortfolioSection", toolCallId: "lookup-1" } as const;
    const { rerender } = render(<ChatMessage active message={assistant([
      { ...part, state: "input-streaming", input: {} },
    ])} />);
    expect(within(screen.getByRole("status")).getByText(/preparing the section request/i)).toBeVisible();
    rerender(<ChatMessage active message={assistant([
      { ...part, state: "input-available", input: { section: "projects" } },
    ])} />);
    expect(within(screen.getByRole("status")).getByText("projects")).toBeVisible();
    rerender(<ChatMessage active={false} message={assistant([
      { ...part, state: "output-available", input: { section: "projects" }, output: lookupPortfolioSection("projects") },
    ])} />);
    expect(screen.getByRole("link", { name: "Open Projects" })).toHaveAttribute("href", "/projects");
  });
});
