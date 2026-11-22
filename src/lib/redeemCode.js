// A discount code belongs to the store, not to the app: Apple and Google each
// hold the code and only their own redemption screen can apply it, so the app
// can do no more than open that screen and let the member type the code there.
// The website is the exception — its own checkout has a code box.
const APPLE_APP_ID = "6826083571";

export function redeemUrl(platform) {
  if (platform === "android") return "https://play.google.com/store/redeem";
  return `https://apps.apple.com/redeem?ctx=offercodes&id=${APPLE_APP_ID}`;
}