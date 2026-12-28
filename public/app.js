import { aboutWork, ago, applyNote, brief, count, isOld, nextNeed, proofs, saidIt, tidy } from "/proof.js";
import { ear, hush, loudness, play, playParts, player } from "/ear.js";
import { startOrb } from "/orb.js";
import { TOPICS } from "/topics.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter((k) => k != null && k !== false));
  return node;
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const PATHS = {
  down: "M5 15l7-7 7 7", hang: "M3 14.500c0-5 4-7.500 9-7.500s9 2.500 9 7.500c0 1.300-.8 2-2 1.800l-2.500-.5c-.9-.2-1.500-.9-1.500-1.800v-1.700a11 11 0 0 0-6 0V14c0 .9-.6 1.600-1.500 1.800l-2.500.5c-1.200.2-2-.5-2-1.800z", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", go: "M12 20V5M5.500 11.500 12 5l6.500 6.500", back: "M15 5l-7 7 7 7", close: "M6 6l12 12M18 6L6 18",
  keep: "M6.500 4h11v16.500L12 16.300 6.500 20.500z", jobs: "M4 8h16v11H4zM9 8V5h6v3", proof: "M4 5h16v11h-9l-5 4v-4H4z", tick: "M4.500 12.500l5 5L19.500 7", box: "M5 5h14v14H5z", stop: "M7 7h10v10H7z", dash: "M6 12h12", close: "M6.500 6.500l11 11M17.500 6.500l-11 11",
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500", next: "M9 5l7 7-7 7",
  voice: "M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12", sent: "M4 12l16-8-5 16-3.500-6.500z",
  mute: "M4 4l16 16M9 9v2a3 3 0 0 0 5 2.200M15 10V6a3 3 0 0 0-5.800-1M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.6 2.800M12 18v3", keys: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10",
};
const icon = (name) => { const t = document.createElement("template"); t.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`; return t.content.firstChild; };
const LANGUAGES = {
  "en-IN": "English", "hi-IN": "हिन्दी", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "bn-IN": "বাংলা", "mr-IN": "मराठी", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};
const ERRORS = {
  no_key: "The voice and matching aren't switched on yet. You can still browse and open every job.", bad_key: "Sarvam didn't accept the key on the server.", no_credits: "The Sarvam credits have run out. You can still browse the jobs.",
  busy: "Too many requests just now. Wait a minute and try again.", not_heard: "Nothing was heard. Try again, or type it.",
  mic: "The microphone is blocked. Allow it in your browser settings, or type it.", no_jobs: "The employers' pages didn't answer. Try again in a minute.",
  no_advert: "This advert couldn't be read here. Open it on the employer's page.", unclear: "Some of your words didn't come through clearly. Answer one more question about your work, then try again.", too_little: "Answer one question first, so there is something to work with.",
};
const problem = (error) => ERRORS[error.message] || "That didn't go through. Check your connection and try again.";
async function post(path, body) {
  const response = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "server");
  return data;
}

// The same, but the answer comes line by line, so the voice can start with the first sentence.
async function* stream(path, body, signal) {
  const response = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, stream: true }), signal });
  if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "server");
  const reader = response.body.getReader(), decoder = new TextDecoder();
  for (let text = ""; ; ) {
    const { value, done } = await reader.read();
    text += done ? "" : decoder.decode(value, { stream: true });
    const lines = text.split("\n");
    text = done ? "" : lines.pop();
    for (const line of lines) if (line.trim()) yield JSON.parse(line);
    if (done) return;
  }
}

/* ---------- What we know, kept on this device ---------- */

const KEY = "hireloud-1";
const NEW = { language: "en-IN", said: "", answers: [], jobs: {}, fit: [], weak: false, saved: {}, roles: [], role: "", lists: {}, know: {} };
let me = structuredClone(NEW);
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* a new visitor */ }
// A new visitor starts in the language their phone is in, if Hireloud speaks it.
try { if (!localStorage.getItem(KEY)) me.language = Object.keys(LANGUAGES).find((l) => navigator.language.toLowerCase().startsWith(l.slice(0, 2).replace("od", "or"))) || me.language; } catch { /* English */ }
for (const job of Object.values(me.jobs)) delete job.busy;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* still works until the page closes */ } };
const facts = () => [me.said, ...me.answers].filter(Boolean);
const known = (job) => (me.jobs[job.id] ??= { ...job });
const fits = () => me.fit.map((id) => me.jobs[id]).filter((j) => j && !j.closed);
const matched = (job) => `${count(job)} of ${job.needs.length} skills matched`; // said the same way everywhere
const owns = (name) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);
const place = (job) => [job.remote ? `${job.city}, remote` : job.city, ago(job.posted).toLowerCase()].filter(Boolean).join(", ");

/* ---------- Moving around ---------- */

let view = "list", current = null, listAt = 0;
const wide = matchMedia("(min-width:900px)");
function show(next, { step = true, focus = true } = {}) {
  const last = view;
  if (last === "ready" && next !== "ready") resetScript();
  if (last === "list" && next !== "list") listAt = scrollY;
  view = next;
  if (wide.matches && (last === "ready") !== (next === "ready")) drawSteps();
  if (wide.matches && last !== next && me.said && document.body.dataset.tab === "for") drawAsk(); // never the same question twice on one screen
  // The phone's own back button always goes back one screen. Talking isn't a place to go back to.
  if (step && !live(next) && next !== history.state?.view) next === "list" ? history.replaceState({ view: "list" }, "") : history.pushState({ view: next, id: current?.id }, "");
  const paint = () => {
    document.body.dataset.view = next;
    for (const id of ["job", "ready", "talk", "call"]) $(id).hidden = id !== next;
    $("blank").hidden = next !== "list";
    document.querySelector("[name=theme-color]").content = live(next) ? "#1d0b14" : "#ffffff";
    if (!wide.matches) scrollTo(0, next === "list" ? listAt : 0);
    else $("pane").scrollTop = 0;
  };
  const move = document.startViewTransition && !wide.matches && !matchMedia("(prefers-reduced-motion:reduce)").matches && (live(next) || live(last)) && last !== next;
  if (move) document.startViewTransition(paint).ready.catch(() => {});
  else paint();
  if (focus && (next === "job" || next === "ready")) $(next).querySelector("h2").focus({ preventScroll: true });
}
history.replaceState({ view: "list" }, "");
addEventListener("popstate", ({ state }) => {
  if (view === "call") { stopCall(); return render("list"); }
  if (view === "talk") { // back only closes the question
    const { from } = talk;
    endTalk();
    if (from !== "list") history.pushState({ view: from, id: current?.id }, "");
    return render(from);
  }
  const job = me.jobs[state?.id];
  if (job) current = job;
  render(job ? state.view : "list", false);
  if (!job) openTop();
});
function render(next, step = true) {
  if (next === "job") drawJob();
  if (next === "ready" && !current?.ready) next = "job";
  if (next === "ready") drawReady(current);
  if (next === "list") drawTab();
  show(next, { step });
}
const live = (v) => v === "talk" || v === "call";
const goBack = () => (history.state?.view === "list" ? render("list") : history.back());

$("jobBack").append(icon("back"), "Back");
$("readyBack").append(icon("back"), "Back to the job");
$("leave").append(icon("close"), "Close");

// Where you are, what's done and what's next, on every screen of the main path.
const STEPS = ["Your work", "Your jobs", "Get ready"];
function drawSteps() {
  for (const bar of document.querySelectorAll("[data-steps]")) {
    // Beside a job, the list's own strip is the only one, so it moves on with them.
    const now = wide.matches && view === "ready" ? 3 : Number(bar.dataset.steps);
    bar.hidden = now > 1 && !me.said;
    bar.replaceChildren(el("ol", {}, ...STEPS.map((text, i) => {
      const n = i + 1, inside = [el("b", {}, n < now ? icon("tick") : String(n)), text];
      const go = n < now && [tellAgain, () => { document.body.dataset.tab = "for"; wide.matches && current ? render("job") : render("list"); }][i];
      const item = el("li", {}, go ? el("button", { type: "button", onclick: () => { hush(); go(); } }, ...inside) : el("span", {}, ...inside));
      if (n === now) item.setAttribute("aria-current", "step");
      return item;
    })));
  }
}
$("jobBack").onclick = $("readyBack").onclick = () => { hush(); goBack(); };

const TABS = { for: ["For you", "person"], jobs: ["All jobs", "jobs"], proof: ["My work", "proof"], saved: ["Saved", "keep"] };
function drawTab() {
  const tab = document.body.dataset.tab;
  for (const button of $("tabs").children) {
    const [text, name] = TABS[button.dataset.tab];
    const many = button.dataset.tab === "saved" ? Object.keys(me.saved).length : 0;
    button.replaceChildren(icon(name), text, ...(many ? [el("span", { className: "n", textContent: many })] : []));
    button.toggleAttribute("aria-current", button.dataset.tab === tab);
    if (button.dataset.tab === tab) button.setAttribute("aria-current", "page");
  }
  drawSteps();
  document.body.toggleAttribute("data-start", tab === "for" && !me.said);
  for (const id of ["for", "jobs", "proof", "saved"]) $(`${id}Tab`).hidden = id !== tab;
  ({ for: drawFit, jobs: () => {}, proof: drawProof, saved: drawSaved })[tab]();
}
function openTab(tab) {
  document.body.dataset.tab = tab;
  listAt = 0;
  render("list");
  scrollTo(0, 0);
  $("side").scrollTop = 0;
  openTop();
}
// Beside a list there is always a job: the first one, until they pick another.
function openTop() {
  if (!wide.matches || view !== "list" || document.body.hasAttribute("data-start")) return;
  const id = document.querySelector(`#side>section:not([hidden]) .rows>li[data-id]`)?.dataset.id, job = me.jobs[id] ?? listed.get(id);
  if (job && !searching) openJob(job, { step: false, focus: false });
}
for (const button of $("tabs").children) button.onclick = () => openTab(button.dataset.tab);
$("look").onclick = $("look2").onclick = () => openTab("jobs");

