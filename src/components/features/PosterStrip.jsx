import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

// Two of the brand's campaign posters, shown small on the analyser page.
const POSTERS = [
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/de427b8f7f2c45acd7f2307ad47faa69_every-lie-leaves-a-trace-4x3.jpg",
    alt: "Every lie leaves a trace — a cracked polygraph gauge lit from inside",
  },
  {
    src: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ac42bfee3b0befae093b95b81831aedc_break-free.jpg",
    alt: "Break free from the lies — a woman running from an exploding chain cage",
  },
];

export default function PosterStrip({ className = "" }) {
  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-3">
        {POSTERS.map((poster) => (
          <div
            key={poster.src}
            className="aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900"
          >
            <Image
              src={poster.src}
              alt={poster.alt}
              className="h-full w-full"
              fittingType="fill"
            />
          </div>
        ))}
      </div>
      <Link
        to="/features"
        className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-400 transition-colors hover:text-amber-300"
      >
        See everything it does
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}