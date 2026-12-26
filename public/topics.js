// What the agent needs to know before it can look for a job, in the order a person would ask.
export const TOPICS = [
  ["now", "Your work now", "what work they do now, or did last, and where"],
  ["done", "What you do each day", "what they actually do or make in that work, with one real example"],
  ["proud", "Something you did well", "one time they did something well at work, and what they did"],
  ["years", "Experience", "how long they have done this kind of work"],
  ["tools", "Skills and tools", "the skills, tools, machines, software or languages they use well"],
  ["want", "The role you want", "the kind of job they want next, or what they would like to do more of"],
  ["place", "Where", "where they want to work next: a city, or from home. Not where they work now"],
  ["pay", "Pay", "the pay they hope for, which they can skip"],
  ["start", "When you can start", "how soon they could start a new job"],
];
export const IDS = TOPICS.map(([id]) => id);
// Two tries at most, so nobody is asked the same thing over and over.
export const left = (know, asked) => IDS.filter((id) => !know[id] && (asked[id] || 0) < (id === "now" || id === "done" ? 2 : 1));