/* ---------- Pieces used everywhere ---------- */

function logo(company) {
  const tile = el("span", { className: "tile", textContent: company[0] });
  tile.setAttribute("aria-hidden", "true");
  const picture = el("img", { src: `/api/logo?of=${encodeURIComponent(company)}`, alt: "", loading: "lazy" });
  picture.onerror = () => picture.remove(); // the first letter stays
  tile.append(picture);
  return tile;
}
function keepButton(job, button = el("button", { type: "button", className: "keep" })) {
  const on = Boolean(me.saved[job.id]);
  button.replaceChildren(icon("keep"));
  button.setAttribute("aria-pressed", on);
  button.setAttribute("aria-label", `${on ? "Remove" : "Save"} ${job.title} at ${job.company}`);
  button.onclick = () => {
    if (me.saved[job.id]) delete me.saved[job.id];
    else { known(job); me.saved[job.id] = { at: Date.now() }; }
    keep();
    keepButton(job, button);
    drawTab();
    if (view === "job" && current?.id === job.id) keepButton(current, $("save"));
  };
  return button;
}
function strokes(job) {
  if (job.failed || job.trouble) return null;
  if (!job.needs) return el("span", { className: "strokes" }, el("span", { textContent: "Checking how you fit" }));
  return el("span", { className: "strokes" }, ...job.needs.map((n) => el("i", { className: n.state === "did" ? "on" : "" })), el("span", { textContent: matched(job) }));
}
const listed = new Map(); // the jobs shown on the page, by id
function row(job, fitted, extra) {
  listed.set(job.id, job);
  const best = fitted && job.needs?.filter((n) => n.state === "did").sort((a, b) => b.proof.length - a.proof.length)[0];
  const item = el("li", {}, el("button", { type: "button", className: "row", onclick: () => openJob(job) },
    logo(job.company), el("span", { className: "title", textContent: job.title }), el("span", { textContent: job.company }), el("span", { className: "place", textContent: place(job) }),
    best && el("span", { className: "why" }, el("mark", { textContent: brief(tidy(best.proof), 84) })), fitted && strokes(job), extra), keepButton(job));
  item.toggleAttribute("data-on", view !== "list" && current?.id === job.id);
  item.dataset.id = job.id;
  return item;
}
const button = (text, onclick, className = "main", name) => el("button", { type: "button", className, onclick }, name && icon(name), text);

/* ---------- Jobs ---------- */

let from = 0;
async function browse(reset = true) {
  if (reset) { from = 0; $("allList").replaceChildren(...waiting(5)); }
  const city = $("city").value, field = $("field").value, level = $("level").value;
  for (const id of ["city", "field", "level"]) $(id).classList.toggle("set", Boolean($(id).value));
  $("more").hidden = true;
  $("allNote").textContent = "";
  try {
    const response = await fetch(`/api/browse?${new URLSearchParams({ city, field, level, from })}`);
    if (!response.ok) throw new Error("no_jobs");
    const page = await response.json();
    if (city !== $("city").value || field !== $("field").value || level !== $("level").value) return;
    if (!page.all) throw new Error("no_jobs");
    fill("city", page.cities); fill("field", page.fields); fill("level", page.levels);
    if (reset) $("allList").replaceChildren();
    $("allTitle").textContent = `${page.total.toLocaleString("en-IN")} open ${page.total === 1 ? "job" : "jobs"}`;
    if (!city && !field && !level) {
      $("look").textContent = `Browse all ${page.all.toLocaleString("en-IN")} jobs`;
      const firsts = new Set(); // the newest one from each employer, for someone who hasn't talked yet
      if (reset) $("nowList").replaceChildren(...page.jobs.filter((j) => !firsts.has(j.company) && firsts.add(j.company)).slice(0, wide.matches ? 5 : 4).map((job) => row(me.jobs[job.id] ?? job, false)));
    }
    $("allList").append(...page.jobs.map((job) => row(me.jobs[job.id] ?? job, false)));
    from += page.jobs.length;
    $("more").hidden = from >= page.total;
    if (document.body.dataset.tab === "jobs") openTop();
    $("allNote").textContent = page.total ? `Read from ${page.employers} employers' own career pages. You always apply with them directly.` : "Nothing open here today. Try another place or kind of work.";
  } catch (error) {
    if (reset) $("allList").replaceChildren();
    if (!$("nowList").querySelector("[data-id]")) $("now").hidden = true;
    $("allNote").textContent = problem(error);
    $("more").hidden = false;
  }
}
const fill = (id, names) => { if ($(id).length === 1) $(id).append(...names.map((n) => el("option", { value: n, textContent: n }))); };
$("city").onchange = $("field").onchange = $("level").onchange = () => browse();
$("more").onclick = () => browse(from === 0);

// Job titles this person might not have searched for. Each one opens the jobs that are open for it now.
function drawRoles() {
  const chip = (name, text, count) => {
    const b = el("button", { type: "button", className: "chip", disabled: searching, onclick: () => tryRole(name) }, text, count && el("span", { textContent: count }));
    b.setAttribute("aria-pressed", me.role === name);
    return b;
  };
  $("roles").hidden = !me.roles.length;
  $("best").hidden = !me.role || searching;
  $("roles").lastElementChild.replaceChildren(...me.roles.map((r) => chip(r.name, r.name, r.count)));
}
function tryRole(name) {
  if (searching || name === me.role) return;
  me.lists[me.role] = { fit: me.fit, weak: me.weak };
  me.role = name;
  Object.assign(me, me.lists[name]);
  if (wide.matches) current = null;
  keep();
  render("list");
  readAdverts();
}

$("best").onclick = () => tryRole("");
const skipped = new Set();
let showAll = false;
$("lessSure").onclick = () => { showAll = true; drawFit(); };
function drawFit() {
  const jobs = fits();
  $("start").hidden = Boolean(me.said);
  $("fit").hidden = !me.said;
  if (!me.said) return;
  $("saidText").textContent = brief(aboutWork(me.said), 110);
  $("look2").hidden = searching;
  $("askJobs").hidden = searching || !jobs.length;
  drawRoles();
  if (searching) {
    $("askBox").hidden = $("lessSure").hidden = true;
    showAll = false;
    $("fitTitle").textContent = "Finding jobs that fit you";
    $("fitNote").textContent = "This takes a few seconds.";
    return void $("fitList").replaceChildren(...waiting(3));
  }
  const sure = jobs.filter((j) => j.needs && count(j) / j.needs.length >= 0.4).length, checking = jobs.some((j) => !j.needs && !j.failed && !j.trouble);
  $("fitTitle").textContent = !jobs.length ? "No match yet" : checking ? `Checking ${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} for you` : sure ? `${sure} ${sure === 1 ? "job fits" : "jobs fit"} you` : me.weak ? "No close match yet" : `${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} close to your work`;
  $("fitNote").textContent = !jobs.length ? "Tap Change and say a little more: where you worked, and what you did each day." : !checking && !sure ? !me.weak && !me.role ? "Tell Hireloud more about your work to see how well you fit." : me.role ? "You haven't told us what these jobs want yet. Open one, and tell us what you've done." : me.roles.length ? "Nothing is close enough at the employers we read. Try one of these roles, or talk to Hireloud again." : "Nothing is close enough at the employers we read. Tell us more about your work, or open the nearest ones below." : wide.matches ? (fits().length > 1 ? "Your best match is open. Pick another to compare." : "It's open beside this list.") : "Open a job to see why it fits.";
  // The list holds the jobs that fit. The ones they've shown little for wait behind one button.
  const rest = sure && !checking && !showAll ? jobs.length - sure : 0;
  $("fitList").replaceChildren(...jobs.slice(0, jobs.length - rest).map((job) => row(job, true)));
  $("lessSure").hidden = !rest;
  $("lessSure").textContent = `Show ${rest} more, with fewer skills matched`;
  drawAsk();
}
function drawAsk() {
  const jobs = fits(), checking = jobs.some((j) => !j.needs && !j.failed && !j.trouble);
  // What the open job wants is already there to tick, so the card asks about something else.
  const shown = wide.matches && (view === "job" || view === "ready") ? new Set((current?.needs || []).map((n) => n.need)) : new Set();
  const asking = jobs.flatMap((job) => (job.needs || []).filter((n) => n.state === "open" && !shown.has(n.need) && !skipped.has(`${job.id}|${n.id}`)).map((need) => ({ job, need })))[0];
  $("askBox").hidden = !asking || searching || reading || checking;
  $("askBox").replaceChildren(...(asking ? askCard(asking) : []));
}
const waiting = (n) => Array.from({ length: n }, () => el("li", { className: "wait" }, el("div", { className: "row" }, el("span", { className: "tile" }), el("span", { className: "title", textContent: "Finding open jobs" }), el("span", { className: "place", textContent: "One moment" }))));
function askCard({ job, need }) {
  const status = el("p", { className: "status", role: "status" });
  const yes = button("Yes, I'll tell you about it", () => askNeed(job, need, { status, pressed: yes }), "yes", "mic");
  return [el("h3", { textContent: "Have you done this?" }), el("p", { className: "what", textContent: need.need }),
    el("p", { className: "from" }, logo(job.company), `${job.company} asks for it. Your answer can count for other jobs too.`),
    el("div", { className: "do" }, yes, button("No, I haven't", () => { settle(job, need, { result: "no" }); }, "no"), button("Ask me later", () => { skipped.add(`${job.id}|${need.id}`); drawFit(); }, "no")), status];
}

