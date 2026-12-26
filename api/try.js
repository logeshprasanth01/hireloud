import say from "./say.js";
export default async (req, res) => {
  if (req.query?.k !== "be3c22a751becb3e") return res.status(404).end();
  const r = { setHeader() {}, status(c) { this.c = c; return this; }, json(d) { res.status(this.c).json(d); } };
  await say({ method: "POST", headers: {}, body: { text: String(req.query.say).slice(0, 400), english: true, language: "en-IN" } }, r);
};
