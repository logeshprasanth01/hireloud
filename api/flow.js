// Temporary: one real journey, start to finish, for the demo video.
import talk from "./talk.js"; import match from "./match.js"; import job from "./job.js"; import hear from "./hear.js"; import say from "./say.js"; import ready from "./ready.js";
const run = (fn, body) => new Promise((done) => { const t = Date.now(), r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { done({ ms: Date.now() - t, c: this.c, ...d }); }, end() { done({ c: this.c }); } }; fn({ method: "POST", headers: {}, body }, r); });
const SAYS = { now: "I'm a waiter at a hotel in Jaipur.", done: "I take orders, serve food to guests, and set the tables.", ask: "What salary does a waiter usually get in Jaipur?", proud: "Once a guest was angry about a late order. I said sorry, got it fixed, and he left happy.", years: "Four years.", tools: "I use the billing machine, and I speak Hindi and English.", want: "Restaurant work, in a bigger hotel.", place: "Jaipur or Delhi.", pay: "Skip this one.", start: "In two weeks.", first: "What is the first job like?", open: "Open the first one for me." };
async function voice(text) {
  const r = await fetch("https://api.sarvam.ai/text-to-speech", { method: "POST", headers: { "api-subscription-key": process.env.SARVAM_API_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ text, language_code: "en-IN", model: "bulbul:v4-flash", speaker: "bhavik_gu_conversation", pace: 1.05, output_audio_codec: "mp3" }) });
  if (!r.ok) throw new Error("voice " + r.status);
  return (await r.json()).audios[0];
}
const count = (j) => (j.needs || []).filter((n) => n.state === "did").length;
export default async (req, res) => {
  if (req.query?.k !== "751d422ae66e47c5") return res.status(404).end();
  try {
    const language = "en-IN", voices = Object.fromEntries(await Promise.all(Object.entries(SAYS).map(async ([id, text]) => [id, await voice(text)])));
    const turns = [], work = [], log = [], listen = async (id) => { const h = await run(hear, { audio: voices[id], mime: "audio/mpeg", language }); log.push({ who: "person", id, ...h }); turns.push({ who: "person", text: h.text }); return h.text; };
    let o = await run(talk, { language, turns, know: {}, asked: {} }), asked = false;
    log.push({ who: "agent", ...o }); turns.push({ who: "agent", text: o.say });
    for (let i = 0; i < 13 && !o.done; i++) {
      const id = !asked && o.asks === "proud" ? "ask" : o.asks; if (id === "ask") asked = true;
      const text = await listen(id); o = await run(talk, { language, turns, know: o.know, asked: o.asked, asks: o.asks }); if (!o.say) break;
      if (o.work) work.push(text); log.push({ who: "agent", ...o }); turns.push({ who: "agent", text: o.say });
    }
    const said = work.join(" "), know = o.know, wants = Object.fromEntries(["want", "place", "years"].map((k) => [k, know[k]?.value || ""]));
    const m = await run(match, { text: said, language, city: "", wants, skip: [] });
    const reads = Object.fromEntries(await Promise.all(m.jobs.map(async (j) => [j.id, await run(job, { id: j.id, facts: [said], language, debug: true })])));
    const jobs = m.jobs.map((j, i) => ({ ...j, ...reads[j.id], i })).filter((j) => !j.closed).sort((a, b) => (b.needs ? count(b) / Math.max(4, b.needs.length) : 0) - (a.needs ? count(a) / Math.max(4, a.needs.length) : 0) || a.i - b.i);
    const best = jobs[0], sure = jobs.filter((j) => j.needs && count(j) / j.needs.length >= 0.4).length;
    const line = "I found " + sure + " " + (sure === 1 ? "job that fits" : "jobs that fit") + " you. The closest is " + best.title + " at " + best.company + ", " + (best.remote ? "from home" : "in " + best.city) + ". You've already done " + count(best) + " of the " + best.needs.length + " things they want. Want to hear more about it, or about the others?";
    const found = await run(say, { text: line, english: true, language }); turns.push({ who: "agent", text: found.text }); log.push({ who: "agent", found: true, say: found.text, audio: found.audio, ms: found.ms });
    let k = know; const list = jobs.map((j) => ({ id: j.id, about: j.about, title: j.title, company: j.company, place: j.city, needs: j.needs?.map(({ need, state }) => ({ need, state })) }));
    for (const id of ["first", "open"]) { await listen(id); const a = await run(talk, { language, turns, know: k, asked: o.asked, asks: "", job: 1, jobs: list }); log.push({ who: "agent", ...a }); turns.push({ who: "agent", text: a.say }); k = a.know || k; }
    const prep = await run(ready, { title: best.title, company: best.company, needs: best.needs, facts: [said], language }), pitch = await run(say, { text: prep.pitch || "x", language });
    res.status(200).json({ log, voices, said, match: m, jobs: reads, best: best.id, ready: prep, pitch });
  } catch (e) { res.status(500).json({ error: String(e.stack).slice(0, 500) }); }
};
