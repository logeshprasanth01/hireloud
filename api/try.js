import talk from "./talk.js"; import match from "./match.js"; import job from "./job.js";
const run = (fn, body) => new Promise((done) => { const t = Date.now(), r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { done({ ms: Date.now() - t, c: this.c, ...d }); }, end() { done({ c: this.c }); } }; fn({ method: "POST", headers: {}, body }, r); });
const Q = { a: ["now", "What salary does a waiter get in Jaipur?", "How should I answer tell me about yourself?", "What is the capital of Australia?", "Can you speak Hindi?", "I'm a waiter at a hotel in Jaipur", "Who made you?", "Is a hotel job better than a restaurant job?", "What is GST?", "just show me jobs now"],
 t: ["now", "நான் ஹோட்டல்ல வெயிட்டரா இருக்கேன் ஜெய்ப்பூர்ல", "சம்பளம் எவ்வளவு கிடைக்கும்?", "இன்டர்வியூல என்ன கேப்பாங்க?"] };
const J = ["What is the first job like?", "How much do they pay?", "What will they ask in the interview?", "Is there anything in Delhi?", "Do they give food and room?", "Tell me about the second one", "I don't like hotels, find me something in customer support", "Save this one", "What's the difference between BPO and KPO?", "Okay how do I apply for it", "Thank you, bye"];
export default async (req, res) => {
  if (req.query?.k !== "be3c22a751becb3e") return res.status(404).end();
  const log = [], turns = [], language = req.query.l || "en-IN";
  if (req.query.p === "jobs") {
    const said = "I am a waiter at a hotel in Jaipur. I take orders, serve food to guests, and set the tables.", know = { now: { value: "Waiter at a hotel in Jaipur", words: "x" }, place: { value: "Jaipur or Delhi", words: "x" } };
    const m = await run(match, { text: said, language, wants: { place: "Jaipur or Delhi", want: "", years: "" } });
    const jobs = await Promise.all(m.jobs.map(async (j) => { const d = await run(job, { id: j.id, facts: [said], language }); return { id: j.id, title: j.title, company: j.company, place: j.city, about: d.about, needs: (d.needs || []).map(({ need, state }) => ({ need, state })) }; }));
    let n = 1, k = know; turns.push({ who: "agent", text: "I found " + jobs.length + " jobs close to your work. The nearest is " + jobs[0].title + " at " + jobs[0].company + ", in " + jobs[0].place + "." });
    log.push(jobs.map((j) => j.title + ", " + j.place).join(" | "));
    for (const q of J) { turns.push({ who: "person", text: q }); const o = await run(talk, { language, turns, know: k, asked: {}, asks: "", jobs, job: n }); log.push("P: " + q, "A " + o.ms + " [" + o.action + " " + o.job + " " + (o.heard || []) + "] " + (o.english || JSON.stringify(o))); if (o.know) k = o.know; if (o.job) n = o.job; turns.push({ who: "agent", text: o.say || "" }); }
    return res.status(200).json({ log, know: k });
  }
  let o = await run(talk, { language, turns }); turns.push({ who: "agent", text: o.say });
  for (const q of Q[req.query.p].slice(1)) { turns.push({ who: "person", text: q }); o = await run(talk, { language, turns, know: o.know, asked: o.asked, asks: o.asks }); log.push("P: " + q, "A " + o.ms + " [" + o.heard + "|" + o.asks + (o.done ? "|DONE" : "") + "] " + (o.english || JSON.stringify(o))); if (o.done || !o.say) break; turns.push({ who: "agent", text: o.say }); }
  res.status(200).json({ log });
};
