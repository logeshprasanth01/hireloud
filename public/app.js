import { ago, count, isOld, nextNeed, proofs } from "./proof.js";
import { ear, hush, play } from "./ear.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter((k) => k != null && k !== false));
  return node;
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const PATHS = {
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", go: "M12 20V5M5.500 11.500 12 5l6.500 6.500", back: "M15 5l-7 7 7 7", close: "M6 6l12 12M18 6L6 18",
  keep: "M6.500 4h11v16.500L12 16.300 6.500 20.500z", jobs: "M4 8h16v11H4zM9 8V5h6v3", proof: "M4 5h16v11h-9l-5 4v-4H4z", tick: "M4.500 12.500l5 5L19.500 7", box: "M5 5h14v14H5z", dash: "M6 12h12",
  voice: "M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12", sent: "M4 12l16-8-5 16-3.500-6.500z",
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
  no_advert: "This advert couldn't be read here. Open it on the employer's page.", too_little: "Answer one question first, so there is something to work with.",
};
const problem = (error) => ERRORS[error.message] || "That didn't go through. Check your connection and try again.";
async function post(path, body) {
  const response = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "server");
  return data;
}

/* ---------- What we know, kept on this phone ---------- */

const KEY = "hireloud-1";
const NEW = { language: "en-IN", said: "", answers: [], jobs: {}, fit: [], weak: false, saved: {} };
let me = structuredClone(NEW);
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* a new visitor */ }
for (const job of Object.values(me.jobs)) delete job.busy;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* still works until the page closes */ } };
const facts = () => [me.said, ...me.answers].filter(Boolean);
const known = (job) => (me.jobs[job.id] ??= { ...job });
const fits = () => me.fit.map((id) => me.jobs[id]).filter((j) => j && !j.closed);
const place = (job) => [job.remote ? `${job.city}, remote` : job.city, ago(job.posted).toLowerCase()].filter(Boolean).join(", ");

/* ---------- Moving around ---------- */

let view = "list", current = null, listAt = 0;
const wide = matchMedia("(min-width:900px)");
function show(next, { step = true, name } = {}) {
  const last = view;
  if (last === "list" && next !== "list") listAt = scrollY;
  view = next;
  // The phone's own back button always goes back one screen. Talking isn't a place to go back to.
  if (step && next !== "talk" && next !== history.state?.view) next === "list" ? history.replaceState({ view: "list" }, "") : history.pushState({ view: next, id: current?.id }, "");
  const paint = () => {
    document.body.dataset.view = next;
    for (const id of ["job", "ready", "talk"]) $(id).hidden = id !== next;
    $("blank").hidden = next !== "list";
    document.querySelector("[name=theme-color]").content = ["list", "talk"].includes(next) ? "#2c0b1e" : "#ffffff";
    if (!wide.matches) scrollTo(0, next === "list" ? listAt : 0);
    else $("pane").scrollTop = 0;
  };
  const move = document.startViewTransition && !wide.matches && !matchMedia("(prefers-reduced-motion:reduce)").matches && (next === "talk" || last === "talk") && last !== next;
  if (move) document.startViewTransition(paint).ready.catch(() => {});
  else paint();
  if (next === "job" || next === "ready") $(next).querySelector("h2").focus({ preventScroll: true });
}
history.replaceState({ view: "list" }, "");
addEventListener("popstate", ({ state }) => {
  if (view === "talk") { // back only closes the question
    const { from } = talk;
    endTalk();
    if (from !== "list") history.pushState({ view: from, id: current?.id }, "");
    return render(from);
  }
  const job = me.jobs[state?.id];
  if (job) current = job;
  render(job ? state.view : "list", false);
});
function render(next, step = true) {
  if (next === "job") drawJob();
  if (next === "ready" && !current?.ready) next = "job";
  if (next === "list") drawTab();
  show(next, { step });
}
const goBack = () => (history.state?.view === "list" ? render("list") : history.back());

for (const [id, name] of [["jobBack", "back"], ["readyBack", "back"], ["leave", "close"]]) $(id).append(icon(name));
$("jobBack").onclick = $("readyBack").onclick = () => { hush(); goBack(); };

