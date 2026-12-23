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

  it("keeps internal reasoning out of the visible transcript", () => {
    render(<ChatMessage active={false} message={assistant([
      { type: "reasoning", text: "Internal reasoning" },
      { type: "text", text: "Published answer" },
    ])} />);
    expect(screen.getByText("Published answer")).toBeVisible();
    expect(screen.queryByText("Internal reasoning")).not.toBeInTheDocument();
  });
});
