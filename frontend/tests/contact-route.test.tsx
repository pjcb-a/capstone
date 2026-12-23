import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const message = { name: "Test Visitor", email: "visitor@example.com", message: "Hello from the portfolio." };

function request(body: unknown) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

afterEach(() => vi.unstubAllEnvs());

describe("contact endpoint", () => {
  it("rejects invalid input without contacting the provider", async () => {
    vi.stubEnv("FORMSPREE_FORM_ID", "test123");
    const response = await POST(request({ name: "  ", email: "invalid", message: "" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email address.",
      message: "Please enter a message.",
    } });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("reports missing configuration without claiming delivery", async () => {
    vi.stubEnv("FORMSPREE_FORM_ID", "");
    const response = await POST(request(message));
    expect(response.status).toBe(503);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("forwards only the validated fields to the configured form", async () => {
    vi.stubEnv("FORMSPREE_FORM_ID", "test123");
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ ok: true }));
    const response = await POST(request({ ...message, name: " Test Visitor ", extra: "ignored" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("https://formspree.io/f/test123");
    expect(options?.headers).toMatchObject({ Referer: "http://localhost/contact" });
    expect(JSON.parse(String(options?.body))).toEqual(message);
  });

  it.each([429, 500])("handles a provider HTTP %i response", async status => {
    vi.stubEnv("FORMSPREE_FORM_ID", "test123");
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status }));
    const response = await POST(request(message));
    expect(response.status).toBe(status === 429 ? 429 : 502);
  });

  it("handles a provider connection failure", async () => {
    vi.stubEnv("FORMSPREE_FORM_ID", "test123");
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("Connection failed"));
    expect((await POST(request(message))).status).toBe(502);
  });

  it("rejects malformed and oversized requests", async () => {
    const malformed = new Request("http://localhost/api/contact", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{",
    });
    expect((await POST(malformed)).status).toBe(400);
    expect((await POST(request({ ...message, message: "x".repeat(65_000) }))).status).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });
});