const TABS = { jobs: ["Jobs", "jobs"], proof: ["My proof", "proof"], saved: ["Saved", "keep"] };
function drawTab() {
  const tab = document.body.dataset.tab;
  for (const button of $("tabs").children) {
    const [text, name] = TABS[button.dataset.tab];
    const many = button.dataset.tab === "proof" ? proofs(Object.values(me.jobs)).length : button.dataset.tab === "saved" ? Object.keys(me.saved).length : 0;
    button.replaceChildren(icon(name), text, ...(many ? [el("span", { className: "n", textContent: many })] : []));
    button.toggleAttribute("aria-current", button.dataset.tab === tab);
    if (button.dataset.tab === tab) button.setAttribute("aria-current", "page");
  }
  for (const id of ["jobs", "proof", "saved"]) $(`${id}Tab`).hidden = id !== tab;
  ({ jobs: drawFit, proof: drawProof, saved: drawSaved })[tab]();
}
for (const button of $("tabs").children) button.onclick = () => { document.body.dataset.tab = button.dataset.tab; listAt = 0; drawTab(); scrollTo(0, 0); $("side").scrollTop = 0; };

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
  if (!job.needs) return el("span", { className: "strokes" }, ...[0, 1, 2, 3, 4].map(() => el("i")), el("span", { textContent: "Reading the advert" }));
  return el("span", { className: "strokes" }, ...job.needs.map((n) => el("i", { className: n.state === "did" ? "on" : "" })), el("span", { textContent: `You've done ${count(job)} of ${job.needs.length}` }));
}
function row(job, matched, extra) {
  const best = matched && job.needs?.filter((n) => n.state === "did").sort((a, b) => b.proof.length - a.proof.length)[0];
  const item = el("li", {}, el("button", { type: "button", className: "row", onclick: () => openJob(job) },
    logo(job.company), el("span", { className: "title", textContent: job.title }), el("span", { textContent: job.company }), el("span", { className: "place", textContent: place(job) }),
    best && el("span", { className: "why" }, el("mark", { textContent: best.proof })), matched && strokes(job), extra), keepButton(job));
  item.toggleAttribute("data-on", view !== "list" && current?.id === job.id);
  item.dataset.id = job.id;
  return item;
}
const button = (text, onclick, className = "main", name) => el("button", { type: "button", className, onclick }, name && icon(name), text);

/* ---------- Jobs ---------- */

let from = 0;
async function browse(reset = true) {
  if (reset) { from = 0; $("allList").replaceChildren(...[1, 2, 3, 4, 5].map(() => el("li", { className: "wait" }, el("div", { className: "row" }, el("span", { className: "tile" }), el("span", { className: "title", textContent: "Finding open jobs" }), el("span", { className: "place", textContent: "One moment" }))))); }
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
    $("allList").append(...page.jobs.map((job) => row(me.jobs[job.id] ?? job, false)));
    from += page.jobs.length;
    $("more").hidden = from >= page.total;
    $("allNote").textContent = page.total ? `Read from ${page.employers} employers' own career pages. You always apply with them directly.` : "Nothing open here today. Try another place or kind of work.";
  } catch (error) {
    if (reset) $("allList").replaceChildren();
    $("allNote").textContent = problem(error);
    $("more").hidden = false;
  }
}
const fill = (id, names) => { if ($(id).length === 1) $(id).append(...names.map((n) => el("option", { value: n, textContent: n }))); };
$("city").onchange = $("field").onchange = $("level").onchange = () => browse();
$("more").onclick = () => browse(from === 0);

