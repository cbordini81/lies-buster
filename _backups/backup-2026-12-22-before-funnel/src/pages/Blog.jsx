import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BlogCard from "@/components/blog/BlogCard";
import SoroBlog from "@/components/blog/SoroBlog";
import { applyHead } from "@/lib/blogHead";

const SITE = "https://liesbuster.com";

// Every article the publishing service has sent, newest first. Open to anyone,
// no account: it is the app's public writing.
export default function Blog() {
  const [articles, setArticles] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(
    () =>
      applyHead({
        title: "Lies Buster Blog: Spotting Manipulation in Messages",
        description:
          "Writing on how the wording of a message gives it away: manipulation, evasions, pressure and gaslighting, and what a linguistic analysis can and cannot tell you.",
        canonical: `${SITE}/blog`,
        type: "website",
      }),
    []
  );

  useEffect(() => {
    let alive = true;
    base44.entities.Article
      .filter({}, { sort: "-published_at", limit: 50 })
      .then((page) => {
        if (alive) setArticles(page?.items || []);
      })
      .catch((error) => {
        console.error("Blog: could not load articles", error);
        if (alive) setArticles([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  // The whole list is already loaded, so a keystroke filters it on the spot
  // instead of sending another request. Every word typed must appear somewhere.
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = !articles || terms.length === 0
    ? articles
    : articles.filter((article) => {
        const text = [
          article.title,
          article.subtitle,
          article.category,
          article.meta_description,
          article.content_markdown,
          ...(article.markdown_parts || []),
          ...(article.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return terms.every((term) => text.includes(term));
      });

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the analyser
        </Link>

        <header className="mt-8 border-b border-neutral-800 pb-6">
          <h1 className="font-heading text-3xl font-semibold sm:text-4xl">Blog</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            How wording gives a message away, and how to read the signals for yourself.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Most of what gives a message away is small: a detail that arrives too
            late, a question answered sideways, a promise where a fact was asked
            for. These pieces take one signal at a time and show it in real
            wording, so you can start noticing it in your own messages rather
            than taking our word for it.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Everything here is written to be read without the analyser open, and
            each piece ends with the phrases worth watching. If you would rather
            see the reading first, paste the message into the analyser and come
            back with the quotes in front of you.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            Pieces are added as they are written, newest first. Nothing here is
            generated to fill a page: each one covers a signal the analyser
            actually looks for, and says what that signal is worth on its own.
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
            The writing falls into two halves: pieces that name a signal and show
            it in real wording, and pieces that set out what an analysis can and
            cannot tell you. If a message has left you unsure, start with the
            ones on evasion and pressure — they are the pieces readers come back
            to.
          </p>
        </header>

        {/* The Soro blog, embedded under the intro. */}
        <SoroBlog />

        {articles && articles.length > 0 && (
          <div className="relative mt-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search articles by title or keyword"
              aria-label="Search articles"
              className="w-full rounded-full border border-neutral-800 bg-neutral-900 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-neutral-500 focus:border-amber-400/60 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {articles === null && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="h-64 animate-pulse rounded-2xl border border-neutral-800 bg-neutral-900/60" />
            ))}
          </div>
        )}

        {articles?.length === 0 && (
          <p className="mt-10 text-sm text-neutral-400">No articles yet. Check back shortly.</p>
        )}

        {articles && articles.length > 0 && visible.length === 0 && (
          <p className="mt-10 text-sm text-neutral-400">
            No articles match “{query.trim()}”.
          </p>
        )}

        {visible && visible.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {visible.map((article) => (
              <BlogCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}