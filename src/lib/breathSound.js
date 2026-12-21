// A breath, not a click. Picking a spread answers with one soft, low-passed
// note and a long fade — the tail is what makes it read as air instead of a
// sound effect. It is deliberately quieter than the press sound, so the tap
// still feels like the only thing that happened.
let ctx = null;

export function playBreathSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx || ctx.state === "closed") ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.03;
    master.connect(ctx.destination);

    // A bare fifth, the second voice a hair behind the first: warm, unhurried,
    // and gone before anyone is sure they heard it.
    [[392, 0], [587.33, 0.06]].forEach(([freq, delay]) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.value = 1300;

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(1, t + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

      osc.connect(filter).connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  } catch (e) {
    // ignore audio errors
  }
}