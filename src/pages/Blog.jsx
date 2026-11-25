import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BlogCard from "@/components/blog/BlogCard";
import { applyHead } from "@/lib/blogHead";

const SITE = "https://liesbuster.com";

// Every article the publishing service has sent, newest first. Open to anyone,
// no account: it is the app's public writing.
export default function Blog() {
  const [articles, setArticles] = useState(null);

  useEffect(
    () =>
      applyHead({
        title: "Blog — Lies Buster",
        description:
          "Writing on how a message's wording gives it away: manipulation, evasions, pressure, and what a linguistic analysis can and cannot tell you.",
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
        </header>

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

        {articles && articles.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {articles.map((article) => (
              <BlogCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}