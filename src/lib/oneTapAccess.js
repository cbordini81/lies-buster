// Whether the "Any message, from any app" card still has anything to say.
//
// A function of its own, so the answer can be executed by a test instead of read
// in a comment. The card is a notice, not a fixture: on Android it carries the
// switch that turns tap-to-bust on, so it stays until the phone answers that the
// switch is on. Everywhere else it leaves as soon as the access has actually been
// used, the keyboard button has been pressed, or the person has simply been here
// before — someone who has already read it is never asked the same thing again.
export function oneTapAccessOn({ native, android, chipOn, broughtIn, keyboardAsked, beenHereBefore }) {
  // Android's chip is switched on from this card, so the card is the switch:
  // it stays until the phone itself says the switch is on.
  if (native && android) return !!chipOn;
  // Nothing on this card can be switched on from the card itself anywhere else,
  // so it is read once and then it is done.
  return !!(broughtIn || keyboardAsked || beenHereBefore);
}