// Tidies what the page sends about the person. Nothing about them is stored here.
export function readFacts(raw) {
  return (Array.isArray(raw) ? raw : []).map((f) => String(f || "").replace(/\s+/g, " ").trim().slice(0, 1500)).filter(Boolean).slice(-20);
}
export const MATCH = {
  did: "The person clearly says something that shows this",
  partly: "The person says something related, but not enough to show it",
  not_said: "The person has not said anything about this",
};
