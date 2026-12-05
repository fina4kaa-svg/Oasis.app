// Vercel serverless function: POST /api/chat (same logic as the local server.js)
import { sendJson, handleChat } from '../lib/chat.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
  return handleChat(req, res);
}
