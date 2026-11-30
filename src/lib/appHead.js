// One title and one description per app screen.
//
// Every route the app screen serves — /, /analyze, /plans, /history and the
// rest — used to inherit the same generated description, so Search Console
// filed them as duplicate meta descriptions (the home page, its trailing-slash
// spelling and /plans among them). The words below are applied to the document
// head by the screen itself, which is what the platform's prerender reads when
// it serves a crawler, exactly as the blog's own pages already do.
//
// The home entry is the text the site was already indexed with, so the main
// page's description does not change.

export const APP_HEAD = {
  analyze: {
    title: "Lies Buster — check whether a text message or email sounds deceptive",
    description:
      "Paste a text message, email or chat into Lies Buster and get a truth score and a deceit score built from a professional linguistic and behavioural analysis, with the wording behind each one. Two analyses free, no account needed.",
  },
  plans: {
    title: "Plans and pricing — Lies Buster",
    description:
      "Compare the Lies Buster plans and start a 7-day free week. You are not charged until day 8, and you can cancel any time before then.",
  },
  history: {
    title: "Your saved readings — Lies Buster",
    description:
      "Every message you have analysed, kept in one place: its truth score, its deceit score, and the exact wording that produced them. Pick two readings to compare them side by side.",
  },
  trends: {
    title: "Your patterns over time — Lies Buster",
    description:
      "Your readings over time: average truth and deceit scores, the markers that keep appearing, and the milestones your analyses have unlocked.",
  },
  tarot: {
    title: "Tarot reading — Lies Buster",
    description:
      "A tarot reading for the question on your mind, drawn card by card and interpreted in full, alongside the message analysis that brought you here.",
  },
  community: {
    title: "Community — Lies Buster",
    description:
      "Talk with other Lies Buster members about the messages you are trying to read, share what helped you, and ask for a second pair of eyes.",
  },
  contact: {
    title: "Contact the Lies Buster team",
    description:
      "Questions about a reading, your membership or your data? Write to the Lies Buster team and we will answer.",
  },
  astro: {
    title: "Natal chart reading — Lies Buster",
    description:
      "Your natal chart read in full: every planet, house and aspect explained in plain language, and the patterns they make together.",
  },
  twinflames: {
    title: "Twin flames reading — Lies Buster",
    description:
      "A twin flames reading: how two charts meet, where they pull together, where they strain, and what the connection asks of you.",
  },
  fullmoon: {
    title: "Full moon transit — Lies Buster",
    description:
      "Where the full moon falls in your chart, which parts of your life it touches, and what the days around it ask of you.",
  },
  soul: {
    title: "Soul reading — Lies Buster",
    description:
      "A soul reading built from your chart: the patterns you carry, the lessons that repeat, and what they are pointing you towards.",
  },
  dailies: {
    title: "Daily brief — Lies Buster",
    description:
      "A short daily brief written for your own chart: what the day favours, what to watch for, and one practical thing to do with it.",
  },
};

// A tab the map does not name keeps the analyser's text rather than falling
// back to the shared description this was written to avoid.
export function headFor(tab) {
  return APP_HEAD[tab] || APP_HEAD.analyze;
}