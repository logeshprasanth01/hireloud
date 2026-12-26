// Temporary: one real conversation, start to finish, kept for the demo video.
import talk from "./talk.js"; import match from "./match.js"; import job from "./job.js"; import hear from "./hear.js"; import say from "./say.js";
const run = (fn, body) => new Promise((done) => { const t = Date.now(), r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { done({ ms: Date.now() - t, c: this.c, ...d }); }, end() { done({ c: this.c }); } }; fn({ method: "POST", headers: {}, body }, r); });
const SAYS = { now: "I'm a waiter at a hotel in Jaipur.", done: "I take orders, serve food to guests, and set the tables.", proud: "Once a guest was angry about a late order. I said sorry, got it fixed, and he left happy.", years: "Four years.", tools: "I use the billing machine, and I speak Hindi and English.", want: "Restaurant work, in a bigger hotel.", place: "Jaipur or Delhi.", pay: "Skip this one.", start: "In two weeks." };
async function voice(text, speaker) {
  const r = await fetch("https://api.sarvam.ai/text-to-speech", { method: "POST", headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ text, language_code: "en-IN", model: "bulbul:v4-flash", speaker, pace: 1.05, output_audio_codec: "wav" }) });
  if (!r.ok) throw new Error("voice " + r.status + " " + (await r.text()).slice(0, 200));
  return (await r.json()).audios[0];
}
export default async (req, res) => {
  if (req.query?.k !== "9f231ccf5415ec9a") return res.status(404).end();
  if (req.query.logo) { const r = await fetch("https://www.google.com/s2/favicons?domain=accor.com&sz=128"); return res.status(200).json({ type: r.headers.get("content-type"), b64: Buffer.from(await r.arrayBuffer()).toString("base64") }); }
  if (req.query.say) return res.status(200).json(await run(say, { text: String(req.query.say).slice(0, 300), english: true, language: "en-IN" }));
  try {
    const language = "en-IN", speaker = req.query.v || "bhavik_gu_conversation";
    const voices = Object.fromEntries(await Promise.all(Object.entries(SAYS).map(async ([id, text]) => [id, await voice(text, speaker)])));
    const turns = [], work = [], log = []; let o = await run(talk, { language, turns, know: {}, asked: {} });
    log.push({ who: "agent", ...o }); turns.push({ who: "agent", text: o.say });
    for (let i = 0; i < 11 && !o.done; i++) {
      const id = o.asks, h = await run(hear, { audio: voices[id], mime: "audio/wav", language });
      log.push({ who: "person", id, ...h }); turns.push({ who: "person", text: h.text });
      o = await run(talk, { language, turns, know: o.know, asked: o.asked, asks: o.asks }); if (!o.say) break;
      if (o.work) work.push(h.text); log.push({ who: "agent", ...o }); turns.push({ who: "agent", text: o.say });
    }
    const text = work.join(" "), wants = Object.fromEntries(["want", "place", "years"].map((k) => [k, o.know[k]?.value || ""]));
    const m = await run(match, { text, language, city: "", wants });
    const ids = (m.jobs || []).map((j) => j.id), jobs = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await run(job, { id, facts: [text], language })])));
    res.status(200).json({ log, voices, text, match: m, jobs });
  } catch (e) { res.status(500).json({ error: String(e.message) }); }
};
