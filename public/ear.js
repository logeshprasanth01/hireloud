// The microphone and the voice. The mic stays open for one answer and is cut
// wherever people pause, so their words can appear while they are still talking.
export const player = new Audio();
let stopNow = () => {};
document.addEventListener("pointerdown", () => {
  player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  player.play().catch(() => {});
}, { once: true });
export const play = (audio) => new Promise((done) => {
  if (!audio) return done();
  stopNow = () => { player.pause(); done(); };
  player.onended = done;
  player.onerror = () => done(false);
  player.src = `data:audio/mpeg;base64,${audio}`;
  player.play().catch(() => done(false)); // blocked, or no sound here
});
export const hush = () => stopNow();

// The voice of the call. Sound arrives in small parts and each is placed right after the last, so it starts at once.
const RATE = 24000;
let mouth = null, meter = null;
function openMouth() {
  if (!mouth) {
    mouth = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: RATE });
    meter = mouth.createAnalyser();
    meter.fftSize = 512;
    meter.connect(mouth.destination);
  }
  if (mouth.state !== "running") mouth.resume().catch(() => {});
  return mouth;
}
for (const kind of ["pointerdown", "keydown"]) document.addEventListener(kind, () => { try { openMouth(); } catch { /* no sound here, the words still show */ } }, { capture: true });
const wave = new Float32Array(512);
export function loudness() {
  if (mouth?.state !== "running") return 0;
  meter.getFloatTimeDomainData(wave);
  return Math.min(1, Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length) * 5);
}
// Plays one sentence. `parts` hands over its sound as it comes. False means there was no sound to play.
export async function playParts(parts) {
  const playing = new Set();
  let at = 0, cut = false, heard = false, wake = () => {};
  stopNow = () => { cut = true; for (const s of playing) { try { s.stop(); } catch { /* already over */ } } wake(); };
  for await (const part of parts) {
    if (cut) return true;
    const out = openMouth(), bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0)), sound = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
    const buffer = out.createBuffer(1, sound.length, RATE), data = buffer.getChannelData(0);
    for (let i = 0; i < sound.length; i++) data[i] = sound[i] / 32768;
    const source = out.createBufferSource();
    source.buffer = buffer;
    source.connect(meter);
    if (at < out.currentTime + 0.02) at = out.currentTime + (heard ? 0.12 : 0.05); // a slow connection gets a moment to catch up
    source.start(at);
    at += buffer.duration;
    heard = true;
    playing.add(source);
    source.onended = () => playing.delete(source);
  }
  if (!heard || mouth.state !== "running") return false;
  const left = (at - mouth.currentTime) * 1000;
  if (!cut && left > 0) await new Promise((done) => { wake = done; setTimeout(done, left); });
  return true;
}

export const ear = {
  stream: null, context: null, recorder: null, timer: 0, gap: 800, muted: true, level: 0, quiet: 0, spoken: false,
  guarding: false, cut: false, hits: 0, leak: 0, learnt: 0,
  async open(onSpeech) {
    if (this.stream) return void (this.onSpeech = onSpeech);
    this.onSpeech = onSpeech;
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, ...(this.device ? { deviceId: { exact: this.device } } : {}) } }); }
    catch { throw new Error("mic"); }
    this.context = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = this.context.createAnalyser();
    analyser.fftSize = 1024;
    this.context.createMediaStreamSource(this.stream).connect(analyser);
    const wave = new Float32Array(analyser.fftSize);
    let floor = 0.01;
    this.leak = this.learnt = 0;
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(wave);
      const loud = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length);
      if (this.guarding && !this.cut) return this.guardTick(loud, floor);
      const talking = loud > Math.max(0.012, floor * 2.2);
      if (!talking) floor = floor * 0.97 + loud * 0.03; // learns how noisy the room is
      this.level = this.muted && !this.cut ? 0 : Math.min(1, loud * 9);
      if (this.muted && !this.cut) return;
      this.piece += 50;
      if (talking) { this.voiced += 50; this.quiet = 0; if (this.voiced >= 300) this.spoken = true; } else this.quiet += 50;
      if (this.guarding) return; // they cut in, and the page isn't ready to take it yet
      if ((this.voiced && this.quiet >= this.gap) || this.piece >= 26000) this.flush();
    }, 50);
  },
  // Listens while Hireloud is talking, so people can cut in. The browser takes most of the speaker's sound out of the mic.
  // What is left is measured first, and only a voice clearly louder than that counts.
  guard() { this.quiet = this.piece = this.voiced = this.hits = 0; this.spoken = this.cut = false; this.guarding = this.muted = true; this.record(false); },
  guardTick(loud, floor) {
    const out = loudness();
    this.level = 0;
    if (out > 0.05 && this.learnt < 600) { this.learnt += 50; this.leak = Math.max(this.leak, loud); }
    else if (loud > Math.max(0.02, floor * 3, out > 0.05 ? this.leak * 2 : 0)) this.hits++;
    else { this.hits = Math.max(0, this.hits - 1); if (out > 0.05) this.leak = Math.max(this.leak * 0.99, Math.min(loud, this.leak * 1.3)); }
    this.piece += 50;
    if (this.hits >= 5) { this.cut = this.spoken = true; this.voiced = 300; this.quiet = 0; return this.onCut?.(); }
    if (!this.hits && this.piece >= 1500) { this.piece = 0; this.record(false); } // keeps only the last moment, so the first word isn't lost
  },
  // Goes on with what they were already saying when they cut in.
  take() { this.guarding = this.cut = this.muted = false; },
  rest() { this.guarding = this.cut = false; this.muted = true; },
  listen() { this.guarding = this.cut = false; this.quiet = this.piece = this.voiced = 0; this.spoken = false; this.record(false); this.muted = false; },
  flush() { const keep = this.voiced >= 300; this.piece = this.voiced = 0; return this.record(keep); },
  // Ends the current piece, passes it on if someone spoke, and starts the next.
  record(keep) {
    const last = this.recorder;
    let sent = Promise.resolve();
    if (last?.state === "recording") {
      sent = new Promise((done) => {
        last.onstop = async () => {
          if (keep) {
            const bytes = new Uint8Array(await new Blob(last.pieces).arrayBuffer());
            let text = "";
            for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
            this.onSpeech({ audio: btoa(text), mime: last.mimeType });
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
    this.guarding = this.cut = false;
    this.level = 0;
  },
};
