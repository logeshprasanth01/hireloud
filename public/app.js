import { aboutWork, ago, brief, count, isOld, nextNeed, proofs, saidIt, tidy } from "/proof.js";
import { ear, hush, loudness, play, playParts, player } from "/ear.js";
import { startOrb } from "/orb.js";
import { inside } from "/send.js";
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
  bolt: "M13 3 5 13.500h6L10.500 21 19 10.500h-6z", pin: "M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11zM12 12.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400z", home: "M4 11.500 12 5l8 6.500V20h-5.500v-5h-5v5H4z", clock: "M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 7.500V12l3 2", doc: "M6.500 3.500h7l4 4v13h-11zM13.500 3.500v4h4M9.500 12.500h5M9.500 16h5", plus: "M12 5.500v13M5.500 12h13", pay: "M8 6h8M8 10h8M8 6c6 0 6 7.500 0 7.500l6 5.500", bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z", copy: "M9 9h10v11H9zM5 15V4h10", out: "M14 5h5v5M19 5l-8 8M17 14v5H5V7h5",
  mute: "M4 4l16 16M9 9v2a3 3 0 0 0 5 2.200M15 10V6a3 3 0 0 0-5.800-1M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.6 2.800M12 18v3", keys: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10",
};
const icon = (name) => { const t = document.createElement("template"); t.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`; return t.content.firstChild; };
const LANGUAGES = {
  "en-IN": "English", "hi-IN": "हिन्दी", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "bn-IN": "বাংলা", "mr-IN": "मराठी", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};
const ERRORS = {
  no_key: "The voice and matching aren't switched on yet. You can still browse and open every job.", file_kind: "That kind of file can't be read. Use a PDF, a Word file or a photo.", file_big: "That file is too big. Try a photo of it, or a PDF under 3 MB.", unreadable_file: "Your resume couldn't be read. Try a clearer photo or a PDF.", bad_key: "Sarvam didn't accept the key on the server.", no_credits: "The Sarvam credits have run out. You can still browse the jobs.",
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
const NEW = { language: "en-IN", said: "", answers: [], jobs: {}, fit: [], weak: false, saved: {}, roles: [], role: "", lists: {}, know: {}, near: [], details: {}, resume: null };
let me = structuredClone(NEW);
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* a new visitor */ }
// A new visitor starts in the language their phone is in, if Hireloud speaks it.
try { if (!localStorage.getItem(KEY)) me.language = Object.keys(LANGUAGES).find((l) => navigator.language.toLowerCase().startsWith(l.slice(0, 2).replace("od", "or"))) || me.language; } catch { /* English */ }
for (const job of Object.values(me.jobs)) delete job.busy;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* still works until the page closes */ } };
const facts = () => [me.said, ...(me.resume?.said?.length && !me.resume.other ? [me.resume.said.join(" ")] : []), ...me.answers].filter(Boolean);
const known = (job) => (me.jobs[job.id] ??= { ...job });
const fits = () => me.fit.map((id) => me.jobs[id]).filter((j) => j && !j.closed);
const matched = (job) => `You have ${count(job)} of ${job.needs.length}`; // said the same way everywhere
const owns = (name) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);
const spot = (job) => (job.remote ? "From home" : job.city);
const tag = (name, text) => el("span", { className: "tag" }, icon(name), text);
const tagsOf = (job) => [tag(job.remote ? "home" : "pin", spot(job)), job.pay && tag("pay", job.pay), inside(job) && tag("bolt", "Easy apply"), job.posted && tag("clock", ago(job.posted))].filter(Boolean);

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

function logo(of) {
  const company = of.company ?? of, own = of.logo;
  const tile = el("span", { className: "tile", textContent: company[0] });
  tile.setAttribute("aria-hidden", "true");
  const picture = el("img", { src: own || `/api/logo?of=${encodeURIComponent(company)}`, referrerPolicy: "no-referrer", alt: "", loading: "lazy" });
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
// How much of the job they already have, seen before it's read: one arc for each thing the job wants.
function ring(job) {
  if (job.failed || job.trouble) return null;
  const of = job.needs?.length || 5, on = job.needs ? count(job) : 0, gap = 9, size = 360 / of - gap;
  const at = (deg) => { const a = ((deg - 90) * Math.PI) / 180; return `${(24 + 20 * Math.cos(a)).toFixed(2)} ${(24 + 20 * Math.sin(a)).toFixed(2)}`; };
  const t = document.createElement("template");
  t.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${Array.from({ length: of }, (_, i) => { const a = i * (360 / of) + gap / 2; return `<path d="M${at(a)}A20 20 0 0 1 ${at(a + size)}"${i < on ? ' class="on"' : ""}/>`; }).join("")}</svg>`;
  const node = el("span", { className: `match${job.needs ? "" : " busy"}` }, t.content.firstChild, el("b", { ariaHidden: "true", textContent: job.needs ? `${on}/${of}` : "" }), el("span", { className: "hide", textContent: job.needs ? matched(job) : "Checking how you fit" }));
  return node;
}
const listed = new Map(); // the jobs shown on the page, by id
function row(job, fitted, extra) {
  listed.set(job.id, job);
  const item = el("li", {}, el("button", { type: "button", className: `row${fitted ? " fits" : ""}`, onclick: () => openJob(job) },
    logo(job), el("span", { className: "title", textContent: job.title }), el("span", { className: "by", textContent: job.company }), el("span", { className: "tags" }, ...tagsOf(job)), extra, fitted && ring(job)), !fitted && keepButton(job));
  item.toggleAttribute("data-on", view !== "list" && current?.id === job.id);
  item.dataset.id = job.id;
  return item;
}
const button = (text, onclick, className = "main", name) => el("button", { type: "button", className, onclick }, name && icon(name), text);

/* ---------- Jobs ---------- */