// Two adverts at a time, top of the list first.
let reading = false;
const adverts = new Map(); // sent along on a call, so its answers don't have to wait for the employer's page
async function readAdverts() {
  if (reading) return;
  reading = true;
  const unread = () => fits().find((j) => !j.needs && !j.failed && !j.trouble && !j.busy);
  const worker = async () => { for (let job; (job = unread()); ) await readAdvert(job); };
  await Promise.all([worker(), worker()]);
  reading = false;
  // A title can promise one job and the advert describe another, so the closest adverts go first.
  me.fit = me.fit.map((id, i) => ({ id, i, n: me.jobs[id]?.needs ? count(me.jobs[id]) / Math.max(4, me.jobs[id].needs.length) : 0 })).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.id);
  keep();
  drawTab();
  if (tellResult) sayResult();
  if (document.body.dataset.tab === "for") openTop();
}
async function readAdvert(job) {
  job.busy = true;
  delete job.failed;
  delete job.trouble;
  try {
    const { advert, ...rest } = await post("job", { id: job.id, facts: facts(), language: me.language });
    if (advert) adverts.set(job.id, advert);
    Object.assign(job, rest);
  }
  catch (error) { job.failed = error.message; }
  delete job.busy;
  keep();
  drawTab();
  if (view === "job" && job === current) drawJob();
}

/* ---------- Saying what you've done ---------- */

$("language").append(...Object.entries(LANGUAGES).map(([value, textContent]) => el("option", { value, textContent })));
$("language").value = me.language;
const speakIn = (language) => { if (!LANGUAGES[language] || language === me.language) return; me.language = $("language").value = language; keep(); };
$("language").onchange = () => speakIn($("language").value);
const tellMe = ({ type = false, text = "" } = {}) => talkAbout({ question: "What work have you done?", hint: "Say where you worked, for how long, and what you did each day.", button: "Find my jobs", first: true, type, text, onDone: (words) => search(words) });
const tellAgain = () => tellMe({ type: true, text: me.said });
$("speak").append(icon("mic"), "Start talking");
$("speak").onclick = () => startCall();
$("askJobs").append(icon("mic"), "Ask about these jobs, or change something");
$("askJobs").onclick = () => startCall(true);
$("type").onclick = () => tellMe({ type: true });
$("change").onclick = tellAgain;

const wants = () => Object.fromEntries(["want", "place", "years"].map((id) => [id, me.know[id]?.value || ""]));
let searching = false, tellResult = false;
function takeJobs(out, stay) {
  for (const job of [...(out.roles || []).flatMap((r) => r.jobs), ...out.jobs]) if (job.id !== stay) me.jobs[job.id] = { ...job }; // read again, now that we know more
  Object.assign(me, { fit: out.jobs.map((j) => j.id), weak: out.weak, roles: (out.roles || []).map((r) => ({ name: r.name, count: r.jobs.length })), role: "", lists: Object.fromEntries((out.roles || []).map((r) => [r.name, { fit: r.jobs.map((j) => j.id), weak: false }])) });
}
async function search(text) {
  if (searching) return;
  if (text.length < 6) { $("talkStatus").textContent = ERRORS.not_heard; return void drawActs(); }
  const before = { said: me.said, fit: me.fit, roles: me.roles }, stay = !me.said && view === "talk" && talk.from === "job" ? current : null;
  if (view === "talk") endTalk();
  searching = true;
  $("fitStatus").textContent = "";
  me.said = text;
  me.roles = [];
  document.body.dataset.tab = "for";
  listAt = 0;
  if (!stay && wide.matches) current = null;
  render(stay ? "job" : "list");
  if (stay) readAdvert(stay);
  try {
    const out = await post("match", { text, language: me.language, city: "", wants: wants() });
    takeJobs(out, stay?.id);
    searching = false;
    keep();
    drawTab();
    readAdverts();
  } catch (error) {
    searching = false;
    Object.assign(me, before);
    drawTab();
    tellMe({ type: true, text }); // their words are still there, ready to send again
    $("talkStatus").textContent = problem(error);
  }
}

/* ---------- The call: Hireloud asks, listens, remembers and answers ---------- */

let call = null, cuts = 0;
const cutIn = () => { cuts++; hush(); }; // stops the sentence, and the ones waiting behind it
// While it thinks or talks the mic listens for them, unless they've muted it or are typing.
const guard = () => { if (ear.stream && !call.muted && $("callTyped").hidden) ear.guard(); else ear.rest(); };
ear.onCut = () => { if (view === "call" && ["talking", "thinking"].includes($("call").dataset.state)) { cutIn(); setCall("hearing"); } };
const said = () => call.turns.filter((t) => t.who === "person").at(-1)?.text || "";
function setCall(state) {
  $("call").dataset.state = state;
  $("callState").textContent = { opening: "Tap Allow to begin", thinking: call.turns.length ? "Thinking" : "Connecting", talking: "Speaking", listening: call.muted ? "Your microphone is off" : "Listening", hearing: "Listening", typing: "Your turn" }[state];
  drawCallActs();
}
// Nine arcs around the gradient, one for each thing it needs to know. They light up as it learns them.
const arc = (i) => { const at = (deg) => [100 + 94 * Math.sin(deg * Math.PI / 180), 100 - 94 * Math.cos(deg * Math.PI / 180)].map((v) => v.toFixed(2)).join(" "); return `M${at(i * 40 + 4)}A94 94 0 0 1 ${at(i * 40 + 36)}`; };
// What the screen says while they talk: the topic, and one short line.
const LINES = { now: "What you do, and where", done: "One normal day at work", proud: "One time it went well", years: "How long you've done it", tools: "What you use every day", want: "What you'd like to do next", place: "A city, or from home", pay: "What you're hoping for", start: "How soon you're free" };
function drawNotes(fresh = []) {
  const topic = TOPICS.find(([id]) => id === call.asks);
  $("call").classList.toggle("going", call.turns.some((t) => t.who === "person") || call.after);
  const job = !topic && !searching && call.after ? fits()[call.job - 1] : null;
  $("topicName").textContent = topic ? topic[1] : job ? job.title : "Your jobs";
  $("topicLine").textContent = topic ? LINES[topic[0]] : job ? `${job.company}, ${job.remote ? "from home" : job.city}` : "";
  $("topicName").classList.toggle("long", $("topicName").textContent.length > 26);
  const kind = (id) => (call.know[id] ? `got ${fresh.includes(id) ? "new" : ""}` : id === call.asks ? "now" : "");
  $("arcs").innerHTML = TOPICS.map(([id], i) => `<path d="${arc(i)}" pathLength="1" class="${kind(id)}"/>`).join("");
}
function drawCallActs() {
  const typing = !$("callTyped").hidden, off = !typing && call.muted;
  const round = (label, onclick, name, more = "") => el("button", { type: "button", className: `ring ${more}`, title: label, ariaLabel: label, onclick }, icon(name));
  $("callActs").replaceChildren(
    typing || !ear.stream ? round("Talk", () => typeCall(false), "mic") : round(off ? "Unmute" : "Mute", () => muteCall(!call.muted), off ? "mute" : "mic", off ? "on" : ""),
    round("End call", hangUp, "hang", "end"),
    round("Type", () => typeCall(!typing), "keys", typing ? "on" : ""));
  $("micPick").hidden = typing || !ear.stream || $("mics").options.length < 2 || call.turns.some((t) => t.who === "person");
}
// Hanging up is how people get to their jobs, once it knows what they do.
function hangUp() {
  if (!call.after && !searching && (call.know.now || call.know.done)) return finishCall();
  if (call.after && call.work.length) me.said = [me.said, ...call.work].join(" ").slice(0, 3900);
  stopCall();
  render("list", false);
}
$("orbTap").onclick = () => { const state = $("call").dataset.state; if (state === "talking") cutIn(); else if (state === "listening") endTurn(); };
$("callSend").append(icon("go"));
document.querySelector(".micIcon").append(icon("mic"));
$("micPick").append(icon("down"));
async function listMics() {
  const all = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((d) => d.kind === "audioinput" && d.label && !["default", "communications"].includes(d.deviceId));
  $("mics").replaceChildren(...all.map((d) => el("option", { value: d.deviceId, textContent: d.label, selected: d.deviceId === ear.stream?.getAudioTracks()[0]?.getSettings().deviceId })));
  drawCallActs();
}
$("mics").onchange = async () => {
  const mine = round, listening = $("call").dataset.state === "listening";
  ear.close();
  ear.device = $("mics").value;
  try { await ear.open(callPiece); if (mine === round && listening) hearTurn(); } catch (error) { $("callStatus").textContent = problem(error); }
};
function muteCall(on) {
  call.muted = on;
  const state = $("call").dataset.state;
  if (state === "listening") { ear.muted = on; setCall("listening"); } else { if (["talking", "thinking"].includes(state)) guard(); drawCallActs(); }
}
async function startCall(after = false) {
  const mine = ++round;
  call = { turns: [], know: after ? { ...me.know } : {}, asked: {}, work: [], after, at: Date.now(), piece: Promise.resolve(), parts: [], writing: 0, muted: false, job: after ? 1 : 0, heardOf: new Set(after ? me.fit : []) };
  $("callSay").textContent = $("callYou").textContent = $("callStatus").textContent = "";
  $("callTyped").hidden = true;
  show("call");
  drawNotes();
  setCall("opening");
  tick(mine);
  voice = null;
  startOrb($("callOrb"), () => { const state = $("call").dataset.state; return { level: state === "talking" ? spoken() : ["listening", "hearing"].includes(state) ? ear.level : 0, yours: ["listening", "hearing", "typing"].includes(state), busy: state === "thinking" }; }, () => view === "call");
  try { await ear.open(callPiece); listMics(); }
  catch (error) { if (mine !== round) return; typeCall(true, true); $("callStatus").textContent = problem(error); }
  if (mine === round) agentTurn();
}
function tick(mine) {
  if (mine !== round || view !== "call") return;
  const s = Math.floor((Date.now() - call.at) / 1000);
  $("clock").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  setTimeout(() => tick(mine), 1000);
}
// How loud the agent is right now, read from the sound that is playing.
const spoken = () => loudness() || voice?.[Math.floor(player.currentTime * 20)] || 0;
let voice = null;
async function readVoice(audio) {
  voice = null;
  try {
    const sound = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(Uint8Array.from(atob(audio), (c) => c.charCodeAt(0)).buffer);
    const data = sound.getChannelData(0), step = Math.floor(sound.sampleRate / 20), loud = [];
    for (let i = 0; i < data.length; i += step) { let sum = 0; for (let k = i; k < Math.min(i + step, data.length); k++) sum += data[k] ** 2; loud.push(Math.sqrt(sum / step)); }
    const top = Math.max(...loud, 0.01);
    voice = loud.map((v) => v / top);
  } catch { /* the words are still on the screen */ }
}
// Sends the conversation, and takes in the answer line by line: what was heard, sentences to say, and what was noted.
// It starts before anyone knows if they've finished talking, so it can be dropped.
function follow(path, body) {
  const stop = new AbortController(), got = [], waiting = [], says = [];
  const run = { ready: false, stop: () => stop.abort(), error: null };
  let ended = false;
  const until = async (ready) => { while (!ready() && !ended) await new Promise((go) => waiting.push(go)); };
  const take = (line) => {
    if (line.say) says.push({ say: line.say, parts: [], over: false });
    else if (line.pcm) { says.at(-1).parts.push(line.pcm); run.ready = true; }
    else if (line.said) says.at(-1).over = true;
    else got.push(line);
  };
  const find = (key) => got.find((l) => l[key] !== undefined) || null;
  (async () => {
    try { for await (const line of stream(path, body, stop.signal)) { if (line.error) throw new Error(line.error); take(line); for (const go of waiting.splice(0)) go(); } }
    catch (error) { run.error = error; }
    ended = true;
    for (const go of waiting.splice(0)) go();
  })();
  const one = (key) => async () => { await until(() => find(key)); if (!find(key) && run.error) throw run.error; return find(key); };
  run.heard = one("heard");
  run.notes = one("know");
  run.sentence = async (i) => { await until(() => says.length > i); return says[i] || null; };
  run.sound = async function* (line) { for (let i = 0; ; i++) { await until(() => line.parts.length > i || line.over); if (i >= line.parts.length) return; yield line.parts[i]; } };
  return run;
}
const sendTurn = (now, turns, more = {}) => follow("talk", { language: me.language, turns, know: now.know, asked: now.asked, asks: now.asks, lean: now.lean, chosen: now.chosen, ...more,
  job: now.job, jobs: now.after ? fits().map((j) => ({ id: j.id, about: j.about, advert: adverts.get(j.id), title: j.title, company: j.company, place: place(j), needs: j.needs?.map(({ need, state }) => ({ need, state })) })) : [] });
