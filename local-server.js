// OASIS local dev server (npm start). On Vercel, static files are served directly and /api/chat runs api/chat.js.
// - Serves the static prototype (index.html, style.css, script.js, assets/)
// - POST /api/chat streams a reply from Claude. The logic lives in lib/chat.js and is shared
//   with api/chat.js, which runs the same chat on Vercel. The API key stays on the server.
//
// Run:  npm install  →  put ANTHROPIC_API_KEY in .env  →  npm start  →  http://localhost:3000

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIME, PUBLIC, sendJson, handleChat } from './lib/chat.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/chat') {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
    return handleChat(req, res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed.' });

  // Static files: only the prototype itself (never .env, server.js or node_modules)
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  const allowed = PUBLIC.has(p) || (p.startsWith('/assets/') && !p.includes('..') && file.startsWith(path.join(ROOT, 'assets') + path.sep));
  if (!allowed) { res.writeHead(404); return res.end('Not found'); }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404); res.end('Not found'); }
});

server.listen(PORT, () => {
  console.log(`ÓASIS prototype → http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) console.warn('⚠ ANTHROPIC_API_KEY is not set — add it to .env to enable the agent chat.');
});
