import { inside } from "../public/send.js";
// Real openings in India, read from each employer's own public job board.
// Nothing is scraped. Work-from-home jobs also come from the public feeds of two remote job boards, which are named on each job.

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
  ["gh", "razorpaysoftwareprivatelimited", "Razorpay"], ["gh", "tide", "Tide"], ["gh", "highradius", "HighRadius"], ["gh", "purestorage", "Pure Storage"], ["gh", "flexport", "Flexport"], ["gh", "coupang", "Coupang"],
  ["gh", "cognite", "Cognite"], ["gh", "zuora", "Zuora"], ["gh", "turing", "Turing"], ["gh", "project44", "project44"], ["gh", "appsflyer", "AppsFlyer"], ["gh", "anthropic", "Anthropic"],
  // Shops, hotels, support centres, labs and factories.
  ["sr", "HMGroup", "H&M"], ["sr", "AccorHotel", "Accor Hotels"], ["sr", "Sutherland", "Sutherland"], ["sr", "WNSGlobalServices144", "WNS"], ["sr", "Eurofins", "Eurofins"], ["sr", "NielsenIQ", "NielsenIQ"],
  ["sr", "Experian", "Experian"], ["sr", "AbbVie", "AbbVie"], ["sr", "AveryDennison", "Avery Dennison"], ["sr", "Continental", "Continental"], ["sr", "SGS", "SGS"], ["sr", "WesternDigital", "Western Digital"], ["sr", "RedBull", "Red Bull"],
  ["sr", "Nagarro1", "Nagarro"], ["sr", "SopraSteria1", "Sopra Steria"], ["sr", "Version1", "Version 1"], ["sr", "Endava", "Endava"],
  // Hospitals, pharmacies and legal work.
  ["sr", "narayanahealth", "Narayana Health"], ["sr", "ParasHospitals", "Paras Hospitals"], ["sr", "MedPlus", "MedPlus"], ["lever", "factor", "Factor"],
  ["ashby", "tekion", "Tekion"], ["ashby", "ema", "Ema"], ["ashby", "elevenlabs", "ElevenLabs"],
  // Work from home, open to people in India.
  ["hw", "in", "Himalayas"], ["jb", "anywhere", "Jobicy"],
  ["ashby", "sarvam", "Sarvam AI"], ["ashby", "atlan", "Atlan"], ["ashby", "spotdraft", "SpotDraft"], ["ashby", "snowflake", "Snowflake"], ["ashby", "airwallex", "Airwallex"], ["ashby", "notion", "Notion"], ["ashby", "openai", "OpenAI"],
];

