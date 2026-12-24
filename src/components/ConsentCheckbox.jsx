import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/lib/i18n/LanguageContext";

/**
 * The sign-up acceptance the stores and privacy law both expect: a member
 * consciously agrees to the Terms of Use and the Privacy Policy before an
 * account is created.
 *
 * The policy links open in this same tab, on purpose. The app also ships inside
 * the iOS wrapper, where a new-tab link can silently do nothing — and a member
 * who cannot reach the policy has not really agreed to it. Tapping a policy
 * link also must not tick the box, so only the box itself records the choice.
 */
export default function ConsentCheckbox({ checked, onCheckedChange, id = "consent" }) {
  const { t } = useLanguage();
  return (
    <div className="flex items-start gap-2.5 text-left">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={t("auth.consentAria")}
        className="mt-0.5 shrink-0"
      />
      <div className="text-xs leading-relaxed text-muted-foreground">
        {t("consent.lead")}{" "}
        <a
          href="/terms"
          className="text-primary hover:underline underline-offset-2"
        >
          {t("auth.termsOfUse")}
        </a>{" "}
        {t("consent.and")}{" "}
        <a
          href="/privacy"
          className="text-primary hover:underline underline-offset-2"
        >
          {t("auth.privacyPolicy")}
        </a>
        {t("consent.tail")}
      </div>
    </div>
  );
}