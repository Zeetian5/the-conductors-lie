// Tiny static server for local play: node serve.ts [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
createServer((req, res) => {
  const path = req.url === '/' ? 'game/index.html' : join('game', req.url.split('?')[0]);
  const file = join(here, path);
  if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(Number(process.argv[2] || 8123), () => console.log("The Conductor's Lie on http://localhost:" + (process.argv[2] || 8123)));
