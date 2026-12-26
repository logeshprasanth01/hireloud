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
  player.onended = player.onerror = done;
  player.src = `data:audio/mpeg;base64,${audio}`;
  player.play().catch(done);
});
export const hush = () => stopNow();

export const ear = {
  stream: null, context: null, recorder: null, timer: 0, gap: 800, muted: true, level: 0, quiet: 0, spoken: false,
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
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(wave);
      const loud = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length);
      const talking = loud > Math.max(0.012, floor * 2.2);
      if (!talking) floor = floor * 0.97 + loud * 0.03; // learns how noisy the room is
      this.level = this.muted ? 0 : Math.min(1, loud * 9);
      if (this.muted) return;
      this.piece += 50;
      if (talking) { this.voiced += 50; this.quiet = 0; if (this.voiced >= 300) this.spoken = true; } else this.quiet += 50;
      if ((this.voiced && this.quiet >= this.gap) || this.piece >= 26000) this.flush();
    }, 50);
  },
  listen() { this.quiet = this.piece = this.voiced = 0; this.spoken = false; this.record(false); this.muted = false; },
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
    this.level = 0;
  },
};
