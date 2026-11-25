import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function formatArticleDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

export default function BlogCard({ article }) {
  const date = formatArticleDate(article.published_at);

  return (
    <Link
      to={`/blog/${article.slug}`}
      className="group block overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/60 transition-colors hover:border-amber-400/50"
    >
      {article.image_url && (
        <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-800">
          <Image
            src={article.image_url}
            alt={article.title || ""}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="p-5">
        {article.category && (
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            {article.category}
          </span>
        )}
        <h2 className="mt-2 font-heading text-xl font-semibold leading-snug text-white group-hover:text-amber-300">
          {article.title}
        </h2>
        {article.subtitle && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-400">{article.subtitle}</p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
          {article.author_name && <span>{article.author_name}</span>}
          {article.author_name && date && <span aria-hidden="true">·</span>}
          {date && <span>{date}</span>}
          {article.read_time && <span aria-hidden="true">·</span>}
          {article.read_time && <span>{article.read_time}</span>}
        </div>
      </div>
    </Link>
  );
}