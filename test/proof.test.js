import test from "node:test";
import assert from "node:assert/strict";
import { aboutWork, applyNote, keepTrue, wants, saidIt, speakable, tidy, brief, ago, grounded, inventedNumbers, isOld, readAnswer, proofs, fromAdvert } from "../public/proof.js";
import { cityOf, plain, shortlist, feed, levelOf, titled } from "../lib/jobs.js";
process.env.SARVAM_API_KEY = "test";
const { settle } = await import("../lib/hear.js");
const real = globalThis.fetch;
test.after(() => (globalThis.fetch = real));
const chat = (data) => ({ choices: [{ message: { content: JSON.stringify(data) } }] });
function fake(map) {
  globalThis.fetch = async (url) => {
    const key = Object.keys(map).find((k) => String(url).includes(k));
    const out = key && (Array.isArray(map[key]) ? map[key].shift() : map[key]);
    return new Response(JSON.stringify(out ?? {}), { status: out ? 200 : 404 });
  };
}
const run = async (name, body) => {
  const { default: api } = await import(`../api/${name}.js`);
  return new Promise((done) => {
    const res = { setHeader() {}, status(c) { this.code = c; return this; }, json(data) { done({ code: this.code, data }); } };
    api({ method: "POST", headers: {}, body }, res);
  });
};
const job = (over) => ({ id: "x", title: "Customer Support Associate", company: "A", city: "Chennai", department: "", posted: new Date().toISOString(), remote: false, ...over });

test("quotes must really be there", () => {
  assert.equal(grounded("wrote the bills by hand", "I wrote the bills by hand."), "wrote the bills by hand");
  assert.equal(grounded("led a team", "I wrote the bills by hand."), "");
});
test("spots numbers nobody said, in any script", () => {
  assert.deepEqual(inventedNumbers("80 customers in 3 hours", "around eighty customers"), ["3"]);
  assert.deepEqual(inventedNumbers("80", "८० ௮௦"), []);
});
test("'we' is never counted as proof", () => {
  assert.equal(readAnswer({ probabilities: { did: 0.9 } }, { noul: 0.8 }), "shared");
  assert.equal(readAnswer({ probabilities: { did: 0.9 } }, { noul: 0.1 }), "did");
  assert.equal(readAnswer({ probabilities: { no: 0.8 } }, null), "no");
  assert.equal(readAnswer(undefined, undefined), "vague");
});
test("people with little experience aren't sent senior jobs, and one employer can't fill the list", () => {
  const list = shortlist([job({ title: "Head of Customer Support" }), job({ id: "y" }), ...Array.from({ length: 9 }, (_, i) => job({ id: `z${i}`, company: "B" }))], { terms: ["customer support"], city: "Chennai", years: 1 });
  assert.ok(!/Head/.test(list[0].title));
  assert.equal(list.filter((j) => j.company === "B").length, 5);
});
test("reads adverts and places cleanly", () => {
  assert.equal(plain("&lt;p&gt;Handle &amp;amp; help&lt;/p&gt;&lt;li&gt;Calls&lt;/li&gt;"), "Handle & help\nCalls");
  assert.equal(cityOf("Bangalore - DD"), "Bengaluru");
});
test("says how old a job is", () => {
  const now = Date.parse("2026-12-26T00:00:00Z");
  assert.equal(ago("2026-12-20T00:00:00Z", now), "6 days ago");
  assert.equal(isOld("2026-07-01T00:00:00Z", now), true);
});
test("a closed job is reported, not shown", async () => {
  fake({});
  const { data } = await run("job", { id: "gh~groww~12345", facts: ["I sold phones"] });
  assert.equal(data.closed, true);
});
test("needs that aren't in the advert are dropped, and no quote means no tick", async () => {
  const ad = "<p>You will answer customer calls every day and solve their problems. You must speak Tamil well. Other duties apply in this role.</p>";
  fake({
    "greenhouse.io": { content: ad },
    "chat/completions": [
      chat({ about: "Answers calls", needs: [{ need: "Answer customer calls", from_ad: "answer customer calls every day" }, { need: "Speak Tamil", from_ad: "speak Tamil well" }, { need: "Drive a car", from_ad: "valid driving licence" }] }),
      chat({ quotes: [{ id: "n1", quote: "I answered calls" }, { id: "n2", quote: "fluent in Tamil" }] }),
    ],
    systemone: { answers: { n1: { noul: 0.9 }, n2: { noul: 0.9 } } },
  });
  const { data } = await run("job", { id: "gh~groww~12345", facts: ["I answered calls at a clinic"] });
  assert.deepEqual(data.needs.map((n) => [n.need, n.state]), [["Answer customer calls", "did"], ["Speak Tamil", "open"]]);
});
test("one answer can count for other jobs", async () => {
  fake({
    systemone: { answers: { main: { probabilities: { did: 0.92 } }, shared: { noul: 0.05 }, o0: { noul: 0.9 }, o1: { noul: 0.3 } } },
    "chat/completions": chat({ quote: "I calmed him down", credit_word: "", question: "" }),
  });
  const { data } = await run("answer", { need: "Handle angry customers", text: "He was shouting and I calmed him down.", others: [{ key: "b|n1", need: "Stay calm" }, { key: "c|n2", need: "Know Excel" }] });
  assert.deepEqual([data.result, data.quote, data.helps], ["did", "I calmed him down", ["b|n1"]]);
});
test("asks once more when the credit goes to 'we'", async () => {
  fake({
    systemone: { answers: { main: { probabilities: { did: 0.8 } }, shared: { noul: 0.9 } } },
    "chat/completions": chat({ quote: "", credit_word: "we", question: "In that rush, which part did you do?" }),
    "text-to-speech": { audios: ["SUQz"] },
  });
  const { data } = await run("answer", { need: "Work under pressure", text: "It was a rush but we managed it." });
  assert.deepEqual([data.result, data.credit], ["shared", "we"]);
});

