import { mkdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { chromium } from "@playwright/test";

const directory = "test-results";
const vitest = JSON.parse(await readFile(join(directory, "vitest.json"), "utf8"));
const playwright = JSON.parse(await readFile(join(directory, "playwright.json"), "utf8"));
const stats = playwright.stats;
if (!vitest.success || !vitest.numPassedTests || vitest.numFailedTests || vitest.numPendingTests ||
    !stats.expected || stats.unexpected || stats.flaky || stats.skipped) {
  throw new Error("Evidence requires passing, non-skipped component and browser tests.");
}

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const isActions = process.env.GITHUB_ACTIONS === "true";
const runUrl = isActions
  ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : "Local run";
const suites = vitest.testResults.map((file) => ({
  name: basename(file.name),
  count: file.assertionResults.filter((test) => test.status === "passed").length,
}));
const rows = suites.map((suite) => `<li><span>${escape(suite.name)}</span><b>${suite.count} passed</b></li>`).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:#101824;color:#e9f1fc;font:18px system-ui,sans-serif}
main{max-width:1080px;margin:42px auto;padding:0 32px}.eyebrow{color:#8fb5e8;letter-spacing:.15em;font-size:13px;font-weight:700}
h1{font-size:42px;margin:10px 0 6px}p{color:#afc2d9;margin:8px 0;overflow-wrap:anywhere}.pass{color:#68e2a5}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:27px 0}section{border:1px solid #35475e;background:#192535;border-radius:14px;padding:23px}
strong{font-size:34px;display:block;margin:6px 0}.label{font-size:15px;color:#afc2d9}h2{font-size:21px;margin:0 0 15px}
ul{list-style:none;margin:0;padding:0}li{display:flex;justify-content:space-between;gap:18px;padding:12px 0;border-top:1px solid #35475e}b{color:#68e2a5;font-size:16px;white-space:nowrap}
footer{margin-top:23px;color:#afc2d9;font-size:14px;overflow-wrap:anywhere}
</style></head><body><main><div class="eyebrow">FE-09 · TEST RESULTS</div>
<h1><span class="pass">✓</span> All tests passed</h1><p>${isActions ? "GitHub Actions" : "Local verification"} · ${escape(runUrl)}</p>
<div class="grid"><section><span class="label">Vitest / React Testing Library</span><strong class="pass">${vitest.numPassedTests} passed</strong><span class="label">${suites.length} test files</span></section>
<section><span class="label">Playwright / Chromium</span><strong class="pass">${stats.expected} passed</strong><span class="label">0 unexpected · 0 flaky · 0 skipped</span></section></div>
<section><h2>Component suites</h2><ul>${rows}</ul></section>
<footer>${isActions ? `Commit ${escape(process.env.GITHUB_SHA)} · Run #${escape(process.env.GITHUB_RUN_NUMBER)}` : "Generated from local test reports"}</footer>
</main></body></html>`;

await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 780 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.screenshot({ path: join(directory, "fe-09-ci-passing.png"), fullPage: true });
} finally {
  await browser.close();
}
console.log("Wrote test-results/fe-09-ci-passing.png");
