import React, { useEffect } from "react";
import LegalPage from "@/components/LegalPage";
import { applyHead } from "@/lib/blogHead";

const SECTIONS = [
  {
    heading: "1. Who we are",
    paragraphs: [
      "Lies Buster is an app operated from Australia. In this policy, \"we\", \"us\" and \"our\" mean Lies Buster, and \"you\" means the person using the app.",
      "You can contact us about anything in this policy at support@liesbuster.com.",
    ],
  },
  {
    heading: "2. What we collect",
    paragraphs: [
      "Account details: your name, email address and password (stored in hashed form by our authentication provider), or the identifier returned when you sign in with Google or Apple. We also store the language you choose.",
      "The text you submit for analysis, and the results we produce from it. Analyses you choose to keep are saved in your history so you can reopen and compare them later.",
      "Birth details you enter for the astrology, full moon, twin flame and soul features: date, time, place of birth, and the map coordinates of that place. For readings about two people, we also store the second person's details you enter.",
      "Community content: communities, threads, replies, direct messages you send, and the display name shown with them.",
      "Support messages you send us, including the email address you give so we can reply.",
      "Subscription information: your plan, renewal status and the identifiers our payment providers return. We never receive or store your full card number — payment details are entered directly with Stripe, PayPal, or the app store you purchased through.",
      "Basic technical data: your IP address (used briefly to rate-limit abuse such as spam or automated requests), browser and device type, and small preferences stored in your browser.",
    ],
  },
  {
    heading: "3. How we use it",
    paragraphs: [
      "To provide the app: analysing the text you submit, producing readings and opinions, showing your history and trends, and running the community and support features.",
      "To take payment, manage your free trial and subscription, and handle cancellation or billing questions.",
      "To keep the app safe and working: preventing spam, abuse and automated scraping, and diagnosing faults.",
      "To reply to you when you contact support, and to meet our legal and accounting obligations.",
      "We do not sell your personal information, and we do not run advertising networks or cross-site tracking pixels in the app.",
    ],
  },
  {
    heading: "4. Automated and AI processing",
    paragraphs: [
      "Some features (such as expert opinions, daily guidance, tarot, astrology and soul readings) are generated with the help of third-party AI model providers. The text or birth details needed for that specific reading are sent to the provider, processed on our behalf to produce the result, and the result is saved to your account.",
      "Analysis results are indicators based on language patterns. They are not determinations of fact about any person.",
    ],
  },
  {
    heading: "5. Who we share it with",
    paragraphs: [
      "Service providers who run parts of the app for us: our hosting, database and authentication provider (Base44), our AI model providers, our mapping and place-lookup service, and our payment processors (Stripe and PayPal).",
      "Apple and Google, where you downloaded the app from their store or purchased a subscription through them. Their own privacy policies apply to what they collect.",
      "Authorities or other parties where we are required to by law, or where it is necessary to protect someone's safety or our legal rights.",
      "We do not otherwise disclose your information to third parties.",
    ],
  },
  {
    heading: "6. Information about other people",
    paragraphs: [
      "Text you analyse, and the second person's birth details you enter for a reading, may contain personal information about someone else. Please only submit text and details you have a lawful right to share. We use that information solely to produce the result you asked for, we do not use it for any other purpose, and it is stored in your account until you delete it.",
    ],
  },
  {
    heading: "7. Storage and security",
    paragraphs: [
      "Your information is stored on servers operated by our hosting provider, with access controls that limit each account to its own records. Data is encrypted in transit.",
      "No service can promise perfect security, but we take reasonable steps to protect what you give us and to limit how much we hold.",
    ],
  },
  {
    heading: "8. How long we keep it, and deleting your account",
    paragraphs: [
      "We keep your information while your account is open so your history and readings remain available to you.",
      "You can delete your account from inside the app (the account or settings menu). Deleting your account removes your account record together with your saved analyses, readings, community posts and messages, birth details and notification records. This cannot be undone.",
      "We may retain limited records where the law requires it — for example, payment and tax records — and backups may take a short period to expire. Where a message or post has already been shared with other people in the community, copies of it may remain in their view.",
      "If you cannot open the app, you can still have everything deleted: email support@liesbuster.com from the address on the account and ask us to delete it. We verify the request, delete the account and its content, and reply to confirm, normally within 30 days. Deleting your account does not cancel a subscription bought through the App Store or Google Play — cancel that in your store's subscription settings first, or you will keep being charged by the store.",
    ],
  },
  {
    heading: "9. Your rights",
    paragraphs: [
      "You may ask us for a copy of the personal information we hold about you, ask us to correct it, ask us to delete it, or ask us to stop using it for a particular purpose. Most of it you can see and change yourself in the app.",
      "To make a request, email support@liesbuster.com. We will respond within a reasonable time. If you are in the EU or UK, you also have the rights those laws give you, including the right to object and to data portability.",
      "If you are not satisfied with our response, you can complain to the Office of the Australian Information Commissioner (oaic.gov.au), or to your local data protection authority.",
      "We do not sell your personal information, and we do not share it for cross-context behavioural advertising. We will not refuse you service or charge you differently because you exercised any of these rights.",
    ],
  },
  {
    heading: "10. Cookies and local storage",
    paragraphs: [
      "We use a small amount of browser storage that the app needs to work: a sign-in session, your language choice, whether you have seen an introduction or explainer, and whether you turned ambient sound off.",
      "We do not use advertising cookies or third-party tracking that follows you across other sites.",
    ],
  },
  {
    heading: "11. Children",
    paragraphs: [
      "Lies Buster is intended for adults. It is not directed to anyone under 18, and we do not knowingly collect information from children. If you believe a child has created an account, contact us and we will delete it.",
    ],
  },
  {
    heading: "12. Where your information is processed",
    paragraphs: [
      "Our providers may process and store information in countries other than yours, including the United States and the European Union. Where information leaves Australia, we take reasonable steps to ensure it remains protected to a standard consistent with Australian privacy law.",
    ],
  },
  {
    heading: "13. Changes to this policy",
    paragraphs: [
      "If we change how we handle personal information, we will update this page and change the date at the top. Significant changes will be brought to your attention in the app.",
    ],
  },
  {
    heading: "14. The Android Accessibility Service (optional)",
    paragraphs: [
      "On Android, Lies Buster can show a small button over a message you select in another app, so that one message can be sent to Lies Buster to be read. This is the only feature that uses Android's Accessibility Service. It is switched off unless you turn it on yourself in Settings → Accessibility → Lies Buster, and you can switch it off there at any time. The rest of the app keeps working without it: you can paste a message, or share one into Lies Buster from any app.",
      "When it is on, the service reads the text of the message you tap or select — and the conversation on screen only if you hold the on-screen button to read the whole thread. It does not read passwords, it does not read what you type into text fields, it does not read other screens, and it never changes your device settings or acts in other apps on your behalf.",
      "The message you tap is sent over HTTPS to be scored. It is not stored on our servers, and no copy of the words is kept on your phone: only the score, and a short one-way fingerprint used to recognise the same message, stay on the device. Nothing read by the service is used for advertising, sold, or shared for any other purpose.",
      "Before the switch is offered, the app shows in full what the service reads, what it never reads, and what leaves the phone. The phone's Accessibility settings are opened only after you agree, and declining leaves every other way of using the app in place.",
    ],
  },
  {
    heading: "15. Contact",
    paragraphs: [
      "Questions about privacy, or a request about your information: support@liesbuster.com.",
    ],
  },
];

export default function Privacy() {
  useEffect(() => applyHead({
    title: "Privacy Policy: How Lies Buster Handles Your Messages",
    description: "What Lies Buster collects, why, and how to have it deleted. Nothing you paste is ever shared with anyone else, and you can ask for everything to be removed.",
    canonical: "https://liesbuster.com/privacy",
    type: "website",
  }), []);

  return (
    <LegalPage
      title="Privacy Policy"
      updated="22 December 2026"
      intro="This policy explains what information Lies Buster collects, why, who it is shared with, and how you can get it deleted. It applies to the app and to liesbuster.com."
      sections={SECTIONS}
    />
  );
}