const CITIES = [
  ["Bengaluru", /bengaluru|bangalore/i], ["Chennai", /chennai/i], ["Hyderabad", /hyderabad/i], ["Pune", /\bpune\b/i], ["Mumbai", /mumbai|thane/i],
  ["Delhi NCR", /delhi|gurugram|gurgaon|noida|faridabad|ghaziabad/i], ["Kolkata", /kolkata/i], ["Ahmedabad", /ahmedabad/i], ["Coimbatore", /coimbatore/i], ["Kochi", /kochi|cochin/i], ["Jaipur", /jaipur/i],
  ["Chandigarh", /chandigarh|mohali|panchkula/i], ["Indore", /indore/i], ["Lucknow", /lucknow/i], ["Thiruvananthapuram", /thiruvananthapuram|trivandrum/i], ["Madurai", /madurai/i], ["Tiruchirappalli", /tiruchirappalli|trichy/i], ["Salem", /\bsalem\b/i], ["Tiruppur", /tiruppur|tirupur/i],
  ["Nagpur", /nagpur/i], ["Surat", /surat/i], ["Vadodara", /vadodara|baroda/i], ["Visakhapatnam", /visakhapatnam|vizag/i], ["Vijayawada", /vijayawada/i], ["Mysuru", /mysuru|mysore/i], ["Mangaluru", /mangaluru|mangalore/i], ["Bhubaneswar", /bhubaneswar/i], ["Goa", /\bgoa\b|panaji/i], ["Bhopal", /bhopal/i], ["Patna", /patna/i],
];
export const CITY_NAMES = CITIES.map(([name]) => name);
const INDIA = /\b(?:india|ind|bengaluru|bangalore|mumbai|thane|pune|hyderabad|chennai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|coimbatore|kochi|cochin|jaipur|chandigarh|indore|lucknow|thiruvananthapuram|madurai|surat|nagpur|bhopal|patna|mohali|bhubaneswar|visakhapatnam|vadodara|mysuru|mysore|mangaluru|goa)\b/i;
// Employers write places many ways: "Lucknow, UP", "Mohali, IND; Remote -".
const tidyPlace = (place) => plain(place).split(/[;|]/).map((x) => x.replace(/\b(remote|india|ind|hybrid|onsite)\b/gi, "").replace(/,\s*[A-Z]{2}\b/g, "").replace(/^[\s,()-]+|[\s,()-]+$/g, "")).find(Boolean) || "India";
// And titles: "BGSW_SAP_Consultant", "Manager | Experience :2 - 5 yrs".
const tidyTitle = (title) => plain(title).replace(/_+/g, " ").replace(/\s*[|(,-]*\s*(experience|exp)\s*:?\s*[\d.+ -]+\s*(to\s*\d+\s*)?(years?|yrs?).*$/i, "").replace(/^(BGSW|BGSV|RBIN)\b[\s:-]*/i, "").replace(/\s+/g, " ").trim() || plain(title);
// "Chennai or Bangalore, or from home" becomes places we can look in.
export const placesIn = (text) => ({ cities: CITIES.filter(([, re]) => re.test(text)).map(([name]) => name), remote: /remote|home|anywhere|any ?where/i.test(text) });
export const cityOf = (place) => CITIES.find(([, re]) => re.test(place))?.[0] ?? "";

async function getJson(url, { timeout = 8000, tries = 1 } = {}) {
  const base = process.env.BOARDS_BASE;
  for (let left = tries; ; left--) {
    try {
      const response = await fetch(base ? url.replace("https://", `${base}/`) : url, { signal: AbortSignal.timeout(timeout) });
      if (!response.ok) throw Object.assign(new Error(`${response.status} ${url}`), { status: response.status });
      return await response.json();
    } catch (error) {
      if (left <= 1 || error.status === 404) throw error; // a slow page often answers the second time
    }
  }
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", bull: " " };
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&([a-z]+);/g, (all, name) => ENTITIES[name] ?? all);
export const plain = (html) =>
  decode(decode(String(html || "")).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|li|h\d|div|ul)>|<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " "))
    .replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

