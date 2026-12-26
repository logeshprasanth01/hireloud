// Temporary: times the real call, then goes.
import { LANGUAGES, speak, translate } from "../lib/sarvam.js";
import { LINES } from "../lib/lines.js";
import talk from "./talk.js"; import match from "./match.js"; import job from "./job.js";
const run = (fn, body, stream = true) => new Promise((done) => { const t = Date.now(), l = [], r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { done({ ms: Date.now() - t, c: this.c, ...d }); }, write(x) { l.push([Date.now() - t, JSON.parse(x)]); }, end() { const s = l.filter((x) => x[1].say), n = l.find((x) => x[1].know), h = l.find((x) => x[1].heard !== undefined); done({ heardAt: h?.[0], heard: h?.[1].heard, notes: n?.[0], ms: Date.now() - t, first: l.find((x) => x[1].pcm)?.[0], silent: s.length - new Set(l.reduce((o, x) => { if (x[1].say) o.n++; if (x[1].pcm) o.a.push(o.n); return o; }, { n: 0, a: [] }).a).size, says: s.map((x) => x[1].say), meta: n?.[1], error: l.find((x) => x[1].error)?.[1].error }); } }; fn({ method: "POST", headers: {}, body: { ...body, stream } }, r); });
const show = (a) => [a.heardAt ?? "-", a.first, a.notes, a.ms, a.silent, a.meta?.language, a.meta?.action || a.meta?.asks, a.error || "", a.heard || "", a.says, Object.entries(a.meta?.know || {}).map(([k, v]) => k + "=" + v.value).join("; ")];
export default async (req, res) => {
  if (req.query?.k !== "a81f3cc907be") return res.status(404).end();
  const out = {}, w = req.query.w;
  if (w === "ask" || w === "jobs") {
    let jobs = [], know = {}, asks = "now", asked = { now: 1 }, language = req.query.lang || "en-IN"; const turns = [{ who: "agent", text: LINES[language].hello + " " + LINES[language].now }];
    if (w === "jobs") {
      const said = "I am a waiter at a hotel in Jaipur. I take orders and serve food to guests.", m = await run(match, { text: said, language: "en-IN", city: "", wants: { want: "Restaurant work", place: "Delhi", years: "4 years" }, skip: [] }, false);
      jobs = await Promise.all((m.jobs || []).slice(0, 4).map(async (j) => { const r = await run(job, { id: j.id, facts: [said], language: "en-IN" }, false); return { id: j.id, about: r.about, advert: r.advert, title: j.title, company: j.company, place: j.city, needs: r.needs?.map(({ need, state }) => ({ need, state })) }; }));
      out.jobs = jobs.map((j) => j.title); asks = "";
    }
    for (const q of JSON.parse(req.query.q)) { turns.push({ who: "person", text: q }); const a = await run(talk, { language, turns, know, asked, asks, typed: true, jobs, job: 1 }); turns.push({ who: "agent", text: a.says?.join(" ") || "" }); if (a.meta) { know = a.meta.know; asked = a.meta.asked; asks = a.meta.asks; language = a.meta.language; } out[q] = show(a); }
  } else for (const l of LANGUAGES) {
    const text = await translate("I work as a waiter in a hotel. What salary can I ask for?", l).catch((e) => e.code), audio = await speak(text, l).catch(() => null);
    out[l] = show(await run(talk, { language: "en-IN", audio, mime: "audio/mpeg", turns: [{ who: "agent", text: "What work do you do now?" }], know: {}, asked: { now: 1 }, asks: "now" }));
  }
  res.status(200).json(out);
};