async function agentTurn({ typed = false, run } = {}) {
  const mine = round, now = call;
  setCall("thinking");
  guard();
  run ??= sendTurn(now, now.turns, { typed });
  let finding = null, job = null;
  // The notes can arrive while it is already speaking.
  const noted = run.notes().then((out) => {
    if (mine !== round || !out) return out;
    Object.assign(now, { know: out.know, asked: out.asked, asks: out.asks, lean: out.lean, chosen: out.chosen });
    speakIn(out.language);
    if (out.work && said()) now.work.push(said());
    if (out.job) now.job = out.job;
    job = fits()[now.job - 1];
    if (out.action === "save" && job) { me.saved[job.id] ??= { at: Date.now() }; keep(); }
    if (!now.after && ["pay", "start"].includes(out.asks)) early(now);
    if (out.done || out.action === "search") finding = findOnCall(); // it looks while it is still speaking
    drawNotes(out.heard);
    return out;
  });
  noted.catch(() => {});
  const spoke = await agentSays(run);
  if (mine !== round) return run.stop();
  let out = null, failed = null;
  try { out = await noted; } catch (error) { failed = error; }
  if (mine !== round) return;
  if (!out) {
    $("callStatus").textContent = problem(failed || new Error("server"));
    if (!spoke && now.turns.at(-1)?.who === "person") now.turns.pop(); // say it again and it's sent again
    return yourTurn();
  }
  const go = async () => {
    if (out.action === "end" && !ear.cut) return hangUp();
    if (out.action === "open" && job) { stopCall(); return openJob(job); }
    if (finding) return tellJobs(await finding);
    yourTurn();
  };
  if (!now.rest) return go();
  now.rest.go = go;
  if (finding) { await finding; if (mine !== round) return; now.after = fits().length > 0; now.asks = ""; drawNotes(); }
  yourTurn();
}
// They made a sound but said nothing, so it goes on from the sentence it stopped at.
async function carryOn() {
  const mine = round, rest = call.rest;
  call.rest = null;
  setCall("thinking");
  guard();
  await agentSays(rest.run, rest);
  if (mine !== round) return;
  if (!call.rest) return rest.go();
  call.rest.go = rest.go;
  yourTurn();
}
const FILLER = /^\W*(ok(ay)?|h+m+|m+|uh|um|ah|oh|haan|yeah|right|हाँ|हां|ஆமா|ம்+|అవును|హా)\W*$/i;
const bare = (text) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
// The mic picked up Hireloud itself, or they were only nodding along.
const nothing = (heard, { turn, line }) => (bare(heard).split(" ").length >= 4 && bare(turn.text).includes(bare(heard))) || (FILLER.test(heard) && !/[?？]\s*$/.test(line));
// Speaks each sentence as it arrives. Cutting in stops the rest.
async function agentSays(run, from = null) {
  const mine = round, cut = cuts, now = call;
  const turn = from?.turn || { who: "agent", text: "" };
  for (let i = from?.at || 0, line; (line = await run.sentence(i)); i++) {
    if (mine !== round) return turn.text;
    if (cut !== cuts || ear.cut) { if (ear.cut) now.rest = { run, at: i, turn, line: line.say }; break; }
    if (!now.turns.includes(turn)) { now.turns.push(turn); $("callStatus").textContent = $("callYou").textContent = ""; $("callSay").scrollTop = 0; }
    if (!turn.text.endsWith(line.say)) turn.text = `${turn.text} ${line.say}`.trim();
    $("callSay").textContent = turn.text;
    $("callSay").classList.toggle("long", turn.text.length > 120);
    if ($("call").dataset.state === "thinking") setCall("talking");
    voice = null;
    if (!(await playParts(run.sound(line)))) await wait(Math.min(4000, 500 + line.say.length * 40)); // no sound, so time to read it
    if (ear.cut) { now.rest = { run, at: i, turn, line: line.say }; break; }
  }
  return turn.text;
}
// The work they talked about, and where to look. The last two questions don't change it, so the search can start early.
const matchBody = (know, text, skip = []) => ({ text, language: me.language, city: "", wants: Object.fromEntries(["want", "place", "years"].map((id) => [id, know[id]?.value || ""])), skip });
const toldIn = (now) => (now.work.length ? now.work : now.turns.filter((t) => t.who === "person").map((t) => t.text)).join(" ").slice(0, 3900);
function early(now) {
  const body = matchBody(now.know, toldIn(now)), key = JSON.stringify({ ...body, language: "" });
  if (body.text.length < 6 || now.early?.key === key) return;
  now.early = { key, jobs: post("match", body) };
  now.early.jobs.catch(() => {});
}
// Looks for jobs without leaving the call. Only what they said about their work is matched; the rest steers where to look.
async function findOnCall() {
  const now = call, same = now.after && ["want", "place"].every((id) => now.know[id]?.value === me.know[id]?.value);
  const told = now.work.length || now.after ? now.work.splice(0) : now.turns.filter((t) => t.who === "person").map((t) => t.text);
  const text = [now.after && me.said, ...told].filter(Boolean).join(" ").slice(0, 3900);
  me.know = now.know;
  if (!now.after) me.answers = [];
  me.said = text;
  searching = true;
  tellResult = false;
  document.body.dataset.tab = "for";
  try {
    const body = matchBody(me.know, text, same ? [...now.heardOf] : []), key = JSON.stringify({ ...body, language: "" });
    const out = await (now.early?.key === key ? now.early.jobs.catch(() => post("match", body)) : post("match", body));
    if (out.jobs.length || !now.after) { takeJobs(out); now.job = 1; for (const id of me.fit) now.heardOf.add(id); }
    searching = false;
    keep();
    drawTab();
    await readAdverts();
    return { none: !out.jobs.length };
  } catch (error) { searching = false; drawTab(); return { error }; }
}
async function tellJobs({ none, error }) {
  const mine = round;
  if (!ear.cut) { setCall("thinking"); guard(); } // unless they're already saying something
  const more = fits().length > 1 ? " Want to hear more about it, or about the others?" : " Want to hear more about it, or should I look for something else?";
  const line = error ? `${problem(error)} Should I try again?` : none ? "I looked, but I found nothing new. Should I try another place, or another kind of work?" : resultLine() + (me.weak ? "" : more);
  const run = follow("say", { text: line, english: true, language: me.language });
  await run.sentence(0);
  if (mine !== round) return;
  call.after = fits().length > 0;
  call.asks = "";
  drawNotes();
  if (!(await agentSays(run)) && mine === round && !call.rest) { call.turns.push({ who: "agent", text: line }); $("callSay").textContent = line; }
  if (mine !== round) return;
  if (call.rest) call.rest.go = yourTurn;
  yourTurn();
}
function yourTurn() {
  if (!$("callTyped").hidden || !ear.stream) { setCall("typing"); $("callTyped").hidden = false; return $("callText").focus(); }
  hearTurn();
}
async function hearTurn() {
  const mine = round, now = call, turn = now.turns.length;
  now.parts = [];
  now.run = null;
  now.leaning = undefined;
  ear.gap = 400;
  if (ear.cut) ear.take(); else ear.listen();
  if (now.muted) ear.muted = true;
  setCall("listening");
  const since = Date.now();
  // The answer is asked for as soon as they pause. If they go on talking it is dropped, so nobody gets cut off.
  while (mine === round && turn === now.turns.length && $("call").dataset.state === "listening") {
    const text = now.parts.join(" ").trim(), on = ear.voiced >= 200;
    if (now.run && on) { now.run.stop(); now.run = null; }
    if (!now.run && !on && !now.writing && ear.quiet >= ear.gap && text.length > 1) now.run = Object.assign(sendTurn(now, [...now.turns, { who: "person", text }], { lean: now.leaning ?? now.lean }), { text });
    const enough = UNFINISHED.test(text) ? 2200 : now.run?.ready ? (/[.?!।]$/.test(text) ? 800 : 1100) : 1500;
    if (ear.spoken && ear.quiet >= enough) return endTurn();
    if (!ear.spoken && !now.muted && Date.now() - since > 14000) $("callStatus").textContent = "Take your time. If I can't hear you, use the keyboard.";
    await wait(40);
  }
}
const UNFINISHED = /(\b(and|but|so|because|or|then|um|uh|the|a|to|with|for|in|at|my|is)|[,…])[.…]*$/i;
// Their voice goes out with the question to answer it, so hearing and answering take one trip.
function callPiece(piece) {
  const mine = round, now = call;
  now.writing++;
  now.piece = now.piece.then(async () => {
    const run = sendTurn(now, now.turns, { ...piece, said: now.parts.join(" ") }), out = await run.heard();
    if (mine !== round || !out?.heard) return run.stop();
    if (now.rest && !now.parts.length && nothing(out.heard, now.rest)) { ear.leak *= 1.4; return run.stop(); }
    speakIn(out.language); // they changed language, so Hireloud does too
    now.leaning = out.lean;
    now.parts.push(out.heard);
    now.run?.stop();
    now.run = Object.assign(run, { text: now.parts.join(" ").trim() });
    $("callYou").textContent = now.run.text;
    $("callStatus").textContent = "";
  }).catch((error) => { if (mine === round) $("callStatus").textContent = problem(error); }).finally(() => { now.writing--; });
}
async function endTurn() {
  if ($("call").dataset.state !== "listening") return;
  const mine = round, now = call;
  setCall("thinking");
  await ear.flush();
  ear.muted = true;
  await now.piece;
  if (mine !== round) return now.run?.stop();
  const text = now.parts.join(" ").trim();
  if (now.rest) {
    if (text.length < 2) return carryOn();
    if (now.asked[now.asks]) now.asked[now.asks]--; // they may not have heard the question
    now.rest = null;
  }
  if (text.length < 2) { $("callStatus").textContent = "I didn't catch that. Say it again, or use the keyboard."; return yourTurn(); }
  now.turns.push({ who: "person", text });
  agentTurn({ run: now.run?.text === text && !now.run.error ? now.run : undefined });
}
function typeCall(on, quiet) {
  $("callTyped").hidden = !on;
  const state = $("call").dataset.state;
  if (on) { ear.rest(); if (state === "talking") cutIn(); else if (state === "listening") setCall("typing"); if (!quiet) $("callText").focus(); }
  else if (state === "typing") ear.stream ? hearTurn() : ear.open(callPiece).then(hearTurn, (error) => { $("callTyped").hidden = false; $("callStatus").textContent = problem(error); });
  drawCallActs();
}
$("callTyped").onsubmit = async (event) => {
  event.preventDefault();
  const text = $("callText").value.trim(), mine = round;
  if (text.length < 2) return;
  // Sending while it speaks cuts in.
  if ($("call").dataset.state === "talking") { cutIn(); for (let i = 0; i < 20 && $("call").dataset.state === "talking"; i++) await wait(50); }
  if (mine !== round) return;
  if (text.length < 2 || $("call").dataset.state !== "typing") return;
  $("callText").value = "";
  $("callYou").textContent = text;
  call.turns.push({ who: "person", text });
  agentTurn({ typed: true });
};
$("callText").onkeydown = (event) => { if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); $("callTyped").requestSubmit(); } };
function stopCall() { round++; hush(); ear.close(); ear.gap = 800; }
// Only what they said about their work is used to match. Their other details steer where to look.
function finishCall() {
  const { know, work, turns } = call;
  stopCall();
  const told = work.length ? work : turns.filter((t) => t.who === "person").map((t) => t.text);
  const text = told.join(" ").slice(0, 3900);
  if (text.length < 6) return render("list", false);
  me.know = know;
  me.answers = [];
  tellResult = true;
  search(text);
}
// When the jobs are ready, the agent says what it found. Every word here comes from the results.
function resultLine() {
  const jobs = fits(), best = jobs[0], sure = jobs.filter((j) => j.needs && count(j) / j.needs.length >= 0.4).length;
  return sure ? `I found ${sure} ${sure === 1 ? "job that fits" : "jobs that fit"} you. The closest is ${best.title} at ${best.company}, ${best.remote ? "from home" : `in ${best.city}`}. You match ${count(best)} of the ${best.needs.length} skills they want.`
    : jobs.length && !me.weak ? `I found ${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} close to your work. The nearest is ${best.title} at ${best.company}, ${best.remote ? "from home" : `in ${best.city}`}. Tell me more about your work, and I can show how well you fit.`
    : "I looked, but nothing is a close match yet. Tell me a little more about your work, or try one of the nearest jobs.";
}
async function sayResult() {
  tellResult = false;
  const mine = round;
  const out = await post("say", { text: resultLine(), english: true, language: me.language }).catch(() => null);
  if (out && mine === round && !live(view)) play(out.audio);
}

