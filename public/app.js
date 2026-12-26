import { OPENERS, ORDER, PIECES } from "./story.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.filter((k) => k != null));
  return node;
};
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const MIC = icon("M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3");
const VOICE = icon("M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12");
const CROSS = icon("M6 6l12 12M18 6L6 18");
const label = (button, svg, text) => { button.innerHTML = svg; button.append(text); };
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const LANGUAGES = {
  "en-IN": "English", "hi-IN": "हिन्दी", "ta-IN": "தமிழ்", "te-IN": "తెలుగు", "kn-IN": "ಕನ್ನಡ", "ml-IN": "മലയാളം",
  "bn-IN": "বাংলা", "mr-IN": "मराठी", "gu-IN": "ગુજરાતી", "pa-IN": "ਪੰਜਾਬੀ", "od-IN": "ଓଡ଼ିଆ",
};
const ERRORS = {
  no_key: "The Sarvam key isn't set up on the server yet.",
  bad_key: "Sarvam didn't accept the key on the server.",
  no_credits: "The Sarvam credits have run out.",
  busy: "Too many requests just now. Wait a minute and try again.",
  not_heard: "Nothing was heard. Try again, or type your answer.",
  too_little: "There isn't enough for a story yet. Answer one more question.",
  mic: "The microphone is blocked. Allow it in your browser settings, or type your answer.",
};
const problem = (error) => ERRORS[error.message] || "That didn't go through. Check your connection and try again.";
async function post(path, body) {
  const response = await fetch(`/api/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "server");
  return data;
}
function show(id) {
  for (const page of document.querySelectorAll("main")) page.hidden = page.id !== id;
  scrollTo(0, 0);
}

/* ---------- Sound: one player, opened by the first touch ---------- */

const player = new Audio();
let stopPlaying = () => {};
document.addEventListener("pointerdown", () => {
  player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  player.play().catch(() => {});
}, { once: true });
const play = (audio) => new Promise((done) => {
  if (!audio) return done();
  stopPlaying = () => { player.pause(); done(); };
  player.onended = player.onerror = done;
  player.src = `data:audio/mpeg;base64,${audio}`;
  player.play().catch(done);
});

/* ---------- The microphone: open for the whole interview, cut wherever you pause ---------- */

const ear = {
  stream: null, context: null, recorder: null, timer: 0, muted: true, level: 0, quiet: 0, spoken: false,
  async open(onSpeech) {
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { throw new Error("mic"); }
    this.context = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = this.context.createAnalyser();
    analyser.fftSize = 1024;
    this.context.createMediaStreamSource(this.stream).connect(analyser);
    const wave = new Float32Array(analyser.fftSize);
    let floor = 0.01;
    this.piece = 0; this.voiced = 0;
    this.flush = () => {
      const keep = this.voiced >= 300;
      this.piece = this.voiced = 0;
      return this.record(keep ? onSpeech : null);
    };
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(wave);
      const loud = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length);
      const talking = loud > Math.max(0.012, floor * 2.2);
      if (!talking) floor = floor * 0.97 + loud * 0.03;
      this.level = this.muted ? 0 : Math.min(1, loud * 9);
      if (this.muted) return;
      this.piece += 50;
      if (talking) { this.voiced += 50; this.quiet = 0; if (this.voiced >= 300) this.spoken = true; } else this.quiet += 50;
      if ((this.voiced && this.quiet >= 800) || this.piece >= 26000) this.flush();
    }, 50);
  },
  listen() { this.quiet = this.piece = this.voiced = 0; this.spoken = false; this.record(null); this.muted = false; },
  // Ends the current piece, passes it on if someone spoke, and starts the next.
  record(onDone) {
    const last = this.recorder;
    let sent = Promise.resolve();
    if (last?.state === "recording") {
      sent = new Promise((done) => {
        last.onstop = async () => {
          if (onDone) {
            const bytes = new Uint8Array(await new Blob(last.pieces).arrayBuffer());
            let text = "";
            for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
            onDone({ audio: btoa(text), mime: last.mimeType });
          }
          done();
        };
      });
      last.stop();
    }
    if (this.stream) {
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported(m));
      const next = new MediaRecorder(this.stream, mime ? { mimeType: mime } : {});
      next.pieces = [];
      next.ondataavailable = (e) => next.pieces.push(e.data);
      next.start();
      this.recorder = next;
    }
    return sent;
  },
  close() {
    clearInterval(this.timer);
    if (this.recorder?.state === "recording") { this.recorder.onstop = null; this.recorder.stop(); }
    this.stream?.getTracks().forEach((track) => track.stop());
    this.context?.close();
    this.stream = this.context = this.recorder = null;
    this.muted = true;
    this.level = 0;
  },
};

/* ---------- Home ---------- */

$("openers").append(...Object.entries(OPENERS).map(([value, { label: text }], i) =>
  el("label", {}, el("input", { type: "radio", name: "opener", value, checked: !i }), el("span", { textContent: text }))));
$("language").append(...Object.entries(LANGUAGES).map(([value, textContent]) => el("option", { value, textContent })));
label($("begin"), MIC, "Start talking");

const SAVED = "you-did-that";
let stories = [];
try { stories = JSON.parse(localStorage.getItem(SAVED)) || []; } catch { stories = []; }
function keep() {
  try { localStorage.setItem(SAVED, JSON.stringify(stories.slice(0, 30))); } catch { /* private mode: the story still shows */ }
  $("saved").hidden = !stories.length;
  $("savedList").replaceChildren(...stories.map((s, i) => {
    const remove = el("button", { type: "button", innerHTML: CROSS, onclick: () => { stories.splice(i, 1); keep(); } });
    remove.setAttribute("aria-label", `Delete ${s.title}`);
    return el("li", {}, el("button", { type: "button", textContent: s.title, onclick: () => openStory(s) }), remove);
  }));
}
keep();

/* ---------- The interview ---------- */

let talk; // everything about the interview in progress
let round = 0; // changes when an interview ends, so late replies are ignored

function setMode(mode) {
  $("talk").dataset.mode = mode;
  $("mode").textContent = { asking: "Asking", listening: "Listening", thinking: "Thinking about what you said" }[mode];
  $("done").disabled = mode === "thinking";
  $("skip").disabled = mode === "thinking";
}
function drawPieces() {
  $("pieces").replaceChildren(...ORDER.map((id) => {
    const words = talk.state.pieces[id];
    const li = el("li", {}, el("b", { textContent: PIECES[id].label }), words ? el("span", {}, el("mark", { textContent: words })) : null);
    if (words) li.dataset.has = "";
    return li;
  }));
}
function drawQuestion(question, shared = "") {
  $("question").textContent = question;
  $("credit").hidden = !shared;
  $("credit").querySelector("s").textContent = shared;
  $("words").textContent = "";
  $("words").dataset.hint = "Take your time. Your words will show here.";
}

async function begin(sample) {
  const mine = ++round;
  const opener = document.querySelector("[name=opener]:checked").value;
  talk = { language: sample ? "en-IN" : $("language").value, lines: [], state: { pieces: {}, asked: {}, turns: 0 }, answer: [], writing: Promise.resolve(), sample };
  $("homeStatus").textContent = $("talkStatus").textContent = "";
  $("typed").hidden = true;
  $("type").hidden = Boolean(sample);
  $("type").textContent = "Type instead";
  $("skip").hidden = Boolean(sample);
  drawPieces();
  drawQuestion(OPENERS[opener].ask);
  setMode("asking");
  show("talk");
  requestAnimationFrame(drawSwipe);
  if (!sample) {
    try { await ear.open(caption); } catch (error) { useTyping(); $("talkStatus").textContent = problem(error); }
  }
  if (mine !== round) return ear.close();
  try {
    const { text, audio } = await post("say", { text: OPENERS[opener].ask, english: true, language: talk.language });
    if (mine !== round) return;
    $("question").textContent = text;
    await ask(text, audio);
  } catch (error) { if (mine === round) { $("talkStatus").textContent = problem(error); hearAnswer(); } }
}

async function ask(question, audio) {
  const mine = round;
  talk.lines.push({ who: "interviewer", text: question });
  setMode("asking");
  await play(audio);
  if (mine === round) hearAnswer();
}
function hearAnswer() {
  talk.answer = [];
  setMode("listening");
  if (talk.sample) return sampleAnswer();
  if (ear.stream && $("typed").hidden) { ear.listen(); watchForEnd(); }
}
// Words appear while you are still talking.
function caption(piece) {
  const mine = round, now = talk;
  now.writing = now.writing.then(async () => {
    const { text } = await post("hear", { ...piece, language: now.language });
    if (mine !== round || !text) return;
    now.answer.push(text);
    $("words").textContent = now.answer.join(" ");
    $("words").scrollTop = 1e6;
  }).catch((error) => { if (mine === round) $("talkStatus").textContent = problem(error); });
}
// A short pause is thinking time. Only a long one ends the answer.
async function watchForEnd() {
  const mine = round, turn = talk.lines.length;
  while (mine === round && talk.lines.length === turn && !ear.muted) {
    if (ear.spoken && ear.quiet >= 3500) return finish();
    await wait(100);
  }
}

let busy = false;
async function finish(skip = false) {
  if (busy) return;
  if ($("talk").dataset.mode === "asking") return stopPlaying(); // the button also cuts the question short
  busy = true;
  const mine = round;
  $("talkStatus").textContent = "";
  try {
    if (ear.stream && !ear.muted) { await ear.flush(); ear.muted = true; }
    setMode("thinking");
    await talk.writing;
    const typed = $("typed").hidden ? "" : $("typedText").value.trim();
    const text = skip ? "" : [...talk.answer, typed].filter(Boolean).join(" ");
    if (!text && !skip) throw new Error("not_heard");
    if (typed) $("words").textContent = text;
    const out = await post("turn", { text, skip, language: talk.language, state: talk.state, lines: talk.lines });
    if (mine !== round) return;
    $("typedText").value = "";
    if (text) talk.lines.push({ who: "you", text });
    talk.state = { pieces: { ...talk.state.pieces, ...out.pieces }, asked: out.asked, turns: out.turns };
    drawPieces();
    busy = false;
    if (out.done) return write();
    drawQuestion(out.question, out.shared);
    if (!talk.sample) document.documentElement.scrollTop = 0;
    return void ask(out.question, out.audio);
  } catch (error) {
    if (mine !== round) return;
    $("talkStatus").textContent = problem(error);
    hearAnswer();
  } finally { busy = false; }
}
$("done").onclick = () => finish();
$("skip").onclick = () => { stopPlaying(); $("talk").dataset.mode = "listening"; finish(true); };

function useTyping(on = true) {
  $("typed").hidden = !on;
  $("type").textContent = on ? "Talk instead" : "Type instead";
  if (on) ear.muted = true;
}
$("type").onclick = async () => {
  const on = $("typed").hidden;
  useTyping(on);
  if (on) return $("typedText").focus();
  try { if (!ear.stream) await ear.open(caption); } catch (error) { useTyping(); return ($("talkStatus").textContent = problem(error)); }
  if ($("talk").dataset.mode === "listening") hearAnswer();
};

function end() { round++; busy = false; stopPlaying(); ear.close(); }
$("leave").onclick = () => {
  const started = talk.lines.some((l) => l.who === "you");
  if (started) return write();
  end();
  show("home");
};

// The marker stroke grows with your voice.
let stroke = 0;
function drawSwipe() {
  if ($("talk").hidden) return;
  stroke += ((talk.sample && $("talk").dataset.mode === "listening" ? 0.7 : ear.level) - stroke) * 0.2;
  $("swipe").style.transform = `scaleX(${(0.04 + stroke * 0.96).toFixed(3)}) rotate(-.4deg)`;
  requestAnimationFrame(drawSwipe);
}

/* ---------- The sample: written answers, interviewed by the same engine ---------- */

const SAMPLE = [
  "It was the festival evening, the shop was full and the billing machine stopped. We managed it somehow.",
  "I started writing the bills by hand, and I asked two people to keep the line moving.",
  "Nobody left the shop, and the owner asked me to train the new boy after that.",
  "Around 80 customers that evening, I think.",
];
function sampleAnswer() {
  const answer = SAMPLE[talk.lines.filter((l) => l.who === "you").length];
  if (!answer) return write();
  talk.answer = [answer];
  $("words").textContent = answer;
}

/* ---------- The finished story ---------- */

async function write() {
  const mine = round, { language, lines } = talk;
  ear.close();
  stopPlaying();
  setMode("thinking");
  $("mode").textContent = "Writing your story";
  try {
    const out = await post("story", { language, lines });
    if (mine !== round) return;
    const story = { ...out, language, pieces: talk.state.pieces };
    if (!talk.sample) { stories.unshift(story); keep(); }
    end();
    openStory(story);
  } catch (error) {
    if (mine !== round) return;
    $("talkStatus").textContent = problem(error);
    useTyping();
    setMode("listening");
  }
}

let current;
function openStory(story) {
  current = story;
  $("title").textContent = story.title;
  $("tell").value = story.story;
  $("englishBox").hidden = !story.english;
  $("english").value = story.english || "";
  $("line").value = story.line;
  const extra = story.check?.length ? `Check ${story.check.join(" and ")}. You didn't say that number.` : "Read this once before you use it. Some of it may go further than what you said.";
  $("flag").hidden = !(story.check?.length || story.unsure);
  $("flag").textContent = extra;
  $("proof").replaceChildren(...ORDER.filter((id) => story.pieces[id]).map((id) =>
    el("li", {}, el("b", { textContent: PIECES[id].label }), el("span", {}, el("mark", { textContent: story.pieces[id] })))));
  $("storyStatus").textContent = "";
  show("story");
}
for (const [id, key] of [["tell", "story"], ["english", "english"], ["line", "line"]])
  $(id).oninput = () => { current[key] = $(id).value; keep(); };
label($("hear"), VOICE, "Hear it");
$("hear").onclick = async () => {
  $("hear").disabled = true;
  try { const { audio } = await post("say", { text: $("tell").value, language: current.language }); play(audio); }
  catch (error) { $("storyStatus").textContent = problem(error); }
  $("hear").disabled = false;
};
for (const button of document.querySelectorAll("[data-copy]"))
  button.onclick = async () => {
    try { await navigator.clipboard.writeText($(button.dataset.copy).value); button.textContent = "Copied"; setTimeout(() => (button.textContent = "Copy"), 1800); }
    catch { $(button.dataset.copy).select(); }
  };
$("begin").onclick = () => begin(false);
$("sample").onclick = () => begin(true);
$("another").onclick = $("home2").onclick = () => { stopPlaying(); show("home"); };
