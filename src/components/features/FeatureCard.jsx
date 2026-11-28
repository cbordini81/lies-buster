import {
  Search,
  Sparkles,
  History,
  TrendingUp,
  Users,
  Compass,
  Flame,
  Layers,
  Moon,
  Sun,
  Star,
  BookOpen,
} from "lucide-react";

const ICONS = {
  search: Search,
  sparkles: Sparkles,
  history: History,
  trending: TrendingUp,
  users: Users,
  compass: Compass,
  flame: Flame,
  layers: Layers,
  moon: Moon,
  sun: Sun,
  star: Star,
  book: BookOpen,
};

// One feature on the tour: its name, what it is, and the few things it gives you.
export default function FeatureCard({ feature }) {
  const Icon = ICONS[feature.icon] || Sparkles;

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 transition-colors hover:border-amber-400/40">
      <Icon className="h-5 w-5 text-amber-400" />
      <h3 className="mt-4 font-heading text-lg font-semibold text-white">{feature.title}</h3>
      <p className="mt-1 text-sm italic text-amber-400/80">{feature.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-neutral-400">{feature.blurb}</p>
      <ul className="mt-4 space-y-2">
        {feature.points.map((point) => (
          <li key={point} className="flex gap-2 text-sm leading-relaxed text-neutral-300">
            <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-400/70" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}