// A short, steady name for a job whose own id isn't safe to put in ours.
const nameFor = (text) => { let a = 5381, b = 52711; for (const c of String(text)) { a = (a * 33) ^ c.charCodeAt(0); b = (b * 31) ^ c.charCodeAt(0); } return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`; };
const web = (url) => (/^https:\/\//.test(url || "") ? url : "");
function make({ id, title, company, place, posted, url, department, remote, text, via, logo, pay }) {
  const city = cityOf(place);
  return {
    id, title: tidyTitle(title).replace(/\s*\([^()]{45,}\)\s*$/, ""), company, url,
    city: city || tidyPlace(place),
    remote: Boolean(remote) || /remote/i.test(place),
    department: plain(department), posted: posted ? new Date(posted).toISOString() : "", text: text ? plain(text).slice(0, 9000) : "",
    ...(via ? { via } : {}), ...(web(logo) ? { logo } : {}), ...(pay ? { pay } : {}),
  };
}

const LEGAL = /\b(lawyers?|legal(?! entity)|(general|legal|corporate|practice|associate|litigation|senior|assistant) counsel|(?<!developer |customer |brand |product )advocate|attorney|paralegal|litigation|company secretary|contracts? (manager|management|specialist|analyst|negotiator))\b/i;
const HEALTH = /\b(lab(oratory)?|chemist|microbiolog\w*|biolog\w*|clinical|clinician|medical|pharma\w*|nurs(e|es|ing)|toxicolog\w*|patholog\w*|doctors?|mbbs|physicians?|surgeons?|dentists?|dental|radiolog\w*|physiotherap\w*|therapists?|optometrist|dietitian|nutritionist|paramedic)\b/i;
// "Software Engineer, Medical Devices" is an engineering job.
const purely = (kind) => new RegExp(`^(?!.*\\b(software|developer|engineer|product (manager|owner)|marketing|sales|business development|recruiter|translat\\w*)\\b).*(?:${kind.source})`, "i");
const RARE = purely(new RegExp(`${LEGAL.source}|${HEALTH.source}`));

async function board(kind, slug, company) {
  const id = (key) => `${kind}~${slug}~${key}`;
  if (kind === "hw") {
    const look = (query) => getJson(`https://himalayas.app/jobs/api/search?country=IN&ai_training=hide&sort=recent&${query}`);
    const [newest, asked] = await Promise.all([
      Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => look(`page=${n}`).catch((error) => { if (n === 1) throw error; return {}; }))),
      // Legal and medical jobs are rare among the newest ones, so they are asked for by name.
      Promise.all(["q=legal&page=1", "q=legal&page=2", "q=legal&page=3", "q=lawyer", "q=doctor", "q=physician", "q=nurse", "q=pharmacist"].map((q) => look(q).catch(() => ({})))),
    ]);
    const rare = asked.flatMap((p) => p.jobs || []).filter((j) => RARE.test(j.title || "")), once = new Set();
    return [...newest.flatMap((p) => p.jobs || []), ...rare].filter((j) => { const key = j.guid || j.applicationLink; return !once.has(key) && once.add(key); }).filter((j) => web(j.applicationLink) && j.title && !/^\W*(philippines|us only|usa|latam|brazil|mexico|kenya|nigeria)\b/i.test(j.title) && !(j.expiryDate && j.expiryDate * 1000 < Date.now()))
      .map((j) => make({ id: id(nameFor(j.guid || j.applicationLink)), title: j.title, company: String(j.companyName || "Employer"), place: "India", posted: j.pubDate ? j.pubDate * 1000 : "", url: j.applicationLink, department: [j.parentCategories, j.categories].flat().filter(Boolean).join(" ").replace(/-/g, " ").slice(0, 160), remote: true, text: j.description || j.excerpt, via: company, logo: j.companyLogo,
        pay: j.minSalary && j.currency === "INR" ? `₹${Number(j.minSalary).toLocaleString("en-IN")}${j.maxSalary > j.minSalary ? ` to ₹${Number(j.maxSalary).toLocaleString("en-IN")}` : ""}` : "" }));
  }
  if (kind === "jb") {
    const { jobs = [] } = await getJson(`https://jobicy.com/api/v2/remote-jobs?count=100&geo=${slug}`);
    return jobs.filter((j) => web(j.url) && /anywhere|worldwide|india|apac|asia/i.test(plain(String(j.jobGeo || ""))))
      .map((j) => make({ id: id(j.id), title: plain(j.jobTitle), company: plain(j.companyName), place: "India", posted: j.pubDate, url: j.url, department: [j.jobIndustry].flat().filter(Boolean).join(" "), remote: true, text: j.jobDescription || j.jobExcerpt, via: company, logo: j.companyLogo }));
  }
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
  const page = (offset) => getJson(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?country=in&limit=100&offset=${offset}`);
  const first = await page(0), more = [100, 200, 300].filter((n) => n < (first.totalFound || 0));
  const content = [first, ...(await Promise.all(more.map((n) => page(n).catch(() => ({})))))].flatMap((p) => p.content || []);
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
    // Big shops post the same job again and again, so only the newest of each is kept.
    const newest = new Map();
    for (const job of results.flatMap((r) => (r.status === "fulfilled" ? r.value : []))) {
      const key = `${job.company}|${job.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}|${job.city}`, had = newest.get(key);
      if (!had || (job.posted || "") > (had.posted || "")) newest.set(key, job);
    }
    const jobs = [...newest.values()];
    const failed = BOARDS.filter((_, i) => results[i].status === "rejected").map(([, , name]) => name);
    console.log("Open jobs read:", BOARDS.map(([, , name], i) => `${name} ${results[i].status === "fulfilled" ? results[i].value.length : "-"}`).join(", "));
    if (failed.length) console.error("Job boards that did not answer:", failed.join(", "));
    if (jobs.length) held = { at: Date.now(), jobs, employers: BOARDS.length - failed.length, failed };
    return held ?? { at: 0, jobs: [], employers: 0, failed };
  }).finally(() => (loading = null));
  return held ?? loading; // an old list is better than a wait
}

// Reads one advert again at the source. Null means the employer has taken it down.
// Someone is waiting for this one, so a slow page is asked again sooner.
const ONE = { timeout: 4000, tries: 2 };
const read = new Map();
export async function advert(id) {
  const had = read.get(id);
  if (had && Date.now() - had.at < 600_000) return had.text;
  const text = await fetchAdvert(id);
  if (read.size > 400) read.clear();
  if (text) read.set(id, { at: Date.now(), text });
  return text;
}
async function fetchAdvert(id) {
  const [kind, slug, key] = String(id).split("~");
  const known = BOARDS.some(([k, s]) => k === kind && s === slug);
  if (!known || !/^[\w-]{3,64}$/.test(key || "")) return null;
  if (kind === "hw" || kind === "jb") return (await pool()).jobs.find((j) => j.id === id)?.text || null;
  try {
    if (kind === "gh") return plain((await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs/${key}`, ONE)).content);
    if (kind === "lever") {
      const j = await getJson(`https://api.lever.co/v0/postings/${slug}/${key}?mode=json`, ONE);
      return plain([j.description, ...(j.lists || []).map((l) => `<p>${l.text}</p>${l.content}`), j.additional].join("\n"));
    }
    if (kind === "sr") {
      const sections = (await getJson(`https://api.smartrecruiters.com/v1/companies/${slug}/postings/${key}`, ONE)).jobAd?.sections || {};
      return plain(["jobDescription", "qualifications", "additionalInformation"].map((k) => sections[k]?.text || "").join("\n"));
    }
    const jobs = await board(...BOARDS.find(([k, s]) => k === kind && s === slug));
    return jobs.find((j) => j.id === id)?.text || null;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// The questions on the employer's own form. Only Greenhouse makes them public, so for the rest it's null.
