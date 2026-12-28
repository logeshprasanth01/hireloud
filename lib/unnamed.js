// Nobody told us if it's sir or madam, so it's never said, at the start of a sentence or the end.
const WORDS = "sir|madam|ma.?am|సార్|మేడమ్|సర్|మేడం|சார்|மேடம்|सर|मैडम|ಸರ್|ಮೇಡಂ|സർ|മാഡം";
const START = new RegExp(`(^|[.!?।]\\s+)(${WORDS})\\s*,\\s*(\\p{L})`, "giu"), END = new RegExp(`[,\\s]+(${WORDS})(?=\\s*[.!?।,]|\\s*$)`, "giu");
export const unnamed = (text) => String(text || "").replace(START, (_, before, __, first) => before + first.toUpperCase()).replace(END, "");
