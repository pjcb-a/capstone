import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ContactForm from "@/components/contact/ContactForm";

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Your name"), "Test Visitor");
  await user.type(screen.getByLabelText("Email address"), "visitor@example.com");
  await user.type(screen.getByLabelText("Message"), "Hello from the portfolio.");
}

describe("contact form", () => {
  it("shows field errors and focuses the first missing field", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByLabelText("Your name")).toHaveFocus();
    expect(screen.getByText("Please enter a valid email address.")).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends the form and clears it after success", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ ok: true }));
    render(<ContactForm />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Thanks, your message was sent.");
    expect(screen.getByLabelText("Message")).toHaveValue("");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe("/api/contact");
  });

  it("keeps the message when sending fails so it can be retried", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("Offline"));
    render(<ContactForm />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("check your connection");
    expect(screen.getByLabelText("Message")).toHaveValue("Hello from the portfolio.");
  });
});