test("one answer is listed once, with every job it counts for", () => {
  const did = (need) => ({ need, state: "did", proof: "wrote the bills by hand" });
  const a = { needs: [did("Stay calm"), { need: "Know Excel", state: "open", proof: "" }] }, b = { needs: [did("Work under pressure")] };
  const [one, ...rest] = proofs([a, b, { needs: null }]);
  assert.equal(rest.length, 0);
  assert.deepEqual(one.shows, ["Stay calm", "Work under pressure"]);
  assert.equal(one.jobs.length, 2);
});

test("the feed is newest first without one employer filling it", () => {
  const job = (company, days, title = "Sales Associate") => ({ id: company + days, title, company, department: "", city: "Chennai", posted: new Date(Date.now() - days * 864e5).toISOString() });
  const jobs = [job("A", 0), job("A", 0.1), job("A", 0.2), job("B", 1), job("C", 2), job("D", 2, "UX Designer"), job("E", 0, "Design Lead")];
  assert.deepEqual(feed(jobs).jobs.map((j) => j.company).slice(0, 3), ["A", "B", "C"]);
  assert.equal(feed(jobs, { field: "Design" }).total, 2);
  assert.equal(feed(jobs, { city: "Pune" }).total, 0);
  assert.equal(feed(jobs).jobs.at(-1).company, "E"); // senior jobs come later
});

test("levels are read from the title", () => {
  const level = (title) => levelOf({ title });
  assert.equal(level("Customer Support Associate"), "Starting out");
  assert.equal(level("Director of Growth"), "Senior");
  assert.equal(level("Senior Account Manager"), "Senior");
  assert.equal(level("Account Manager"), "Some experience");
  assert.equal(level("Product Designer"), "Some experience");
});

test("a requirement keeps the advert's real sentence, and invented ones are dropped", () => {
  const ad = "Paytm is hiring.\nHandle calls, emails and chats with customers every day. Must know basic Excel for reports.";
  assert.equal(fromAdvert("Handle calls, emails, and chats with the customers", ad), "Handle calls, emails and chats with customers every day.");
  assert.equal(fromAdvert("Lead a team of twenty engineers abroad", ad), "");
});

test("a sentence that goes further than the person did is taken out", () => {
  const lines = [{ english: "I answered calls." }, { english: "I can handle emails." }, { english: "I did it for 9 years." }];
  assert.deepEqual(keepTrue(lines, { s0: { noul: 0.1 }, s1: { noul: 0.9 }, s2: { noul: 0.1 } }, "I answered calls for two years").map((l) => l.english), ["I answered calls."]);
});

test("a role only counts jobs whose title really says it", () => {
  const jobs = ["UX Designer", "Builder", "Senior UX Designer", "UX/UI Designers", "Data Analyst"].map((title) => ({ title }));
  assert.deepEqual(titled(jobs, ["ux designer", "ui designer"], 2).map((j) => j.title), ["UX Designer", "UX/UI Designers"]);
  assert.equal(titled(jobs, ["ui"], 2).length, 1);
  assert.equal(titled([{ title: "Sales Associate" }], ["associate", "warehouse associate"]).length, 0);
});

