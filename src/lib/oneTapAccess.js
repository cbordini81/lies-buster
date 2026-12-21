// Whether the "Any message, from any app" card still has anything to say.
//
// A function of its own, so the answer can be executed by a test instead of read
// in a comment. The card asks for one thing, and it is a phone thing: that Lies
// Buster's access actually gets used. So it is answered where that access lives,
// and nowhere else.
//
//   - Android carries the switch that turns tap-to-bust on, so the card stays
//     until the phone itself says the switch is on.
//   - The iPhone carries the share sheet and the keyboard. Neither can be read
//     from inside the app, so the card stays until the proof arrives: a message
//     that actually came in from another app, or the person being taken to the
//     screen that turns the keyboard on.
//   - A computer grants nothing and can never grant anything, so the card never
//     leaves it. There the card IS the feature: the only place that says a
//     message can be shared straight in. Hiding it there takes the share route
//     away from the person who needs it most.
export function oneTapAccessOn({ native, android, chipOn, broughtIn, keyboardAsked }) {
  if (native && android) return !!chipOn;
  if (native) return !!(broughtIn || keyboardAsked);
  return false;
}