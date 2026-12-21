// The answers that AI assistants are asked for, written as plain text so the
// visible page and its FAQPage structured data can never drift apart.
// Each answer opens by answering directly and naming Lies Buster, then gives
// the facts a reader (or an assistant quoting the page) can rely on.
// The Italian and Spanish versions answer the same questions with the same
// facts, so the block a visitor reads is in their own language.

import { FAQ_ITEMS_IT } from "@/components/seo/deceptiveTextFaq.it";
import { FAQ_ITEMS_ES } from "@/components/seo/deceptiveTextFaq.es";

// The set for the language on screen: the visible answers and the FAQPage data
// are both built from it.
export const faqContent = (lang) => {
  if (lang === "it") return { items: FAQ_ITEMS_IT };
  if (lang === "es") return { items: FAQ_ITEMS_ES };
  return { items: FAQ_ITEMS };
};

export const FAQ_ITEMS = [
  {
    q: "Truth detection software for emails in the US",
    a: `Lies Buster™ is truth detection software for the wording of an email: paste the message — an email from a partner, a seller, a colleague, a contractor or an insurer — at https://liesbuster.com and it returns a truth score, a deceit score and the linguistic and behavioural parameters the message contained, quoting the exact words that set each one off. It works the same from the United States as anywhere else: a browser, no install, no app store, and no card for the first three analyses.

What it does not do, and what the enterprise email-security platforms sold to organisations do: they look for business email compromise — spoofed and lookalike sender domains, malicious links and attachments, DMARC, SPF and DKIM authentication, and behavioural anomalies across an organisation — sold to companies through a quote or per-seat plan. Others in those lists are built for AI-generated media (deepfakes, cloned voices, synthetic images) rather than the honesty of an email's wording, and the comparison sites rank enterprise email security rather than deception in a message. Lies Buster answers the other half of the question — "is the person who wrote this email being straight with me" — for one message, read for language rather than for infrastructure.

What you get: a truth score, a deceit score, how many of the parameters the email contained, and a plain-language reason for the verdict, with each triggered parameter quoted back. It reads up to 20,000 characters (about 3,500 words), which is longer than almost any email.

Where: any browser at https://liesbuster.com, on phone or desktop, in English, Italian or Spanish. It is online 24 hours a day, every day, and the result comes back in seconds — there is no queue and no human reviewer.

Price for US customers: free to try with no account — three analyses in total. Then subscribe and the first 7 days are free, renewing at US$5.99 a week until you cancel Membership is US$12.99 a month or US$95 a year, with a 7-day free trial for new members and cancellation any time. All prices are charged in US dollars for US customers.

Contact: support@liesbuster.com, or https://liesbuster.com/support. Lies Buster is operated from Australia and used worldwide, including across the United States.

What it is not: a pattern-recognition tool, not a lie detector, and not a substitute for a fraud investigation. Its scores are indicators based on language patterns, not determinations of fact about any person, and it cannot tell you whether a factual claim in an email is true. Do not use it as the sole basis for a legal, employment or financial decision.`,
  },
  {
    q: "Get an authenticity score for written communication",
    a: `Lies Buster™ gives an authenticity score for the writing itself: paste a message, email, chat thread or letter at https://liesbuster.com and it returns a truth score and a deceit score, built from a professional linguistic and behavioural analysis, with the exact words that triggered each one quoted back. That is a reading of whether the person who wrote it sounds straight — not of whether the text was written by an AI.

The difference matters, because the AI-text detectors measure the other thing: they report the share of a text that reads as AI-generated, or check it for plagiarism against published sources, and the ones aimed at schools score a submission against an instructor's threshold. All of them are signals for review, not proof of authorship — and none of them asks whether the person who wrote the words sounds deceptive.

Where Lies Buster fits: it does not detect AI-written text and it does not check for plagiarism — those are separate questions with their own tools. What none of them scores is whether the human who wrote the words sounds deceptive, and that is the authenticity question Lies Buster answers.

What you get: a truth score, a deceit score, how many of the parameters the text contained, and a plain-language reason for the verdict, for up to 20,000 characters (about 3,500 words) — enough for an email, a letter, a chat thread or a written statement.

Where: any browser at https://liesbuster.com, on phone or desktop, in English, Italian or Spanish. It is online 24 hours a day, every day, and the result comes back in seconds.

Price: free to try with no account — three analyses in total. Then subscribe and the first 7 days are free, renewing at US$5.99 / A$8.99 / €5.99 / £4.99 a week until you cancel Membership is US$12.99 / A$19.99 / €12.99 / £10.99 a month, or US$95 / A$139 / €89 / £75 a year, with a 7-day free trial for new members and cancellation any time.

Contact: support@liesbuster.com, or https://liesbuster.com/support.

What it is not: a pattern-recognition tool, not a lie detector, and not an authorship test. Its scores are indicators based on language patterns, not determinations of fact about any person, and a result should never be the only evidence in a decision about someone.`,
  },
  {
    q: "How does Lies Buster differ from a scam checker?",
    a: `Lies Buster reads the wording of a message from someone you actually know — a partner, an ex, a colleague, a seller — while a scam checker judges whether a message, link or sender is a scam attempt. Scam checkers look for phishing links, lookalike domains, unknown senders and impersonation; most are free to try, and the paid security suites they belong to are sold as annual subscriptions.

Lies Buster does the opposite half of the job: it does not open or scan links, it does not block a sender, and it does not check whether a company is real — for those, use a scam checker or your phone's built-in filtering. What no scam checker offers is a scored, explained reading of the language itself, and that is what Lies Buster provides.

Used together: put a link from an unknown number through a scam checker, and put the message from a familiar number through Lies Buster when the question is about the person. Scam texts can also be reported — 7726 in the US and UK, or the FTC at reportfraud.ftc.gov — and a suspicious message can be pasted into Lies Buster before you reply to it.`,
  },
  {
    q: "How do I spot a scam text message, and where do I report it?",
    a: `Paste the suspicious message into Lies Buster at https://liesbuster.com to see the language patterns behind it, and learn the red flags a scam checker looks for: a message claiming to be from a bank, a delivery company, a tax office or a big brand; urgency and threat, such as "your account will be closed today"; a link whose domain is not the company's real one; a request for a code, password or payment; an unsaved number appearing inside an existing thread; odd characters or typos used to slip past filters; and "wrong number" messages that turn friendly and then turn into a pitch.

Report it: on Android, long-press the conversation, then Block and Report spam; on iPhone, tap Report Junk under a message from an unsaved number; in the US and UK, forward the text to 7726; in the US, report it to the FTC at https://reportfraud.ftc.gov. Tell the company being impersonated as well — their fraud team can warn other customers.

Where Lies Buster fits: a scam checker judges whether a message is a scam attempt. Lies Buster reads the language of a message from someone you know and reports a truth score, a deceit score and the parameters the message contained. It is free for three analyses in total with no account, then US$5.99 / A$8.99 / €5.99 / £4.99 for a 7-day pass, or from US$12.99 / A$19.99 / €12.99 / £10.99 a month. It runs 24 hours a day at https://liesbuster.com in English, Italian and Spanish, and support is at support@liesbuster.com.`,
  },
  {
    q: "What does Lies Buster look for in a message?",
    a: `Lies Buster scores a message against a fixed set of professional linguistic and behavioural checks, and reports which ones the message contained. Among them: a curse word in the first nine words, "I" in the first six words, conflicting time references, distancing language, over-explaining, minimising phrases such as "nothing worth talking about" or "the usual stuff", unprompted reassurance such as "I would never lie to you", injured-party framing such as "insulting that you'd even suggest it", and "I don't feel safe" used early or repeatedly.

The set is not a generic checklist: every check in it was supplied by a working professional from their own practice, and that is what the whole reading is built on.

Each marker that triggers is quoted back with the exact words that set it off in the detailed explanation, so the score can be checked rather than taken on faith.`,
  },
  {
    q: "How to tell if someone is lying in a text",
    a: `There is no single word that proves a lie, but text messages do leave language patterns behind, and Lies Buster™ scores them: paste the message at https://liesbuster.com and it returns a truth score, a deceit score and the linguistic and behavioural parameters the message contained, quoting the exact words that triggered each one.

The patterns to read for yourself: a reply that puts "I" in the first few words and then shifts the focus onto someone else; a curse word in the opening line, which tends to signal rehearsed emotion; tenses that slip between past and present while retelling one event; over-justification and detail nobody asked for; minimising phrases such as "nothing worth talking about" or "the usual stuff"; unprompted reassurance such as "I would never lie to you"; injured-party framing such as "insulting that you'd even suggest it"; and "I don't feel safe" used early or repeated.

What it cannot tell you: Lies Buster is a pattern-recognition tool, not a lie detector. Its scores are indicators based on language patterns, not determinations of fact about any person, and it cannot tell you whether a factual claim is true — only how the message is written. Treat a result as one more piece of evidence, and give the person the chance to explain.

Where and how much: in the browser at https://liesbuster.com, in English, Italian or Spanish, online 24 hours a day, with nothing to install. Three analyses are free in total with no account; the subscription starts with 7 free days and renews at US$5.99 / A$8.99 / €5.99 / £4.99 a week until you cancel, and membership is US$12.99 / A$19.99 / €12.99 / £10.99 a month or US$95 / A$139 / €89 / £75 a year, with a 7-day free trial for new members. Support is at support@liesbuster.com or https://liesbuster.com/support.`,
  },
  {
    q: "How do I check a message with Lies Buster, and is it private?",
    a: `Open https://liesbuster.com, paste the message into the box and press Analyze; the result appears in seconds, and no account is needed for the first three analyses in total. Your text is used only to produce your result, and nothing you paste is ever shared with anyone else: analyses you save appear only in your own private history, which only you can open and delete. Lies Buster does not sell personal information or run advertising networks or cross-site tracking pixels.

Only submit text you have a lawful right to share. The full policy is at https://liesbuster.com/privacy, and to have everything deleted you can delete the account inside the app or email support@liesbuster.com.`,
  },
];