// A breath of air, not a note. Filtered noise is what wind actually is: there is
// no pitch in it at all, only a band of air moving. Two thin layers of noise are
// swept downwards through a band-pass filter and faded out slowly, so what is
// heard is an exhale — a wisp that is gone almost before it is noticed.
let ctx = null;
let noiseBuffer = null;

function getNoise(ac) {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(ac.sampleRate * 1.5);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    // White noise, softened a touch so it reads as air rather than static.
    data[i] = (Math.random() * 2 - 1) * 0.9;
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

export function playBreathSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx || ctx.state === "closed") ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.08;
    master.connect(ctx.destination);

    const breath = (start, duration, fromHz, toHz, peak) => {
      const source = ctx.createBufferSource();
      source.buffer = getNoise(ctx);
      // Each layer moves through the air at its own pace.
      source.playbackRate.value = 0.85 + Math.random() * 0.3;

      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 0.6;
      band.frequency.setValueAtTime(fromHz, start);
      band.frequency.exponentialRampToValueAtTime(toHz, start + duration);

      // The rumble below the breath is cut away, and the hiss above it too.
      const low = ctx.createBiquadFilter();
      low.type = "highpass";
      low.frequency.value = 350;
      const high = ctx.createBiquadFilter();
      high.type = "lowpass";
      high.frequency.value = 4200;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, start);
      // Air arrives softly, holds for a moment, then thins away to nothing.
      gain.gain.linearRampToValueAtTime(peak, start + 0.1);
      gain.gain.linearRampToValueAtTime(peak * 0.85, start + duration * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      source.connect(low).connect(band).connect(high).connect(gain).connect(master);
      source.start(start);
      source.stop(start + duration + 0.05);
    };

    // The exhale, and a fainter second wisp a heartbeat later — the way a breath
    // never leaves the mouth as one even sheet of air.
    breath(now, 0.95, 1500, 520, 0.5);
    breath(now + 0.12, 0.7, 2400, 900, 0.22);
  } catch (e) {
    // ignore audio errors
  }
}