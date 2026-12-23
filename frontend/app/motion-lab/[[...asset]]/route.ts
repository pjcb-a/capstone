import { readFile } from "node:fs/promises";
import path from "node:path";

const contentTypes: Record<string, string> = {
  "index.html": "text/html; charset=utf-8",
  "lab.css": "text/css; charset=utf-8",
  "lab.js": "text/javascript; charset=utf-8",
  "state-button.js": "text/javascript; charset=utf-8",
};

// Serve the same standalone demo locally and on Sites.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ asset?: string[] }> },
) {
  const { asset } = await params;
  if (!asset?.length) {
    return Response.redirect(new URL("/motion-lab/index.html", request.url), 307);
  }
  const name = asset.length === 1 ? asset[0] : "";
  if (!Object.hasOwn(contentTypes, name)) return new Response("Not found", { status: 404 });
  const contentType = contentTypes[name];

  const file = await readFile(path.join(process.cwd(), "motion-lab", "dist", name));
  return new Response(file, {
    headers: { "Content-Type": contentType, "Cache-Control": "no-cache" },
  });
}
