import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import LegalLinks from "@/components/LegalLinks";

export default function LegalPage({ title, updated, intro, sections }) {
  return (
    <div className="min-h-screen bg-neutral-950 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Lies Buster
        </Link>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-neutral-500">
          Last updated {updated}
        </p>
        {intro && <p className="mt-4 text-sm leading-relaxed text-neutral-400">{intro}</p>}

        <div className="mt-9 space-y-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-base font-semibold text-white">{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} className="mt-2.5 text-sm leading-relaxed text-neutral-400">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 border-t border-neutral-800 pt-6">
          <LegalLinks />
        </div>
      </div>
    </div>
  );
}