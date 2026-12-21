import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, HelpCircle } from "lucide-react";
import { applyHead } from "@/lib/blogHead";
import FeatureCard from "@/components/features/FeatureCard";
import MethodologySection from "@/components/features/MethodologySection";
import BrandMark from "@/components/BrandMark";
import { FEATURES_SHOWCASE } from "@/lib/featuresShowcase";

const SITE = "https://liesbuster.com";

// The tour of everything the app does. Public, no account, and the page a link
// in an article, an email or a post should land on when the point is to show
// what Lies Buster actually gives you.
export default function Features() {
  useEffect(
    () =>
      applyHead({
        title: "Twin Flames, Tarot Online & Text Analysis | Lies Buster",
        description:
          "Everything Lies Buster does: message analysis, twin flames readings, real tarot online, natal and synastry charts, a daily brief and a community. Three free analyses, no account needed.",
        canonical: `${SITE}/features`,
        type: "website",
      }),
    []
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-14">
        <BrandMark size="lg" className="mb-7" />

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-amber-400/60 bg-neutral-900/80 px-4 py-2 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400/10 hover:text-amber-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the analyser
        </Link>

        <header className="mt-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            What's inside
          </p>
          <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight sm:text-5xl">
            Everything Lies Buster does
          </h1>
          <p className="mt-4 text-base leading-relaxed text-neutral-400 sm:text-lg">
            One app for reading the message, reading the pattern, and reading the sky above
            it. Start with a single text — then stay for the rest.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
            >
              Try it free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/plans"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-6 py-3 text-sm font-medium text-neutral-300 transition-colors hover:border-amber-400/60 hover:text-white"
            >
              See the plans
            </Link>
          </div>
        </header>

        <section className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES_SHOWCASE.map((feature) => (
            <FeatureCard key={feature.key} feature={feature} />
          ))}
        </section>

        <MethodologySection />

        <section className="mt-12 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 sm:p-8">
          <h2 className="font-heading text-xl font-semibold sm:text-2xl">How it starts</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            <div>
              <p className="text-sm font-semibold text-amber-400">Three free analyses</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                No account, no card. Paste a message and see exactly what the app does with it.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-400">Seven days free</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                Sign up and your first week is free. You are only charged when the trial ends
                on day eight.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-400">Unlocked by use</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                The deeper features open as you run analyses — a number of analyses, never
                extra payments.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-12 border-t border-neutral-800 pt-8 text-center">
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
            Start with one message
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-400">
            That is usually enough to know whether it is telling you something. A
            pattern-recognition tool, not a lie detector — the decision stays yours.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
            >
              Analyse a message
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:border-amber-400/60 hover:text-white"
            >
              <BookOpen className="h-4 w-4" />
              Read the blog
            </Link>
            {/* The questions sit here, under About us, rather than under the
                analyser: this is the page that explains the app, so it is where
                someone looking for an explanation has already arrived, and the
                crawler reaches it from the same place. */}
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:border-amber-400/60 hover:text-white"
            >
              <HelpCircle className="h-4 w-4" />
              Frequently asked questions
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}