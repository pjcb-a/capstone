import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PortfolioSectionTool from "@/components/chat/PortfolioSectionTool";
import { lookupPortfolioSection } from "@/lib/portfolio-sections";

describe("PortfolioSectionTool", () => {
  it("announces a lookup while its input is streaming", () => {
    render(<PortfolioSectionTool part={{ type: "tool-getPortfolioSection", toolCallId: "1", state: "input-streaming", input: {} }} />);
    expect(within(screen.getByRole("status")).getByText(/preparing the section request/i)).toBeVisible();
  });

  it("shows the requested section while checking published routes", () => {
    render(<PortfolioSectionTool part={{ type: "tool-getPortfolioSection", toolCallId: "2", state: "input-available", input: { section: "projects" } }} />);
    expect(within(screen.getByRole("status")).getByText("projects")).toBeVisible();
  });

  it("shows the result status, summary and destination", () => {
    const output = lookupPortfolioSection("projects");
    render(<PortfolioSectionTool part={{ type: "tool-getPortfolioSection", toolCallId: "3", state: "output-available", input: { section: "projects" }, output }} />);
    expect(screen.getByRole("heading", { name: "Projects" })).toBeVisible();
    expect(screen.getByText(output.status)).toBeVisible();
    expect(screen.getByText(output.summary)).toBeVisible();
    expect(screen.getByRole("link", { name: "Open Projects" })).toHaveAttribute("href", "/projects");
  });

  it("offers recovery for an unexpected lookup failure", () => {
    render(<PortfolioSectionTool part={{ type: "tool-getPortfolioSection", toolCallId: "4", state: "output-error", input: { section: "projects" }, errorText: "Lookup unavailable" }} />);
    const alert = screen.getByRole("alert");
    expect(within(alert).getByRole("heading", { name: "Section unavailable" })).toBeVisible();
    expect(within(alert).getByText("Lookup unavailable")).toBeVisible();
  });
});
