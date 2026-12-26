import { SarvamError } from "./sarvam.js";

const MAX_AUDIO = 3_000_000;
const seen = new Map();

// A light per-visitor limit so one person cannot use up the credits.
// It is kept in memory, so it resets when the server restarts.
function limited(req) {
  const who = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim();
  const now = Date.now();
  const recent = (seen.get(who) || []).filter((t) => now - t < 600_000);
  recent.push(now);
  seen.set(who, recent);
  if (seen.size > 5000) seen.clear();
  return recent.length > 500;
}

export function readAudio(body) {
  if (!body?.audio) return null;
  const audio = Buffer.from(String(body.audio), "base64");
  if (audio.length > MAX_AUDIO) throw new SarvamError("too_long", 413);
  if (audio.length < 800) throw new SarvamError("too_short", 400);
  const mime = String(body.mime || "audio/webm");
  if (!/^audio\//.test(mime)) throw new SarvamError("bad_audio", 400);
  return { audio, mime };
}

// With `stream`, the work sends its answer line by line, so the voice can start before all of it is ready.
export const handler = (work) => async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-transform");
  if (req.method !== "POST") return res.status(405).json({ error: "post_only" });
  if (limited(req)) return res.status(429).json({ error: "busy" });
  const body = req.body || {};
  let open = false;
  const send = (line) => {
    if (!open) { open = true; res.statusCode = 200; res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8"); }
    res.write(`${JSON.stringify(line)}\n`);
  };
  try {
    const out = await work(body, body.stream ? send : null);
    if (open) return res.end();
    res.status(200).json(out);
  } catch (error) {
    if (!(error instanceof SarvamError)) console.error(error);
    if (open) { res.write(`${JSON.stringify({ error: error instanceof SarvamError ? error.code : "server" })}\n`); return res.end(); }
    if (error instanceof SarvamError) return res.status(error.status).json({ error: error.code });
    res.status(500).json({ error: "server" });
  }
};
