import type { IncomingMessage, ServerResponse } from 'http';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      model: 'gemini-4-live',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    })
  );
}
