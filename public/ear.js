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
let mouth = null, meter = null, volume = null;
function openMouth() {
  if (!mouth) {
    mouth = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: RATE });
    meter = mouth.createAnalyser();
    meter.fftSize = 512;
    volume = mouth.createGain();
    meter.connect(volume).connect(mouth.destination);
  }
  if (mouth.state !== "running") mouth.resume().catch(() => {});
  return mouth;
}
for (const kind of ["pointerdown", "keydown"]) document.addEventListener(kind, () => { try { openMouth(); } catch { /* no sound here, the words still show */ } }, { capture: true });
// Turns the voice right down for a moment, or back up.
const duck = (down) => volume?.gain.setTargetAtTime(down ? 0.04 : 1, mouth.currentTime, down ? 0.015 : 0.05);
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
  if (!ear.checking) duck(false);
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
  guarding: false, cut: false, hits: 0, leak: 0, checking: 0, held: 0, peak: 0,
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
    this.leak = 0;
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(wave);
      const loud = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length);
      if (this.guarding && !this.cut) { if (!this.guardTick(loud, floor)) floor = floor * 0.98 + Math.min(loud, 0.02) * 0.02; return; }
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
  // Listens while Hireloud is talking, so people can cut in. A sound in the mic may be them, or Hireloud's own voice from
  // the speaker. So it goes quiet for a moment: its own echo goes quiet too, but a person keeps talking.
  guard() { this.quiet = this.piece = this.voiced = this.hits = this.checking = 0; this.spoken = this.cut = false; this.guarding = this.muted = true; this.record(false); },
  // True when there was a sound worth checking.
  guardTick(loud, floor) {
    const voice = Math.max(0.01, Math.min(0.03, floor * 2.2));
    this.level = 0;
    this.piece += 50;
    if (this.checking) {
      this.checking++;
      if (this.checking <= 4) this.peak = Math.max(this.peak, loud); // the sound already on its way out
      else if (loud > voice) this.held++;
      if (this.held >= 4) { this.checking = 0; this.cut = this.spoken = true; this.voiced = 300; this.quiet = 0; this.onCut?.(); }
      else if (this.checking >= 13) { this.checking = this.hits = 0; duck(false); this.leak = Math.min(0.06, Math.max(this.leak, this.peak * 1.15)); } // only the echo
      return true;
    }
    this.leak *= 0.997;
    this.hits = loud > Math.max(voice, loudness() > 0.02 ? this.leak : 0) ? this.hits + 1 : Math.max(0, this.hits - 1);
    if (this.hits >= 3) { this.checking = 1; this.held = 0; this.peak = loud; duck(true); return true; }
    if (!this.hits && this.piece >= 1500) { this.piece = 0; this.record(false); } // keeps only the last moment, so the first word isn't lost
    return this.hits > 0;
  },
  // Goes on with what they were already saying when they cut in.
  take() { this.guarding = this.cut = this.muted = false; duck(false); },
  rest() { this.guarding = this.cut = false; this.checking = 0; this.muted = true; duck(false); },
  listen() { this.guarding = this.cut = false; this.checking = 0; this.quiet = this.piece = this.voiced = 0; this.spoken = false; this.record(false); this.muted = false; },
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
