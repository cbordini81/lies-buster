// The app's press sound — the same short click the Analyze button plays, so
// every button that answers with a sound answers with the same one.
const CLICK_SRC = "https://assets.mixkit.co/active_storage/sfx/1364/1364-preview.mp3";

export function playClickSound() {
  try {
    const audio = new Audio(CLICK_SRC);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  } catch (e) {
    // ignore audio errors
  }
}