const skipped = new Set();
function drawFit() {
  const jobs = fits();
  document.body.toggleAttribute("data-said", Boolean(me.said));
  $("fit").hidden = !me.said;
  if (!me.said) return;
  if (searching) {
    $("fitTitle").textContent = "Finding your jobs";
    $("fitNote").textContent = "Reading what employers are asking for.";
    return void $("fitList").replaceChildren();
  }
  $("fitTitle").textContent = jobs.length ? `${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} for you` : "No match yet";
  $("fitNote").textContent = !jobs.length ? "Say a little more about the work you've done, or look through the open jobs below." : me.weak ? "The closest we found. They may be a stretch." : "Yellow is what you've already done, in your own words.";
  const items = jobs.map((job) => row(job, true));
  const asking = jobs.flatMap((job) => (job.needs || []).filter((n) => n.state === "open" && !skipped.has(`${job.id}|${n.id}`)).map((need) => ({ job, need })))[0];
  if (asking) items.splice(1, 0, askCard(asking));
  $("fitList").replaceChildren(...items);
}
function askCard({ job, need }) {
  const status = el("p", { className: "status", role: "status" });
  const yes = button("I've done this", () => askNeed(job, need, { status, pressed: yes }), "yes", "mic");
  return el("li", { className: "askcard" }, el("p", { className: "from" }, logo(job.company), `${job.company} wants someone who can`), el("h3", { textContent: need.need }),
    el("div", { className: "do" }, yes, button("I haven't", () => { settle(job, need, { result: "no" }); }, "no"), button("Skip", () => { skipped.add(`${job.id}|${need.id}`); drawFit(); }, "no")), status);
}

// Two adverts at a time, top of the list first.
let reading = false;
async function readAdverts() {
  if (reading) return;
  reading = true;
  const waiting = () => fits().find((j) => !j.needs && !j.failed && !j.trouble && !j.busy);
  const worker = async () => { for (let job; (job = waiting()); ) await readAdvert(job); };
  await Promise.all([worker(), worker()]);
  reading = false;
  // A title can promise one job and the advert describe another, so the closest adverts go first.
  me.fit = me.fit.map((id, i) => ({ id, i, n: me.jobs[id]?.needs ? count(me.jobs[id]) / me.jobs[id].needs.length : 0 })).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.id);
  keep();
  drawTab();
}
async function readAdvert(job) {
  job.busy = true;
  delete job.failed;
  delete job.trouble;
  try { Object.assign(job, await post("job", { id: job.id, facts: facts(), language: me.language })); }
  catch (error) { job.failed = error.message; }
  delete job.busy;
  keep();
  drawTab();
  if (view === "job" && job === current) drawJob();
}

/* ---------- Saying what you've done ---------- */

const EXAMPLE = "I've answered customer calls at a bank for two years. I calm people down and fix billing problems.";
$("text").value = me.said;
$("language").append(...Object.entries(LANGUAGES).map(([value, textContent]) => el("option", { value, textContent })));
$("language").value = me.language;
$("language").onchange = () => { me.language = $("language").value; keep(); };
function drawSend() {
  const typed = $("text").value.trim() && $("text").value.trim() !== me.said;
  $("send").replaceChildren(icon(typed ? "go" : "mic"));
  $("send").setAttribute("aria-label", typed ? "Find jobs" : "Say it out loud");
  return typed;
}
$("text").oninput = drawSend;
$("text").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("composer").requestSubmit(); } };
$("composer").onsubmit = (e) => { e.preventDefault(); $("text").blur(); drawSend() ? search($("text").value.trim()) : tellMe(); };
$("clear").onclick = () => { me.said = ""; me.fit = []; $("text").value = ""; keep(); drawSend(); drawTab(); $("text").focus(); };
const tellMe = () => talkAbout({ question: "What work have you done, and what do you want next?", hint: `Try: “${EXAMPLE}”`, button: "Find jobs", onDone: (text) => search(text) });

let searching = false;
async function search(text) {
  if (searching) return;
  if (text.length < 6) return void ($("composerStatus").textContent = ERRORS.not_heard);
  const before = { said: me.said, fit: me.fit }, stay = view === "talk" && talk.from === "job" ? current : null;
  if (view === "talk") endTalk();
  searching = true;
  $("composerStatus").textContent = "";
  me.said = $("text").value = text;
  drawSend();
  document.body.dataset.tab = "jobs";
  listAt = 0;
  render(stay ? "job" : "list");
  if (stay) readAdvert(stay);
  try {
    const out = await post("match", { text, language: me.language, city: $("city").value });
    for (const job of out.jobs) if (job.id !== stay?.id) me.jobs[job.id] = { ...job }; // read again, now that we know more
    Object.assign(me, { fit: out.jobs.map((j) => j.id), weak: out.weak });
  } catch (error) {
    Object.assign(me, before); // their words stay in the box, ready to send again
    $("composerStatus").textContent = problem(error);
  }
  searching = false;
  keep();
  drawTab();
  drawSend();
  readAdverts();
}

