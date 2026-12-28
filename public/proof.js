// What counts as proof. No network and no page code here, so it can be tested alone.

const flat = (text) => String(text || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}₹%:.+]+/gu, " ").replace(/\.(?=\s|$)/g, "").replace(/\s+/g, " ").trim();
// A quote is only used if those words are really there.
export function grounded(quote, source) {
  const q = flat(quote);
  return q && ` ${flat(source)} `.includes(` ${q} `) ? String(quote).trim() : "";
}

// The advert's real sentence behind a requirement, even when it was copied with a word or two changed.
export function fromAdvert(copied, advert) {
  const exact = grounded(copied, advert);
  if (exact) return exact;
  const words = [...new Set(flat(copied).split(" ").filter((w) => w.length > 3))];
  if (words.length < 3) return "";
  const best = String(advert).split(/\n+|(?<=[.!?;])\s+/).map((line) => line.trim()).filter((line) => line.length > 12)
    .map((line) => { const has = new Set(flat(line).split(" ")); return { line, share: words.filter((w) => has.has(w)).length / words.length }; })
    .sort((a, b) => b.share - a.share)[0];
  return best?.share >= 0.7 ? best.line.slice(0, 220) : "";
}

const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, half: 50 };
const numbers = (text) =>
  String(text || "").replace(/\p{Nd}/gu, (d) => {
    const code = d.codePointAt(0);
    return code < 128 ? d : String(((code - 6) % 16) % 10); // Indian digits
  }).replace(/(\d),(?=\d)/g, "$1").match(/\d+(?:\.\d+)?/g) || [];
export function inventedNumbers(written, said) {
  const known = new Set(numbers(said));
  for (const word of String(said).toLowerCase().match(/[a-z]+/g) || []) if (WORDS[word]) known.add(String(WORDS[word]));
  return [...new Set(numbers(written))].filter((n) => !known.has(n));
}

const chance = (answer, key) => Number(answer?.probabilities?.[key]) || 0;
export const SURE = 0.7;
export const isProof = (answer) => Number(answer?.noul) >= SURE;
export function readAnswer(main, shared) {
  if (Number(shared?.noul) >= 0.65) return "shared"; // "we did it" still needs one more question
  if (chance(main, "did") >= SURE) return "did";
  if (chance(main, "no") >= 0.6) return "no";
  return "vague";
}

// Interview answer: a sentence stays only if it says nothing the person didn't.
export const keepTrue = (lines, answers, said) => lines.filter((l, i) => !inventedNumbers(l.english, said).length && !(Number(answers?.[`s${i}`]?.noul) >= 0.5));
// And only if it is something a person could really say: broken English is never put in their mouth.
export const speakable = (kept, lines, answers) => kept.filter((l) => !(Number(answers?.[`c${lines.indexOf(l)}`]?.noul) < 0.5));
export const count = (job) => job.needs.filter((n) => n.state === "did").length;
export const nextNeed = (job) => job.needs.find((n) => n.state === "open") || null;

export function ago(iso, now = Date.now()) {
  if (!iso) return "";
  const days = Math.max(0, Math.floor((now - Date.parse(iso)) / 864e5));
  if (days < 1) return "Today";
  if (days < 2) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 61) return `${Math.round(days / 7)} weeks ago`;
  return `${Math.round(days / 30)} months ago`;
}
export const isOld = (iso, now = Date.now()) => Boolean(iso) && now - Date.parse(iso) > 90 * 864e5;

// Everything a person has shown, and which jobs each thing counts for.
export function proofs(jobs) {
  const found = new Map();
  for (const job of jobs) for (const n of job.needs || []) if (n.state === "did" && n.proof) {
    const one = found.get(n.proof) || found.set(n.proof, { quote: n.proof, shows: [], jobs: [] }).get(n.proof);
    if (!one.shows.includes(n.need)) one.shows.push(n.need);
    if (!one.jobs.includes(job)) one.jobs.push(job);
  }
  return [...found.values()].sort((a, b) => b.jobs.length - a.jobs.length);
}

// How a quote is shown. Speech is written down in short bursts, like "I design posters. And reels. Um, and logos."
// Only sounds like "um" go, and the joins are mended. No word is added or changed.
export function tidy(text) {
  const t = String(text || "").replace(/\b(?:u+m+|u+h+|e+r+m+|h+m+)\b[,.]?\s*/gi, "").replace(/\b(I|the|a|to|and|in|is|my|we)(?:\s+\1\b)+/gi, "$1").replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1")
    .replace(/[.!?]\s+(and|but|or|so|because|then)\b/gi, (_, word) => `, ${word.toLowerCase()}`).trim();
  return t && t[0].toUpperCase() + t.slice(1);
}
// What they said about their work, without what they asked the app to do. Only for showing: nothing they said is lost.
export function aboutWork(text) {
  const parts = tidy(text).split(/(?<=[.!?।])\s+|\s+(?=(?:Please|Can you|Could you|Find me|Show me)\b)/);
  const kept = parts.filter((part) => !/^(?:please|can you|could you|find|show)\b.*\b(?:jobs?|openings?|vacanc(?:y|ies))\b/i.test(part));
  return kept.length ? kept.join(" ") : tidy(text);
}
// Cut between words, never inside one.
export const brief = (text, max) => (text.length <= max ? text : `${text.slice(0, max).replace(/[\s,.;:]+\S*$/, "")}…`);

// The note for the employer's form. The first line is ours and only names the job. The rest is what they said, already checked.
export function applyNote({ title, company }, english) {
  const said = String(english || "").split(/(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
  // "I would like to do this job" is what the first line already says.
  if (said.length > 1 && /\b(?:would like|want|would love|hope|keen)\b.*\b(?:job|role|position)\b/i.test(said.at(-1))) said.pop();
  return [`I'd like to apply for the ${title} ${/\b(?:role|job|position)$/i.test(title) ? "" : "role "}at ${company}.`.replace(/\s+/g, " "), ...said].join(" ");
}

// Practice: did they get this part across? Most of its own words are enough, in any order.
const SMALL = new Set("the and for with that this have has been was were are would like also from there their they them you your our its into about work working job".split(" "));
export function saidIt(line, heard) {
  const words = (text) => flat(text).split(" ").filter((w) => [...w].length > 2 && !SMALL.has(w)), has = [...new Set(words(heard))];
  const want = [...new Set(words(line))], stem = (w) => [...w].slice(0, 5).join("");
  if (!want.length) return ` ${flat(heard)} `.includes(` ${flat(line)} `);
  return want.filter((w) => has.some((h) => stem(h) === stem(w))).length / want.length >= 0.4;
}

// Turns an interviewer's question into the end of "You haven't told us ...".
export function wants(question) {
  const q = String(question || "").trim().replace(/[.?!\s]+$/, ""), low = (text) => text[0].toLowerCase() + text.slice(1);
  const asks = q.match(/^((?:which|what|how|where|when|why)\b.*?)\s+(do|have|are|would|can|did) you\s+(.+)$/i);
  if (asks) return `${low(asks[1])} you ${/^(do|did)$/i.test(asks[2]) ? "" : `${asks[2].toLowerCase()} `}${asks[3]}`;
  const about = q.match(/^(?:can you |could you )?(?:tell me|describe|talk) about (.+)$/i);
  return about ? `about ${about[1]}` : "enough to answer this";
}
