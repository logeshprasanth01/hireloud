// Asks about one thing the advert wants, out loud, in the person's language. With `work`, it writes the call's questions for that work instead, and with `coach` it runs a practice interview.
import { inventedNumbers } from "../public/proof.js";
import { readFacts } from "../lib/person.js";
import { coach } from "../lib/coach.js";
import { planFor } from "../lib/plan.js";
import { LANGUAGES, NAMES, SarvamError, speak, think, translate } from "../lib/sarvam.js";
import { unnamed } from "../lib/unnamed.js";
import { handler } from "../lib/http.js";

export default handler(async (body) => {
  if (body.coach) return coach(body);
  if (body.work) return planFor(body);
  const language = LANGUAGES.includes(body.language) ? body.language : "en-IN";
  const need = String(body.need || "").trim().slice(0, 120);
  if (!need) throw new SarvamError("nothing_to_ask", 400);
  const facts = readFacts(body.facts);
  const plainAsk = `Tell me about a time you had to do this: ${need.toLowerCase()}.`;
  const out = await think({
    system:
      `You help someone show they can do a job. question: one short, friendly spoken question in everyday ${NAMES[language]} about what the job needs, that someone who has never been to an interview can answer right away. Ask it the way a colleague in that kind of work would, about things they touch and do each day, never with words like skills, tools, experience or responsibilities. ` +
      `hints: 3 or 4 real examples of what people in this kind of work often answer, each 1 to 4 words, in ${NAMES[language]}, such as 'cash and UPI' or 'busy weekends'. They are ideas to jog the memory, so make them different from each other. ` +
      "If the need is a fact, such as a degree or a language, just ask whether they have it. " +
      "Work, college, home and volunteering all count. Use something they already told you if it helps. Under 25 words. Never answer it for them, and never mention a number they did not say.",
    user: JSON.stringify({ job: String(body.title || "").slice(0, 120), need, advert_words: String(body.ad || "").slice(0, 300), person_already_said: facts }),
    schema: { type: "object", properties: { question: { type: "string" }, hints: { type: "array", items: { type: "string" } } }, required: ["question", "hints"], additionalProperties: false },
    maxTokens: 260,
  }).catch((error) => {
    if (["no_key", "bad_key", "no_credits"].includes(error.code)) throw error;
    return {};
  });
  let question = unnamed(out.question).replace(/\s+/g, " ").trim();
  if (question.length < 6 || question.length > 220 || inventedNumbers(question, `${facts.join(" ")} ${need} ${body.ad}`).length)
    question = await translate(plainAsk, language).catch(() => plainAsk);
  const hints = (Array.isArray(out.hints) ? out.hints : []).map((h) => String(h).replace(/\s+/g, " ").trim()).filter((h) => h && h.length <= 40).slice(0, 4);
  if (body.silent) return { question, hints };
  return { question, hints, audio: await speak(question, language).catch(() => null) };
});
