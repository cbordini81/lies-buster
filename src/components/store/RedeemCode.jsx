import { useTranslation } from "@/lib/i18n/LanguageContext";
import { storePlatform } from "@/lib/iap";
import { redeemUrl } from "@/lib/redeemCode";

/** The way in for a code bought or given outside the app. */
export default function RedeemCode() {
  const { t } = useTranslation();
  return (
    <p className="mt-3 text-[11px] text-slate-500">
      {t("store.redeemIntro")}{" "}
      <a
        href={redeemUrl(storePlatform())}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        {t("store.redeem")}
      </a>
    </p>
  );
}