import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const source = new URL("motion-lab/dist/", root);
const [html, css, controller, demo] = await Promise.all(
  ["index.html", "lab.css", "state-button.js", "lab.js"].map(
    (name) => readFile(new URL(name, source), "utf8"),
  ),
);
const stylesheet = '<link rel="stylesheet" href="./lab.css">';
const script = '<script type="module" src="./lab.js"></script>';
const exportClass = "export class StateButton";
const importController = 'import { StateButton } from "./state-button.js";';
for (const [content, marker] of [[html, stylesheet], [html, script], [controller, exportClass], [demo, importController]]) {
  assert.ok(content.includes(marker), `Missing export marker: ${marker}`);
}
const javascript = [
  controller.replace(exportClass, "class StateButton"),
  demo.replace(importController, ""),
].join("\n").replace(/<\/script/gi, "<\\/script");
const standalone = html
  .replace(stylesheet, `<style>\n${css}\n</style>`)
  .replace(script, "")
  .replace("</body>", `<script>\n${javascript}\n</script>\n  </body>`)
  .replace(/^[\t ]+$/gm, "");
const output = new URL("checkpoint-evidence/FE-AA1-Buttons-with-a-Brain.html", root);
await writeFile(output, standalone);
console.log(`Exported ${fileURLToPath(output)}`);
