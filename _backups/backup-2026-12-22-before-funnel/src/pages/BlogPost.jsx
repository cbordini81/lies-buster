import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { applyHead, markNotFound } from "@/lib/blogHead";
import { formatArticleDate } from "@/components/blog/BlogCard";

const SITE = "https://liesbuster.com";

// One article at /blog/<slug>, rendered from the HTML the publishing service
// sent. A slug that is not in the table is a real 404, never an empty page with
// a 200 behind it.
export default function BlogPost() {
  const { slug } = useParams();
  // The platform's own 404 detection reads the page for the exact sentence
  // below, using the address without its leading slash. Spelling it out with
  // the real path is what turns this screen into a noindex for crawlers.
  const pageName = useLocation().pathname.substring(1);
  const [article, setArticle] = useState(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    let alive = true;
    setState("loading");
    setArticle(null);

    base44.entities.Article
      .filter({ slug }, { limit: 1 })
      .then((page) => {
        if (!alive) return;
        const found = (page?.items || [])[0];
        if (found) {
          setArticle(found);
          setState("ready");
        } else {
          setState("missing");
        }
      })
      .catch((error) => {
        console.error("BlogPost: could not load the article", error);
        if (alive) setState("error");
      });

    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (state === "ready" && article) {
      return applyHead({
        title: article.meta_title || article.title || "Lies Buster",
        description: article.meta_description || article.subtitle || "",
        canonical: `${SITE}/blog/${article.slug}`,
        image: article.image_url,
        type: "article",
        jsonLd: article.json_ld_schema || null,
      });
    }
    if (state === "missing") return markNotFound();
  }, [state, article]);

  if (state === "loading") {
    return (
      <div className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <div className="h-4 w-28 animate-pulse rounded bg-neutral-800" />
          <div className="mt-8 h-9 w-4/5 animate-pulse rounded bg-neutral-800" />
          <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-neutral-800" />
          <div className="mt-10 space-y-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="h-4 w-full animate-pulse rounded bg-neutral-900" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state === "missing") {
    return (
      <div className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-6xl font-light text-neutral-700">404</p>
          <h1 className="mt-4 font-heading text-2xl font-semibold">This article isn't here</h1>
          <p className="mt-3 text-sm text-neutral-400">
            The page "{pageName}" could not be found in this application.
          </p>
          <p className="mt-2 text-sm text-neutral-500">
            It may have been taken down, or the address may be wrong.
          </p>
          <Link
            to="/blog"
            className="mt-8 inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
          >
            Read the blog
          </Link>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="min-h-screen bg-neutral-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-heading text-2xl font-semibold">The article couldn't be loaded</h1>
          <p className="mt-3 text-sm text-neutral-400">Please try again in a moment.</p>
          <Link
            to="/blog"
            className="mt-8 inline-flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to the blog
          </Link>
        </div>
      </div>
    );
  }

  const date = formatArticleDate(article.published_at);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          All articles
        </Link>

        <article className="mt-8">
          <header>
            {article.category && (
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                {article.category}
              </span>
            )}
            <h1 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
              {article.title}
            </h1>
            {article.subtitle && (
              <p className="mt-4 text-base leading-relaxed text-neutral-400 sm:text-lg">
                {article.subtitle}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-neutral-800 pb-6 text-xs text-neutral-500">
              {article.author_name && <span>{article.author_name}</span>}
              {article.author_name && date && <span aria-hidden="true">·</span>}
              {date && <span>{date}</span>}
              {article.read_time && <span aria-hidden="true">·</span>}
              {article.read_time && <span>{article.read_time}</span>}
            </div>
          </header>

          {article.image_url && (
            <div className="mt-8 overflow-hidden rounded-2xl bg-neutral-900">
              <Image
                src={article.image_url}
                alt={article.title || ""}
                className="h-auto w-full object-cover"
              />
            </div>
          )}

          <div
            className="article-body mt-10"
            dangerouslySetInnerHTML={{
              __html:
                (article.content_parts?.length
                  ? article.content_parts.join("")
                  : article.content_html) || "",
            }}
          />
        </article>

        <div className="mt-14 border-t border-neutral-800 pt-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            All articles
          </Link>
        </div>
      </div>
    </div>
  );
}