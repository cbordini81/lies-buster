// Where the "How it works" card records that it has been read.
//
// A member carries their own mark, so joining on a browser where someone else
// already read the card still shows it to them. The device-wide mark is the one
// written before anybody signs in: it belongs to the device, and it is forgotten
// the moment a member signs out, because signing out hands the device back as a
// visitor's and the card is the visitor's front door.
// The name carries a version because the rule changed: the mark is now
// forgotten when a member signs out. Renaming it is the one-time reset that
// lets every device, already holding the old mark, meet the card once more.
export const DEVICE_KEY = "lb_intro_seen_v2";

export const memberKey = (userId) => (userId ? `${DEVICE_KEY}_${userId}` : DEVICE_KEY);

export function forgetDeviceIntro() {
  try {
    localStorage.removeItem(DEVICE_KEY);
  } catch (e) {
    // A browser with storage blocked simply keeps showing the card.
  }
}