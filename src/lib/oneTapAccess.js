// Whether the "Any message, from any app" card still has anything to ask.
//
// A function of its own, so the answer can be executed by a test instead of read
// in a comment: the card disappears only once the access it asks for is really
// granted — the phone's own answer on Android, and on iOS a message that could
// only have arrived through the keyboard or the share sheet.
export function oneTapAccessOn({ native, android, chipOn, broughtIn }) {
  // The website has no access to grant: the card is information there, and it
  // stays.
  if (!native) return false;
  // Android's accessibility switch is asked of the phone itself.
  if (android) return !!chipOn;
  // iOS cannot be asked, so the hand-off is the proof.
  return !!broughtIn;
}