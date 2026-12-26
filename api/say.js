// Speaks a line, putting it into the person's language first if it is in English.
import { LANGUAGES, SarvamError, sayPieces, speak, translate } from "../lib/sarvam.js";
import { handler } from "../lib/http.js";

export default handler(async (body, send) => {
  const language = LANGUAGES.includes(body.language) ? body.language : "en-IN";
  const text = String(body.text || "").trim().slice(0, 900);
  if (!text) throw new SarvamError("nothing_to_say", 400);
  const line = body.english ? await translate(text, language).catch(() => text) : text;
  if (send) return sayPieces(line.split(/(?<=[.!?।])\s+/).map((t) => ({ text: t.trim() })), language, {}, send);
  // If the voice fails, the words still arrive.
  return { text: line, audio: await speak(line, language).catch((error) => (body.english ? null : Promise.reject(error))) };
});
