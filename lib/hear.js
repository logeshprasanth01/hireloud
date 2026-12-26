// Writes down one stretch of speech, and notices when the language changes.
import { LANGUAGES, NEAR, listen } from "./sarvam.js";

const words = (text) => text.split(/\s+/).filter(Boolean).length;

// Heard twice at once: as the language of the call, and with the language left open. A full sentence in
// another language moves the call to it. A word or two, like a city or a number, sounds alike in many languages.
export async function hearIn(recording, now) {
  const [same, open] = await Promise.all([listen({ ...recording, language: now }), listen({ ...recording, language: "unknown" }).catch(() => null)]);
  const next = open && (LANGUAGES.includes(open.language) ? open.language : NEAR[open.language]);
  const enough = open && open.chance >= 0.9 && words(open.text) >= (/[a-z]/i.test(open.text) ? 4 : 3);
  if (!next || next === now || !enough) return { text: same.text, language: now };
  return { text: next === open.language ? open.text : (await listen({ ...recording, language: next })).text, language: next };
}
