import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Eye, Sparkles, LogIn, ChevronDown } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import { playClickSound } from "@/lib/clickSound";
import { memberKey } from "@/lib/introMark";

const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

const IS_PREVIEW = import.meta.env.DEV || window.location.hostname.startsWith("preview-sandbox--");

// `flat` renders it as the desktop strip it becomes under the analyser: no card,
// no fill, just the words — the phone card keeps its box.
export default function FirstVisitIntro({ forceOpen = false, onClose, flat = false }) {
  const { t } = useTranslation();
  const { user, isLoadingAuth } = useAuth();
  // Decided on the first render, not in an effect: the card sits above the
  // analyser, so inserting it a moment after the page painted pushed the whole
  // landing page down. A visitor always meets it, a member meets it once.
  const [visible, setVisible] = useState(() => {
    if (IS_PREVIEW) return true;
    if (!user?.id) return true;
    try {
      return !localStorage.getItem(memberKey(user.id));
    } catch (e) {
      return true;
    }
  });
  // The card opens as a short summary so the analyser and its Analyze button
  // stay above the fold; the full text is one tap away.
  const [expanded, setExpanded] = useState(false);
  const decided = useRef(false);

  useEffect(() => {
    if (IS_PREVIEW) return; // the builder preview always shows it
    // Decide once, and only once the member is known, so the flag read is this
    // member's own.
    if (decided.current || isLoadingAuth) return;
    decided.current = true;
    // A visitor always meets the card: it is the first thing the site shows,
    // every time it is opened, and nothing is remembered about them. A member
    // meets it once, then never again.
    if (!user?.id) {
      setVisible(true);
      return;
    }
    try {
      if (!localStorage.getItem(memberKey(user.id))) setVisible(true);
    } catch (e) {
      setVisible(true);
    }
  }, [user?.id, isLoadingAuth]);

  useEffect(() => {
    if (!forceOpen) return;
    // Asked for on purpose ("Show intro again"), so it opens in full.
    setVisible(true);
    setExpanded(true);
  }, [forceOpen]);

  const dismiss = () => {
    // Only a member is marked: a visitor is meant to meet the card again.
    if (user?.id) {
      try {
        localStorage.setItem(memberKey(user.id), "1");
      } catch (e) {
        // ignore
      }
    }
    setVisible(false);
    if (onClose) onClose();
  };

  if (!visible) return null;

  // The card sits in the page, never over it. A full-screen cover left the first
  // screen showing nothing but this card, which made the site read as a gate
  // that had to be dismissed before anything could be seen — and it hid the
  // analyser and the questions underneath it.
  return (
    <div className={flat ? "" : "mb-4"}>
      <div className={flat ? "w-full" : "w-full rounded-2xl border border-amber-500/20 bg-neutral-900 p-3.5 sm:p-5 shadow-xl"}>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg overflow-hidden shrink-0 ring-1 ring-amber-500/20">
            <Image src={LOGO_URL} alt="Lies Buster logo" className="w-full h-full" fittingType="fill" />
          </div>
          {/* Not a heading: the page's h1 is the analyser's benefit headline,
              and this card sits above it. */}
          <div className="text-[15px] leading-snug font-semibold text-amber-300 sm:text-base">{t("intro.title")}</div>
        </div>
        {/* The short summary always shows: it is what makes the first screen
            explain itself without pushing the tool off it. */}
        <p className="mt-2 text-[13px] leading-relaxed text-neutral-300 sm:mt-2.5 sm:text-sm">{t("intro.summary")}</p>
        <button
          onClick={() => { playClickSound(); setExpanded((v) => !v); }}
          aria-expanded={expanded}
          className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-amber-300 hover:text-amber-200 transition"
        >
          {expanded ? t("intro.less") : t("intro.more")}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform${expanded ? " rotate-180" : ""}`} />
        </button>
        {expanded &&
        <div className="mt-3.5 space-y-3 text-[13px] leading-relaxed text-neutral-300 sm:mt-4 sm:space-y-4 sm:text-sm">
          <p className="flex items-start gap-2.5">
            <Eye className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
            <span>{t("intro.whatItDoes")}</span>
          </p>
          <p className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />
            <span>{t("intro.expert")}</span>
          </p>
          <p className="flex items-start gap-2.5">
            <LogIn className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
            {/* One short line each: what is free, when it renews, the price,
                then what else is included — never one dense sentence. */}
            <span className="whitespace-pre-line">{t("intro.signIn")}</span>
          </p>
        </div>
        }
        {/* A visitor gets this as plain page content: a "Got it" button made the
            first screen read as a prompt to dismiss before anything could be
            seen, which is what makes a landing page ineligible for advertising.
            A member can still dismiss it, because for them it is an aside. */}
        {user?.id &&
        <button
          onClick={() => { playClickSound(); dismiss(); }}
          className="mt-4 w-full px-5 py-2.5 rounded-full bg-amber-500/15 text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition"
        >
          {t("intro.dismiss")}
        </button>
        }
      </div>
    </div>
  );
}