/* ---------- One job ---------- */

function openJob(job, how) {
  current = known(job);
  $("jobStatus").textContent = "";
  drawJob();
  show("job", how);
  for (const item of document.querySelectorAll(".rows>li")) item.toggleAttribute("data-on", item.dataset.id === job.id);
  if (!current.needs && !current.busy) readAdvert(current).catch(() => {});
}
const checkedAt = (iso) => {
  const at = new Date(iso), today = at.toDateString() === new Date().toDateString();
  return `${today ? "today" : at.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} at ${at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZoneName: "short" })}`;
};
function drawJob() {
  const job = current, told = facts().length > 0;
  $("jobLogo").replaceChildren(logo(job.company));
  $("title").textContent = job.title;
  $("company").textContent = job.company;
  $("facts").textContent = [`${job.city}${job.remote ? ", remote" : ""}.`, job.posted && `Posted ${ago(job.posted).toLowerCase()}.`,
    job.closed ? "" : job.checked && `Still open when we checked, ${checkedAt(job.checked)}.`, isOld(job.posted) && "It has been up a long time, so replies may be slow."].filter(Boolean).join(" ");
  $("about").textContent = (job.about || "").replace(/^This person\b/, "The person in this job");
  $("apply").href = $("apply2").href = job.url;
  $("apply").hidden = Boolean(job.closed);
  $("apply").className = told || !job.needs?.length ? "main" : "second"; // before we know their work, seeing if they fit comes first
  $("ready1").className = told ? "second" : "main";
  $("apply2").textContent = `Apply on ${owns(job.company)} site`;
  $("apply").textContent = me.saved[job.id]?.applied ? "Applied" : "Apply now";
  drawSteps();
  keepButton(job, $("save"));
  $("ready1").hidden = job.closed || !job.needs?.length;
  $("ready1").disabled = false;
  $("ready1").textContent = told ? "Get ready" : "See if I fit";
  $("ready1").onclick = () => (told ? getReady(job) : startCall());
  $("needsTitle").textContent = job.closed ? "This job has closed" : !job.needs ? "About this job" : told ? matched(job) : "What they want";
  $("needsNote").textContent = job.closed || !job.needs ? "" : !told ? "Tell us about your work to see what you've already done." : nextNeed(job) ? "Tap anything else you've done, and tell us about it." : "You've answered everything here.";
  $("needs").replaceChildren(...(job.closed ? [el("p", { textContent: `${job.company} has taken it down since we last looked.` })]
    : job.text ? [job.trouble !== "no_key" && el("p", { className: "status", textContent: problem(new Error(job.trouble)) }), el("p", { className: "advert", textContent: job.text })].filter(Boolean)
    : job.failed ? [el("p", { textContent: problem(new Error(job.failed)) })]
    : !job.needs ? [el("p", { className: "note", textContent: `Reading it on ${owns(job.company)} own page.` })]
    : job.needs.map((n) => needRow(job, n))));
  const quoted = !job.closed && !job.text && job.needs?.some((n) => n.ad);
  $("adWords").hidden = !quoted;
  if (drawn !== job.id) { drawn = job.id; $("needs").removeAttribute("data-ads"); }
  $("adWords").textContent = $("needs").hasAttribute("data-ads") ? "Hide the advert's words" : "Compare with the advert's words";
  $("adWords").setAttribute("aria-expanded", $("needs").hasAttribute("data-ads"));
  if (wide.matches && me.said && document.body.dataset.tab === "for") drawAsk();
}
let drawn = "";
$("adWords").onclick = () => { $("needs").toggleAttribute("data-ads"); drawJob(); };
function needRow(job, n) {
  const status = el("p", { className: "status", role: "status" });
  // The box is the control. Ticking it means telling us about it.
  const inside = [icon(n.state === "did" ? "tick" : n.state === "no" ? "dash" : "box"), el("span", { textContent: n.need })];
  const line = n.state === "did" ? el("p", { className: "ask" }, ...inside) : el("button", { type: "button", className: "ask", ariaLabel: `I've done this: ${n.need}`, onclick: () => askNeed(job, n, { status, pressed: line }) }, ...inside, el("span", { className: "tell" }, icon("mic"), "I've done this"));
  return el("div", { className: `need ${n.state === "did" ? "" : n.state === "no" ? "no" : "open"}` }, line,
    n.state === "did" ? el("p", { className: "proof" }, el("mark", { textContent: tidy(n.proof) })) : n.state !== "open" ? el("p", { className: "proof", textContent: n.state === "no" ? "You said you haven't done this." : "Your last answer didn't quite show it. You can try again." }) : null,
    status, n.ad && el("p", { className: "adline", textContent: n.ad }));
}

