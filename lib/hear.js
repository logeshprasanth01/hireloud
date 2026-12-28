// Writes down one stretch of speech, and notices when the language changes.
import { LANGUAGES, NEAR, listen } from "./sarvam.js";

const words = (text) => text.split(/\s+/).filter(Boolean).length;

// Someone who speaks Tamil is answered in Tamil at once. Going to English takes a second turn, because people mix English
// into everything, and so does leaving a language they asked for.
export const settle = (next, now, { lean = "", chosen = false } = {}) =>
  next === now ? { language: now, lean: "" } : lean === next || (!chosen && next !== "en-IN") ? { language: next, lean: "" } : { language: now, lean: next };

// Heard twice at once: as the language of the call, and with the language left open. Only a full sentence counts as
// another language. A word or two, like a city or a number, sounds alike in many of them.
export async function hearIn(recording, now, before = {}) {
  const [same, open] = await Promise.all([listen({ ...recording, language: now }), listen({ ...recording, language: "unknown" }).catch(() => null)]);
  const next = open && (LANGUAGES.includes(open.language) ? open.language : NEAR[open.language]);
  const enough = open && open.chance >= 0.9 && words(open.text) >= (/[a-z]/i.test(open.text) ? 4 : 3);
  if (!next || !enough) return { text: same.text, language: now, lean: before.lean || "" };
  if (next === now) return { text: same.text, language: now, lean: "" };
  const text = next === open.language ? open.text : (await listen({ ...recording, language: next })).text;
  return { text, ...settle(next, now, before) };
}