/* ---------- One job ---------- */

function openJob(job) {
  current = known(job);
  $("jobStatus").textContent = "";
  drawJob();
  show("job");
  for (const item of document.querySelectorAll(".rows>li")) item.toggleAttribute("data-on", item.dataset.id === job.id);
  if (!current.needs && !current.busy) readAdvert(current).catch(() => {});
}
function drawJob() {
  const job = current, told = facts().length > 0;
  $("jobLogo").replaceChildren(logo(job.company));
  $("title").textContent = job.title;
  $("company").textContent = job.company;
  $("facts").textContent = [`${job.city}${job.remote ? ", remote" : ""}.`, job.posted && `Posted ${ago(job.posted).toLowerCase()}.`,
    job.closed ? "" : job.checked && `Still open at ${new Date(job.checked).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.`, isOld(job.posted) && "It has been up a long time, so replies may be slow."].filter(Boolean).join(" ");
  $("about").textContent = job.about || "";
  $("apply").href = $("apply2").href = job.url;
  $("apply").hidden = Boolean(job.closed);
  $("apply").textContent = me.saved[job.id]?.applied ? "Applied. Open again" : "Apply";
  keepButton(job, $("save"));
  $("ready1").hidden = job.closed || !job.needs?.length;
  $("ready1").disabled = false;
  $("ready1").textContent = told ? "Get ready" : "See if I fit";
  $("ready1").onclick = () => (told ? getReady(job) : tellMe());
  $("needsTitle").textContent = job.closed ? "This job has closed" : !job.needs ? "The advert" : told ? "What they want, and what you've done" : "What they want";
  $("needs").replaceChildren(...(job.closed ? [el("p", { textContent: `${job.company} has taken it down since we last looked.` })]
    : job.text ? [job.trouble !== "no_key" && el("p", { className: "status", textContent: problem(new Error(job.trouble)) }), el("p", { className: "advert", textContent: job.text })].filter(Boolean)
    : job.failed ? [el("p", { textContent: problem(new Error(job.failed)) })]
    : !job.needs ? [el("p", { className: "note", textContent: `Reading it on ${job.company}'s own page.` })]
    : job.needs.map((n) => needRow(job, n))));
}
function needRow(job, n) {
  const status = el("p", { className: "status", role: "status" });
  const say = n.state !== "did" && button(n.state === "no" ? "I have, actually" : "I've done this", () => askNeed(job, n, { status, pressed: say }), "say", "mic");
  return el("div", { className: `need ${n.state === "did" ? "" : n.state === "no" ? "no" : "open"}` },
    el("p", { className: "ask" }, icon(n.state === "did" ? "tick" : n.state === "no" ? "dash" : "box"), n.need),
    n.state === "did" ? el("p", { className: "proof" }, el("mark", { textContent: n.proof })) : n.state !== "open" ? el("p", { className: "proof", textContent: n.state === "no" ? "You haven't done this. That's fine to say." : "Your last answer didn't quite show it." }) : null,
    say, status, el("details", {}, el("summary", { textContent: "The advert's words" }), el("p", { textContent: n.ad })));
}