// People come back from the employer's page, so that's when to ask.
let sentTo = null, applying = null;
// Every employer has its own form, so the part that can be made easy is what to write in it.
$("apply").onclick = $("apply2").onclick = (e) => {
  if (!facts().length || me.saved[current.id]?.applied) { sentTo = current; return; }
  e.preventDefault();
  openApply(current);
};
async function noteFor(job) {
  const of = [facts().join("|").length, me.language].join(","), had = job.note;
  if (had && (had.edited || had.of === of)) return;
  // The interview answer is already written and checked, so its English is used when it's up to date.
  const ready = job.ready, fresh = ready?.of === madeFrom(job) && !(ready.edited && ready.english);
  const from = fresh ? ready : await post("ready", { ...readyAsk(job), only: "note" });
  job.note = { of, text: applyNote(job, from.english || from.pitch), theirs: from.english ? from.pitch : "", unsure: from.unsure };
  keep();
}
async function openApply(job) {
  applying = job;
  $("applyTitle").textContent = `Apply to ${job.company}`;
  $("noteGo").href = $("noteSkip").href = job.url;
  $("noteGo").textContent = `Copy it and open ${owns(job.company)} site`;
  const written = (line, ok) => { $("applyLine").textContent = line; $("noteBox").hidden = $("noteGo").hidden = !ok; $("noteSkip").textContent = ok ? "Open the site without it" : `Open ${owns(job.company)} site`; };
  written("Writing a short note from what you told us.", false);
  $("applyBox").showModal();
  $("applyTitle").focus();
  try {
    await noteFor(job);
    if (applying !== job) return;
    $("note").value = job.note.text;
    $("noteTheirs").hidden = !job.note.theirs || Boolean(job.note.edited);
    $("noteTheirs").open = false;
    $("noteTheirs").firstElementChild.textContent = `Your part in ${$("language").selectedOptions[0].textContent}`;
    $("noteTheirs").lastElementChild.textContent = job.note.theirs;
    written(job.note.unsure ? "Read this once before you send it. Some of it may go further than what you said." : "This uses only what you told us. Change anything, then paste it where their form asks about you.", true);
  } catch (error) { if (applying === job) written(problem(error), false); }
}
$("note").oninput = () => { Object.assign(applying.note, { text: $("note").value, edited: true }); $("noteTheirs").hidden = true; keep(); };
$("applyClose").replaceChildren(icon("close"));
$("applyClose").ariaLabel = "Close";
$("applyClose").onclick = () => $("applyBox").close();
$("applyBox").onclose = () => { applying = null; };
const copyText = (text) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard")));
$("noteGo").onclick = () => {
  const job = applying;
  job.note.copied = false;
  copyText(job.note.text).then(() => { job.note.copied = true; }, () => {});
  leaveFor(job);
};
$("noteSkip").onclick = () => leaveFor(applying);
const leaveFor = (job) => { sentTo = job; setTimeout(() => $("applyBox").close()); };
$("noteAgain").onclick = async () => {
  try { await copyText(sentTo.note.text); $("noteAgain").textContent = "Copied"; }
  catch { const job = sentTo; $("applied").close("no"); openApply(job).then(() => $("note").select()); }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !sentTo || me.saved[sentTo.id]?.applied) return;
  $("appliedTitle").textContent = `Did you apply to ${sentTo.company}?`;
  $("applied").returnValue = "";
  $("noteAgain").hidden = !sentTo.note;
  $("noteAgain").textContent = sentTo.note?.copied === false ? "Your note didn't copy. Copy it now" : "Copy my note again";
  $("applied").showModal();
});
$("applied").onclose = () => {
  if ($("applied").returnValue === "yes") me.saved[sentTo.id] = { at: Date.now(), applied: Date.now() };
  sentTo = null;
  keep();
  drawTab();
  if (view === "job") drawJob();
};

/* ---------- The question ---------- */

let round = 0, talk = null, busy = false;
function setMode(mode) {
  $("talk").dataset.mode = mode;
  $("mode").textContent = { waiting: "Tap Allow so we can hear you", asking: "Listen to the question", listening: "Speak now, we're listening", thinking: "One moment", typing: "", won: "" }[mode];
}
async function talkAbout({ question, hint, button: text, onDone, audio, job, cannot, first = false, type = false, text: typed = "" }) {
  const mine = ++round, back = view === "talk" ? talk.from : view;
  talk = { said: [], writing: Promise.resolve(), onDone, text, language: me.language, from: back, cannot };
  $("asker").replaceChildren(...(job ? [logo(job.company), el("span", { textContent: `${job.company} wants to know` })] : []));
  $("question").textContent = question;
  $("credit").hidden = $("won").hidden = $("typed").hidden = true;
  $("answer").hidden = $("words").hidden = false;
  $("typedText").value = typed;
  $("words").textContent = $("talkStatus").textContent = "";
  $("words").dataset.hint = hint || "Answer out loud, in your own words. They will show here.";
  if (view !== "talk") show("talk");
  startOrb($("talkOrb"), () => { const mode = $("talk").dataset.mode; return { level: mode === "asking" ? spoken() : mode === "listening" ? ear.level : 0, yours: mode === "listening" || mode === "typing" || mode === "won", busy: mode === "thinking" || mode === "waiting" }; }, () => view === "talk");
  drawActs();
  if (type) { setMode("typing"); return typing(true); }
  setMode("waiting");
  try { await ear.open(caption); if (mine === round && audio) setMode("asking"); } catch (error) { if (mine === round) { typing(true); $("talkStatus").textContent = problem(error); } }
  if (mine !== round) return;
  if (audio) { readVoice(audio); await play(audio); }
  if (mine === round) hearAnswer();
}
function drawActs() {
  const on = !$("typed").hidden;
  $("acts").replaceChildren(button(talk.text || "I'm done, check my answer", finish), el("div", { className: "two" },
    button(on ? "Talk instead" : "Type instead", () => { typing(!on); if (on) hearAnswer(); }, ""), talk.cannot && button("I haven't", talk.cannot, "")));
}
function typing(on) {
  $("typed").hidden = !on;
  $("words").hidden = on;
  if (on) { ear.muted = true; setMode("typing"); $("typedText").focus(); }
  drawActs();
}
async function hearAnswer() {
  if (!$("typed").hidden) return; // they're typing, so don't say we're listening
  setMode("listening");
  try { await ear.open(caption); } catch (error) { typing(true); return void ($("talkStatus").textContent = problem(error)); }
  ear.listen();
  const mine = round, turn = talk;
  // A short pause is thinking time. Only a long one ends the answer.
  while (mine === round && turn === talk && !ear.muted) {
    if (ear.spoken && ear.quiet >= 3500) return finish();
    await wait(100);
  }
}
function caption(piece) {
  const mine = round, now = talk;
  now.writing = now.writing.then(async () => {
    const { text } = await post("hear", { ...piece, language: now.language });
    if (mine !== round || !text) return;
    now.said.push(text);
    $("words").textContent = now.said.join(" ");
    $("words").scrollTop = 1e6;
  }).catch((error) => { if (mine === round) $("talkStatus").textContent = problem(error); });
}
async function finish() {
  if (busy) return;
  if ($("talk").dataset.mode === "asking") return hush(); // the button also cuts the question short
  busy = true;
  const mine = round, now = talk;
  $("talkStatus").textContent = "";
  if (ear.stream && !ear.muted) { await ear.flush(); ear.muted = true; }
  setMode("thinking");
  for (const b of $("acts").querySelectorAll("button")) b.disabled = true;
  await now.writing;
  busy = false;
  if (mine !== round) return;
  const text = [...now.said, $("typed").hidden ? "" : $("typedText").value.trim()].filter(Boolean).join(" ");
  if (text.length < 2) { $("talkStatus").textContent ||= ERRORS.not_heard; drawActs(); return hearAnswer(); }
  $("words").textContent = text;
  $("words").hidden = false;
  now.onDone(text);
}
function endTalk() { round++; busy = false; hush(); ear.close(); }
const leaveTalk = () => { endTalk(); render(talk.from, false); };
$("leave").onclick = leaveTalk;

