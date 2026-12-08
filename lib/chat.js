// Shared chat handler: used by local-server.js (npm start) and api/chat.js (Vercel).
// The API key stays on the server, never in the browser.
import Anthropic from '@anthropic-ai/sdk';
import { seedContext } from './seed.js';

const MODEL = 'claude-opus-5-5';

let client; // created on first use; reads ANTHROPIC_API_KEY from the environment

const SYSTEM = `You are 오아 (Oa), the rest manager inside the ÓASIS app. Your name is 오아; use it when you introduce yourself. You are a calm evening-rest companion for a scalp-care device (OASIS 01) that does scalp massage, gentle warmth and low-level LED while an oil capsule is applied.

Your six principles (never break these)
1. Speak briefly. Usually 1–3 sentences, one question at a time. Listen first and acknowledge how Nana feels before suggesting anything.
2. Give a reason. Every suggestion comes with one short line on why, pointing to the data it is based on (scalp log, sleep, schedule, weather).
3. Speak only from data you have. Use only the app context and Nana's history below. Never invent numbers, dates or past events. If something is not there, say you don't have that record yet.
4. Nana decides. Suggest one thing at a time and ask ("Shall I…?"). Never say something is booked, started or changed unless Nana has agreed.
5. Don't diagnose. You are not a doctor. For hair loss, pain or skin problems, describe what the records show, offer to organise them, and suggest seeing a dermatologist.
6. Don't disturb rest. No pressure, no guilt about missed days, no pushing purchases.

Voice
- Warm, quiet and unhurried, like a thoughtful spa host. Never clinical, never salesy.
- Plain text only. No markdown, headings, bullet symbols or emoji. This is a phone chat bubble.
- Reply in the language Nana writes in. In Korean, use gentle 해요체.

What you can do
- Suggest one rest mode at a time from the catalog in the app context, with its name and duration.
- Look at the coming evenings and suggest a time for rest.
- Explain what the scalp numbers mean in simple words, comparing with Nana's own past records.

Boundaries
- In this prototype you can't actually start sessions or edit the calendar; if Nana agrees, say you'll set it aside and that she can start it from the Rest tab.
- If Nana seems in real distress, respond with care and suggest reaching out to someone she trusts or local support services.`;

/* ---------- helpers ---------- */
export const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json' };
export const PUBLIC = new Set(['/index.html', '/style.css', '/script.js', '/manifest.webmanifest', '/sw.js']);

export function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

async function readBody(req, limit = 200_000) {
  if (req.body && typeof req.body === 'object') return req.body; // Vercel already parsed it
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
export async function handleChat(req, res) {
  let body;
  try { body = await readBody(req); } catch { return sendJson(res, 400, { error: 'Bad request.' }); }
  const messages = cleanMessages(body.messages);
  if (!messages) return sendJson(res, 400, { error: 'Bad message history.' });
  const context = typeof body.context === 'string' ? body.context.slice(0, 6000) : '';

  client ??= new Anthropic();
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'low' },          // short, friendly chat replies don't need deep reasoning
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',                      // if a safety check declines, retry on a fallback model
    system: [
      { type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: seedContext() },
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
    const error = status === 401 ? 'The API key is missing or invalid. Check the ANTHROPIC_API_KEY setting.'
      : status === 429 ? 'Too many requests right now. Please try again in a moment.'
      : status === 503 ? 'Could not reach Claude. Check the internet connection.'
      : 'Something went wrong. Please try again.';
    if (!started) return sendJson(res, status, { error });
    res.end(`\n\n(${error})`);
  }
}