// People come back from the employer's page, so that's when to ask.
let sentTo = null;
$("apply").onclick = $("apply2").onclick = () => { sentTo = current; };
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !sentTo || me.saved[sentTo.id]?.applied) return;
  $("appliedTitle").textContent = `Did you apply to ${sentTo.company}?`;
  $("applied").returnValue = "";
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
  $("mode").textContent = { asking: "Asking", listening: "Listening", thinking: "Thinking", won: "" }[mode];
}
async function talkAbout({ question, hint, button: text, onDone, about, audio, job, cannot }) {
  const mine = ++round, back = view === "talk" ? talk.from : view;
  talk = { said: [], writing: Promise.resolve(), onDone, text, language: me.language, from: back, cannot };
  $("asker").replaceChildren(...(job ? [logo(job.company), el("span", { textContent: about })] : []));
  $("question").textContent = question;
  $("credit").hidden = $("won").hidden = $("typed").hidden = true;
  $("answer").hidden = false;
  $("typedText").value = $("words").textContent = $("talkStatus").textContent = "";
  $("words").dataset.hint = hint || "Take your time. Your words will show here.";
  if (view !== "talk") show("talk");
  requestAnimationFrame(drawSwipe);
  drawActs();
  setMode(audio ? "asking" : "listening");
  try { await ear.open(caption); } catch (error) { if (mine === round) { typing(true); $("talkStatus").textContent = problem(error); } }
  if (mine !== round) return;
  if (audio) await play(audio);
  if (mine === round) hearAnswer();
}
function drawActs() {
  const on = !$("typed").hidden;
  $("acts").replaceChildren(button(talk.text || "That's my answer", finish), el("div", { className: "two" },
    button(on ? "Talk instead" : "Type instead", () => { typing(!on); if (on) hearAnswer(); }, ""), talk.cannot && button("I haven't", talk.cannot, "")));
}
function typing(on) {
  $("typed").hidden = !on;
  if (on) { ear.muted = true; $("typedText").focus(); }
  drawActs();
}
async function hearAnswer() {
  setMode("listening");
  if (!$("typed").hidden) return;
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
  now.onDone(text);
}
function endTalk() { round++; busy = false; hush(); ear.close(); }
const leaveTalk = () => { endTalk(); render(talk.from, false); };
$("leave").onclick = leaveTalk;

let stroke = 0; // the marker grows with your voice
function drawSwipe() {
  if (view !== "talk") return;
  stroke += (ear.level - stroke) * 0.2;
  $("swipe").style.transform = `rotate(-1.2deg) scaleX(${(0.12 + stroke * 0.88).toFixed(3)})`;
  requestAnimationFrame(drawSwipe);
}

async function askNeed(job, need, { status, pressed } = {}) {
  if (pressed) pressed.disabled = true;
  if (status) status.textContent = "";
  try {
    const { question, audio } = await post("ask", { need: need.need, ad: need.ad, title: job.title, facts: facts(), language: me.language });
    if (view === "job" && job !== current) return; // they've moved on
    const heard = { asked: question, all: [], follow: false };
    heard.run = (q, sound, credit) => {
      talkAbout({ question: q, audio: sound, job, about: need.need, onDone: (text) => judge(job, need, heard, text), cannot: () => { endTalk(); settle(job, need, { result: "no" }); } });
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
  $("quote").textContent = `“${quote}”`;
  $("helps").replaceChildren(...(helped.size ? [el("p", { textContent: `It counts for ${helped.size} more ${helped.size === 1 ? "job" : "jobs"} too` }), el("div", { className: "logos" }, ...[...new Set([...helped].map((j) => j.company))].map(logo))] : []));
  const next = nextNeed(job), done = () => render(talk.from, false);
  $("acts").replaceChildren(...(next ? [button("Next question", (e) => askNeed(job, next, { status: $("talkStatus"), pressed: e.currentTarget }))] : [button("Get ready for the interview", () => { current = job; render("job"); getReady(job); })]),
    el("div", { className: "two" }, button(talk.from === "job" ? "Back to the job" : "Back to my jobs", done, "")));
  setMode("won");
  $("acts").firstElementChild.focus({ preventScroll: true });
}

/* ---------- Ready for one interview ---------- */

async function getReady(job) {
  $("ready1").disabled = true;
  $("ready1").textContent = "Writing it";
  $("jobStatus").textContent = "";
  try {
    job.ready = await post("ready", { title: job.title, company: job.company, needs: job.needs, facts: facts(), language: me.language });
    me.saved[job.id] ??= { at: Date.now() };
    keep();
    drawTab();
    if (current === job && view === "job") { drawReady(job); show("ready"); }
  } catch (error) { $("jobStatus").textContent = problem(error); }
  $("ready1").disabled = false;
  $("ready1").textContent = "Get ready";
}
function drawReady(job) {
  const { pitch, english, questions, check, unsure } = job.ready;
  $("readyLogo").replaceChildren(logo(job.company));
  $("readyFor").textContent = `${job.title}, ${job.company}`;
  $("pitch").value = pitch;
  $("englishBox").hidden = !english;
  $("english").value = english;
  $("flag").hidden = !(check?.length || unsure);
  $("flag").textContent = check?.length ? `Check ${check.join(" and ")}. You didn't say that number.` : "Read this once before you use it. Some of it may go further than what you said.";
  $("asks").replaceChildren(...job.needs.map((n) => el("li", { className: `need ${n.state === "did" ? "" : "open"}` }, el("p", { className: "ask", textContent: questions[n.id] || n.need }),
    el("p", { className: "proof" }, n.state === "did" ? el("mark", { textContent: n.proof }) : "You haven't shown this. Say so, then say how you'd learn it."))));
}
$("hear").append(icon("voice"), "Hear it");
$("hear").onclick = async () => {
  $("hear").disabled = true;
  try { const { audio } = await post("say", { text: $("pitch").value, language: me.language }); play(audio); }
  catch (error) { $("readyStatus").textContent = problem(error); }
  $("hear").disabled = false;
};
for (const id of ["pitch", "english"]) $(id).oninput = () => { current.ready[id] = $(id).value; keep(); };
for (const copy of document.querySelectorAll("[data-copy]"))
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText($(copy.dataset.copy).value); copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1800); }
    catch { $(copy.dataset.copy).select(); }
  };

