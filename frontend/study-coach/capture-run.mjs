// Record the live local viewer in a headless Chrome viewport without cuts.
// Usage: node study-coach/capture-run.mjs <ffmpeg.exe> [chrome.exe]
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createViewer } from './run-viewer.mjs';

const ffmpeg = process.argv[2];
const chrome = process.argv[3] || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find(existsSync);
const output = fileURLToPath(new URL('../checkpoint-evidence/study-coach-raw-run.mp4', import.meta.url));
if (!ffmpeg || !existsSync(ffmpeg) || !chrome || !existsSync(chrome)) throw new Error('Provide paths to FFmpeg and Chrome.');
if (existsSync(output)) throw new Error('The recording already exists. Move it before recording again.');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(check, label, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await check()) return; await pause(250); }
  throw new Error('Timed out waiting for ' + label);
}
const profile = mkdtempSync(path.join(tmpdir(), 'study-coach-capture-'));
const viewer = createViewer();
await new Promise(resolve => viewer.server.listen(0, '127.0.0.1', resolve));
const port = viewer.server.address().port;
let browser, socket, encoder, timer, frame, success = false;
try {
  browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1100,740', 'about:blank'],
  { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  let endpoint, browserLog = '';
  browser.stderr.on('data', data => {
    browserLog += data.toString();
    const match = browserLog.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (match) endpoint = match[1];
  });
  try { await until(() => endpoint, 'Chrome', 10000); }
  catch { throw new Error('Chrome did not start: ' + browserLog.slice(-1000)); }
  const origin = new URL(endpoint);
  const pages = await (await fetch('http://' + origin.host + '/json/list')).json();
  socket = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  function command(method, params = {}) {
    return new Promise((resolve, reject) => {
      const key = ++id; pending.set(key, { resolve, reject });
      socket.send(JSON.stringify({ id: key, method, params }));
    });
  }
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const request = pending.get(message.id); pending.delete(message.id);
      if (message.error) request?.reject(new Error(message.error.message)); else request?.resolve(message.result);
    } else if (message.method === 'Page.screencastFrame') {
      frame = Buffer.from(message.params.data, 'base64');
      command('Page.screencastFrameAck', { sessionId: message.params.sessionId }).catch(() => {});
    }
  };
  async function evaluate(expression) {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error('Viewer evaluation failed.');
    return result.result.value;
  }
  await command('Page.enable');
  await command('Emulation.setDeviceMetricsOverride', { width: 1100, height: 740, deviceScaleFactor: 1, mobile: false });
  await command('Page.navigate', { url: 'http://127.0.0.1:' + port });
  await until(() => evaluate("Boolean(document.querySelector('#start'))"), 'viewer');
  await command('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1100, maxHeight: 740, everyNthFrame: 1 });
  await until(() => frame, 'first screen frame');
  encoder = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-n', '-f', 'image2pipe', '-framerate', '8',
    '-vcodec', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-preset', 'ultrafast',
    '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output],
  { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  let encoderError = '';
  encoder.stderr.on('data', data => { encoderError += data.toString(); });
  encoder.stdin.on('error', () => {});
  timer = setInterval(() => { if (frame && !encoder.stdin.destroyed) encoder.stdin.write(frame); }, 125);
  await pause(5000);
  await evaluate("document.querySelector('#start').click()");
  const steps = [
    ['Select up to three IDs', 'N1,N2,N3'],
    ['Approve this selection and use?', 'yes'],
    ['Question 1 of 3', 'Not Found'],
    ['Question 2 of 3', 'In the browser'],
    ['Question 3 of 3', 'How long a cached value may be reused'],
  ];
  for (const [prompt, answer] of steps) {
    await until(() => evaluate("document.querySelector('#log').textContent.includes(" + JSON.stringify(prompt) + ")"), prompt);
    await pause(14000);
    await evaluate("document.querySelector('#input').value=" + JSON.stringify(answer));
    await pause(3000);
    await evaluate("document.querySelector('#form').requestSubmit()");
  }
  await until(() => evaluate("document.querySelector('#log').textContent.includes('Study Coach finished.')"), 'completed session');
  await pause(10000);
  clearInterval(timer); timer = null;
  encoder.stdin.end();
  const code = await new Promise(resolve => encoder.on('close', resolve));
  if (code !== 0) throw new Error('FFmpeg failed: ' + encoderError);
  success = true;
  console.log('Raw browser recording saved:', output);
} finally {
  if (timer) clearInterval(timer);
  socket?.close();
  browser?.kill();
  if (encoder && encoder.exitCode === null) { encoder.stdin.end(); encoder.kill(); }
  viewer.close();
  if (!success && existsSync(output)) unlinkSync(output);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
}
