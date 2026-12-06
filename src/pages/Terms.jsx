import React, { useEffect } from "react";
import LegalPage from "@/components/LegalPage";
import { applyHead } from "@/lib/blogHead";

const SECTIONS = [
  {
    heading: "1. Agreement",
    paragraphs: [
      "These terms are an agreement between you and Lies Buster, operated from Australia. By creating an account or using the app, you agree to them. If you do not agree, please do not use the app.",
    ],
  },
  {
    heading: "2. What Lies Buster is, and what it is not",
    paragraphs: [
      "Lies Buster analyses the language in a message or email and reports the patterns it finds. The result is an indicator, not proof, and not a finding of fact about any person. A high or low score does not establish that anyone lied or told the truth.",
      "The astrology, tarot, full moon, twin flame and soul features are offered for reflection and enjoyment.",
      "Nothing in the app is legal, medical, psychological, financial or other professional advice, and it is not a substitute for speaking to a qualified professional or for looking at the evidence yourself.",
      "You are responsible for how you use a result. Do not use the app to harass, accuse, monitor or make decisions about another person, and do not rely on it as the sole basis for any decision. To the extent permitted by law, we are not responsible for decisions you make or actions you take based on the app's output.",
    ],
  },
  {
    heading: "3. Your account",
    paragraphs: [
      "You must be 18 or older to use the app. Give accurate details, keep your password to yourself, and tell us promptly if you think someone else has accessed your account.",
      "You are responsible for activity that happens under your account. One account per person.",
    ],
  },
  {
    heading: "4. Free trial and subscriptions",
    paragraphs: [
      "Some features need a subscription. The free trial length, the price, the billing period and what is included are always shown on the Plans screen before you pay.",
      "Subscriptions renew automatically at the end of each period until you cancel. Payment is taken by Stripe, PayPal, or the app store you purchased through, and their terms apply to the transaction.",
      "You can cancel at any time from the app, or in your Apple App Store or Google Play subscription settings if you bought it there. Cancelling stops the next renewal; you keep access until the end of the period you have already paid for. Deleting the app or your account does not cancel a store subscription — cancel it with the store.",
      "Except where the law or the store's policy requires otherwise, payments are not refundable and part-periods are not refunded. We may change prices; changes apply from your next renewal, and we will tell you beforehand.",
      "Where you buy through the Apple App Store or Google Play, these details are shown on the plan before you confirm, and that is what you are charged: the plan's name, the length of the period, the price, and any free trial. Payment is charged to your App Store or Google Play account at confirmation of purchase. The subscription renews automatically for the same period at the same price unless you cancel at least 24 hours before the current period ends, and the renewal is charged within 24 hours before that period ends. You can manage or cancel it at any time in your App Store or Play Store subscriptions. Deleting the app does not cancel it. Refunds for a store purchase are handled by that store under its own policy.",
      "If a free trial is offered, it converts into a paid subscription at the end of the trial unless you cancel before it ends. A free trial is available once per account and per store account.",
    ],
  },
  {
    heading: "5. Acceptable use",
    paragraphs: [
      "Do not use Lies Buster to break the law, to abuse, threaten or harass anyone, to share someone else's private information, or to analyse text you have no lawful right to hold.",
      "Do not scrape, copy, resell or redistribute the app or its output, attempt to reverse-engineer it, probe its security, or use it to build a competing product. Do not post spam or unlawful content in the community.",
      "We may remove content, suspend features or close an account that breaches these terms. If we close your account for a serious breach, a subscription bought through us will not be refunded.",
    ],
  },
  {
    heading: "6. Your content",
    paragraphs: [
      "You keep ownership of the text, birth details, posts and messages you submit. You give us permission to store, process and display them only as needed to run the app for you — including showing your posts to other members where you post them, and sending the text needed for a reading to our AI providers.",
      "You confirm you have the right to submit what you submit.",
    ],
  },
  {
    heading: "7. Our intellectual property",
    paragraphs: [
      "The app and everything in it — its software, its analysis engine, its marker lists, weights and scoring, its design, text, illustrations, and the readings generated for you — are owned by Lies Buster and protected by copyright and other laws. They are licensed to you for your personal use only.",
      "\"Lies Buster\" and the Lies Buster logo are our trade marks. Nothing in these terms gives you any right to use them.",
      "You must not copy, extract, scrape, reproduce, decompile, reverse-engineer or attempt to derive the analysis engine, its marker lists, its weights or its scoring; you must not use the app, its output or its analysis to train, build, benchmark or improve another product; and you must not resell, republish or redistribute the app or your readings as your own.",
      "We may take legal action, or ask a hosting provider, app store or platform to remove material, where these rights are infringed.",
    ],
  },
  {
    heading: "8. Availability and changes",
    paragraphs: [
      "We may add, change or withdraw features, and the app may be unavailable from time to time for maintenance or reasons outside our control. We do not guarantee uninterrupted availability.",
    ],
  },
  {
    heading: "9. Disclaimers",
    paragraphs: [
      "The app is provided \"as is\". We do not warrant that analysis or readings will be accurate, complete or suitable for any particular purpose.",
      "Nothing in these terms excludes or limits any right or guarantee you have under the Australian Consumer Law or any other law that cannot lawfully be excluded.",
    ],
  },
  {
    heading: "10. Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, we are not liable for indirect or consequential loss, or for loss arising from decisions you make using the app, from content other members post, or from events outside our reasonable control.",
      "Where our liability cannot be excluded but can be limited, it is limited to resupplying the service or paying the cost of having it resupplied.",
    ],
  },
  {
    heading: "11. Ending this agreement",
    paragraphs: [
      "You can stop using the app and delete your account at any time from inside the app. We may suspend or end your access if you breach these terms.",
    ],
  },
  {
    heading: "12. App store terms",
    paragraphs: [
      "If you downloaded the app from the Apple App Store, Apple's standard Licensed Application End User License Agreement also applies, and Apple is a third-party beneficiary of these terms. If you downloaded it from Google Play, Google's terms apply to that download.",
    ],
  },
  {
    heading: "13. Governing law",
    paragraphs: [
      "These terms are governed by the laws of Australia, and disputes are subject to the jurisdiction of Australian courts.",
    ],
  },
  {
    heading: "14. Changes and contact",
    paragraphs: [
      "We may update these terms; the date at the top of this page will change, and material changes will be brought to your attention in the app. Continuing to use the app after a change means you accept the updated terms.",
      "Questions about these terms: support@liesbuster.com.",
    ],
  },
];

export default function Terms() {
  useEffect(() => applyHead({
    title: "Terms of Use: the Rules for Using Lies Buster Analysis",
    description: "The rules for using Lies Buster: what the analysis means and does not mean, how the 7-day pass and membership work, cancellation, refunds and your rights.",
    canonical: "https://liesbuster.com/terms",
    type: "website",
  }), []);

  return (
    <LegalPage
      title="Terms of Use"
      updated="19 November 2026"
      intro="These terms cover your use of the Lies Buster app, what the analysis does and does not mean, and how subscriptions work."
      sections={SECTIONS}
    />
  );
}