/* ---------- My proof, and Saved ---------- */

function drawProof() {
  const all = proofs(Object.values(me.jobs));
  $("proofTab").replaceChildren(el("div", { className: "head" }, el("h2", { textContent: all.length ? "What you've shown" : "Nothing shown yet" })),
    ...(all.length ? [el("p", { className: "note", textContent: "Your own words. Use them in any interview." }), ...all.map((p) => el("div", { className: "shown" }, el("p", { className: "said" }, el("mark", { textContent: p.quote })), el("p", { textContent: p.shows.slice(0, 3).join(". ") }),
      el("div", { className: "logos" }, ...[...new Set(p.jobs.map((j) => j.company))].map(logo)), el("p", { className: "note", textContent: `Counts for ${p.jobs.length} ${p.jobs.length === 1 ? "job" : "jobs"}` })))]
      : [el("div", { className: "empty" }, el("p", { textContent: "Say what work you've done. Each thing you've really done is kept here, ready for the next interview." }), button("Say it out loud", tellMe, "main", "mic"))]),
    facts().length ? button("Delete everything on this phone", (e) => {
      if (e.currentTarget.dataset.sure) { me = structuredClone(NEW); keep(); location.reload(); }
      else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = "Tap again to delete it all"; }
    }, "link") : null);
  for (const n of [...$("proofTab").childNodes]) if (n.nodeType === 3) n.remove();
}
function drawSaved() {
  const all = Object.entries(me.saved).filter(([id]) => me.jobs[id]).sort((a, b) => b[1].at - a[1].at);
  const stage = ([id, s]) => el("span", { className: "stage" }, icon(s.applied ? "sent" : me.jobs[id].ready ? "tick" : "keep"), s.applied ? `Applied ${new Date(s.applied).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : me.jobs[id].ready ? "Ready for the interview" : "Saved");
  $("savedTab").replaceChildren(el("div", { className: "head" }, el("h2", { textContent: all.length ? "Your jobs" : "No saved jobs yet" })),
    all.length ? el("ol", { className: "rows" }, ...all.map((s) => row(me.jobs[s[0]], false, stage(s)))) : el("div", { className: "empty" }, el("p", { textContent: "Save a job to come back to it. Jobs you apply to are kept here too." }), button("See open jobs", () => $("tabs").children[0].click())));
}

/* ---------- Start ---------- */

drawSend();
drawTab();
browse();
readAdverts();
