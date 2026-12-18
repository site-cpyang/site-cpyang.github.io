/* Preview the built site locally, the way GitHub Pages serves it (folders serve index.html, missing pages get
   404.html). Usage: npm run serve   (or: node src/serve.js [port]), then open the address it prints, normally
   http://localhost:4000/. A port that another program already holds is skipped, so the address can differ. */
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FIRST = Number(process.argv[2]) || 4000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.mp3': 'audio/mpeg'
};

async function handle(req, res) {
  let path;
  // (a leading "//" would otherwise be read as a host name)
  try { path = decodeURIComponent(new URL(req.url.replace(/^\/+/, '/'), 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  let file = normalize(join(ROOT, path));
  if (file !== ROOT.replace(/[\\/]$/, '') && !file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(file)).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { Location: path + '/' }).end(); return; }
      file = join(file, 'index.html');
    }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    const body = await readFile(join(ROOT, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(body);
  }
}

// Whether a program already accepts connections at host:port. Even one that never answers (an editor's port
// forward, say) would catch some of the browser's requests to "localhost", so such a port is skipped.
const answers = (port, host) => new Promise(done => {
  const socket = connect({ port, host });
  const finish = result => { socket.destroy(); done(result); };
  socket.setTimeout(500, () => finish(false)).once('connect', () => finish(true)).once('error', () => finish(false));
});

// Resolves to the listening server, or to the error code: EADDRINUSE, EACCES (a port Windows reserves), or
// EADDRNOTAVAIL (no IPv6 on this machine).
const listen = (port, host) => new Promise(done => {
  const server = createServer(handle);
  server.once('error', e => done(e.code)).listen(port, host, () => done(server));
});

// Listens on both loopback addresses, so "localhost" reaches this server whichever one the browser tries first,
// and nothing else can take either over while it runs. Returns the address to open.
async function start() {
  for (let port = FIRST; port < FIRST + 20; port++) {
    if ((await Promise.all([answers(port, '127.0.0.1'), answers(port, '::1')])).includes(true)) {
      console.log(`Port ${port} is already used by another program; trying ${port + 1}.`);
      continue;
    }
    const v4 = await listen(port, '127.0.0.1');
    if (typeof v4 === 'string') { console.log(`Port ${port} is unavailable (${v4}); trying ${port + 1}.`); continue; }
    const v6 = await listen(port, '::1');
    if (v6 === 'EADDRINUSE') { v4.close(); console.log(`Port ${port} is already used by another program; trying ${port + 1}.`); continue; }
    return typeof v6 === 'string' ? `http://127.0.0.1:${port}/` : `http://localhost:${port}/`;
  }
}

const url = await start();
if (!url) {
  console.error(`No free port from ${FIRST} to ${FIRST + 19}. Pick another start, e.g.: node src/serve.js 5000`);
  process.exit(1);
}
console.log(`Previewing ${ROOT} at ${url}  (Ctrl+C to stop)`);
