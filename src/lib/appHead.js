// One title and one description per app screen.
//
// Every route the app screen serves — /, /analyze, /plans, /history and the
// rest — used to inherit the same generated description, so Search Console
// filed them as duplicate meta descriptions (the home page, its trailing-slash
// spelling and /plans among them). The words below are applied to the document
// head by the screen itself, which is what the platform's prerender reads when
// it serves a crawler, exactly as the blog's own pages already do.
//
// Every title stays inside 60 characters and every description inside 160, so
// neither is cut off in a search result.

export const APP_HEAD = {
  analyze: {
    title: "Signs of Lying, Gaslighting & Narcissist Abuse | Lies Buster",
    description:
      "Signs of lying, gaslighting and narcissist abuse read in a message by a professional's behavioural analysis. Plus real tarot online and twin flames readings. Three free.",
  },
  plans: {
    title: "Lies Buster Plans and Pricing: Start a 7-Day Free Week",
    description:
      "Compare the Lies Buster plans and start a 7-day free week. You are not charged until day 8, and you can cancel any time before then. Three free analyses first.",
  },
  history: {
    title: "Your saved readings — Lies Buster",
    description:
      "Every message you have analysed, kept in one place: its truth score, its deceit score, and the exact wording behind them. Compare any two side by side.",
  },
  trends: {
    title: "Your patterns over time — Lies Buster",
    description:
      "Your readings over time: average truth and deceit scores, the markers that keep appearing, and the milestones your analyses have unlocked.",
  },
  tarot: {
    title: "Real Tarot Reading Online — Lies Buster",
    description:
      "A real tarot reading online for the question on your mind: cards drawn one by one, each interpreted in full in plain language, alongside the message analysis that brought you here.",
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
    title: "Twin Flames Reading Online — Lies Buster",
    description:
      "A twin flames reading online: how two charts meet, where they pull together, where they strain, and what the connection asks of you.",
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