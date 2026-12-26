// Real openings in India, read from each employer's own public job board.
// Nothing is scraped, and nothing comes from a jobs site in between.

const BOARDS = [
  ["lever", "paytm", "Paytm"], ["lever", "meesho", "Meesho"], ["lever", "cred", "CRED"], ["lever", "zeta", "Zeta"],
  ["lever", "hevodata", "Hevo Data"], ["lever", "mindtickle", "Mindtickle"], ["lever", "fampay", "FamPay"], ["lever", "pocketfm", "Pocket FM"], ["lever", "nium", "Nium"],
  ["gh", "groww", "Groww"], ["gh", "inmobi", "InMobi"], ["gh", "zenoti", "Zenoti"], ["gh", "glance", "Glance"], ["gh", "sigmoid", "Sigmoid"], ["gh", "druva", "Druva"],
  ["gh", "devrev", "DevRev"], ["gh", "observeai", "Observe.AI"], ["gh", "hackerrank", "HackerRank"], ["gh", "toast", "Toast"], ["gh", "stripe", "Stripe"],
  ["gh", "zscaler", "Zscaler"], ["gh", "okta", "Okta"], ["gh", "mongodb", "MongoDB"], ["gh", "databricks", "Databricks"], ["gh", "rubrik", "Rubrik"],
  ["gh", "gitlab", "GitLab"], ["gh", "elastic", "Elastic"], ["gh", "twilio", "Twilio"], ["gh", "agoda", "Agoda"], ["gh", "airbnb", "Airbnb"], ["gh", "coinbase", "Coinbase"],
  ["gh", "sumologic", "Sumo Logic"], ["gh", "commvault", "Commvault"], ["gh", "datadog", "Datadog"], ["gh", "samsara", "Samsara"], ["gh", "newrelic", "New Relic"], ["gh", "figma", "Figma"],
  ["sr", "Swiggy", "Swiggy"], ["sr", "BoschGroup", "Bosch"], ["sr", "ServiceNow", "ServiceNow"], ["sr", "Freshworks", "Freshworks"], ["sr", "Grab", "Grab"], ["sr", "ixigo", "ixigo"],
  ["sr", "Ubisoft2", "Ubisoft"], ["sr", "unacademy", "Unacademy"], ["sr", "wise", "Wise"],
  ["workable", "apna", "Apna"],
  ["ashby", "sarvam", "Sarvam AI"], ["ashby", "atlan", "Atlan"], ["ashby", "spotdraft", "SpotDraft"], ["ashby", "snowflake", "Snowflake"], ["ashby", "airwallex", "Airwallex"], ["ashby", "notion", "Notion"], ["ashby", "openai", "OpenAI"],
];

const CITIES = [
  ["Bengaluru", /bengaluru|bangalore/i], ["Chennai", /chennai/i], ["Hyderabad", /hyderabad/i], ["Pune", /\bpune\b/i], ["Mumbai", /mumbai|thane/i],
  ["Delhi NCR", /delhi|gurugram|gurgaon|noida|faridabad|ghaziabad/i], ["Kolkata", /kolkata/i], ["Ahmedabad", /ahmedabad/i], ["Coimbatore", /coimbatore/i], ["Kochi", /kochi|cochin/i], ["Jaipur", /jaipur/i],
];
export const CITY_NAMES = CITIES.map(([name]) => name);
const INDIA = /india|bengaluru|bangalore|mumbai|thane|pune|hyderabad|chennai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|coimbatore|kochi|cochin|jaipur|chandigarh|indore|lucknow|thiruvananthapuram|madurai|surat|nagpur|bhopal|patna/i;
export const cityOf = (place) => CITIES.find(([, re]) => re.test(place))?.[0] ?? "";

async function getJson(url) {
  const base = process.env.BOARDS_BASE; // only used by the tests
  const response = await fetch(base ? url.replace("https://", `${base}/`) : url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw Object.assign(new Error(`${response.status} ${url}`), { status: response.status });
  return response.json();
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", bull: " " };
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&([a-z]+);/g, (all, name) => ENTITIES[name] ?? all);
export const plain = (html) =>
  decode(decode(String(html || "")).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|li|h\d|div|ul)>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " "))
    .replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

function make({ id, title, company, place, posted, url, department, remote, text }) {
  const city = cityOf(place);
  return {
    id, title: plain(title), company, url,
    city: city || plain(place).replace(/,?\s*India$/i, "").replace(/^[\s,]+/, "") || "India",
    remote: Boolean(remote) || /remote/i.test(place),
    department: plain(department), posted: posted ? new Date(posted).toISOString() : "", text: text ? plain(text) : "",
  };
}

