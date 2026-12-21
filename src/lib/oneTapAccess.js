// Whether the "Any message, from any app" card still has anything to ask.
//
// A function of its own, so the answer can be executed by a test instead of read
// in a comment: the card disappears only once the access it asks for is really
// granted — the phone's own answer on Android, and on iOS a message that could
// only have arrived through the keyboard or the share sheet.
export function oneTapAccessOn({ native, android, chipOn, broughtIn, keyboardAsked }) {
  // The website has no access to grant: the card is information there, and it
  // stays.
  if (!native) return false;
  // Android's accessibility switch is asked of the phone itself.
  if (android) return !!chipOn;
  // iOS answers in one of two ways: a message that arrived from another app is
  // proof the route works, and a tap on the keyboard button is proof the person
  // has been taken to the one screen that switches it on. iOS has no API that
  // reports whether a keyboard extension is enabled, so without that second
  // answer the card could only ever be cleared by using the keyboard first —
  // and it went on asking after the switch had been turned on.
  return !!broughtIn || !!keyboardAsked;
}