test("a quote is mended without changing its words", () => {
  assert.equal(tidy("um, i actually work on social media posters. And social media ad campaigns. And brochures."), "I actually work on social media posters, and social media ad campaigns, and brochures.");
  assert.equal(tidy("மின் வேலை. I design. Then I test."), "மின் வேலை. I design, then I test.");
  assert.equal(brief("I design posters and brochures", 20), "I design posters…");
});

test("broken English is never put in someone's mouth", () => {
  const lines = [{ english: "I design posters." }, { english: "a video SaaS type of videos for their even purpose." }];
  assert.deepEqual(speakable(lines, lines, { c0: { noul: 0.95 }, c1: { noul: 0.1 } }), [lines[0]]);
  assert.equal(speakable(lines, lines, null).length, 2);
});

test("practice marks the parts they got across, in their own words", () => {
  const heard = "so basically I design social media posters and some brochures";
  assert.equal(saidIt("I design posters for social media.", heard), true);
  assert.equal(saidIt("I have edited videos for five years.", heard), false);
  assert.equal(saidIt("நான் posters design பண்றேன்.", "நான் posters design பண்றேன்"), true);
});

test("the interview script leaves out what was said to the app, and gives no answer for a gap", async () => {
  const chats = [{ questions: [{ id: "n1", ask: "How do you help customers?", tell: "how you help customers" }, { id: "n2", ask: "Can you use Excel?", tell: "how you use Excel" }] }, { sentences: [{ english: "I sell clothes in a store in Pune." }, { english: "Can you find me store jobs in Mumbai instead?" }, { english: "I help customers find sizes." }] }, { answers: [{ id: "n1", english: "I help customers find sizes." }, { id: "n2", english: "I use Excel." }] }];
  fake({ "chat/completions": chats.map(chat), systemone: { answers: {} } });
  const { data } = await run("ready", { title: "Sales Advisor", company: "H&M", language: "en-IN", facts: ["I sell clothes in a store in Pune and help customers find sizes. Can you find me store jobs in Mumbai instead"], needs: [{ id: "n1", need: "Help customers", state: "did", proof: "help customers find sizes" }, { id: "n2", need: "Know Excel", state: "open" }] });
  assert.equal(data.pitch, "I sell clothes in a store in Pune. I help customers find sizes.");
  assert.deepEqual(data.answers, { n1: "I help customers find sizes." });
});

test("an answer that misses its question is dropped, and says what's missing", async () => {
  const needs = [{ id: "n1", need: "Use editing software", state: "did", proof: "I edit videos" }];
  const asked = { n1: { ask: "Which editing software do you use?", tell: "which editing software you use" } };
  const reply = (english) => chat({ answers: [{ id: "n1", english }] }), pitch = chat({ sentences: [{ english: "I edit videos." }, { english: "I make reels." }] });
  const go = async (replies, sure) => { fake({ "chat/completions": [pitch, ...replies], systemone: { answers: { a0: { noul: sure } } } }); return (await run("ready", { title: "Editor", company: "A", facts: ["I edit videos and make reels"], needs, asked })).data; };
  const missed = await go([reply("I edit videos."), reply("")], 0.1);
  assert.deepEqual([missed.answers, missed.asked], [{}, asked]);
  assert.deepEqual((await go([reply("I edit videos.")], 0.9)).answers, { n1: "I edit videos." });
});

test("a question becomes what they haven't told us", () => {
  assert.equal(wants("Which video editing software do you use?"), "which video editing software you use");
  assert.equal(wants("How would you handle raw footage?"), "how you would handle raw footage");
  assert.equal(wants("What platforms have you worked on?"), "what platforms you have worked on");
  assert.equal(wants("Tell me about a very busy day."), "about a very busy day");
  assert.equal(wants("Can you use Excel?"), "enough to answer this");
});

test("a tool that doesn't fit the question is left out of the answer", async () => {
  const reply = (english, names) => chat({ answers: [{ id: "n1", named: names.map((name) => ({ name, what_it_is: "", asked_for: true })), english }] });
  fake({
    "chat/completions": [chat({ sentences: [{ english: "I edit videos." }, { english: "I make reels." }] }), reply("I use Photoshop and Premiere Pro.", ["Premiere Pro", "Photoshop"]), reply("I use Premiere Pro.", ["Premiere Pro"])],
    systemone: { answers: { a0: { noul: 0.9 }, t0_0: { noul: 0.9 }, t0_1: { noul: 0.1 } } },
  });
  const { data } = await run("ready", { title: "Editor", company: "A", facts: ["I edit videos and make reels with Photoshop and Premiere Pro"], needs: [{ id: "n1", need: "Use editing software", state: "did", proof: "I edit videos" }], asked: { n1: { ask: "Which video editing software do you use?" } } });
  assert.deepEqual(data.answers, { n1: "I use Premiere Pro." });
});

