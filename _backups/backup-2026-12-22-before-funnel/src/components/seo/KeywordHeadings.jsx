import { Link } from "react-router-dom";

// The two subjects most people arrive searching for, written out under the
// tool with a real heading each. A title tag alone cannot rank for them: the
// page has to say something about gaslighting and about narcissistic abuse, in
// text a crawler reads and a person can act on. Each block ends on the article
// that goes deeper, so the page also feeds the internal links.
const SECTIONS = [
  {
    heading: "Signs of gaslighting in a text message",
    body: "Gaslighting rarely arrives as one dramatic line. It shows up as a pattern: what you said being rewritten a day later, a memory you are told never happened, concern for your feelings used to close a conversation you were not finished with. Lies Buster shows you the exact wording that carries the pattern, so you can look at the sentence instead of arguing about your own recall.",
    to: "/blog/10-signs-of-gaslighting-in-text-messages",
    label: "Read the ten signs of gaslighting in text messages",
  },
  {
    heading: "Narcissist abuse: what the messages look like",
    body: "In writing, narcissistic abuse often reads as pressure dressed up as care: flattery that lands just before a demand, blame that reaches you before you can answer, warmth that turns cold the moment you say no. The analysis marks the phrases doing that work and explains why they read the way they do, and leaves the judgement about the person to you.",
    to: "/blog/narcissistic-text-messages",
    label: "Read the eight patterns of narcissistic text messages",
  },
];

export default function KeywordHeadings({ className = "" }) {
  return (
    <section className={`mt-10 border-t border-neutral-800 pt-8 ${className}`}>
      <div className="grid gap-7 sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <div key={section.heading}>
            <h2 className="font-heading text-xl font-semibold sm:text-2xl">{section.heading}</h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">{section.body}</p>
            <Link
              to={section.to}
              className="mt-3 inline-block text-sm text-amber-300 underline underline-offset-4 hover:text-amber-200"
            >
              {section.label}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}