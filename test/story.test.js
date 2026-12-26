import test from "node:test";
import assert from "node:assert/strict";
import { cleanState, grounded, inventedNumbers, nextGap, readJudgement, safeQuestion } from "../public/story.js";
process.env.SARVAM_API_KEY = "test";
const { default: turn } = await import("../api/turn.js");
const { default: story } = await import("../api/story.js");
const real = globalThis.fetch;
test.after(() => (globalThis.fetch = real));
const chat = (data) => ({ choices: [{ message: { content: JSON.stringify(data) } }] });
function fake(map) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const path = String(url).replace("https://api.sarvam.ai/", "");
    calls.push(path);
    const out = Array.isArray(map[path]) ? map[path].shift() : map[path];
    return new Response(JSON.stringify(out ?? {}), { status: out ? 200 : 500 });
  };
  return calls;
}
const run = (api, body) => new Promise((done) => {
  const res = { setHeader() {}, status(c) { this.code = c; return this; }, json(data) { done({ code: this.code, data }); } };
  api({ method: "POST", headers: {}, body }, res);
});

test("a shared 'we' never counts as what you did", () => {
  const r = readJudgement({ part: { probabilities: { has: 0.6 } }, scene: { probabilities: { has: 0.9 } }, shared_credit: { noul: 0.9 } }, cleanState());
  assert.deepEqual(r, { found: ["scene"], shared: true });
  assert.equal(nextGap(cleanState({ pieces: {} }), true), "part");
});
test("nothing is asked more than twice, and it always ends", () => {
  assert.equal(nextGap(cleanState({ asked: { scene: 2 } }), false), "part");
  assert.equal(nextGap(cleanState({ asked: { scene: 2, part: 2, change: 2, proof: 2 } }), true), null);
  assert.equal(nextGap(cleanState({ turns: 8 }), false), null);
});
test("spots numbers nobody said", () => {
  assert.deepEqual(inventedNumbers("I served 80 customers in 3 hours", "around 80 customers"), ["3"]);
  assert.deepEqual(inventedNumbers("2,400 bills by 2 people", "2400 bills and two of us"), []);
  assert.deepEqual(inventedNumbers("80", "८०"), []);
  assert.deepEqual(inventedNumbers("80", "௮௦"), []);
  assert.deepEqual(inventedNumbers("57", "೫೭ ൫൭"), []);
});
test("quotes must be real, and questions can't carry made-up numbers", () => {
  assert.equal(grounded("wrote the bills by hand", "I wrote the bills by hand."), "wrote the bills by hand");
  assert.equal(grounded("led a team", "I wrote the bills by hand."), "");
  assert.equal(safeQuestion("Did you save 40 minutes?", "plain", "it was faster"), "plain");
});
test("asks which part was yours when you say 'we'", async () => {
  fake({
    "v2/systemone": { answers: { scene: { probabilities: { has: 0.9 } }, part: { probabilities: { vague: 0.9 } }, shared_credit: { noul: 0.95 } } },
    "v2/chat/completions": chat({ quotes: [{ id: "scene", quote: "the billing machine stopped" }], credit_word: "we", question: "When the machine stopped, what did you do yourself?" }),
    "text-to-speech": { audios: ["SUQz"] },
  });
  const { data } = await run(turn, { text: "During the festival the billing machine stopped and we managed it somehow." });
  assert.equal(data.shared, "we");
  assert.equal(data.gap, "part");
  assert.equal(data.pieces.scene, "the billing machine stopped");
});
test("still asks a plain question when the writing model is down", async () => {
  fake({ "v2/systemone": { answers: {} } });
  const { data } = await run(turn, { text: "I work in a shop." });
  assert.equal(data.question, "What was going on at that moment?");
  assert.equal(data.audio, null);
});
test("a story with an invented number is written again, then flagged", async () => {
  const bad = { title: "t", story: "I saved 40 hours", story_english: "", resume_line: "" };
  const calls = fake({ "v2/chat/completions": [chat(bad), chat(bad)], "v2/systemone": { answers: { added: { noul: 0.1 } } } });
  const { data } = await run(story, { lines: [{ who: "you", text: "I wrote bills by hand all evening." }] });
  assert.deepEqual(data.check, ["40"]);
  assert.equal(calls.filter((c) => c.includes("chat")).length, 2);
});