export async function formFor(id) {
  const [kind, slug, key] = String(id).split("~");
  if (kind !== "gh" || !BOARDS.some(([k, s]) => k === kind && s === slug) || !/^\d{3,20}$/.test(key || "")) return null;
  const { questions } = await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs/${key}?questions=true`, ONE);
  return Array.isArray(questions) ? questions : null;
}

// Where each employer's own icon comes from.
const SITES = {
  Paytm: "paytm.com", Meesho: "meesho.com", CRED: "cred.club", Zeta: "zeta.tech", "Hevo Data": "hevodata.com", Mindtickle: "mindtickle.com", FamPay: "famapp.in", "Pocket FM": "pocketfm.com", Nium: "nium.com",
  Groww: "groww.in", InMobi: "inmobi.com", Zenoti: "zenoti.com", Glance: "glance.com", Sigmoid: "sigmoid.com", Druva: "druva.com", DevRev: "devrev.ai", "Observe.AI": "observe.ai", HackerRank: "hackerrank.com",
  Toast: "toasttab.com", Stripe: "stripe.com", Zscaler: "zscaler.com", Okta: "okta.com", MongoDB: "mongodb.com", Databricks: "databricks.com", Rubrik: "rubrik.com", GitLab: "gitlab.com", Elastic: "elastic.co",
  Twilio: "twilio.com", Agoda: "agoda.com", Airbnb: "airbnb.com", Coinbase: "coinbase.com", "Sumo Logic": "sumologic.com", Commvault: "commvault.com", Datadog: "datadoghq.com", Samsara: "samsara.com", "New Relic": "newrelic.com",
  Figma: "figma.com", Razorpay: "razorpay.com", Tide: "tide.co", HighRadius: "highradius.com", "Pure Storage": "purestorage.com", Flexport: "flexport.com", Coupang: "coupang.com", Cognite: "cognite.com", Zuora: "zuora.com", Turing: "turing.com", project44: "project44.com", AppsFlyer: "appsflyer.com", Anthropic: "anthropic.com",
  "H&M": "hm.com", "Accor Hotels": "accor.com", Sutherland: "sutherlandglobal.com", WNS: "wns.com", Eurofins: "eurofins.com", NielsenIQ: "nielseniq.com", Experian: "experian.com", AbbVie: "abbvie.com", "Avery Dennison": "averydennison.com", Continental: "continental.com", SGS: "sgs.com", "Western Digital": "westerndigital.com", "Red Bull": "redbull.com",
  Nagarro: "nagarro.com", "Sopra Steria": "soprasteria.com", "Version 1": "version1.com", Endava: "endava.com", Tekion: "tekion.com", Ema: "ema.co", ElevenLabs: "elevenlabs.io", Swiggy: "swiggy.com", Bosch: "bosch.com", ServiceNow: "servicenow.com", Freshworks: "freshworks.com", Grab: "grab.com", ixigo: "ixigo.com", Ubisoft: "ubisoft.com", Unacademy: "unacademy.com", Wise: "wise.com",
  "Narayana Health": "narayanahealth.org", "Paras Hospitals": "parashospitals.com", MedPlus: "medplusindia.com", Factor: "factor.law",
  Apna: "apna.co", "Sarvam AI": "sarvam.ai", Atlan: "atlan.com", SpotDraft: "spotdraft.com", Snowflake: "snowflake.com", Airwallex: "airwallex.com", Notion: "notion.so", OpenAI: "openai.com",
};
export const siteOf = (company) => (Object.hasOwn(SITES, company) ? SITES[company] : "");

// The kinds of work people filter by, read from the job title first.
const FIELDS = [
  ["Hotels and food", /\b(chef|commis|cook|kitchen|bartender|barista|waiter|waitress|steward(ing)?|housekeep\w*|front office|guest (service|relation)s?\w*|f ?& ?b|food (and|&) beverage|restaurant|banquet|concierge|bell ?boy|spa|hotel|culinary|room attendant|laundry)\b/i],
  ["Shops", /\b(sales advisor|store (manager|associate|supervisor|executive|lead)|retail|visual merchandis\w*|cashier|department manager|stylist|shop)\b/i],
  ["Legal", purely(LEGAL)],
  ["Doctors, nurses and labs", purely(HEALTH)],
  ["Customer support", /\b(customer (support|care|service|success|experience)|technical support|(?<!people )(?<!hr )support (engineer|specialist|associate|executive|agent|analyst)|help ?desk|service desk)\b/i],
  ["Design", /\b(designer|design (lead|manager|intern)|ux|ui|illustrator|animator|artist|video editor|creative)\b/i],
  ["Data", /\b(data|analytics|business analyst|machine learning|\bml\b|\bai\b (engineer|scientist)|scientist)\b/i],
  ["Engineering", /\b(engineer(ing)?|developer|sde|sre|devops|architect|programmer|qa|sdet|software|technical staff)\b/i],
  ["Sales", /\b(sales|account (executive|manager|development)|business development|bdr|sdr|key account|partnerships?|relationship manager|field (sales|executive))\b/i],
  ["Marketing", /\b(marketing|brand|content|seo|social media|growth|communications|copywriter)\b/i],
  ["Product", /\bproduct (manager|owner|analyst|lead|management|operations)|program manager|project manager\b/i],
  ["Finance", /\b(finance|accountant|accounting|accounts (payable|receivable)|payroll|tax|audit|treasury|billing|fp&a|collections?)\b/i],
  ["People", /\b(hr|human resources|recruit(er|ing|ment)|talent|people (partner|operations|business|support|experience)|learning and development)\b/i],
  ["Operations", /\b(operations?|logistics|supply chain|warehouse|store|city|fleet|delivery|procurement|category|office|admin|executive assistant|risk|fraud|compliance|kyc)\b/i],
];
export const FIELD_NAMES = FIELDS.map(([name]) => name).sort();
export const fieldOf = (job) => (FIELDS.find(([, re]) => re.test(job.title)) || FIELDS.find(([, re]) => re.test(job.department)))?.[0] ?? "";

const SENIOR = /\b(director|head|vp|vice president|chief|principal|staff|lead|senior|sr\.?|architect|president|iii|iv|manager)\b/i;
const NOT_SENIOR = /\b((account|relationship|area|territory|store|community|office|assistant|customer success|product|key account) manager|assistant)\b/i;
const STARTING = /\b(intern(ship)?|trainee|fresher|graduate|apprentice|associate|junior|jr\.?|executive|representative|coordinator|l1|i)\b/i;
export const LEVELS = ["Starting out", "Some experience", "Senior"];
export function levelOf({ title }) {
  if (/\b(senior|sr\.?|staff|principal|lead|director|head|vp|chief|architect|president)\b/i.test(title) || (SENIOR.test(title) && !NOT_SENIOR.test(title))) return "Senior";
  return STARTING.test(title) && !/account executive|manager/i.test(title) ? "Starting out" : "Some experience";
}

// Newest first. One busy employer can't fill the screen, and senior jobs, which most people can't apply for, come a little later.
export function feed(jobs, { city = "", field = "", level = "", easy = false, from = 0, size = 20 } = {}) {
  const seen = new Map(), now = Date.now();
  const all = jobs.filter((j) => (!city || (city === "remote" ? j.remote : j.city === city)) && (!field || fieldOf(j) === field) && (!level || levelOf(j) === level) && (!easy || inside(j)))
    .map((job) => ({ job, age: job.posted ? (now - Date.parse(job.posted)) / 864e5 : 365 })).sort((a, b) => a.age - b.age)
    .map((x) => { const n = seen.get(x.job.company) || 0; seen.set(x.job.company, n + 1); return { job: x.job, order: x.age + n * 4 + { Senior: 12, "Some experience": 3, "Starting out": 0 }[levelOf(x.job)] }; })
    .sort((a, b) => a.order - b.order);
  return { total: all.length, jobs: all.slice(from, from + size).map(({ job: { text, department, ...rest } }) => rest) };
}

// Words that are in every kind of job title, so they say nothing about the work.
export const VAGUE = /^((associate|assistant|executive|officer|staff|worker|specialist|engineer|manager|operator|intern|trainee|junior|senior|lead|expert|consultant|analyst|team|member|helper|agent|representative|clerk|attendant|service|services|professional|coordinator) ?)+$/;
// Open jobs whose title really has one of these words in it, at a level this person could start at.
export function titled(jobs, words, years = null) {
  const wanted = words.map((w) => String(w).toLowerCase().trim()).filter((w) => w.length > 1 && !VAGUE.test(w)).map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[^a-z0-9]+/g, "[^a-z0-9]+")}s?($|[^a-z0-9])`, "i"));
  return jobs.filter((job) => wanted.some((re) => re.test(job.title)) && !(years !== null && years < 4 && levelOf(job) === "Senior"));
}

// A quick first cut by words, place and level. Prism makes the real judgement after this.
export const near = (job, { cities, remote }) => cities.includes(job.city) || (remote && job.remote);
export function shortlist(jobs, { terms = [], city = "", places = { cities: city ? [city] : [], remote: false }, years = null }, size = 24) {
  const picky = places.cities.length || places.remote;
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
      if (picky) points += near(job, places) ? 5 : job.remote ? 3 : -4;
      const senior = levelOf(job) === "Senior";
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
