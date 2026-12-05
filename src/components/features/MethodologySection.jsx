import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { METHODOLOGY_COPY } from "@/lib/methodologyCopy";

// The method, written out. The tour above says what the app gives you; this
// says how the reading is actually made, in terms someone can quote — which is
// what a search engine or an assistant needs before it will cite a page over a
// competitor that only says "paste your text here".
//
// One component for every page that carries it — the tour, the questions page
// and the analyser — so the wording can never drift between them. `compact`
// only tightens the type and spacing for the analyser, where the block sits
// under the tool instead of on a page of its own.
export default function MethodologySection({ compact = false, className = "" }) {
  const { lang } = useLanguage();
  const c = METHODOLOGY_COPY[lang] || METHODOLOGY_COPY.en;

  const linkClass = "text-amber-300 underline underline-offset-4 hover:text-amber-200";
  const bodyText = compact ? "text-[13px] leading-relaxed text-neutral-400" : "text-sm leading-relaxed text-neutral-400";

  return (
    <section
      aria-labelledby="method-heading"
      className={`${compact ? "mt-10 border-t border-neutral-800 pt-8" : "mt-12"} ${className}`}
    >
      <h2
        id="method-heading"
        className={`font-heading font-semibold ${compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"}`}
      >
        {c.title}
      </h2>
      <p className={`mt-3 max-w-3xl ${compact ? "text-sm leading-relaxed text-neutral-400" : "text-sm leading-relaxed text-neutral-400 sm:text-base"}`}>
        {c.intro}
      </p>

      <div className={`grid sm:grid-cols-2 ${compact ? "mt-5 gap-4" : "mt-7 gap-5"}`}>
        {c.markers.map((marker) => (
          <div
            key={marker.title}
            className={`rounded-2xl border border-neutral-800 bg-neutral-900/50 ${compact ? "p-4" : "p-5"}`}
          >
            <h3 className={`font-heading font-semibold text-amber-300 ${compact ? "text-sm" : "text-base"}`}>
              {marker.title}
            </h3>
            <p className={`mt-2 ${bodyText}`}>{marker.body}</p>
          </div>
        ))}
      </div>

      {/* The line that says where the parameters came from carries the brand's
          own gold — the lit metal of the logo — so it reads as the app speaking
          in its own voice rather than as one more line of small print. */}
      <p className={`${compact ? "mt-4 text-[13px]" : "mt-5 text-sm"} font-medium leading-relaxed text-gold-light`}>{c.markersNote}</p>

      <div className={`grid sm:grid-cols-2 ${compact ? "mt-6 gap-5" : "mt-8 gap-6"}`}>
        <div>
          <h2 className={`font-heading font-semibold ${compact ? "text-lg" : "text-xl"}`}>{c.scoreTitle}</h2>
          <p className={`mt-2 ${bodyText}`}>{c.score}</p>
        </div>
        <div>
          <h2 className={`font-heading font-semibold ${compact ? "text-lg" : "text-xl"}`}>{c.cannotTitle}</h2>
          <p className={`mt-2 ${bodyText}`}>{c.cannot}</p>
        </div>
      </div>

      <p className={`mt-6 ${bodyText}`}>
        {c.more}{" "}
        <Link to="/faq" className={linkClass}>
          {c.faqLink}
        </Link>
        {". "}
        {c.examples}{" "}
        <Link to="/blog/how-to-tell-if-someone-is-lying-in-text-messages" className={linkClass}>
          {c.ex1}
        </Link>{" "}
        {c.and}{" "}
        <Link to="/blog/10-signs-of-gaslighting-in-text-messages" className={linkClass}>
          {c.ex2}
        </Link>
        .
      </p>
    </section>
  );
}