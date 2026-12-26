// Temporary: measures streaming speech, then goes.
import { decide, thinkAloud } from "../lib/sarvam.js";
const L = { "en-IN": ["Usually around 15,000 to 22,000 rupees a month in cities.", "simran_en_customer"], "ta-IN": ["பொதுவா மாசம் 15,000-ல இருந்து 20,000 rupees வரைக்கும் salary எதிர்பார்க்கலாம்.", "gokul_ta_narration"], "hi-IN": ["आमतौर पर 15,000 से 20,000 रुपये महीने की सैलरी मिल सकती है।", "aparna_hi_customer"], "kn-IN": ["Usually around 15,000 to 20,000 rupees a month ಇರುತ್ತೆ.", "chaitra_kn_conversation"] };
export default async (req, res) => {
  if (req.query?.k !== "d7715bfe2a") return res.status(404).end();
  const out = {};
  for (const [language, [text, speaker]] of Object.entries(L)) for (const [path, extra] of [["text-to-speech/stream", { output_audio_codec: "linear16", speech_sample_rate: 24000 }], ["text-to-speech/stream", { output_audio_codec: "mp3" }], ["text-to-speech", { output_audio_codec: "mp3" }]]) {
    const t = Date.now();
    const r = await fetch("https://api.sarvam.ai/" + path, { method: "POST", headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ text, language_code: language, model: "bulbul:v4-flash", speaker, pace: 0.95, ...extra }) });
    const o = [r.status, r.headers.get("content-type"), "head " + (Date.now() - t)]; let n = 0, first = null, marks = [];
    if (!r.ok) o.push((await r.text()).slice(0, 300)); else for await (const c of r.body) { if (first === null) { first = Date.now() - t; o.push("first " + first, Buffer.from(c.slice(0, 48)).toString("hex")); } n += c.length; if (marks.length < 12) marks.push([Date.now() - t, n]); }
    o.push("end " + (Date.now() - t), n, JSON.stringify(marks)); out[language + " " + path + " " + extra.output_audio_codec] = o;
  }
  for (let i = 0; i < 3; i++) { const t = Date.now(); await decide({ state: { a: "hi" }, questions: Object.fromEntries(Array.from({ length: 13 }, (_, k) => ["q" + k, { type: "noul", instructions: "Is the person asking about topic " + k + "?" }])) }); out["prism" + i] = Date.now() - t; }
  res.status(200).json(out);
};
