// What makes a complete story, and what to ask when a part is missing.
// No network and no page code here, so it can be tested alone.

export const PIECES = {
  scene: { label: "What was happening", has: "a specific situation or problem, not just a job title", ask: "What was going on at that moment?" },
  part: { label: "What you did", has: "at least one specific action the speaker personally did", ask: "Which part did you do yourself?" },
  change: { label: "What changed", has: "a result: what was different or better afterwards", ask: "What was different after you did that?" },
  proof: { label: "How we know", has: "evidence of the result: a number, an amount, a time, or how someone reacted", ask: "Can you put a rough number on it, or tell me what someone said?" },
};
export const ORDER = Object.keys(PIECES);
export const MAX_TURNS = 8;
const SURE = 0.7;

export const OPENERS = {
  fixed: { label: "Something went wrong and you fixed it", ask: "Tell me about a time something went wrong at work, and you fixed it." },
  thanks: { label: "People come to you for this", ask: "What do people at work always come to you for? Tell me about one time it happened." },
  extra: { label: "You did it without being asked", ask: "Tell me about something you did at work that nobody asked you to do." },
  first: { label: "No job yet? Start here", ask: "Tell me about something you handled at home, in college or for someone else that you're proud of." },
};

export function cleanState(raw) {
  const pieces = {}, asked = {};
  for (const id of ORDER) {
    const text = String(raw?.pieces?.[id] || "").trim().slice(0, 300);
    if (text) pieces[id] = text;
    asked[id] = Math.min(9, Math.max(0, Number(raw?.asked?.[id]) || 0));
  }
  return { pieces, asked, turns: Math.min(99, Math.max(0, Number(raw?.turns) || 0)) };
}

// One Prism request checks every missing piece, and who is getting the credit.
export function judgeQuestion(state, said, lines = []) {
  const questions = {};
  for (const id of ORDER.filter((id) => !state.pieces[id])) {
    questions[id] = {
      type: "choice",
      instructions: `Across everything the speaker has said, is there ${PIECES[id].has}?`,
      criteria: {
        has: `Yes, the speaker clearly gives ${PIECES[id].has}`,
        vague: "The speaker touches on it, but only in general words such as 'managed it', 'helped' or 'it went well'",
        missing: "The speaker has not said this",
      },
    };
  }
  if (!state.pieces.part) {
    questions.shared_credit = {
      type: "noul",
      instructions:
        "In just_said, does the speaker describe the work as done by 'we', 'our team' or someone else, without saying what they personally did?",
    };
  }
  return { state: { earlier: lines.slice(-10), just_said: said }, questions };
}

export function readJudgement(answers, state) {
  const found = ORDER.filter((id) => !state.pieces[id] && Number(answers?.[id]?.probabilities?.has) >= SURE);
  const shared = !found.includes("part") && Number(answers?.shared_credit?.noul) >= 0.65;
  return { found: shared ? found.filter((id) => id !== "part") : found, shared };
}

// A shared "we" is dealt with first. After that, the order a listener needs.
// Nothing is asked more than twice: some things a person doesn't know.
export function nextGap(state, shared) {
  if (state.turns >= MAX_TURNS) return null;
  if (shared && !state.pieces.part && state.asked.part < 2) return "part";
  return ORDER.find((id) => !state.pieces[id] && state.asked[id] < 2) ?? null;
}

const flat = (text) => String(text || "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}₹%:.]+/gu, " ").replace(/\.(?=\s|$)/g, "").replace(/\s+/g, " ").trim();
// The model may only quote words that were really said.
export function grounded(quote, said) {
  const q = flat(quote);
  return q && ` ${flat(said)} `.includes(` ${q} `) ? String(quote).trim() : "";
}

const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, half: 50 };
const numbers = (text) =>
  (String(text || "").replace(/\p{Nd}/gu, (d) => {
    const code = d.codePointAt(0);
    return code < 128 ? d : String((code - 6) % 16 % 10); // Indian digits start at ...6 or ...E in Unicode
  }).replace(/(\d),(?=\d)/g, "$1").match(/\d+(?:\.\d+)?/g) || []);

// Numbers in the finished story that the person never said.
export function inventedNumbers(written, said) {
  const known = new Set(numbers(said));
  for (const word of String(said).toLowerCase().match(/[a-z]+/g) || []) if (WORDS[word]) known.add(String(WORDS[word]));
  return [...new Set(numbers(written))].filter((n) => !known.has(n));
}

export function safeQuestion(text, fallback, said) {
  const q = String(text || "").replace(/\s+/g, " ").trim();
  return q.length >= 6 && q.length <= 190 && !inventedNumbers(q, said).length ? q : fallback;
}
