// Asks about one thing the advert wants, out loud, in the person's language.
import { inventedNumbers } from "../public/proof.js";
import { readFacts } from "../lib/person.js";
import { LANGUAGES, NAMES, SarvamError, speak, think, translate } from "../lib/sarvam.js";
import { handler } from "../lib/http.js";

export default handler(async (body) => {
  const language = LANGUAGES.includes(body.language) ? body.language : "en-IN";
  const need = String(body.need || "").trim().slice(0, 120);
  if (!need) throw new SarvamError("nothing_to_ask", 400);
  const facts = readFacts(body.facts);
  const plainAsk = `Tell me about a time you had to do this: ${need.toLowerCase()}.`;
  const out = await think({
    system:
      `You help someone show they can do a job. Write one short, friendly spoken question in everyday ${NAMES[language]} that asks for a real moment when they did what the job needs. ` +
      "If the need is a fact, such as a degree or a language, just ask whether they have it. " +
      "Work, college, home and volunteering all count. Use something they already told you if it helps. Under 25 words. Never answer it for them, and never mention a number they did not say.",
    user: JSON.stringify({ job: String(body.title || "").slice(0, 120), need, advert_words: String(body.ad || "").slice(0, 300), person_already_said: facts }),
    schema: { type: "object", properties: { question: { type: "string" } }, required: ["question"], additionalProperties: false },
    maxTokens: 120,
  }).catch((error) => {
    if (["no_key", "bad_key", "no_credits"].includes(error.code)) throw error;
    return {};
  });
  let question = String(out.question || "").replace(/\s+/g, " ").trim();
  if (question.length < 6 || question.length > 220 || inventedNumbers(question, `${facts.join(" ")} ${need} ${body.ad}`).length)
    question = await translate(plainAsk, language).catch(() => plainAsk);
  return { question, audio: await speak(question, language).catch(() => null) };
});
