import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PortfolioChat from "@/components/chat/PortfolioChat";
import { streamHeaders, textReply } from "../fixtures/chat-stream";

describe("Portfolio chat composer", () => {
  it("prevents empty and whitespace-only submissions", async () => {
    const user = userEvent.setup();
    render(<PortfolioChat />);
    const input = screen.getByRole("textbox", { name: "Message the portfolio guide" });
    await waitFor(() => expect(input).toBeEnabled());
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toBeDisabled();
    await user.type(input, "   {Enter}");
    expect(send).toBeDisabled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("submits a trimmed question and displays the mocked reply", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(textReply("Visit Projects."), { headers: streamHeaders })));
    render(<PortfolioChat />);
    const input = screen.getByRole("textbox", { name: "Message the portfolio guide" });
    await waitFor(() => expect(input).toBeEnabled());
    await user.type(input, "  Where are projects?  {Enter}");
    expect(await screen.findByText("Visit Projects.")).toBeVisible();
    expect(screen.getByText("Where are projects?")).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("/api/chat");
    const body = JSON.parse(String(options?.body));
    expect(body.messages.at(-1).parts).toEqual([{ type: "text", text: "Where are projects?" }]);
    expect(input).toHaveValue("");
  });

  it("shows a retry action when the mocked route fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    render(<PortfolioChat />);
    const suggestion = screen.getByRole("button", { name: "Where can I find the projects section?" });
    await waitFor(() => expect(suggestion).toBeEnabled());
    await user.click(suggestion);
    expect(await screen.findByRole("alert")).toHaveTextContent("Connection lost");
    expect(screen.getByRole("button", { name: "Retry last question" })).toBeEnabled();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows pending and streaming states, then retries an interrupted reply", async () => {
    const user = userEvent.setup();
    let resolveResponse!: (response: Response) => void;
    let streamController!: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({ start(controller) { streamController = controller; } });
    const encoder = new TextEncoder();
    const sendChunk = (chunk: object) => streamController.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
    const fetchMock = vi.fn()
      .mockImplementationOnce(() => new Promise<Response>((resolve) => { resolveResponse = resolve; }))
      .mockResolvedValueOnce(new Response(textReply("A complete reply."), { headers: streamHeaders }));
    vi.stubGlobal("fetch", fetchMock);
    render(<PortfolioChat />);
    const suggestion = screen.getByRole("button", { name: "Where can I find the projects section?" });
    await waitFor(() => expect(suggestion).toBeEnabled());
    await user.click(suggestion);
    expect(await screen.findByRole("status", { name: "Portfolio guide is preparing a reply" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Stop generating response" })).toBeEnabled();
    resolveResponse(new Response(stream, { headers: streamHeaders }));
    sendChunk({ type: "start", messageId: "partial-reply" });
    sendChunk({ type: "text-start", id: "text-1" });
    sendChunk({ type: "text-delta", id: "text-1", delta: "Partial reply" });
    expect(await screen.findByText("Partial reply")).toBeVisible();
    expect(screen.getByText("Response streaming")).toBeInTheDocument();
    sendChunk({ type: "error", errorText: "Mock stream interrupted" });
    streamController.close();
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(screen.getByText("Partial reply")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Retry last question" }));
    expect(await screen.findByText("A complete reply.")).toBeVisible();
    expect(screen.queryByText("Partial reply")).not.toBeInTheDocument();
    expect(screen.getAllByText("Where can I find the projects section?")).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
