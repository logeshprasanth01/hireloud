import { createHash } from "node:crypto";
import ready from "./ready.js";
const go = (body) => new Promise((done) => ready({ method: "POST", headers: {}, body }, { setHeader() {}, status(n) { this.code = n; return this; }, json(data) { done({ code: this.code, data }); } }));
const N = (list) => list.map(([need, proof, told], i) => ({ id: "n" + (i + 1), need, state: proof ? "did" : "open", proof, told }));
const V = [["Use video editing software to make videos", "I work as a graphic designer and video editor"], ["Know social media platforms like Instagram and YouTube", "I actually work on social media posters"], ["Handle raw footage to edit video sequences", ""], ["Meet deadlines on many projects", ""]];
const CASES = [
  { language: "en-IN", title: "Executive - Video Editor", needs: N(V), facts: ["I work as a graphic designer and video editor. I have 5 years experience and I use Adobe Photoshop Illustrator Premiere Pro After Effects and Figma. I actually work on social media posters."] },
  { language: "en-IN", title: "Executive - Video Editor", needs: N(V), facts: ["I work as a graphic designer and video editor. I actually work on social media posters. Um five years I am doing."] },
  { language: "en-IN", title: "Executive - Video Editor", needs: N([[V[0][0], V[0][1], "premiere pro mostly and little bit after effects"], V[1]]), facts: ["I work as a graphic designer and video editor. I actually work on social media posters.", "premiere pro mostly and little bit after effects"] },
  { language: "ta-IN", title: "Video Editor", needs: N([[V[0][0], "வீடியோ எடிட்டிங் பண்ணுவேன்"], ["Work with clients", "க்ளையண்ட் கிட்ட பேசி டிசைன் ஃபைனல் பண்ணுவேன்"]]), facts: ["நான் அஞ்சு வருஷமா வீடியோ எடிட்டிங் பண்ணுவேன், பிரீமியர் ப்ரோ யூஸ் பண்றேன். க்ளையண்ட் கிட்ட பேசி டிசைன் ஃபைனல் பண்ணுவேன்."] },
];
export default async function (req, res) {
  if (createHash("sha256").update(String(req.query?.k)).digest("hex") !== "7196575d9ac3bec9b71b886c568f290a77ffb637eebfe8ff6f7b1ce7cefc06bc") return res.status(404).json({});
  const out = await Promise.all(CASES.map(async (c) => {
    const at = Date.now(), one = await go({ ...c, company: "Swiggy" }), ms = Date.now() - at;
    const again = req.query.r ? (await go({ ...c, company: "Swiggy", reword: one.data.pitch })).data.pitch : undefined;
    return { ms, ...one.data, again };
  }));
  res.status(200).json(out);
}
