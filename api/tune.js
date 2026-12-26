// Temporary: compares ways of asking whether a need is met. Returns scores only, for fixed test cases.
import { decide } from "../lib/sarvam.js";
import { handler } from "../lib/http.js";
import { MATCH } from "../lib/person.js";
const FACTS = {
  calls: "I have answered customer calls at a bank for two years. I calm people down and fix billing problems. I want a customer support job.",
  shop: "I worked two years at a mobile shop. I do the billing and talk to customers. One evening the machine stopped, so I wrote the bills by hand.",
};
const CASES = [
  ["calls", "Handle inbound and outbound customer calls", 1], ["calls", "Troubleshoot issues and escalate when required", 1], ["calls", "Handle customer questions politely", 1], ["calls", "Solve billing issues", 1],
  ["calls", "Respond to customer queries via email", 0], ["calls", "Analyze URLs to find their purpose", 0], ["calls", "Know basic Excel", 0], ["calls", "Manage a team of agents", 0], ["calls", "Work night shifts", 0], ["calls", "Have 3 years in customer support", 0],
  ["shop", "Handle cash and billing", 1], ["shop", "Talk to customers in the store", 1], ["shop", "Stay calm when things go wrong", 1],
  ["shop", "Write code in Python", 0], ["shop", "Speak Tamil and English", 0], ["shop", "Sell insurance plans on calls", 0], ["shop", "Manage client accounts", 0],
];
const ASK = {
  now: (n) => ({ type: "choice", instructions: `The job needs someone who can: "${n}". Has this person shown it in what they say?`, criteria: MATCH }),
  work: (n) => ({ type: "noul", instructions: `Has this person already done this kind of work: "${n}"?` }),
  fit: (n) => ({ type: "noul", instructions: `A job asks for: "${n}". Is there something in what the person says they have done that a fair hiring manager would accept as experience of it?` }),
  pick: (n) => ({ type: "choice", instructions: `A job asks for: "${n}". Compare it with the work this person says they have done.`, criteria: { same: "They have done this, or most of it, in their work", near: "They have done something different that only partly relates", none: "Nothing they said is about this" } }),
};
export default handler(async () => {
  const out = [];
  for (const who of Object.keys(FACTS)) {
    const mine = CASES.filter((c) => c[0] === who), questions = {};
    mine.forEach(([, n], i) => { for (const k in ASK) questions[`${k}${i}`] = ASK[k](n); });
    const a = await decide({ state: { person_says: [FACTS[who]] }, questions });
    mine.forEach(([, n, right], i) => out.push([right, n.slice(0, 34), ...Object.keys(ASK).map((k) => +(a[`${k}${i}`]?.noul ?? a[`${k}${i}`]?.probabilities?.did ?? a[`${k}${i}`]?.probabilities?.same ?? -1).toFixed(2))].join(" ")));
  }
  return { cols: Object.keys(ASK).join(" "), out };
});
