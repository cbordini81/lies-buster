import { Link } from "react-router-dom";

// The method, written out. The tour above says what the app gives you; this
// says how the reading is actually made, in terms someone can quote — which is
// what a search engine or an assistant needs before it will cite a page over a
// competitor that only says "paste your text here".
const MARKERS = [
  {
    title: "Distancing and hedging",
    body: "Wording that steps away from the action: “I think maybe it was sort of handled” instead of “I handled it”, “the money was moved” instead of “I moved the money”. Hedges such as sort of, kind of, I guess and I believe soften a claim until it can be withdrawn. A short, direct account usually owns its verbs.",
  },
  {
    title: "Over-explaining and detail that does not fit",
    body: "Detail that answers a question nobody asked, a timeline padded with irrelevant precision, or an explanation that arrives before any accusation. Statement-analysis work treats unrequested elaboration as worth a second look — never as proof of anything on its own.",
  },
  {
    title: "Minimising and unprompted reassurance",
    body: "“The usual stuff”, “it’s not a big deal”, “you’re overreacting” — language that shrinks the subject rather than answering it. Alongside it: reassurance nobody asked for, such as “I would never lie to you”. A denial offered before the question is a pattern, not a confession.",
  },
  {
    title: "Timeline, framing and the opening words",
    body: "Conflicting time references inside one account; injured-party framing, where the person answering becomes the one wronged (“why are you doing this to me?”); and the first few words of a reply, where pronouns and curses place the emphasis before the explanation has started.",
  },
];

export default function MethodologySection() {
  return (
    <section className="mt-12" aria-labelledby="method-heading">
      <h2 id="method-heading" className="font-heading text-2xl font-semibold sm:text-3xl">
        What the analysis actually reads
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-400 sm:text-base">
        Every result comes from the same place: the wording of the message itself. Nothing is
        inferred from tone of voice, from who the person is, or from what happened before. The
        text is checked for specific patterns, and each pattern that fires is shown back to you
        with the exact phrase that triggered it, so you can judge the finding rather than take it
        on trust.
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {MARKERS.map((marker) => (
          <div key={marker.title} className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5">
            <h3 className="font-heading text-base font-semibold text-amber-300">{marker.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">{marker.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="font-heading text-xl font-semibold">How the score is built</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            Each pattern carries a weight. The ones that fire are counted, weighted and combined
            into a truth score and a deceit score, then written up in plain language: what was
            found, where in the message it sits, and how to answer it. It is arithmetic on wording,
            not a probability that a person is lying.
          </p>
        </div>
        <div>
          <h2 className="font-heading text-xl font-semibold">What it cannot do</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            It cannot check facts, and it cannot tell whether a claim is true. A confident liar can
            pass it while an honest, anxious writer trips it — nerves look a great deal like
            deception on the page. Read the result as one more piece of evidence, and give the
            person the chance to explain.
          </p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-neutral-400">
        More on the scores and what they mean:{" "}
        <Link to="/faq" className="text-amber-300 underline underline-offset-4 hover:text-amber-200">
          the questions and answers
        </Link>
        . Worked examples:{" "}
        <Link
          to="/blog/how-to-tell-if-someone-is-lying-in-text-messages"
          className="text-amber-300 underline underline-offset-4 hover:text-amber-200"
        >
          how to tell if someone is lying through text
        </Link>{" "}
        and{" "}
        <Link
          to="/blog/10-signs-of-gaslighting-in-text-messages"
          className="text-amber-300 underline underline-offset-4 hover:text-amber-200"
        >
          10 signs of gaslighting in text messages
        </Link>
        .
      </p>
    </section>
  );
}