async function board(kind, slug, company) {
  const id = (key) => `${kind}~${slug}~${key}`;
  if (kind === "gh") {
    const { jobs = [] } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
    return jobs.filter((j) => INDIA.test(j.location?.name || ""))
      .map((j) => make({ id: id(j.id), title: j.title, company, place: j.location.name, posted: j.first_published || j.updated_at, url: j.absolute_url }));
  }
  if (kind === "lever") {
    const jobs = await getJson(`https://api.lever.co/v0/postings/${slug}?mode=json&limit=500`);
    const place = (j) => [j.categories?.location, ...(j.categories?.allLocations || [])].filter(Boolean).join(", ");
    return jobs.filter((j) => INDIA.test(place(j)))
      .map((j) => make({ id: id(j.id), title: j.text, company, place: place(j), posted: j.createdAt, url: j.hostedUrl, department: j.categories?.team || j.categories?.department, remote: j.workplaceType === "remote" }));
  }
  if (kind === "ashby") {
    const { jobs = [] } = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
    const place = (j) => [j.location, ...(j.secondaryLocations || []).map((l) => l.location)].find((l) => INDIA.test(l || ""));
    return jobs.filter(place)
      .map((j) => make({ id: id(j.id), title: j.title, company, place: place(j), posted: j.publishedAt, url: j.jobUrl, department: j.department, remote: j.isRemote, text: j.descriptionHtml }));
  }
  if (kind === "workable") {
    const { jobs = [] } = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${slug}?details=true`);
    const place = (j) => [j.city, j.state, j.country].filter(Boolean).join(", ");
    return jobs.filter((j) => INDIA.test(place(j)))
      .map((j) => make({ id: id(j.shortcode), title: j.title, company, place: place(j), posted: j.published_on, url: j.url, department: j.department, remote: j.telecommuting, text: j.description }));
  }
  const { content = [] } = await getJson(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?country=in&limit=100`);
  return content.map((j) => make({
    id: id(j.id), title: j.name, company, place: [j.location?.city, j.location?.region].filter(Boolean).join(", ") || "India",
    posted: j.releasedDate, url: `https://jobs.smartrecruiters.com/${slug}/${j.id}`, department: j.function?.label || j.department?.label, remote: j.location?.remote,
  }));
}

let held = null, loading = null;
const FRESH = 30 * 60_000;
// Kept in memory for half an hour, so one search doesn't call every employer again.
export async function pool() {
  if (held && Date.now() - held.at < FRESH) return held;
  loading ??= Promise.allSettled(BOARDS.map((b) => board(...b))).then((results) => {
    const jobs = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
    const failed = BOARDS.filter((_, i) => results[i].status === "rejected").map(([, , name]) => name);
    if (failed.length) console.error("Job boards that did not answer:", failed.join(", "));
    if (jobs.length) held = { at: Date.now(), jobs, employers: BOARDS.length - failed.length, failed };
    return held ?? { at: 0, jobs: [], employers: 0, failed };
  }).finally(() => (loading = null));
  return held ?? loading; // an old list is better than a wait
}

// Reads one advert again at the source. Null means the employer has taken it down.
export async function advert(id) {
  const [kind, slug, key] = String(id).split("~");
  const known = BOARDS.some(([k, s]) => k === kind && s === slug);
  if (!known || !/^[\w-]{3,64}$/.test(key || "")) return null;
  try {
    if (kind === "gh") return plain((await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs/${key}`)).content);
    if (kind === "lever") {
      const j = await getJson(`https://api.lever.co/v0/postings/${slug}/${key}?mode=json`);
      return plain([j.description, ...(j.lists || []).map((l) => `<p>${l.text}</p>${l.content}`), j.additional].join("\n"));
    }
    if (kind === "sr") {
      const sections = (await getJson(`https://api.smartrecruiters.com/v1/companies/${slug}/postings/${key}`)).jobAd?.sections || {};
      return plain(["jobDescription", "qualifications", "additionalInformation"].map((k) => sections[k]?.text || "").join("\n"));
    }
    const jobs = await board(...BOARDS.find(([k, s]) => k === kind && s === slug));
    return jobs.find((j) => j.id === id)?.text || null;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

const SENIOR = /\b(director|head|vp|vice president|chief|principal|staff|lead|manager|senior|sr\.?|architect|iii|iv)\b/i;
const NOT_SENIOR = /\b(account|relationship|area|territory|store|community|office) manager\b/i;
// A quick first cut by words, place and level. Prism makes the real judgement after this.
export function shortlist(jobs, { terms = [], city = "", years = null }, size = 24) {
  const words = [...new Set(terms.map((t) => String(t).toLowerCase().trim()).filter((t) => t.length > 1))];
  const perCompany = new Map();
  return jobs
    .map((job) => {
      const title = ` ${job.title.toLowerCase()} `, rest = ` ${job.department.toLowerCase()} `;
      let points = 0;
      for (const term of words) {
        if (title.includes(term)) points += 6;
        else for (const w of term.split(/\s+/)) if (w.length > 3 && title.includes(w)) points += 2;
        if (rest.includes(term)) points += 2;
      }
      if (!points) return null;
      if (city) points += job.city === city ? 5 : job.remote ? 3 : -4;
      const senior = SENIOR.test(job.title) && !NOT_SENIOR.test(job.title);
      if (years !== null && years < 4 && senior) points -= 8;
      if (/\b(intern|trainee|fresher|associate|junior|executive)\b/i.test(job.title) && years !== null && years < 3) points += 2;
      const age = job.posted ? (Date.now() - Date.parse(job.posted)) / 864e5 : 90;
      return { job, points: points - Math.min(4, age / 45) };
    })
    .filter((x) => x && x.points > 0)
    .sort((a, b) => b.points - a.points)
    .filter(({ job }) => {
      const seen = perCompany.get(job.company) || 0;
      perCompany.set(job.company, seen + 1);
      return seen < 5;
    })
    .slice(0, size)
    .map((x) => x.job);
}
