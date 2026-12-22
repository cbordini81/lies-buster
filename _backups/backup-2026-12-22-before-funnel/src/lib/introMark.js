// Where the "How it works" card records that it has been read.
//
// Only a signed-in member is marked, and only once: a visitor is never marked,
// because the card is the app's front door and is met every time the site is
// opened, before anyone signs in.
export const memberKey = (userId) => `lb_intro_seen_${userId}`;