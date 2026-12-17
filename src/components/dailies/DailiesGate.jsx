import React from "react";
import { Loader2, Lock, LogIn, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CANDY, CANDY_CSS, CANDY_STRIP, CANDY_SURFACE } from "@/components/dailies/candyTheme";

// What the Dailies screen shows when the day's brief is not open to the person
// reading it: a visitor who has read their three free briefs is invited to open
// an account, an expired member is shown the road to the plans, and neither is
// asked to fill in a form that cannot be cast. Same Candy Confetti surface as
// the scroll, so the gate reads as part of Dailies rather than as an error.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function DailiesGate({ mode, onSignIn, onUpgrade }) {
  const { t } = useLanguage();

  const copy =
    mode === "signin"
      ? { title: t("dailies.gateSignInTitle"), body: t("dailies.gateSignInBody"), cta: t("dailies.gateSignInCta") }
      : mode === "guestLimit"
        ? { title: t("dailies.gateGuestLimitTitle"), body: t("dailies.gateGuestLimitBody"), cta: t("dailies.gateGuestLimitCta") }
        : { title: t("dailies.gateExpiredTitle"), body: t("dailies.gateExpiredBody"), cta: t("dailies.gateExpiredCta") };

  const Icon = mode === "signin" ? LogIn : mode === "guestLimit" ? Sparkles : Lock;
  const act = mode === "signin" || mode === "guestLimit" ? onSignIn : onUpgrade;

  return (
    <div className="dailies-candy relative rounded-[24px] p-2 sm:rounded-[30px] sm:p-[10px]" style={CANDY_SURFACE}>
      <style>{CANDY_CSS}</style>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />

      <div className="relative px-4 py-8 text-center sm:px-[35px] sm:py-[34px]">
        <span className="candy-deco candy-sprinkle" style={{ left: "26px", top: "28px" }} />
        <span className="candy-deco candy-spark candy-spark-mint" style={{ right: "34px", top: "46%" }} />
        <span className="candy-deco candy-spark" style={{ left: "38px", bottom: "30px" }} />

        <div className="relative z-10 max-w-[520px] mx-auto">
          <p className="text-[11px] font-extrabold uppercase mb-2" style={{ color: CANDY.orange, letterSpacing: "0.24em" }}>
            {t("dailies.heading")}
          </p>

          {mode === "checking" ? (
            <div className="flex items-center justify-center gap-2 py-6" style={{ color: CANDY.mute }}>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span style={{ fontFamily: SERIF, fontSize: "14px" }}>{t("dailies.checking")}</span>
            </div>
          ) : (
            <>
              <h2 className="text-[20px] sm:text-[23px] font-extrabold" style={{ color: CANDY.heading, letterSpacing: "-0.4px" }}>
                {copy.title}
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed" style={{ fontFamily: SERIF, color: CANDY.mute }}>
                {copy.body}
              </p>
              <button type="button" onClick={act} className="candy-btn mt-6 w-full sm:w-auto">
                <Icon className="w-[17px] h-[17px]" />
                <span>{copy.cta}</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />
    </div>
  );
}