test("\"You said\" shows their work, not what they asked the app to do", () => {
  assert.equal(aboutWork("I sell clothes in a store in Pune. Please find my jobs now Can you find me store jobs in Mumbai instead?"), "I sell clothes in a store in Pune.");
  assert.equal(aboutWork("I find jobs for students. I show flats to buyers."), "I find jobs for students. I show flats to buyers.");
  assert.equal(aboutWork("Please find me a job"), "Please find me a job");
});

test("the note for the employer names the job once and adds nothing else", () => {
  const job = { title: "Graphic Designer", company: "Paytm" };
  assert.equal(applyNote(job, "I design posters. I would like to do this job."), "I'd like to apply for the Graphic Designer role at Paytm. I design posters.");
  assert.equal(applyNote(job, "I design posters. I want every poster to be clear."), "I'd like to apply for the Graphic Designer role at Paytm. I design posters. I want every poster to be clear.");
  assert.equal(applyNote({ title: "Support role", company: "Meesho" }, "I help customers."), "I'd like to apply for the Support role at Meesho. I help customers.");
});

test("the note is written without questions, even when the advert couldn't be read", async () => {
  fake({ "chat/completions": [chat({ sentences: [{ english: "I sell clothes in a store." }, { english: "I also do the billing." }] })], systemone: { answers: {} } });
  const { status, data } = await run("ready", { title: "Store Associate", company: "H&M", facts: ["I sell clothes in a store and also do the billing"], needs: [], only: "note" });
  assert.equal(status ?? 200, 200);
  assert.match(data.pitch, /I sell clothes in a store\. I also do the billing\./);
  assert.deepEqual(data.asked, {});
});

test("the call answers in their language at once, and goes to English only on a second turn", () => {
  assert.deepEqual(settle("ta-IN", "en-IN"), { language: "ta-IN", lean: "" });
  assert.deepEqual(settle("en-IN", "ta-IN"), { language: "ta-IN", lean: "en-IN" });
  assert.deepEqual(settle("en-IN", "ta-IN", { lean: "en-IN" }), { language: "en-IN", lean: "" });
  assert.deepEqual(settle("en-IN", "en-IN", { lean: "ta-IN" }), { language: "en-IN", lean: "" });
});
test("a language they asked for isn't dropped after one sentence", () => {
  assert.deepEqual(settle("te-IN", "en-IN", { chosen: true }), { language: "en-IN", lean: "te-IN" });
  assert.deepEqual(settle("te-IN", "en-IN", { chosen: true, lean: "te-IN" }), { language: "te-IN", lean: "" });
});

test("only forms that allow it open inside Hireloud, and an odd id never becomes an address", async () => {
  const { inside } = await import("../public/send.js");
  assert.equal(inside({ id: "gh~stripe~123" }), "https://job-boards.greenhouse.io/embed/job_app?for=stripe&token=123");
  assert.equal(inside({ id: "lever~paytm~ab-1", url: "https://jobs.lever.co/paytm/ab-1" }), "https://jobs.lever.co/paytm/ab-1/apply");
  assert.equal(inside({ id: "lever~paytm~ab-1", url: "https://evil.example/x" }), "https://jobs.lever.co/paytm/ab-1/apply");
  assert.equal(inside({ id: "workable~apna~66AF" }), "https://apply.workable.com/apna/j/66AF/apply/");
  for (const id of ["sr~AccorHotel~1", "ashby~sarvam~1", "hw~in~abc", "gh~a/b~1", "gh~a~1&x=2", "", undefined]) assert.equal(inside({ id }), "");
  const jobs = [{ id: "gh~a~1", title: "Cook", company: "A", city: "Chennai", department: "", posted: "" }, { id: "sr~b~2", title: "Cook", company: "B", city: "Chennai", department: "", posted: "" }];
  assert.deepEqual(feed(jobs, { easy: true }).jobs.map((j) => j.id), ["gh~a~1"]);
});

test("sir and madam are never guessed, at either end of a sentence", async () => {
  const { unnamed } = await import("../lib/unnamed.js");
  assert.equal(unnamed("Sir, why do you want this job?"), "Why do you want this job?");
  assert.equal(unnamed("Got it, madam. Sir, when can you start?"), "Got it. When can you start?");
  assert.equal(unnamed("I say good evening sir welcome"), "I say good evening sir welcome");
  assert.equal(unnamed("சரி சார்."), "சரி.");
});
