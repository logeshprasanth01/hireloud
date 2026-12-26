// Writes down one stretch of speech, so people see their words as they talk.
import { LANGUAGES, SarvamError, listen } from "../lib/sarvam.js";
import { handler, readAudio } from "../lib/http.js";

export default handler(async (body) => {
  const recording = readAudio(body);
  if (!recording) throw new SarvamError("not_heard", 422);
  const { text } = await listen({ ...recording, language: LANGUAGES.includes(body.language) ? body.language : "en-IN" });
  return { text };
});
