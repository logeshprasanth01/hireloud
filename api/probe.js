// Temporary: measures the real models, then goes.
import { LANGUAGES, NAMES, listen, speak, translate } from "../lib/sarvam.js";
const K = "p7c1e09ad52f4";
const H = () => ({ "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" });
const timed = async (fn) => { const t = Date.now(); try { return { ms: Date.now() - t, v: await fn(), ms: Date.now() - t }; } catch (e) { return { ms: Date.now() - t, error: String(e.code || e.message) }; } };
const LINES = { long: "I work as a waiter in a hotel. What salary can I ask for?", short: "Four years.", city: "Jaipur." };
async function hear(audio, language) {
  const form = new FormData(); form.append("file", new Blob([Buffer.from(audio, "base64")], { type: "audio/mpeg" }), "s.mp3"); form.append("model", "saaras:v4"); form.append("mode", "transcribe"); form.append("language_code", language);
  const r = await fetch("https://api.sarvam.ai/speech-to-text", { method: "POST", headers: { "api-subscription-key": process.env.SARVAM_API_KEY }, body: form }); const j = await r.json(); return { t: j.transcript, l: j.language_code, p: j.language_probability };
}
async function chat(path, stream) {
  const schema = { type: "object", properties: { reply: { type: "string" }, note: { type: "string" } }, required: ["reply", "note"], additionalProperties: false }, t = Date.now();
  const r = await fetch("https://api.sarvam.ai/" + path, { method: "POST", headers: H(), body: JSON.stringify({ model: "sarvam-105b-conversations", temperature: 0.2, max_tokens: 400, stream, messages: [{ role: "system", content: "You are on a call. reply: answer in two or three short spoken sentences. note: the subject in a few words." }, { role: "user", content: "When did India become independent, and what is 25 times 4?" }], response_format: { type: "json_schema", json_schema: { name: "a", strict: true, schema } } }) });
  if (!stream) return { status: r.status, ms: Date.now() - t, body: (await r.text()).slice(0, 500) };
  let first = 0, text = "", dot = 0; const d = new TextDecoder();
  for await (const c of r.body) { const s = d.decode(c, { stream: true }); if (!first) first = Date.now() - t; for (const line of s.split("\n")) { if (!line.startsWith("data: {")) continue; try { text += JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || ""; } catch {} } if (!dot && /[.!?]\s/.test(text)) dot = Date.now() - t; }
  return { status: r.status, first, dot, ms: Date.now() - t, text };
}
export default async (req, res) => {
  if (req.query?.k !== K) return res.status(404).end();
  const out = {};
  if (req.query.w === "lines") {
    const LIST = JSON.parse(req.query.l || "[]");
    await Promise.all(LANGUAGES.slice(1).map(async (l) => { out[l] = []; for (const t of LIST) out[l].push((await timed(() => translate(t, l))).v || null); }));
  } else if (req.query.w === "native") {
    await Promise.all(LANGUAGES.slice(1).map(async (l) => {
      const schema = { type: "object", properties: { reply: { type: "array", items: { type: "object", properties: { english: { type: "string" }, spoken: { type: "string" } }, required: ["english", "spoken"], additionalProperties: false } } }, required: ["reply"], additionalProperties: false };
      const t = Date.now(), r = await fetch("https://api.sarvam.ai/v2/chat/completions", { method: "POST", headers: H(), body: JSON.stringify({ model: "sarvam-105b-conversations", temperature: 0.2, max_tokens: 900, messages: [{ role: "system", content: "You are Hireloud, a friendly voice agent on a phone call in India. reply: your answer, one item per sentence, two or three short sentences. english: the sentence in English. spoken: the same sentence in " + NAMES[l] + ", in its own script, the way people really talk in daily life, keeping the English words they normally use, like job, salary, interview. Speak politely to the person, and avoid bookish words." }, { role: "user", content: req.query.q || "How do I prepare for my interview tomorrow?" }], response_format: { type: "json_schema", json_schema: { name: "a", strict: true, schema } } }) });
      const j = await r.json(); out[l] = { ms: Date.now() - t, c: j.choices?.[0]?.message?.content };
    }));
  } else if (req.query.w === "chat") { for (const p of ["v2/chat/completions", "v1/chat/completions"]) for (const s of [false, true]) out[p + s] = await chat(p, s).catch((e) => String(e)); }
  else await Promise.all(LANGUAGES.map(async (l) => {
    const o = (out[l] = {});
    for (const [k, line] of Object.entries(LINES)) {
      const tr = await timed(() => translate(line, l)); const sp = await timed(() => speak(tr.v || line, l));
      const au = await timed(() => hear(sp.v, "unknown")), pin = await timed(() => hear(sp.v, l));
      o[k] = { text: tr.v, tr: tr.ms, tts: sp.ms, err: sp.error, auto: au.v, autoMs: au.ms, pin: pin.v?.t, pinMs: pin.ms };
    }
  }));
  res.status(200).json(out);
};
