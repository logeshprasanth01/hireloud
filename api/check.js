// Temporary: tries the real call in every language, then goes.
import { LANGUAGES, speak, translate } from "../lib/sarvam.js";
import { LINES } from "../lib/lines.js";
import talk from "./talk.js"; import hear from "./hear.js"; import say from "./say.js";
const run = (fn, body) => new Promise((done) => { const t = Date.now(), lines = [], r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { done({ first: Date.now() - t, ms: Date.now() - t, c: this.c, ...d }); }, write(l) { lines.push([Date.now() - t, JSON.parse(l)]); }, end() { done({ first: lines[0]?.[0], ms: Date.now() - t, n: lines.length, silent: lines.filter((l) => !l[1].audio).length, ...lines[0]?.[1] }); } }; fn({ method: "POST", headers: {}, body: { ...body, stream: fn !== hear } }, r); });
export default async (req, res) => {
  if (req.query?.k !== "c4e19b7720ad") return res.status(404).end();
  const out = {};
  if (req.query.w === "jobs") {
    const { default: browse } = await import("./browse.js"); const p = await run(browse, {}); void p;
    const { default: match } = await import("./match.js"), { default: job } = await import("./job.js");
    const said = "I am a waiter at a hotel in Jaipur. I take orders and serve food to guests.", m = await run(match, { text: said, language: "en-IN", city: "", wants: { want: "Restaurant work", place: "Delhi", years: "4 years" }, skip: [] });
    const jobs = await Promise.all((m.jobs || []).slice(0, 4).map(async (j) => { const r = await run(job, { id: j.id, facts: [said], language: "en-IN" }); return { id: j.id, about: r.about, title: j.title, company: j.company, place: j.city, needs: r.needs?.map(({ need, state }) => ({ need, state })) }; }));
    out.jobs = [m.first, jobs.map((j) => j.title + ", " + j.company + ", " + j.place)];
    const turns = [{ who: "agent", text: "I found " + jobs.length + " jobs. The closest is " + jobs[0]?.title + "." }]; let language = "en-IN";
    for (const q of JSON.parse(req.query.q)) { turns.push({ who: "person", text: q }); const a = await run(talk, { language, turns, know: { now: { value: "Waiter", words: "waiter" }, place: { value: "Delhi", words: "Delhi" } }, asked: {}, asks: "", job: 1, jobs, typed: true, debug: true }); language = a.language; turns.push({ who: "agent", text: a.say }); out[q] = [a.first, a.ms, a.language, a.action, a.job, a.say, a.english]; }
  } else if (req.query.w === "ask") {
    const language = req.query.lang || "en-IN", typed = true;
    for (const q of JSON.parse(req.query.q)) {
      const turns = [{ who: "agent", text: LINES[language].hello + " " + LINES[language].now }, { who: "person", text: q }];
      const a = await run(talk, { language, turns, know: {}, asked: { now: 1 }, asks: "now", typed }); out[q] = [a.first, a.ms, a.language, a.say, a.english];
    }
  } else for (const l of LANGUAGES) {
    const hi = await run(talk, { language: l, turns: [], know: {}, asked: {} }), text = await translate("I work as a waiter in a hotel. What salary can I ask for?", l).catch((e) => e.code), audio = await speak(text, l).catch(() => null);
    if (!audio) { out[l] = "no voice"; continue; }
    const h = await run(hear, { audio, mime: "audio/mpeg", language: "en-IN", follow: true });
    const a = await run(talk, { language: h.language, turns: [{ who: "agent", text: hi.say }, { who: "person", text: h.text }], know: {}, asked: { now: 1 }, asks: "now" });
    out[l] = { hello: hi.first, heard: [h.ms, h.language, h.text], reply: [a.first, a.ms, a.n, a.silent, a.language], say: a.say, english: a.english, know: Object.entries(a.know || {}).map(([k, v]) => k + ": " + v.value).join("; ") };
  }
  res.status(200).json(out);
};
