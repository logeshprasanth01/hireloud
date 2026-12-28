// Writes down one stretch of speech, so people see their words as they talk.
import { LANGUAGES, SarvamError, listen, translate } from "../lib/sarvam.js";
import { handler, readAudio } from "../lib/http.js";

export default handler(async (body) => {
  const recording = readAudio(body);
  if (!recording) throw new SarvamError("not_heard", 422);
  const language = LANGUAGES.includes(body.language) ? body.language : "en-IN", { text } = await listen({ ...recording, language });
  // Employers' forms are in English, so an answer meant for one comes back in English.
  return { text: body.english && language !== "en-IN" && text ? await translate(text, "en-IN", language) : text };
});
