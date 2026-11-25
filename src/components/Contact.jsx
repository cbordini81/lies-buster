import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, Check, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function Contact() {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(t("support.error"));
      return;
    }
    setSending(true);
    setError("");
    try {
      await base44.functions.invoke("send-contact", {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        website: honeypot,
      });
      // The contact request went through: the contact conversion, for Google Ads.
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18594958662/YC1SCOmAkr8dEMaa4qJF" });
      }
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err?.response?.data?.error || t("support.error"));
    }
    setSending(false);
  };

  return localize(
    <div className="max-w-2xl mx-auto">
      <div className="mb-7">
        <h2 className="text-3xl font-semibold tracking-tight text-neutral-100 leading-tight">{t("support.heading")}</h2>
        <p className="mt-2 text-neutral-400 text-[15px] leading-relaxed">
          {t("support.subheading")}
        </p>
      </div>

      <Card className="p-6 shadow-sm border-neutral-800 bg-neutral-900 rounded-2xl">
        {sent ? (
          <div className="flex flex-col items-center text-center py-10">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Check className="w-7 h-7 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-neutral-100">{t("support.sent")}</h3>
            <Button variant="outline" size="sm" className="mt-5 rounded-full border-neutral-700 text-neutral-200 hover:bg-neutral-800 hover:text-white" onClick={() => setSent(false)}>
              {t("support.send")}
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t("support.name")}</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("support.name")} className="rounded-xl border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t("support.email")}</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("support.emailPlaceholder")} className="rounded-xl border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1.5">{t("support.message")}</label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t("support.message")} className="min-h-[140px] resize-y rounded-xl border-neutral-700 bg-neutral-900 text-neutral-100 placeholder:text-neutral-500" />
            </div>

            {/* Honeypot: hidden from real users, bots fill it and get silently rejected */}
            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden" }}>
              <label>{t("support.honeypot")}</label>
              <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <Button type="submit" disabled={sending} className="bg-amber-400 hover:bg-amber-300 text-black font-semibold rounded-full">
                {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                {sending ? t("support.sending") : t("support.send")}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}