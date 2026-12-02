// The app's press sound — the same short click the Analyze button plays, so
// every button that answers with a sound answers with the same one.
const CLICK_SRC = "https://assets.mixkit.co/active_storage/sfx/1364/1364-preview.mp3";

// One player for the whole app, made the first time a button is pressed and
// then reused. A new Audio() per click built an element and re-requested the
// file on every press, which is work on the main thread at the exact moment a
// tap is being measured.
let player = null;

export function playClickSound() {
  try {
    if (!player) {
      player = new Audio(CLICK_SRC);
      player.preload = "auto";
      player.volume = 0.5;
    }
    player.currentTime = 0;
    player.play().catch(() => {});
  } catch (e) {
    // ignore audio errors
  }
}