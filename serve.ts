// A tiny static server for local play-testing: serves game/ at
// http://localhost:8080 with no network request beyond localhost.
// Run with `node serve.ts` (Node 22 runs TypeScript as it is).

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');
const PORT = 8080;

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const file = join(root, path === '/' ? 'index.html' : path);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404);
    response.end('not found');
    return;
  }
  const extension = file.slice(file.lastIndexOf('.'));
  response.writeHead(200, { 'content-type': TYPES[extension] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

server.listen(PORT, () => {
  console.log(`Gobble's Great Escape at http://localhost:${PORT}`);
});
