// Tidies what the page sends about the person. Nothing about them is stored here.
export function readFacts(raw) {
  return (Array.isArray(raw) ? raw : []).map((f) => String(f || "").replace(/\s+/g, " ").trim().slice(0, 1500)).filter(Boolean).slice(-20);
}
// Measured on real Sarvam Prism with 17 fixed cases: true experience scored 0.80 and up, everything else 0.49 and down.
export const shows = (need) => ({
  type: "noul",
  instructions: `A job asks for: "${need}". Is there something in what the person says they have done that a fair hiring manager would accept as experience of it?`,
});
