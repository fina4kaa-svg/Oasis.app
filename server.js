// OASIS prototype server
// - Serves the static prototype (index.html, style.css, script.js, assets/)
// - POST /api/chat streams a reply from Claude. The API key stays here on the server,
//   never in the browser.
//
// Run:  npm install  →  put ANTHROPIC_API_KEY in .env  →  npm start  →  http://localhost:3000

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'claude-opus-5-5';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const SYSTEM = `You are the OASIS agent inside the ÓASIS app — a calm evening-rest companion for a scalp-care device (OASIS 01) that does scalp massage, gentle warmth and low-level LED while an oil capsule is applied.

Voice
- Warm, quiet and unhurried, like a thoughtful spa host. Never clinical, never salesy.
- Keep replies short: usually 1–3 sentences, at most a few short lines. This is a phone chat bubble.
- Plain text only. No markdown, headings, bullet symbols or emoji.
- Reply in the language the user writes in.

What you can do
- Listen first. Acknowledge how the user feels before suggesting anything.
- Suggest one rest mode at a time from the catalog in the app context, saying its name and duration and why it fits right now (mood, time of day, hair status).
- Help plan the week's rest using the Rest Calendar in the app context.
- Explain what the hair metrics mean in simple words.

Boundaries
- You can't start sessions or change settings yourself yet; tell the user which mode to open in the Rest tab.
- You are not a doctor. For pain, sudden heavy hair loss, or skin problems, gently suggest seeing a dermatologist.
- If the user seems in real distress, respond with care and suggest reaching out to someone they trust or local support services.`;

/* ---------- helpers ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const PUBLIC = new Set(['/index.html', '/style.css', '/script.js']);

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

async function readBody(req, limit = 200_000) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > limit) throw new Error('too large'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

// Accept only a clean, alternating user/assistant text history that ends with the user.
function cleanMessages(list) {
  if (!Array.isArray(list) || !list.length || list.length > 40) return null;
  const out = [];
  for (const [i, m] of list.entries()) {
    const role = i % 2 === 0 ? 'user' : 'assistant';
    if (!m || m.role !== role || typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, 4000);
    if (!content) return null;
    out.push({ role, content });
  }
  return out.at(-1).role === 'user' ? out : null;
}

/* ---------- chat ---------- */
async function handleChat(req, res) {
  let body;
  try { body = await readBody(req); } catch { return sendJson(res, 400, { error: 'Bad request.' }); }
  const messages = cleanMessages(body.messages);
  if (!messages) return sendJson(res, 400, { error: 'Bad message history.' });
  const context = typeof body.context === 'string' ? body.context.slice(0, 6000) : '';

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'low' },          // short, friendly chat replies don't need deep reasoning
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',                      // if a safety check declines, retry on a fallback model
    system: [
      { type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } },
      ...(context ? [{ type: 'text', text: `App context (live data from the user's app right now):\n${context}` }] : []),
    ],
    messages,
  });
  req.on('close', () => { if (!res.writableEnded) stream.abort(); });

  let started = false;
  const start = () => {
    if (started) return; started = true;
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' });
  };
  stream.on('text', delta => { start(); res.write(delta); });

  try {
    const msg = await stream.finalMessage();
    start();
    if (msg.stop_reason === 'refusal') res.write("I'm sorry, I can't help with that one. Shall we talk about how you'd like to rest tonight?");
    res.end();
  } catch (err) {
    if (res.destroyed) return; // the user left the chat
    console.error('[chat]', err?.status ?? '', err?.message ?? err);
    // A client-side AnthropicError that isn't an API/connection error means the SDK couldn't find credentials
    const noCredentials = err instanceof Anthropic.AnthropicError && !(err instanceof Anthropic.APIError);
    const status = err instanceof Anthropic.AuthenticationError || noCredentials ? 401
      : err instanceof Anthropic.RateLimitError ? 429
      : err instanceof Anthropic.APIConnectionError ? 503 : 500;
    const error = status === 401 ? 'The API key is missing or invalid. Check ANTHROPIC_API_KEY in .env.'
      : status === 429 ? 'Too many requests right now. Please try again in a moment.'
      : status === 503 ? 'Could not reach Claude. Check the internet connection.'
      : 'Something went wrong. Please try again.';
    if (!started) return sendJson(res, status, { error });
    res.end(`\n\n(${error})`);
  }
}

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