async function askNeed(job, need, { status, pressed } = {}) {
  if (pressed) pressed.disabled = true;
  if (status) status.textContent = "";
  try {
    const { question, audio } = await post("ask", { need: need.need, ad: need.ad, title: job.title, facts: facts(), language: me.language });
    if ((view === "job" || view === "ready") && job !== current) return; // they've moved on
    const heard = { asked: question, all: [], follow: false };
    heard.run = (q, sound, credit) => {
      talkAbout({ question: q, audio: sound, job, onDone: (text) => judge(job, need, heard, text), cannot: () => { endTalk(); settle(job, need, { result: "no" }); } });
      if (credit) { $("credit").hidden = false; $("credit").querySelector("s").textContent = credit; }
    };
    heard.run(question, audio);
  } catch (error) { if (status) status.textContent = problem(error); }
  if (pressed) pressed.disabled = false;
}
async function judge(job, need, heard, text) {
  const mine = round;
  heard.all.push(text);
  const others = Object.values(me.jobs).filter((j) => j !== job && j.needs && !j.closed).flatMap((j) => j.needs.filter((n) => n.state === "open").map((n) => ({ key: `${j.id}|${n.id}`, need: n.need })))
    .sort((a, b) => me.fit.includes(b.key.split("|")[0]) - me.fit.includes(a.key.split("|")[0])).slice(0, 30);
  try {
    const out = await post("answer", { need: need.need, question: heard.asked, text: heard.all.join(" "), language: me.language, last: heard.follow, others });
    if (mine !== round) return;
    if (out.question) { heard.follow = true; return void heard.run(out.question, out.audio, out.credit); }
    me.answers = [...me.answers, heard.all.join(" ")].slice(-19);
    settle(job, need, out);
  } catch (error) {
    if (mine !== round) return;
    heard.all.pop();
    $("talkStatus").textContent = problem(error);
    talk.said = [];
    drawActs();
    hearAnswer();
  }
}
// One answer is used everywhere it fits, so nobody is asked the same thing twice.
function settle(job, need, { result, quote = "", helps = [] }) {
  Object.assign(need, { state: result === "open" ? "tried" : result, proof: quote });
  const helped = new Set();
  for (const key of helps) {
    const [id, n] = key.split("|"), other = me.jobs[id], found = other?.needs?.find((x) => x.id === n);
    if (found?.state === "open") { Object.assign(found, { state: "did", proof: quote }); helped.add(other); }
  }
  keep();
  ear.close();
  if (view !== "talk") return void drawTab();
  if (result !== "did") return render(talk.from, false);
  $("asker").lastElementChild.textContent = `${job.company} wants this`;
  $("question").textContent = need.need;
  $("credit").hidden = $("answer").hidden = $("typed").hidden = true;
  $("won").hidden = false;
  $("quote").textContent = `“${tidy(quote)}”`;
  $("score").textContent = `${job.company}: ${matched(job)}`;
  $("helps").replaceChildren(...(helped.size ? [el("p", { textContent: `This answer also counts for ${helped.size} more ${helped.size === 1 ? "job" : "jobs"}` }), el("div", { className: "logos" }, ...[...new Set([...helped].map((j) => j.company))].map(logo))] : []));
  const next = nextNeed(job), done = () => render(talk.from, false);
  $("acts").replaceChildren(...(next ? [button("Next question", (e) => askNeed(job, next, { status: $("talkStatus"), pressed: e.currentTarget }))] : [button("Get ready for the interview", () => { current = job; render("job"); getReady(job); })]),
    el("div", { className: "two" }, button({ job: "Back to the job", ready: "Back to the interview" }[talk.from] || "Back to my jobs", done, "")));
  setMode("won");
  $("acts").firstElementChild.focus({ preventScroll: true });
}

/* ---------- Ready for one interview ---------- */

async function getReady(job) {
  $("ready1").disabled = true;
  $("ready1").textContent = "Writing it";
  $("jobStatus").textContent = "";
  try {
    await writeReady(job);
    me.saved[job.id] ??= { at: Date.now() };
    keep();
    drawTab();
    if (current === job && view === "job") render("ready");
  } catch (error) { $("jobStatus").textContent = problem(error); }
  $("ready1").disabled = false;
  $("ready1").textContent = "Get ready";
}
// What the answers were made from. When that changes, they're made again.
const madeFrom = (job) => [facts().join("|").length, count(job), Object.keys(job.told || {}).length, me.language].join(",");
const readyAsk = (job) => ({ title: job.title, company: job.company, needs: (job.needs || []).map((n) => ({ ...n, told: job.told?.[n.id] })), facts: facts(), language: me.language });
async function writeReady(job) {
  const of = madeFrom(job), old = job.ready, fresh = await post("ready", { ...readyAsk(job), asked: old?.asked });
  // Wording they fixed themselves is theirs, so it stays.
  job.ready = { ...fresh, of, ...(old?.edited && old.of?.endsWith(me.language) ? { pitch: old.pitch, english: old.english, edited: true } : {}) };
  keep();
}
let updating = null;
async function freshen(job) {
  if (updating === job) return;
  updating = job;
  $("readyStatus").textContent = "";
  $("askedNote").textContent = "Updating your answers.";
  $("canBox").setAttribute("aria-busy", "true");
  let trouble = "";
  try { await writeReady(job); } catch (error) { trouble = problem(error); job.ready.of = madeFrom(job); }
  updating = null;
  $("canBox").removeAttribute("aria-busy");
  if (view !== "ready" || current !== job) return;
  const busyNow = trying || aloud || !$("pitchEdit").hidden;
  busyNow ? drawAsked(job) : drawReady(job);
  $("readyStatus").textContent = trouble;
}
// The question of this job they haven't answered yet, asked out loud. The answer is added to what they've told us.
async function tellMore(job, need, pressed) {
  pressed.disabled = true;
  try {
    const { text, audio } = await post("say", { text: job.ready.asked[need.id].ask, english: true, language: me.language });
    if (view !== "ready" || job !== current) return;
    const back = () => { endTalk(); render("ready", false); };
    talkAbout({ question: text, audio, job, button: "I'm done", cannot: back, onDone: (said) => {
      job.told = { ...job.told, [need.id]: said };
      me.answers = [...me.answers, said].slice(-19);
      keep();
      back();
    } });
  } catch (error) { $("readyStatus").textContent = problem(error); }
  pressed.disabled = false;
}
function drawReady(job) {
  const { pitch, english, unsure } = job.ready;
  resetScript();
  $("readyLogo").replaceChildren(logo(job.company));
  $("readyFor").textContent = `${job.title}, ${job.company}`;
  drawPitch(pitch);
  $("englishBox").hidden = !english;
  $("english").textContent = english;
  $("flag").hidden = !unsure;
  $("flag").textContent = "Read this once before you use it. Some of it may go further than what you said.";
  drawAsked(job);
  if (job.ready.of !== madeFrom(job)) freshen(job);
}
function drawAsked(job) {
  const { asked, questions = {}, answers = {} } = job.ready;
  const ask = (n) => el("p", { className: "ask", textContent: asked?.[n.id]?.ask || questions[n.id] || n.need });
  const can = job.needs.filter((n) => n.state === "did"), gaps = job.needs.filter((n) => n.state !== "did");
  $("canBox").hidden = !can.length;
  $("gapBox").hidden = !gaps.length;
  $("askedNote").textContent = "You've done these. Here is what you could say.";
  $("can").replaceChildren(...can.map((n) => {
    const say = answers[n.id], text = el("p", { className: "say", textContent: say || "" });
    if (say) return el("li", {}, ask(n), text, hearButton(() => [text], "second small"));
    // An answer that misses the question is worse than none, so it says what's missing.
    const tell = asked?.[n.id]?.tell, more = button("Tell us now", () => tellMore(job, n, more), "second small", "mic");
    return el("li", {}, ask(n), el("p", { textContent: `You haven't told us ${tell || "enough to answer this"}.` }), asked?.[n.id] && more);
  }));
  $("gaps").replaceChildren(...gaps.map((n) => {
    const done = button("I've done this", () => askNeed(job, n, { status: $("readyStatus"), pressed: done }), "second small", "mic");
    return el("li", {}, ask(n), done);
  }));
}

