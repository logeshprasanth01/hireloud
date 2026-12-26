// Writes down one stretch of speech, so people see their words as they talk.
import { LANGUAGES, NEAR, SarvamError, listen } from "../lib/sarvam.js";
import { handler, readAudio } from "../lib/http.js";

const words = (text) => text.split(/\s+/).filter(Boolean).length;

export default handler(async (body) => {
  const recording = readAudio(body);
  if (!recording) throw new SarvamError("not_heard", 422);
  const now = LANGUAGES.includes(body.language) ? body.language : "en-IN";
  if (!body.follow) return { text: (await listen({ ...recording, language: now })).text, language: now };
  // Heard twice at once: as the language of the call, and with the language left open. A full sentence in
  // another language moves the call to it. A word or two, like a city or a number, sounds alike in many languages.
  const [same, open] = await Promise.all([listen({ ...recording, language: now }), listen({ ...recording, language: "unknown" }).catch(() => null)]);
  const next = open && (LANGUAGES.includes(open.language) ? open.language : NEAR[open.language]);
  const enough = open && open.chance >= 0.9 && words(open.text) >= (/[a-z]/i.test(open.text) ? 4 : 3);
  if (!next || next === now || !enough) return { text: same.text, language: now };
  return { text: next === open.language ? open.text : (await listen({ ...recording, language: next })).text, language: next };
});
