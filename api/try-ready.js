import { createHash } from "node:crypto";
import ready from "./ready.js";
const NEEDS = ["Design posters and social media graphics", "Edit and produce short videos", "Use Photoshop, Illustrator and Figma", "Follow brand rules in every design", "Work with marketing managers"];
const CASES = [
  { language: "en-IN", quotes: ["I actually work on social media posters. And social media ad campaigns","I create a video SaaS type of videos for Bolt In for their even purpose"], did: 2, facts: ["Um I actually work on social media posters. And social media ad campaigns. And brochures. And I create a video SaaS type of videos for Bolt In for their even purpose. I am working as a 5 years. I want designer job in Chennai."] },
  { language: "en-IN", quotes: ["there I do poster and all, client is like Urban Rain gift shop"], did: 1, facts: ["I am doing the design from since 5 years company called Centelon there I do poster and all, client is like Urban Rain gift shop, they want offer post I will do it daily"] },
  { language: "ta-IN", quotes: ["நான் போஸ்டர் டிசைன் பண்றேன்","வீடியோ எடிட்டிங் கூட பண்ணுவேன்"], did: 2, facts: ["நான் போஸ்டர் டிசைன் பண்றேன். அஞ்சு வருஷமா வேலை பாக்குறேன். வீடியோ எடிட்டிங் கூட பண்ணுவேன்."] },
  { language: "en-IN", did: 1, facts: ["design poster making. yes. like that only. purpose of the even bolt."] },
];
export default async function (req, res) {
  if (createHash("sha256").update(String(req.query?.k)).digest("hex") !== "7831e10c7e58d87dd15885a88f087ea1cfb6b09837c0923dc41ce930cf7e1e17") return res.status(404).json({});
  const out = await Promise.all(CASES.map(async (c) => {
    const at = Date.now();
    const got = await new Promise((done) => ready({ method: "POST", headers: {}, body: { ...c, title: "Graphic Designer", company: "Swiggy", needs: NEEDS.map((need, i) => ({ id: "n" + (i + 1), need, state: i < c.did ? "did" : "open", proof: i < c.did ? (c.quotes || [])[i] || "" : "" })) } }, { setHeader() {}, status(n) { this.code = n; return this; }, json(data) { done({ code: this.code, data }); } }));
    return { ms: Date.now() - at, ...got };
  }));
  res.status(200).json(out);
}
