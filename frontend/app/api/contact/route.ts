import { validateContact } from "@/lib/contact";

const maxBodySize = 64_000;
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return Response.json({ error: "Please send a JSON request." }, { status: 415, headers });
  }

  if (Number(request.headers.get("content-length")) > maxBodySize) {
    return Response.json({ error: "Your message is too large." }, { status: 413, headers });
  }

  let input: unknown;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > maxBodySize) {
      return Response.json({ error: "Your message is too large." }, { status: 413, headers });
    }
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: "Please check your message." }, { status: 400, headers });
  }

  const result = validateContact(input);
  if (!result.ok) {
    return Response.json({ errors: result.errors }, { status: 400, headers });
  }

  const formId = process.env.FORMSPREE_FORM_ID?.trim();
  if (!formId || !/^[a-zA-Z0-9]+$/.test(formId)) {
    return Response.json({ error: "The contact form is temporarily unavailable." }, { status: 503, headers });
  }

  try {
    const response = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Referer: new URL("/contact", request.url).toString(),
      },
      body: JSON.stringify(result.data),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

    if (response.status === 429) {
      return Response.json({ error: "The form is busy. Please try again later." }, { status: 429, headers });
    }
    if (!response.ok) {
      return Response.json({ error: "Your message could not be sent. Please try again." }, { status: 502, headers });
    }
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ error: "Your message could not be sent. Please try again." }, { status: 502, headers });
  }
}