let from = 0;
async function browse(reset = true) {
  if (reset) { from = 0; $("allList").replaceChildren(...waiting(5)); }
  const city = $("city").value, field = $("field").value, level = $("level").value, easy = $("easy").getAttribute("aria-pressed") === "true" ? "1" : "";
  for (const id of ["city", "field", "level"]) $(id).classList.toggle("set", Boolean($(id).value));
  $("more").hidden = true;
  $("allNote").textContent = "";
  try {
    const response = await fetch(`/api/browse?${new URLSearchParams({ city, field, level, easy, from })}`);
    if (!response.ok) throw new Error("no_jobs");
    const page = await response.json();
    if (city !== $("city").value || field !== $("field").value || level !== $("level").value || Boolean(easy) !== ($("easy").getAttribute("aria-pressed") === "true")) return;
    if (!page.all) throw new Error("no_jobs");
    fill("city", page.cities); fill("field", page.fields); fill("level", page.levels);
    if (reset) $("allList").replaceChildren();
    $("allTitle").textContent = `${page.total.toLocaleString("en-IN")} open ${page.total === 1 ? "job" : "jobs"}`;
    if (!city && !field && !level && !easy) {
      $("look").textContent = `Browse all ${page.all.toLocaleString("en-IN")} jobs`;
      const firsts = new Set(); // the newest one from each employer, for someone who hasn't talked yet
      if (reset) $("nowList").replaceChildren(...page.jobs.filter((j) => !firsts.has(j.company) && firsts.add(j.company)).slice(0, wide.matches ? 5 : 4).map((job) => row(me.jobs[job.id] ?? job, false)));
    }
    $("allList").append(...page.jobs.map((job) => row(me.jobs[job.id] ?? job, false)));
    from += page.jobs.length;
    $("more").hidden = from >= page.total;
    if (document.body.dataset.tab === "jobs") openTop();
    $("allNote").textContent = page.total ? `Read from employers' own career pages. Work-from-home jobs also come from Himalayas and Jobicy.` : "Nothing open here today. Try another place or kind of work.";
  } catch (error) {
    if (reset) $("allList").replaceChildren();
    if (!$("nowList").querySelector("[data-id]")) $("now").hidden = true;
    $("allNote").textContent = problem(error);
    $("more").hidden = false;
  }
}
const fill = (id, names) => { if ($(id).length === 1) $(id).append(...names.map((n) => el("option", { value: n, textContent: n }))); };
$("easy").append(icon("bolt"), "Easy apply");
$("easy").onclick = () => { $("easy").setAttribute("aria-pressed", $("easy").getAttribute("aria-pressed") !== "true"); browse(); };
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
  drawYou();
  $("look2").hidden = searching;
  $("askJobs").hidden = searching || !jobs.length;
  drawRoles();
  if (searching) {
    $("askBox").hidden = $("lessSure").hidden = true;
    showAll = false;
    $("fitTitle").textContent = "Finding jobs that fit you";
    $("fitNote").textContent = "This takes a few seconds.";
    $("where").replaceChildren();
    return void $("fitList").replaceChildren(...waiting(3));
  }
  const sure = jobs.filter((j) => j.needs && count(j) / j.needs.length >= 0.4).length, checking = jobs.some((j) => !j.needs && !j.failed && !j.trouble);
  $("fitTitle").textContent = !jobs.length ? "No match yet" : checking ? `Checking ${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} for you` : sure ? `${sure} ${sure === 1 ? "job fits" : "jobs fit"} you` : me.weak ? "No close match yet" : `${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} close to your work`;
  $("fitNote").textContent = !jobs.length ? "Tap Change and say a little more: where you worked, and what you did each day." : !checking && !sure ? !me.weak && !me.role ? "Tell Hireloud more about your work to see how well you fit." : me.role ? "You haven't told us what these jobs want yet. Open one, and tell us what you've done." : me.roles.length ? "Nothing is close enough at the employers we read. Try one of these roles, or talk to Hireloud again." : "Nothing is close enough at the employers we read. Tell us more about your work, or open the nearest ones below." : wide.matches ? (fits().length > 1 ? "Your best match is open. Pick another to compare." : "It's open beside this list.") : "Open a job to see why it fits.";
  // Near them, from home, or everything: one tap instead of a search.
  const here = me.near?.[0], near = (j) => !j.remote && me.near?.includes(j.city), groups = [["", "All", jobs], here && ["near", me.near.length > 1 ? "Your cities" : here, jobs.filter(near)], ["home", "From home", jobs.filter((j) => j.remote)]].filter(Boolean);
  if (!groups.some(([id]) => id === only)) only = "";
  $("where").replaceChildren(...(jobs.length ? groups.map(([id, text, list]) => { const b = el("button", { type: "button", className: "chip", onclick: () => { only = id; showAll = false; drawFit(); $("where").querySelector("[aria-pressed=true]").focus(); } }, id && icon(id === "home" ? "home" : "pin"), text, el("span", { textContent: list.length })); b.setAttribute("aria-pressed", id === only); return b; }) : []));
  const shown = groups.find(([id]) => id === only)?.[2] || jobs;
  // The list holds the jobs that fit. The ones they've shown little for wait behind one button.
  const some = shown.filter((j) => j.needs && count(j) / j.needs.length >= 0.4).length, rest = !only && some && !checking && !showAll ? shown.length - some : 0;
  $("fitList").replaceChildren(...(only || showAll || !some || checking ? shown : shown.filter((j) => j.needs && count(j) / j.needs.length >= 0.4)).map((job) => row(job, true)),
    ...(only && !shown.length ? [el("li", { className: "none" }, el("p", { textContent: only === "home" ? "No work-from-home job is close to your work today." : `No open job in ${here} is close to your work today.` }), button("See all jobs there", () => { $("city").value = only === "home" ? "remote" : here; openTab("jobs"); browse(); }, "second small"))] : []));
  $("lessSure").hidden = !rest;
  $("lessSure").textContent = `Show ${rest} more to try for`;
  drawAsk();
}
let only = "";
// Who they are, in two glances: their work, and their resume.
function drawYou() {
  const fact = (id, name, top, line, done) => { $(id).replaceChildren(icon(name), el("span", {}, el("b", { textContent: top }), el("small", { textContent: line })), icon(done ? "tick" : "plus")); $(id).toggleAttribute("data-done", done); };
  fact("change", "mic", "Your work", brief(me.know.now?.value || me.resume?.headline || aboutWork(me.said), 44), true);
  fact("addResume", "doc", reading2 ? "Reading your resume" : me.resume ? "Your resume" : "Add your resume", reading2 ? "About 10 seconds" : me.resume ? brief(me.resume.headline || me.resume.name, 40) : "PDF or photo", Boolean(me.resume));
  $("addResume").disabled = reading2;
}
function drawAsk() {
  const jobs = fits(), checking = jobs.some((j) => !j.needs && !j.failed && !j.trouble);
  // What the open job wants is already there to tick, so the card asks about something else.
  const shown = wide.matches && (view === "job" || view === "ready") ? new Set((current?.needs || []).map((n) => n.need)) : new Set();
  const asking = jobs.flatMap((job) => (job.needs || []).filter((n) => n.state === "open" && !shown.has(n.need) && !skipped.has(`${job.id}|${n.id}`)).map((need) => ({ job, need })))[0];
  const off = !asking || searching || reading || checking || quick >= QUICK;
  $("askBox").hidden = off;
  if (!off && $("askBox").dataset.for !== `${asking.job.id}|${asking.need.id}`) askCard(asking);
}
const QUICK = 3; // three at a time is enough for one sitting
let quick = 0;
const waiting = (n) => Array.from({ length: n }, () => el("li", { className: "wait" }, el("div", { className: "row" }, el("span", { className: "tile" }), el("span", { className: "title", textContent: "Finding open jobs" }), el("span", { className: "place", textContent: "One moment" }))));
// One easy question about their own kind of work. The examples can be tapped, so nobody has to find the words.
async function askCard({ job, need }) {
  const box = $("askBox"), key = `${job.id}|${need.id}`, status = el("p", { className: "status", role: "status" });
  box.dataset.for = key;
  const steps = el("div", { className: "dots", ariaHidden: "true" }, ...Array.from({ length: QUICK }, (_, i) => el("i", { className: i <= quick ? "on" : "" })));
  const next = () => { quick++; delete box.dataset.for; drawFit(); if (!$("askBox").hidden) $("askBox").querySelector("h3")?.focus({ preventScroll: true }); };
  const title = el("h3", { tabIndex: -1, textContent: need.q?.question || `Have you done this: ${(need.short || need.need).toLowerCase()}?` });
  const picks = el("div", { className: "picks" }), chosen = new Set();
  const say = button("Answer", () => askNeed(job, need, { status, pressed: say, then: next }), "yes", "mic");
  const pick = (hint) => { const b = button(hint, () => { chosen.has(hint) ? chosen.delete(hint) : chosen.add(hint); b.setAttribute("aria-pressed", chosen.has(hint)); label(say, chosen.size ? "tick" : "mic", chosen.size ? "Done" : "Answer"); say.onclick = chosen.size ? tapped : () => askNeed(job, need, { status, pressed: say, then: next }); }, "pick"); b.setAttribute("aria-pressed", "false"); return b; };
  const tapped = async () => {
    say.disabled = true;
    const text = `${title.textContent} I have done this: ${[...chosen].join(", ")}.`;
    try {
      const out = await post("answer", { need: need.need, question: title.textContent, text, language: me.language, last: true, others: otherNeeds(job) });
      me.answers = [...me.answers, text].slice(-17);
      settle(job, need, out);
      next();
    } catch (error) { status.textContent = problem(error); say.disabled = false; }
  };
  box.replaceChildren(steps, title, picks, el("div", { className: "do" }, say, button("I haven't", () => { settle(job, need, { result: "no" }); next(); }, "no"), button("Skip", () => { skipped.add(key); next(); }, "no")), status);
  if (!need.q || need.q.language !== me.language) {
    try { const q = await post("ask", { need: need.need, ad: need.ad, title: job.title, facts: facts(), language: me.language, silent: true }); need.q = { ...q, language: me.language }; keep(); } catch { return; }
    if (box.dataset.for !== key) return;
    title.textContent = need.q.question;
  }
  picks.replaceChildren(...(need.q.hints || []).map(pick));
}
const otherNeeds = (job) => Object.values(me.jobs).filter((j) => j !== job && j.needs && !j.closed).flatMap((j) => j.needs.filter((n) => n.state === "open").map((n) => ({ key: `${j.id}|${n.id}`, need: n.need })))
  .sort((a, b) => me.fit.includes(b.key.split("|")[0]) - me.fit.includes(a.key.split("|")[0])).slice(0, 30);