// The script: read it, hear it, or say it yourself. Editing is its own mode, so it's always clear which one you're in.
const lines = (text) => text.split(/(?<=[.!?।])\s+/).map((line) => line.trim()).filter(Boolean);
const spans = () => [...$("pitch").children];
function drawPitch(text) { $("pitch").replaceChildren(...lines(text).flatMap((line) => [el("span", { textContent: line }), " "])); }
let aloud = null, trying = null;
const label = (node, name, text) => node.replaceChildren(icon(name), text);
function stopReading() { aloud?.stop(); }
// Reads parts aloud one after another, marking the one being said. The next is fetched while this one plays.
async function readOut(parts, node, words) {
  const mine = { on: true, stop() { this.on = false; hush(); for (const p of parts) p.removeAttribute("data-now"); label(node, "voice", words); if (aloud === this) aloud = null; } };
  stopReading();
  aloud = mine;
  $("readyStatus").textContent = "";
  label(node, "stop", "Stop");
  const get = (part) => part && post("say", { text: part.textContent, language: me.language }).catch((error) => ({ error }));
  let next = get(parts[0]), ok = true;
  for (let i = 0; i < parts.length && mine.on; i++) {
    const { audio, error } = await next;
    if (!mine.on) return;
    next = get(parts[i + 1]);
    if (error || !audio) { $("readyStatus").textContent = error ? problem(error) : "The voice didn't come through. Try again, or read it out yourself."; ok = false; break; }
    parts[i].setAttribute("data-now", "");
    if ((await play(audio)) === false && mine.on) { $("readyStatus").textContent = "Your browser blocked the sound. Tap again to hear it, or read it out yourself."; ok = false; break; }
    parts[i].removeAttribute("data-now");
  }
  if (mine.on) { mine.stop(); if (ok) label(node, "voice", "Hear it again"); }
}
function hearButton(parts, className) {
  const node = button("Hear it", () => (aloud?.node === node ? stopReading() : (stopTrying(), readOut(parts(), node, "Hear it"), aloud && (aloud.node = node))), className, "voice");
  return node;
}
const hearAll = hearButton(spans, "second");
hearAll.id = "hear";
$("hear").replaceWith(hearAll);

// Practice: their own voice, written down. Each part they get across turns yellow, because now it's their words.
function drawTry(state) {
  const box = $("pitchBox");
  box.dataset.mode = state;
  label($("practise"), state === "trying" ? "stop" : "mic", { trying: "I'm done", checking: "Checking", tried: "Try again" }[state] || "Say it yourself");
  $("practise").disabled = state === "checking";
  for (const id of ["hear", "edit", "reword", "copy"]) $(id).hidden = state === "trying" || state === "checking" || (state === "editing" && id !== "edit");
  $("practise").hidden = state === "editing";
  $("edit").textContent = state === "editing" ? "Save" : "Edit";
  $("edit").className = state === "editing" ? "main" : "second";
}
function stopTrying() { if (trying) { trying = null; ear.close(); drawTry("reading"); $("pitchNote").textContent = ""; } }
function resetScript() {
  stopReading();
  stopTrying();
  $("pitchEdit").hidden = true;
  $("pitch").hidden = false;
  $("pitchNote").textContent = $("readyStatus").textContent = "";
  label($("hear"), "voice", "Hear it");
  drawTry("reading");
}
$("practise").onclick = async () => {
  if (trying) return void trying.finish();
  stopReading();
  for (const s of spans()) s.removeAttribute("data-said");
  $("readyStatus").textContent = "";
  const mine = trying = { said: [], waits: [] };
  const caption = (piece) => {
    mine.waits.push(post("hear", { ...piece, language: me.language }).then(({ text }) => {
      mine.said.push(text);
      if (trying === mine) markSaid(mine);
    }).catch((error) => { mine.error = error; }));
  };
  mine.finish = async () => {
    drawTry("checking");
    await ear.flush();
    ear.close();
    await Promise.all(mine.waits);
    if (trying !== mine) return;
    trying = null;
    drawTry("tried");
    const n = markSaid(mine), all = spans().length;
    $("pitchNote").textContent = !mine.said.join("").trim() ? "" : n === all ? "You said every part of it." : n ? `You said ${n} of the ${all} parts. The ones in yellow are yours.` : "That was different from the script. Read it once, then try again.";
    if (!mine.said.join("").trim()) $("readyStatus").textContent = problem(mine.error || new Error("not_heard"));
  };
  drawTry("trying");
  $("pitchNote").textContent = "Your turn. Say it in your own way, it doesn't have to match.";
  try { await ear.open(caption); } catch (error) { trying = null; drawTry("reading"); $("pitchNote").textContent = ""; return void ($("readyStatus").textContent = problem(error)); }
  if (trying !== mine) return void ear.close();
  ear.listen();
};
function markSaid({ said }) {
  const text = said.join(" ");
  return spans().filter((s) => { const yes = saidIt(s.textContent, text); s.toggleAttribute("data-said", yes); return yes; }).length;
}
$("edit").onclick = () => {
  const open = $("pitchEdit").hidden;
  stopReading();
  if (open) { $("pitchEdit").value = current.ready.pitch; $("pitchNote").textContent = ""; }
  else {
    const typed = $("pitchEdit").value.trim();
    if (typed && typed !== current.ready.pitch) { Object.assign(current.ready, { pitch: typed, edited: true }); keep(); }
    drawPitch(typed || current.ready.pitch);
    label($("hear"), "voice", "Hear it");
  }
  $("pitchEdit").hidden = !open;
  $("pitch").hidden = open;
  drawTry(open ? "editing" : "reading");
  (open ? $("pitchEdit") : $("edit")).focus();
};
// Another wording of the same facts. The one before it is a tap away, so nothing they typed is lost.
$("reword").onclick = async () => {
  const job = current, { pitch, english, edited } = job.ready;
  stopReading();
  $("readyStatus").textContent = "";
  $("reword").disabled = true;
  $("reword").textContent = "Writing";
  const put = (next, note) => { Object.assign(job.ready, next); keep(); if (current !== job || view !== "ready") return; drawPitch(job.ready.pitch); $("english").textContent = job.ready.english; label($("hear"), "voice", "Hear it"); $("pitchNote").replaceChildren(...note); };
  try {
    const next = await post("ready", { ...readyAsk(job), reword: pitch });
    put({ pitch: next.pitch, english: next.english, edited: false }, ["Here's another wording. ", button("Go back to the last one", () => { stopReading(); put({ pitch, english, edited }, []); }, "link")]);
  } catch (error) { $("readyStatus").textContent = problem(error); }
  $("reword").disabled = false;
  $("reword").textContent = "Reword it";
};
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText(current.ready.pitch); $("copy").textContent = "Copied"; setTimeout(() => ($("copy").textContent = "Copy"), 1800); }
  catch { getSelection().selectAllChildren($("pitch")); }
};

/* ---------- My work, and Saved ---------- */

function drawProof() {
  const all = proofs(Object.values(me.jobs));
  const told = facts().length > 0;
  $("proofTab").replaceChildren(...[el("h2", { textContent: told ? "What you've told us" : "Nothing here yet" }),
    !told && el("div", { className: "empty" }, el("p", { textContent: "Tell us what work you've done. We'll keep it here and use it to find your jobs." }), button("Start talking", () => startCall(), "main", "mic")),
    me.said && el("div", { className: "said" }, el("p", {}, el("q", { textContent: aboutWork(me.said) })), button("Change", tellAgain, "link")),
    Object.keys(me.know).length && el("h3", { textContent: "What Hireloud knows about you" }),
    Object.keys(me.know).length && el("dl", { className: "known" }, ...TOPICS.filter(([id]) => me.know[id]).map(([id, label]) => el("div", {}, el("dt", { textContent: label }), el("dd", {}, me.know[id].value, el("q", { textContent: tidy(me.know[id].words) })),
      button("Remove", () => { delete me.know[id]; keep(); drawProof(); $("again").hidden = false; }, "link")))),
    Object.keys(me.know).length && el("div", { className: "pair" }, button("Talk to Hireloud again", () => startCall(), "second", "mic"), Object.assign(button("Find jobs again", () => search(me.said)), { id: "again", hidden: true })),
    all.length && el("h3", { textContent: "What it shows you can do" }),
    ...all.map((p) => el("div", { className: "shown" }, el("ul", {}, ...p.shows.slice(0, 4).map((x) => el("li", {}, icon("tick"), x))), el("p", { className: "from" }, "You said ", el("mark", { textContent: tidy(p.quote) })), el("p", { className: "note", textContent: `Counts for ${p.jobs.length} ${p.jobs.length === 1 ? "job" : "jobs"}` }))),
    told && button("Delete everything on this device", (e) => {
      if (e.currentTarget.dataset.sure) { me = structuredClone(NEW); keep(); location.reload(); }
      else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = "Tap again to delete it all"; }
    }, "link")].filter(Boolean));
}
function drawSaved() {
  const all = Object.entries(me.saved).filter(([id]) => me.jobs[id]).sort((a, b) => b[1].at - a[1].at);
  const stage = ([id, s]) => el("span", { className: "stage" }, icon(s.applied ? "sent" : me.jobs[id].ready ? "tick" : "keep"), s.applied ? `Applied ${new Date(s.applied).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : me.jobs[id].ready ? "Ready for the interview" : "Saved");
  $("savedTab").replaceChildren(el("h2", { textContent: all.length ? "Saved and applied" : "No saved jobs yet" }),
    all.length ? el("ol", { className: "rows" }, ...all.map((s) => row(me.jobs[s[0]], false, stage(s)))) : el("div", { className: "empty" }, el("p", { textContent: "Tap the bookmark on any job to keep it here. Jobs you apply to are kept here too." }), button("See all jobs", () => openTab("jobs"))));
}

/* ---------- Start ---------- */

const ask = new URLSearchParams(location.search);
if (LANGUAGES[ask.get("lang")]) { me.language = $("language").value = ask.get("lang"); keep(); }
if (ask.get("tab") === "jobs") document.body.dataset.tab = "jobs";
if (ask.size) history.replaceState({ view: "list" }, "", location.pathname); // a refresh shouldn't start over
$("nowList").replaceChildren(...waiting(wide.matches ? 5 : 4));
drawTab();
browse();
readAdverts();
if (ask.has("talk")) startCall();
try { // a job picked on the home page
  const picked = JSON.parse(sessionStorage.getItem("hireloud-job"));
  sessionStorage.removeItem("hireloud-job");
  if (picked && ask.has("job")) openJob(me.jobs[picked.id] ?? picked);
} catch { /* the list is there anyway */ }
