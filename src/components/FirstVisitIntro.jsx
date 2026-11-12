import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Eye, AlertCircle, LogIn } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import { playClickSound } from "@/lib/clickSound";

const LOGO_URL = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/1be59fbf7_davinci__image1__i_want_actual_binary_code_to_show_through2.png";

const STORAGE_KEY = "lb_intro_dismissed";
const IS_PREVIEW = import.meta.env.DEV || window.location.hostname.startsWith("preview-sandbox--");

// The "already seen" flag belongs to the member, not the device: someone who
// joins on a browser where the intro was already dismissed must still meet it
// on their own first visit. The device-wide key is the exception: it is written
// when the card is read on the sign-in gate, before there is any member, so
// whoever signs in next has already read it and must not meet it again.
const seenKey = (userId) => (userId ? `${STORAGE_KEY}_${userId}` : STORAGE_KEY);

export default function FirstVisitIntro({ forceOpen = false, onClose }) {
  const { t } = useTranslation();
  const { user, isLoadingAuth } = useAuth();
  const [visible, setVisible] = useState(IS_PREVIEW);
  const decided = useRef(false);

  useEffect(() => {
    if (IS_PREVIEW) return; // the builder preview always shows it
    // Decide once, and only once the member is known, so the flag read is this
    // member's own.
    if (decided.current || isLoadingAuth) return;
    decided.current = true;
    try {
      // A member's own flag alone decides it once they are signed in. The
      // device-wide flag covers the card in front of the sign-in gate, and it
      // must not speak for the member: anyone who tapped through it there was
      // then never shown "How it works" inside the app at all, which is why the
      // introduction was so hard to find on a first visit.
      const seen = user?.id
        ? localStorage.getItem(seenKey(user.id))
        : localStorage.getItem(STORAGE_KEY);
      if (!seen) setVisible(true);
    } catch (e) {
      setVisible(true);
    }
  }, [user?.id, isLoadingAuth]);

  useEffect(() => {
    if (forceOpen) setVisible(true);
  }, [forceOpen]);

  const dismiss = () => {
    try {
      localStorage.setItem(seenKey(user?.id), "1");
    } catch (e) {
      // ignore
    }
    setVisible(false);
    if (onClose) onClose();
  };

  if (!visible) return null;

  // Solid, not translucent: the app behind this card is still loading and its
  // glowing tab bar animates, which read as the screen flashing through a
  // see-through backdrop. Nothing behind it should show through at all.
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-neutral-950">
      <div className="w-full max-w-lg rounded-2xl border border-amber-500/20 bg-neutral-900 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 ring-1 ring-amber-500/20">
            <Image src={LOGO_URL} alt="Lies Buster logo" className="w-full h-full" fittingType="fill" />
          </div>
          <h3 className="text-lg font-semibold text-amber-300">{t("intro.title")}</h3>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-neutral-300">
          <p className="flex items-start gap-2.5">
            <Eye className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
            <span>{t("intro.whatItDoes")}</span>
          </p>
          <p className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
            <span>{t("intro.whatItDoesnt")}</span>
          </p>
          <p className="flex items-start gap-2.5">
            <LogIn className="w-4 h-4 mt-0.5 text-neutral-400 shrink-0" />
            <span>{t("intro.signIn")}</span>
          </p>
        </div>
        <button
          onClick={() => { playClickSound(); dismiss(); }}
          className="mt-6 w-full px-5 py-3 rounded-full bg-amber-500/15 text-amber-200 text-sm font-medium hover:bg-amber-500/25 transition"
        >
          {t("intro.dismiss")}
        </button>
      </div>
    </div>
  );
}