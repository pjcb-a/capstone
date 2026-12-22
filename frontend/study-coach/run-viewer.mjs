import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Study Coach run viewer</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0c1724;color:#e6eef6;font:16px system-ui,sans-serif}
main{max-width:1060px;margin:0 auto;padding:28px 32px}header{display:flex;align-items:center;justify-content:space-between;gap:16px}
.eyebrow{color:#77dfcb;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
h1{font-size:34px;margin:5px 0 4px;letter-spacing:-.04em}p{margin:0;color:#a8bacb}
button{background:#75e0cc;color:#102424;border:0;border-radius:8px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer}
button:disabled{opacity:.5;cursor:default}.console{margin-top:22px;border:1px solid #35485b;border-radius:14px;overflow:hidden;background:#101d2b}
.bar{display:flex;align-items:center;gap:8px;padding:12px 18px;background:#17283a;border-bottom:1px solid #35485b;color:#b8c8d8;font-size:13px}
.dot{width:9px;height:9px;border-radius:50%;background:#75e0cc}.bar span:last-child{margin-left:auto}
pre{height:440px;overflow:auto;margin:0;padding:20px 22px;color:#e2edf7;font:16px/1.55 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
form{display:flex;gap:10px;padding:14px;border-top:1px solid #35485b}input{flex:1;min-width:0;background:#0c1724;border:1px solid #40566c;border-radius:8px;color:#fff;font:16px Consolas,monospace;padding:10px 12px}
footer{margin-top:12px;color:#95aabe;font-size:13px}
@media(max-width:640px){main{padding:16px}header{align-items:flex-start;flex-direction:column}pre{height:52vh}}
</style><main><header><div><div class="eyebrow">FL-07 · Agent run</div>
<h1>Study Coach</h1><p>Local note tools and a three-question study session</p></div>
<button id="start">Run offline demo</button></header>
<section class="console"><div class="bar"><i class="dot"></i> CLI output <span id="status">Ready</span></div>
<pre id="log" aria-live="polite"></pre><form id="form"><input id="input" aria-label="CLI response" placeholder="Enter a response" disabled><button id="send" disabled>Send</button></form></section>
<footer>Local viewer · synthetic notes · deterministic offline adapter</footer></main>
<script>
const log=document.querySelector('#log'),input=document.querySelector('#input'),send=document.querySelector('#send'),start=document.querySelector('#start'),status=document.querySelector('#status');
const events=new EventSource('/events');
events.onmessage=e=>{log.textContent+=JSON.parse(e.data);log.scrollTop=log.scrollHeight;};
events.addEventListener('state',e=>{const s=e.data;status.textContent=s;input.disabled=send.disabled=s!=='Running';start.disabled=s!=='Ready';});
start.onclick=async()=>{await fetch('/start',{method:'POST'});};
document.querySelector('#form').onsubmit=async e=>{e.preventDefault();const value=input.value;input.value='';await fetch('/input',{method:'POST',headers:{'Content-Type':'text/plain'},body:value});};
</script></html>`;

export function createViewer() {
  const clients = new Set();
  let history = '';
  let state = 'Ready';
  let child;
  const broadcast = (value, event = 'message') => {
    if (event === 'message') history += value;
    const message = event === 'message' ? `data: ${JSON.stringify(value)}\n\n` : `event: state\ndata: ${value}\n\n`;
    for (const client of clients) client.write(message);
  };
  const server = createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    } else if (req.method === 'GET' && req.url === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify(history)}\n\nevent: state\ndata: ${state}\n\n`);
      clients.add(res); req.on('close', () => clients.delete(res));
    } else if (req.method === 'POST' && req.url === '/start' && state === 'Ready') {
      state = 'Running'; broadcast(state, 'state');
      child = spawn(process.execPath, [cli, '--demo'], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
      child.stdout.on('data', chunk => broadcast(chunk.toString()));
      child.stderr.on('data', chunk => broadcast(chunk.toString()));
      child.on('error', () => broadcast('\nCould not start CLI.\n'));
      child.on('close', code => { state = code === 0 ? 'Complete' : 'Stopped'; broadcast(state, 'state'); });
      res.writeHead(200).end('Started');
    } else if (req.method === 'POST' && req.url === '/input' && state === 'Running') {
      let value = '';
      for await (const chunk of req) {
        value += chunk;
        if (value.length > 2000) { res.writeHead(413).end(); return; }
      }
      value = value.replace(/[\r\n]/g, ' ');
      broadcast(value + '\n'); child.stdin.write(value + '\n');
      res.writeHead(200).end('OK');
    } else res.writeHead(404).end();
  });
  return { server, close() { child?.kill(); for (const client of clients) client.end(); server.close(); } };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { server } = createViewer();
  server.listen(4177, '127.0.0.1', () => console.log('Run viewer: http://127.0.0.1:4177'));
}