/* ---------- The resume ---------- */

let reading2 = false;
$("startResume").append(icon("doc"), "Upload my resume");
$("startResume").onclick = $("addResume").onclick = () => $("resumeFile").click();
$("resumeFile").onchange = () => { const file = $("resumeFile").files[0]; $("resumeFile").value = ""; if (file) addResume(file); };
const base64 = (blob) => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result.split(",")[1]); r.onerror = fail; r.readAsDataURL(blob); });
// A phone photo is far bigger than it needs to be, so it's made smaller here first.
async function smaller(file) {
  if (!/^image\//.test(file.type)) return file;
  const picture = await createImageBitmap(file).catch(() => { throw new Error("file_kind"); }), scale = Math.min(1, 2000 / Math.max(picture.width, picture.height));
  const canvas = el("canvas", { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) });
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.86));
}
async function addResume(file) {
  if (reading2) return;
  const status = me.said ? $("resumeStatus") : $("startStatus"), first = !me.said;
  status.textContent = "";
  reading2 = true;
  label($("startResume"), "doc", "Reading your resume");
  $("startResume").disabled = true;
  if (!first) drawYou();
  try {
    const blob = await smaller(file), mime = blob.type || (/\.docx$/i.test(file.name) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf");
    if (blob.size > 3_200_000) throw new Error("file_big");
    const { job } = await post("resume", { file: await base64(blob), mime });
    let out = { reading: true };
    for (let i = 0; i < 40 && out.reading; i++) { await wait(i < 4 ? 1500 : 2500); out = await post("resume", { job }); }
    if (out.reading) throw new Error("unreadable_file");
    me.resume = { name: file.name.slice(0, 80), at: Date.now(), headline: out.headline, skills: out.skills, said: out.said };
    me.details = { ...Object.fromEntries(Object.entries(out.details).filter(([, v]) => v)), ...me.details };
    me.know = { ...(out.headline ? { now: { value: out.headline, words: "" } } : {}), ...(out.years !== null ? { years: { value: `${out.years} years`, words: "" } } : {}), ...(out.skills.length ? { tools: { value: out.skills.join(", ").slice(0, 150), words: "" } } : {}), ...me.know };
    quick = 0;
    keep();
  } catch (error) { status.textContent = problem(error); }
  reading2 = false;
  $("startResume").disabled = false;
  label($("startResume"), "doc", "Upload my resume");
  if (status.textContent) return void (first || drawYou());
  search(first ? out0() : me.said);
}
const out0 = () => me.resume.said.join(" ").slice(0, 3900);

// Two adverts at a time, top of the list first.
let reading = false;
const adverts = new Map(); // sent along on a call, so its answers don't have to wait for the employer's page
async function readAdverts() {
  if (reading) return;
  reading = true;
  const unread = () => fits().find((j) => !j.needs && !j.failed && !j.trouble && !j.busy);
  const worker = async () => { for (let job; (job = unread()); ) await readAdvert(job); };
  await Promise.all([worker(), worker(), worker()]);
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
const withResume = (text) => [text, ...(me.resume?.other ? [] : me.resume?.said || []).filter((l) => !text.includes(l))].join(" ").slice(0, 3900);
function takeJobs(out, stay) {
  for (const job of [...(out.roles || []).flatMap((r) => r.jobs), ...out.jobs]) if (job.id !== stay) me.jobs[job.id] = { ...job }; // read again, now that we know more
  Object.assign(me, { fit: out.jobs.map((j) => j.id), weak: out.weak, near: out.near || [], roles: (out.roles || []).map((r) => ({ name: r.name, count: r.jobs.length })), role: "", lists: Object.fromEntries((out.roles || []).map((r) => [r.name, { fit: r.jobs.map((j) => j.id), weak: false }])) });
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
    quick = 0; only = "";
    const out = await post("match", { text: withResume(text), language: me.language, city: "", wants: wants() });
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
  if (call.after && call.work.length) me.said = [call.apart ? "" : me.said, ...call.work].filter(Boolean).join(" ").slice(0, 3900);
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
  call = { turns: [], know: after ? { ...me.know } : me.resume && !me.resume.other ? Object.fromEntries(["now", "years", "tools"].filter((id) => me.know[id]).map((id) => [id, me.know[id]])) : {}, asked: {}, work: [], after, at: Date.now(), piece: Promise.resolve(), parts: [], writing: 0, muted: false, job: after ? 1 : 0, heardOf: new Set(after ? me.fit : []) };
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
// As soon as it knows their work, the next questions are written for that work.
function planFor(now) {
  const work = now.know.now?.value || "", key = `${work}|${me.language}`;
  if (!now.know.now || now.planned === key || fits().length && now.after) return;
  now.planned = key;
  post("ask", { work, language: me.language }).then((plan) => { if (now.planned === key) now.plan = plan; }, () => {});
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
const sendTurn = (now, turns, more = {}) => follow("talk", { language: me.language, turns, know: now.know, asked: now.asked, asks: now.asks, lean: now.lean, chosen: now.chosen, plan: now.plan, ...more,
  job: now.job, jobs: now.after ? fits().map((j) => ({ id: j.id, about: j.about, advert: adverts.get(j.id), title: j.title, company: j.company, place: j.remote ? "From home" : j.city || "India", needs: j.needs?.map(({ need, state }) => ({ need, state })) })) : [] });
// Answers to pick from, only when they said they don't know. A tap counts as saying it.
function drawIdeas() {
  const list = call.after ? [] : call.ideas || [];
  $("ideas").hidden = !list.length;
  $("ideas").replaceChildren(...list.map((text) => button(text, () => { if (!["listening", "typing"].includes($("call").dataset.state)) return; ear.rest(); call.run?.stop(); call.run = null; call.parts = []; $("callYou").textContent = text; call.turns.push({ who: "person", text }); agentTurn({ typed: true }); }, "")));
}
async function agentTurn({ typed = false, run } = {}) {
  const mine = round, now = call;
  now.ideas = [];
  drawIdeas();
  setCall("thinking");
  guard();
  run ??= sendTurn(now, now.turns, { typed });
  let finding = null, job = null;
  // The notes can arrive while it is already speaking.
  const noted = run.notes().then((out) => {
    if (mine !== round || !out) return out;
    Object.assign(now, { know: out.know, asked: out.asked, asks: out.asks, lean: out.lean, chosen: out.chosen });
    speakIn(out.language);
    if (out.plan) Object.assign(now, { plan: out.plan, planned: `${out.plan.work}|${out.plan.language}` });
    // Another kind of work than before: the old answers and the resume are about something else.
    if (out.fresh) { now.work = []; now.apart = true; if (me.resume) me.resume.other = !out.know.now.value.toLowerCase().includes((me.resume.headline || "-").toLowerCase()); }
    planFor(now);
    if (out.work && said()) now.work.push(said());
    if (out.job) now.job = out.job;
    job = fits()[now.job - 1];
    if (out.action === "save" && job) { me.saved[job.id] ??= { at: Date.now() }; keep(); }
    if (!now.after && ["pay", "start"].includes(out.asks)) early(now);
    now.ideas = out.ideas || [];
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
    if (out.action === "apply" && job) { stopCall(); openJob(job); return openApply(job); }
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
const matchBody = (know, text, skip = []) => ({ text: withResume(text), language: me.language, city: "", wants: Object.fromEntries(["want", "place", "years"].map((id) => [id, know[id]?.value || ""])), skip });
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
  const text = [now.after && !now.apart && me.said, ...told].filter(Boolean).join(" ").slice(0, 3900);
  me.know = now.know;
  quick = 0; only = "";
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
  if (!$("callTyped").hidden || !ear.stream) { setCall("typing"); drawIdeas(); $("callTyped").hidden = false; return $("callText").focus(); }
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
  drawIdeas();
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
  return today ? "today" : `on ${at.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
};
function drawJob() {
  const job = current, told = facts().length > 0;
  $("jobLogo").replaceChildren(logo(job));
  $("title").textContent = job.title;
  $("company").textContent = job.company;
  $("facts").replaceChildren(...[...tagsOf(job), !job.closed && job.checked && tag("tick", `Open ${checkedAt(job.checked)}`), isOld(job.posted) && tag("clock", "Up a long time, replies may be slow"),
    job.via && el("a", { className: "tag", href: job.url, target: "_blank", rel: "noopener" }, icon("out"), `From ${job.via}`)].filter(Boolean).map((t) => el("li", {}, t)));
  $("about").textContent = (job.about || "").replace(/^This person\b/, "The person in this job");
  $("apply").hidden = $("site").hidden = Boolean(job.closed);
  for (const id of ["site", "site2"]) Object.assign($(id), { href: job.url, onclick: () => { sentTo = job; } });
  $("apply").className = told || !job.needs?.length ? "main" : "second"; // before we know their work, seeing if they fit comes first
  $("ready1").className = told ? "second wide" : "main wide";
  $("apply").textContent = $("apply2").textContent = me.saved[job.id]?.applied ? "Applied" : "Apply with Hireloud";
  drawSteps();
  keepButton(job, $("save"));
  $("ready1").hidden = job.closed || !job.needs?.length;
  $("ready1").disabled = false;
  $("ready1").textContent = told ? "Practise their questions" : "See if I fit";
  $("ready1").onclick = () => (told ? getReady(job) : startCall());
  $("needsTitle").textContent = job.closed ? "This job has closed" : !job.needs ? "About this job" : told ? matched(job) : "What they want";
  $("needsNote").textContent = job.closed || !job.needs ? "" : !told ? "Tell us about your work to see what you already have." : nextNeed(job) ? "Done one of the others? Tap it." : "You have all of it.";
  $("needs").replaceChildren(...(job.closed ? [el("p", { textContent: `${job.company} has taken it down since we last looked.` })]
    : job.text ? [job.trouble !== "no_key" && el("p", { className: "status", textContent: problem(new Error(job.trouble)) }), el("p", { className: "advert", textContent: job.text })].filter(Boolean)
    : job.failed ? [el("p", { textContent: problem(new Error(job.failed)) })]
    : !job.needs ? [el("p", { className: "note", textContent: `Reading it on ${owns(job.company)} own page.` })]
    : $("needs").hasAttribute("data-ads") && drawn === job.id ? job.needs.map((n) => needRow(job, n)) : [el("div", { className: "tiles" }, ...[...job.needs].sort((a, b) => (b.state === "did") - (a.state === "did")).map((n) => needTile(job, n))), el("p", { className: "status", id: "tileStatus", role: "status" })]));
  const quoted = !job.closed && !job.text && job.needs?.some((n) => n.ad);
  $("adWords").hidden = !quoted;
  if (drawn !== job.id) { drawn = job.id; $("needs").removeAttribute("data-ads"); }
  $("adWords").textContent = $("needs").hasAttribute("data-ads") ? "Show less" : "See my words and the advert's";
  $("adWords").setAttribute("aria-expanded", $("needs").hasAttribute("data-ads"));
  if (wide.matches && me.said && document.body.dataset.tab === "for") drawAsk();
}
let drawn = "";
$("adWords").onclick = () => { $("needs").toggleAttribute("data-ads"); drawJob(); };
// Read at a glance: yellow is yours, the rest is a tap away.
function needTile(job, n) {
  const text = n.short || n.need, name = n.state === "did" ? "tick" : n.state === "no" ? "dash" : "plus", inside = [icon(name), el("span", { textContent: text })];
  if (n.state === "did") return el("div", { className: "have", title: n.need }, ...inside);
  const b = el("button", { type: "button", className: "miss", title: n.need, ariaLabel: `I've done this: ${n.need}`, onclick: () => askNeed(job, n, { status: $("tileStatus"), pressed: b }) }, ...inside);
  return b;
}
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
let sentTo = null;
for (const id of ["site", "site2"]) $(id).append(icon("out"), "Company site");
$("apply").onclick = $("apply2").onclick = () => openApply(current);
/* Hireloud does the whole form: it reads it, writes what it can from their words, and asks for the rest one at a time.
   Employers only take applications on their own page, so pressing send is the one thing left to the person. */
const DETAILS = [
  { key: "name", label: "Full name", ask: "What's your full name?", kind: "name", test: (v) => v.length > 1 },
  { key: "phone", label: "Phone", ask: "What's your phone number?", kind: "tel", test: (v) => v.replace(/\D/g, "").length >= 10 },
  { key: "email", label: "Email", ask: "What's your email?", kind: "email", test: (v) => /^\S+@\S+\.\S+$/.test(v) },
  { key: "city", label: "City", ask: "Which city do you live in?", kind: "address-level2", test: (v) => v.length > 1 },
];
const nameParts = () => { const [first, ...rest] = (me.details.name || "").split(/\s+/); return { first_name: first || "", last_name: rest.join(" "), preferred_name: first || "" }; };
// Every line of the form with what goes in it, in the form's own order.
function answersFor(job) {
  const mine = me.details, form = job.form, parts = nameParts(), byName = { ...parts, email: mine.email, phone: mine.phone };
  if (!form.own) return [...DETAILS.map((d) => ({ label: d.label, answer: mine[d.key] || "", detail: d })), ...form.fields.filter((f) => f.answer).map((f) => ({ label: f.label, answer: f.answer, field: f })), { label: "Resume", file: true }];
  return form.fields.map((f) => f.type === "file" ? (f.required || /resume|cv/i.test(f.label) ? { label: f.label, file: true } : null) : f.name in byName ? { label: f.label, answer: byName[f.name] || "", detail: DETAILS.find((d) => d.key === (/name/.test(f.name) ? "name" : f.name)) }
    : /linkedin/i.test(f.label) && mine.link ? { label: f.label, answer: mine.link }
    : f.only === "consent" ? (f.required ? { label: brief(f.label, 90), yours: true } : null) : f.answer ? { label: f.label, answer: f.answer, field: f } : f.required ? { label: f.label, answer: "", field: f } : null).filter(Boolean);
}
const bar = (part) => { $("applyBar").firstElementChild.style.scale = `${part} 1`; };
async function openApply(job) {
  applying = job;
  $("applyTitle").textContent = `Applying to ${job.company}`;
  $("applyLine").textContent = "Reading their form and writing your answers.";
  $("applyBody").replaceChildren();
  bar(0.06);
  $("applyBox").showModal();
  $("applyTitle").focus();
  const of = [facts().join("|").length, me.language].join(",");
  try {
    if (job.form?.of !== of) {
      const old = job.form, form = await post("form", { id: job.id, title: job.title, company: job.company, facts: facts(), language: me.language });
      for (const f of form.fields) { const had = old?.fields.find((x) => x.name === f.name && x.label === f.label && x.theirs); if (had) Object.assign(f, { answer: had.answer, theirs: true }); }
      job.form = { ...form, of };
      keep();
    }
    if (applying === job) askNextPart(job);
  } catch (error) { if (applying === job) { $("applyLine").textContent = problem(error); $("applyBody").replaceChildren(el("div", { className: "go" }, button("Try again", () => { $("applyBox").close(); openApply(job); }), openTheirs(job, `Open ${owns(job.company)} page`, "second"))); } }
}
let passed = new Set(); // questions they chose to leave for the form itself
function askNextPart(job) {
  const parts = [...DETAILS.filter((d) => !d.test(me.details[d.key] || "")).map((d) => ({ d })), ...job.form.fields.filter((f) => f.type !== "file" && f.only !== "consent" && !f.answer && !(/linkedin/i.test(f.label) && me.details.link) && !passed.has(`${job.id}|${f.id}`) && !/^(first_name|last_name|preferred_name|email|phone)$/.test(f.name) && (f.required || (!job.form.own && f.ask))).map((f) => ({ f }))];
  const all = DETAILS.length + job.form.fields.length;
  bar(Math.max(0.12, 1 - parts.length / all));
  if (!parts.length) return showReady(job);
  askPart(job, parts[0], parts.length);
}
function askPart(job, { d, f }, left, value = "") {
  const text = d ? d.ask : f.ask || f.label, long = f?.type === "long", choice = f?.type === "choice";
  $("applyTitle").textContent = text;
  $("applyLine").textContent = left ? `${left} ${left === 1 ? "thing" : "things"} left to fill in` : "";
  const status = el("p", { className: "status", role: "status" });
  const save = (answer) => {
    if (d) { if (!d.test(answer)) return void (status.textContent = { phone: "That needs 10 digits.", email: "That doesn't look like an email." }[d.key] || "Please fill this in."); me.details[d.key] = answer; }
    else Object.assign(f, { answer, theirs: true });
    keep();
    stopDictating();
    askNextPart(job);
  };
  const skip = f && button("I'll fill this in there", () => { stopDictating(); passed.add(`${job.id}|${f.id}`); askNextPart(job); }, "link");
  if (choice) return void $("applyBody").replaceChildren(f.ask && f.ask !== f.label ? el("p", { className: "note", textContent: f.label }) : "", el("div", { className: "options" }, ...f.options.map((o) => button(o, () => save(o), "second"))), status, skip);
  const input = el(long ? "textarea" : "input", { value, ...(long ? { rows: 4 } : { type: d && d.key !== "name" && d.key !== "city" ? d.kind : "text", autocomplete: d?.kind || "off" }), ariaLabel: text });
  const mic = (!d || ["name", "city"].includes(d.key)) && button("Say it", () => dictate(input, mic, status), "second", "mic");
  const form = el("form", { onsubmit: (e) => { e.preventDefault(); const v = input.value.trim(); v ? save(v) : input.focus(); } }, f?.ask && f.ask !== f.label && me.language !== "en-IN" ? el("p", { className: "note", textContent: f.label }) : "", input, status, el("div", { className: "go" }, el("button", { className: "main", textContent: "Next" }), mic || ""), skip || "");
  $("applyBody").replaceChildren(form);
  input.focus();
}
// Speaking instead of typing. It lands in the box, in English when the form needs it, so they can check it first.
let dictating = null;
function stopDictating() { if (dictating) { dictating = null; ear.close(); } }
async function dictate(input, node, status) {
  if (dictating) return void (dictating.done = true);
  const mine = dictating = { done: false, waits: [], said: [] };
  status.textContent = "";
  label(node, "stop", "Listening. Tap when done");
  try {
    await ear.open((piece) => mine.waits.push(post("hear", { ...piece, language: me.language, english: true }).then(({ text }) => { if (text) mine.said.push(text); })));
    ear.listen();
    while (dictating === mine && !mine.done && !(ear.spoken && ear.quiet >= 1800)) await wait(100);
    if (dictating !== mine) return;
    label(node, "mic", "Writing it down");
    await ear.flush();
    ear.close();
    await Promise.all(mine.waits);
    if (dictating !== mine) return;
    const text = mine.said.join(" ").trim();
    if (text) { input.value = [input.value.trim(), text].filter(Boolean).join(" "); input.focus(); } else status.textContent = ERRORS.not_heard;
  } catch (error) { status.textContent = problem(error); ear.close(); }
  if (dictating === mine) dictating = null;
  label(node, "mic", "Say it");
}
const openTheirs = (job, text, className = "main") => el("a", { className, href: job.url, target: "_blank", rel: "noopener", onclick: (event) => { sentTo = job; beside(job, event); } }, icon("out"), text);
// On a laptop their page opens next to Hireloud, so the answers stay in sight.
function beside(job, event) {
  if (!wide.matches || screen.availWidth < 1100) return;
  const width = Math.round(screen.availWidth / 2), left = (screen.availLeft || 0) + screen.availWidth - width;
  event.preventDefault();
  window.open(job.url, "_blank", `popup,noopener,width=${width},height=${screen.availHeight},left=${left},top=${screen.availTop || 0}`);
  $("applyBox").toggleAttribute("data-beside", true);
}
function answerItem(x, status, done) {
  if (x.file) return el("li", { className: "todo" }, icon("doc"), el("span", {}, el("small", { textContent: x.label }), el("b", { textContent: "Attach your resume there" })));
  if (x.yours || !x.answer) return el("li", { className: "todo" }, icon("dash"), el("span", {}, el("small", { textContent: brief(x.label, 80) }), el("b", { textContent: x.yours ? "Read and tick this there yourself" : "Fill this in there" })));
  const b = el("button", { type: "button", className: "copy", onclick: async () => { try { await copyText(x.answer); b.dataset.copied = ""; b.lastElementChild.replaceWith(icon("tick")); status.textContent = `${x.label} copied`; done?.(b.parentElement); } catch { getSelection().selectAllChildren(b.querySelector("b")); } } }, el("span", {}, el("small", { textContent: brief(x.label, 80) }), el("b", { textContent: x.answer })), icon("copy"));
  return el("li", {}, b);
}
function showReady(job) {
  const list = answersFor(job), here = inside(job), status = el("p", { className: "hide", role: "status" });
  bar(1);
  $("applyTitle").textContent = "Your application is ready";
  $("applyLine").textContent = here ? "Check your answers. The next step is their form, right here in Hireloud." : `${job.via || job.company} doesn't allow its form inside other apps, so it opens ${wide.matches ? "next to this" : "in a new tab"}. Tap an answer to copy it, then paste it there.`;
  const next = here ? button("Go to the form", () => openSend(job)) : openTheirs(job, `Open ${owns(job.via || job.company)} page`);
  $("applyBody").replaceChildren(el("div", { className: "go" }, next), el("ol", { className: "sheet" }, ...list.map((x) => {
    const li = answerItem(x, status);
    if (x.answer && (x.detail || x.field)) { const change = button("Edit", () => askPart(job, x.detail ? { d: x.detail } : { f: x.field }, 0, x.detail ? me.details[x.detail.key] : x.answer), "link"); change.ariaLabel = `Edit ${x.label}`; li.append(change); }
    return li;
  })), status);
}
// The employer's own form, inside Hireloud. What's typed there goes straight to them: this page can't read it.
function openSend(job) {
  sentTo = job;
  const frame = el("iframe", { src: inside(job), title: `${owns(job.company)} application form` }), wait = el("p", { className: "note", textContent: `Opening ${owns(job.company)} form` });
  frame.onload = () => wait.remove();
  $("sendTitle").textContent = `Apply to ${job.company}`;
  $("sendLine").textContent = "Their own form. Press send when you're done.";
  $("sendOut").href = job.url;
  $("sendList").replaceChildren(...answersFor(job).map((x) => answerItem(x, $("sendStatus"), (li) => li.nextElementSibling?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "nearest", inline: "start" }))));
  $("sendFrame").replaceChildren(wait, frame);
  handing = true;
  $("applyBox").close();
  $("sendBox").showModal();
  $("sendList").scrollTo(0, 0);
}
let handing = false; // moving on to the form isn't the same as closing it
$("sendOut").append(icon("out")); $("sendOut").ariaLabel = "Open this form in a new tab"; $("sendOut").title = "Open in a new tab";
$("sendClose").append(icon("close")); $("sendClose").ariaLabel = "Close";
$("sendClose").onclick = () => $("sendBox").close();
$("sendBox").onclose = () => { $("sendFrame").replaceChildren(); if (sentTo && !me.saved[sentTo.id]?.applied) askApplied(); };
let applying = null;
$("applyClose").replaceChildren(icon("close"));
$("applyClose").ariaLabel = "Close";
$("applyClose").onclick = () => $("applyBox").close();
$("applyBox").onclose = () => { applying = null; stopDictating(); $("applyBox").removeAttribute("data-beside"); if (handing) return void (handing = false); if (sentTo && !me.saved[sentTo.id]?.applied) setTimeout(() => sentTo && !$("applyBox").open && askApplied(), 200); };
const copyText = (text) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard")));
$("noteAgain").onclick = () => { const job = sentTo; $("applied").close("no"); openApply(job); };
document.addEventListener("visibilitychange", () => {
  // While the answers are open they're still copying, so it waits until they close them.
  if (document.hidden || !sentTo || $("applyBox").open || $("sendBox").open || me.saved[sentTo.id]?.applied) return;
  askApplied();
});
function askApplied() {
  $("appliedTitle").textContent = `Did you apply to ${sentTo.company}?`;
  $("applied").returnValue = "";
  $("noteAgain").hidden = !sentTo.form;
  $("applied").showModal();
}
$("applied").onclose = () => {
  if (!sentTo) return;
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
async function talkAbout({ question, hint, button: text, onDone, audio, job, asker, cannot, stuck, first = false, type = false, text: typed = "" }) {
  const mine = ++round, back = view === "talk" ? talk.from : view;
  talk = { said: [], writing: Promise.resolve(), onDone, text, language: me.language, from: back, cannot, stuck };
  $("asker").replaceChildren(...(job ? [logo(job.company), el("span", { textContent: asker || `${job.company} wants to know` })] : []));
  $("question").textContent = question;
  $("help").hidden = $("credit").hidden = $("won").hidden = $("typed").hidden = true;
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
  const sound = await audio;
  if (mine !== round) return;
  if (sound && $("talk").dataset.mode === "asking") { readVoice(sound); await play(sound); }
  if (mine === round && ["waiting", "asking"].includes($("talk").dataset.mode)) hearAnswer();
}
function drawActs() {
  const on = !$("typed").hidden;
  $("acts").replaceChildren(button(talk.text || "I'm done, check my answer", finish), el("div", { className: "two" },
    button(on ? "Talk instead" : "Type instead", () => { typing(!on); if (on) hearAnswer(); }, ""), talk.stuck ? button("I don't know", talk.stuck, "") : talk.cannot && button("I haven't", talk.cannot, "")));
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
  const mine = round, turn = talk, since = Date.now();
  // A short pause is thinking time. Only a long one ends the answer.
  while (mine === round && turn === talk && !ear.muted) {
    if (ear.spoken && ear.quiet >= 3500) return finish();
    if (turn.stuck && !ear.spoken && !turn.said.length && Date.now() - since > 15000) return turn.stuck(); // nothing at all usually means they are stuck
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
/* ---------- Practising: a way to answer when they don't know, and a whole interview ---------- */

const coach = (what, more) => post("ask", { coach: what, language: me.language, facts: facts(), ...more });
// Reading the example out loud is good practice, but it isn't something they have done, so it is never kept as their words.
const parrot = (said, example) => { const words = (t) => bare(t).split(" ").filter((w) => w.length > 3), had = new Set(words(example || "")), mine = words(said); return had.size > 0 && mine.length > 0 && mine.filter((w) => had.has(w)).length / mine.length >= 0.6; };
function card(...parts) {
  ear.close();
  $("credit").hidden = $("answer").hidden = $("typed").hidden = $("won").hidden = true;
  $("help").replaceChildren(...parts.filter(Boolean));
  $("help").hidden = false;
  setMode("help");
  $("help").scrollTop = 0;
}
const acts = (main, ...rest) => { $("acts").replaceChildren(main, ...(rest.length ? [el("div", { className: "two" }, ...rest)] : [])); main.focus({ preventScroll: true }); };
async function readCard(text) {
  const mine = round;
  const out = await post("say", { text, language: me.language }).catch(() => null);
  if (out?.audio && mine === round && $("talk").dataset.mode === "help") { readVoice(out.audio); play(out.audio); }
}
// One question of a practice. `q` has the question, a hint and the job; what comes after depends on where it was asked.
function practiseQ(q, { quiet = false } = {}) {
  hush();
  talkAbout({ question: q.ask, hint: q.hint && `Hint: ${q.hint}`, job: q.job, asker: q.asker, button: "I'm done", audio: quiet ? null : post("say", { text: q.ask, language: me.language }).then((o) => o.audio, () => null),
    stuck: () => answered(q, ""), onDone: (text) => answered(q, text) });
}
async function answered(q, text) {
  hush();
  const mine = ++round;
  ear.muted = true;
  setMode("thinking");
  for (const b of $("acts").querySelectorAll("button")) b.disabled = true;
  try {
    const out = await coach("reply", { question: q.ask, title: q.job.title, text });
    if (mine !== round || view !== "talk") return;
    if (out.stuck) return stuckCard(q, out);
    q.said = text;
    const own = !parrot(text, q.example);
    if (own && !q.loose) { me.answers = [...me.answers, text].slice(-17); keep(); }
    q.done(out, own);
  } catch (error) {
    if (mine !== round || view !== "talk") return;
    $("talkStatus").textContent = problem(error);
    talk.said = [];
    drawActs();
    hearAnswer();
  }
}
function stuckCard(q, { calm, points, example }) {
  q.example = example;
  card(el("p", { className: "calm", textContent: calm }), el("ol", { className: "points" }, ...points.map((p, i) => el("li", {}, el("b", { textContent: i + 1 }), el("span", { textContent: p })))),
    example && el("div", { className: "example" }, el("small", { textContent: "An example. Change it to what's true for you." }), el("p", { textContent: example })));
  acts(button("Try it now", () => practiseQ(q, { quiet: true }), "main", "mic"), button("Another question", (e) => another(q, e.currentTarget), ""), q.haven ? button("I haven't done this", q.haven, "") : button("Skip", q.skip, ""));
  readCard([calm, example].filter(Boolean).join(" "));
}
async function another(q, pressed) {
  hush();
  pressed.disabled = true;
  const mine = round;
  try {
    const { questions } = await coach("questions", { count: 1, title: q.job.title, needs: [q.need || q.ask], avoid: [...asked5, q.ask] });
    if (mine !== round || view !== "talk") return;
    Object.assign(q, { ask: questions[0].ask, hint: questions[0].hint, example: "" });
    asked5.push(q.ask);
    q.changed?.();
    practiseQ(q);
  } catch (error) { $("talkStatus").textContent = problem(error); pressed.disabled = false; }
}
const asked5 = []; // questions already used, so a new round has new ones
async function interview(job, pressed) {
  hush();
  pressed.disabled = true;
  const words = [...pressed.childNodes];
  pressed.textContent = "Getting your questions";
  const from = view, mine = round;
  try {
    const { questions } = await coach("questions", { title: job.title, needs: job.needs, avoid: [...asked5, ...Object.values(job.ready?.asked || {}).map((q) => q.ask)] });
    if (view !== from || mine !== round || job !== current) return;
    asked5.push(...questions.map((q) => q.ask));
    const tried = new Set();
    const at = (i) => {
      if (i >= questions.length) return over();
      const last = i === questions.length - 1, next = () => at(i + 1);
      const q = { ...questions[i], job, asker: `Question ${i + 1} of ${questions.length}`, skip: next, done: (out, own) => {
        tried.add(i);
        card(el("div", { className: "mine" }, el("small", { textContent: "You said" }), el("p", {}, el("mark", { textContent: tidy(brief(q.said, 260)) }))),
          (out.good || out.add || !own) && el("ul", { className: "notes" }, out.good && el("li", {}, icon("tick"), out.good), out.add && el("li", {}, icon("plus"), out.add), !own && el("li", {}, icon("bulb"), "That was close to the example. Try it again with something you've done.")),
          out.fuller && own && el("div", { className: "example" }, el("small", { textContent: "A fuller answer, from your own words" }), el("p", { textContent: out.fuller })));
        acts(button(last ? "Finish" : "Next question", next, "main", last ? "tick" : "next"), button("Try again", () => practiseQ(q, { quiet: true }), ""));
      } };
      practiseQ(q);
    };
    const over = () => {
      hush(); round++;
      card(el("p", { className: "calm", textContent: tried.size ? `You answered ${tried.size} of ${questions.length} questions` : "That's how an interview goes" }), el("p", { className: "after", textContent: "Each round has new questions. The more you say out loud, the easier the real one gets." }));
      $("asker").replaceChildren(logo(job.company), el("span", { textContent: "Interview practice" }));
      $("question").textContent = "";
      acts(button("Practise 5 new questions", (e) => interview(job, e.currentTarget), "main", "mic"), button("Back to the interview page", () => { endTalk(); render("ready", false); }, ""));
    };
    at(0);
  } catch (error) { (view === "talk" ? $("talkStatus") : $("readyStatus")).textContent = problem(error); }
  pressed.disabled = false;
  pressed.replaceChildren(...words);
}
$("mock").append(icon("mic"), "Start a practice interview");
$("mock").onclick = () => interview(current, $("mock"));

function endTalk() { round++; busy = false; hush(); ear.close(); }
const leaveTalk = () => { endTalk(); render(talk.from, false); };
$("leave").onclick = leaveTalk;

async function askNeed(job, need, { status, pressed, then } = {}) {
  if (pressed) pressed.disabled = true;
  if (status) status.textContent = "";
  try {
    const ready = need.q?.language === me.language ? need.q : null;
    const { question, hints = [], audio } = ready ? { ...ready, ...(await post("say", { text: ready.question, language: me.language }).catch(() => ({}))) } : await post("ask", { need: need.need, ad: need.ad, title: job.title, facts: facts(), language: me.language });
    if ((view === "job" || view === "ready") && job !== current) return; // they've moved on
    const heard = { asked: question, all: [], follow: false };
    // They may have done it without having the words for it, so they see how someone else would say it before they decide.
    const help = { ask: question, job, need: need.need, haven: () => { endTalk(); settle(job, need, { result: "no" }); then?.(); }, loose: true, done: (out, own) => { heard.asked = help.ask; own ? judge(job, need, heard, help.said) : heard.run(help.ask); } };
    const lost = () => answered(help, "");
    heard.run = (q, sound, credit) => {
      talkAbout({ question: q, hint: hints.length && !credit ? `For example: ${hints.join(", ")}` : "", audio: sound, job, onDone: (text) => judge(job, need, heard, text), stuck: () => lost(), cannot: () => { endTalk(); settle(job, need, { result: "no" }); then?.(); } });
      heard.then = then;
      if (credit) { $("credit").hidden = false; $("credit").querySelector("s").textContent = credit; }
    };
    heard.lost = lost;
    heard.run(question, audio);
  } catch (error) { if (status) status.textContent = problem(error); }
  if (pressed) pressed.disabled = false;
}
const IDK = /^\W*((sorry|um+|uh+|hmm+|well)\W+)*(i (really )?(don.?t|do not) know|no idea|not sure|i.?m not sure|i can.?t (think|say)|idk|पता नहीं|मुझे नहीं पता|मालूम नहीं|தெரியல\S*|தெரியாது|எனக்கு தெரியல\S*|తెలియదు|ಗೊತ್ತಿಲ್ಲ|അറിയില്ല|জানি না|माहित नाही|ખબર નથી|ਪਤਾ ਨਹੀਂ|ଜାଣିନି)[^a-z]{0,40}$/iu;
async function judge(job, need, heard, text) {
  const mine = round;
  if (IDK.test(text)) return heard.lost();
  heard.all.push(text);
  const others = otherNeeds(job);
  try {
    const out = await post("answer", { need: need.need, question: heard.asked, text: heard.all.join(" "), language: me.language, last: heard.follow, others });
    if (mine !== round) return;
    if (out.question) { heard.follow = true; return void heard.run(out.question, out.audio, out.credit); }
    me.answers = [...me.answers, heard.all.join(" ")].slice(-17);
    settle(job, need, out);
    heard.then?.();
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
  $("ready1").textContent = "Practise";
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
// One question from the list, asked out loud. A real answer is added to what they've told us.
async function tellMore(job, need, pressed, fresh = false) {
  pressed.disabled = true;
  try {
    const kept = job.ready.asked[need.id];
    if (fresh) {
      const { questions } = await post("ask", { coach: "questions", count: 1, language: "en-IN", title: job.title, needs: [need.need], facts: facts(), avoid: [...asked5, kept.ask] });
      if (view !== "ready" || job !== current) return;
      asked5.push(kept.ask, questions[0].ask);
      newAsk(job, need, questions[0]);
    }
    const now = job.ready.asked[need.id], text = me.language === "en-IN" ? now.ask : (await post("say", { text: now.ask, english: true, language: me.language })).text;
    if (view !== "ready" || job !== current) return;
    const back = () => { endTalk(); render("ready", false); };
    const q = { ask: text, hint: now.hint, job, need: need.need, skip: back, changed: () => newAsk(job, need, q), done: (out, own) => {
      if (own) job.told = { ...job.told, [need.id]: q.said };
      keep();
      if (own) return back();
      card(el("p", { className: "calm", textContent: "You said it out loud. That's the hard part." }), el("p", { className: "after", textContent: "That was the example, so it isn't kept as your answer. Now try it with something you've really done." }));
      acts(button("Try with my own words", () => practiseQ(q, { quiet: true }), "main", "mic"), button("Another question", (e) => another(q, e.currentTarget), ""), button("Back", back, ""));
    } };
    practiseQ(q);
  } catch (error) { $("readyStatus").textContent = problem(error); }
  finally { pressed.disabled = false; }
}
// A new question takes the old one's place, and waits for its own answer.
function newAsk(job, need, { ask, hint }) {
  job.ready.asked[need.id] = { ask, hint, tell: "one real example" };
  if (job.told) delete job.told[need.id];
  if (job.ready.answers) delete job.ready.answers[need.id];
  job.ready.of = madeFrom(job);
  keep();
}
function drawReady(job) {
  const { pitch, english, unsure } = job.ready;
  resetScript();
  $("readyLogo").replaceChildren(logo(job));
  $("readyFor").textContent = `${job.title}, ${job.company}`;
  drawPitch(pitch);
  $("englishBox").hidden = !english;
  $("english").textContent = english;
  $("flag").hidden = !unsure;
  $("flag").textContent = "Read this once before you use it. Some of it may go further than what you said.";
  drawAsked(job);
  if (job.ready.of !== madeFrom(job)) freshen(job);
}
// One question at a time: try it first, with a hint if they want one. The full answer comes after, so it's practice and not reading.
const opened = new Set();
function drawAsked(job) {
  const { asked, questions = {}, answers = {} } = job.ready, needs = [...job.needs].sort((a, b) => (b.state === "did") - (a.state === "did"));
  const tried = needs.filter((n) => job.told?.[n.id]).length;
  $("askedNote").textContent = tried ? `${tried} of ${needs.length} answered` : "Or take them one by one. Answer first, then see a full answer made from your own words.";
  $("can").replaceChildren(...needs.map((n) => {
    const q = asked?.[n.id], told = job.told?.[n.id], say = answers[n.id], key = `${job.id}|${n.id}`, shown = say && (told || opened.has(key));
    const hint = q?.hint && el("p", { className: "hint", hidden: true }, icon("bulb"), q.hint);
    const show = hint && button("Hint", () => { hint.hidden = !hint.hidden; show.setAttribute("aria-expanded", !hint.hidden); }, "second small", "bulb");
    show && show.setAttribute("aria-expanded", "false");
    const answer = button(told ? "Answer again" : "Answer", () => tellMore(job, n, answer), told ? "second small" : "main small", "mic");
    const full = el("p", { className: "say", textContent: say || "" });
    const item = el("li", {}, el("p", { className: "ask", textContent: q?.ask || questions[n.id] || n.need }), hint || null,
      told && el("div", { className: "mine" }, el("small", { textContent: "You said" }), el("p", {}, el("mark", { textContent: tidy(brief(told, 260)) }))),
      shown && el("div", { className: "full" }, el("small", { textContent: "A full answer" }), full),
      told && !say && el("p", { className: "note", textContent: updating === job ? "Writing a full answer from what you said." : `Say a little more: ${q?.tell || "one real example"}.` }),
      el("div", { className: "do" }, q && answer, show || null, shown && hearButton(() => [full], "second small"), say && !shown && button("Show a full answer", () => { opened.add(key); drawAsked(job); }, "link"), told && button("New question", (e) => tellMore(job, n, e.currentTarget, true), "link")));
    item.toggleAttribute("data-done", Boolean(told));
    return item;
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
if (ask.has("city") && [...$("city").options].some((o) => o.value === ask.get("city"))) $("city").value = ask.get("city");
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
