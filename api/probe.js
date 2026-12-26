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
    const LIST = ["Hi, I am Hireloud. I will get to know your work, then find jobs that fit you.", "What work do you do now, or what did you do last?", "Tell me about a normal day. What do you do at work?", "Tell me about one time you did something well there. What did you do?", "How long have you been doing this work?", "Which skills or tools do you use well?", "What kind of job would you like next?", "Which city would you like to work in, or would you like to work from home?", "What salary are you hoping for? You can skip this one.", "How soon could you start a new job?", "Just tell me the name of the job, like shop assistant, driver, accountant or student. What do you do?", "Take yesterday, for example. What did you do at work?", "It can be something small, like helping a customer or fixing a problem. Can you think of one?", "How many years, roughly? Or are you just starting?", "It could be Excel, a billing machine, driving or a language. What can you use?", "It could be the same work or something new. What job should I look for?", "Which city should I look in? You can also say from home.", "A monthly amount is enough, or just say skip. What salary are you hoping for?", "Could you start right away, or do you need a few weeks?", "Thank you. I know enough now. Let me find jobs that fit you.", "I am back. Ask me anything about these jobs, or tell me what to change, like the city or the kind of work.", "Sorry, I did not catch that. Could you say it again?"];
    const keys = LIST.map((_, i) => "l" + i), schema = { type: "object", properties: Object.fromEntries(keys.map((k) => [k, { type: "string" }])), required: keys, additionalProperties: false };
    await Promise.all(LANGUAGES.slice(1).map(async (l) => {
      const r = await fetch("https://api.sarvam.ai/v2/chat/completions", { method: "POST", headers: H(), body: JSON.stringify({ model: "sarvam-105b-conversations", temperature: 0.1, max_tokens: 3500, messages: [{ role: "system", content: "These are lines that Hireloud, a friendly voice agent who helps people find a job, says on a phone call in India. Write each one in " + NAMES[l] + ", in its own script, the way a polite person really talks in daily life. Use the respectful form of 'you' in every line. Keep the exact meaning of every sentence. Use simple words that a shop worker or driver uses, and keep only the English words they normally use, like job, salary, resume, skip, city. Never use bookish words." }, { role: "user", content: JSON.stringify(Object.fromEntries(LIST.map((t, i) => ["l" + i, t]))) }], response_format: { type: "json_schema", json_schema: { name: "a", strict: true, schema } } }) });
      const j = await r.json(); try { const c = JSON.parse(j.choices[0].message.content); out[l] = keys.map((k) => c[k]); } catch { out[l] = JSON.stringify(j).slice(0, 300); }
    }));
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
