import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import AppleIcon from "@/components/AppleIcon";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import ConsentCheckbox from "@/components/ConsentCheckbox";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Register() {
  // The sign-up speaks the language the visitor chose, like every screen behind it.
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [consent, setConsent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError(t("auth.acceptTerms"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("auth.passwordsDontMatch"));
      return;
    }
    setLoading(true);
    try {
      await base44.auth.register({ email, password });
      setShowOtp(true);
    } catch (err) {
      setError(err.message || t("auth.registrationFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) {
        base44.auth.setToken(result.access_token);
        // Keep the record that this member accepted the Terms and the Privacy
        // Policy. Signing in must never be blocked by a failed note.
        await base44.auth
          .updateMe({ terms_accepted_at: new Date().toISOString() })
          .catch(() => {});
      }
      window.location.href = safeReturnTo();
    } catch (err) {
      setError(err.message || t("auth.invalidCode"));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
      toast({
        title: t("auth.codeSent"),
        description: t("auth.codeSentBody"),
      });
    } catch (err) {
      setError(err.message || t("auth.resendFailed"));
    }
  };

  // Signing up with Google or Apple leaves the app for a moment, so the tick is
  // remembered here and written to the new account the moment they come back.
  const rememberPendingConsent = () => {
    try {
      sessionStorage.setItem("lb_consent_pending", "1");
    } catch (e) {
      // Storage can be unavailable; the acceptance is still required above.
    }
  };

  // Google and Apple refuse to serve their sign-in page inside an app's own web
  // view, so the store builds sign up with email and password instead.
  const native = isNativeMobileApp();

  // Social sign-up creates the same account, so it asks for the same
  // acceptance before it starts.
  const handleGoogle = () => {
    if (!consent) {
      setError(t("auth.acceptTerms"));
      return;
    }
    rememberPendingConsent();
    base44.auth.loginWithProvider("google", safeReturnTo());
  };

  const handleApple = () => {
    if (!consent) {
      setError(t("auth.acceptTerms"));
      return;
    }
    rememberPendingConsent();
    base44.auth.loginWithProvider("apple", safeReturnTo());
  };

  if (showOtp) {
    return localize(
      <AuthLayout
        icon={Mail}
        title={t("auth.verifyTitle")}
        subtitle={t("auth.verifySub", { email })}
      >
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <div className="flex justify-center mb-6">
          <InputOTP
            maxLength={6}
            value={otpCode}
            onChange={setOtpCode}
            autoFocus
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button
          className="w-full h-12 font-medium"
          onClick={handleVerify}
          disabled={loading || otpCode.length < 6}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t("auth.verifying")}
            </>
          ) : (
            t("auth.verify")
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          {t("auth.noCode")}{" "}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">
            {t("auth.resend")}
          </button>
        </p>
      </AuthLayout>
    );
  }

  return localize(
    <AuthLayout
      icon={UserPlus}
      title={t("auth.createTitle")}
      subtitle={t("auth.createSub")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link
            to={"/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "")}
            className="text-primary font-medium hover:underline"
          >
            {t("auth.logIn")}
          </Link>
        </>
      }
    >
      <div className="space-y-3 mb-6">
        <ConsentCheckbox checked={consent} onCheckedChange={setConsent} />
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        {!native && (
          <>
            <Button
              variant="outline"
              className="w-full h-12 text-sm font-medium"
              onClick={handleGoogle}
            >
              <GoogleIcon className="w-5 h-5 mr-2" />
              {t("auth.continueGoogle")}
            </Button>
            <Button
              variant="outline"
              className="w-full h-12 text-sm font-medium"
              onClick={handleApple}
            >
              <AppleIcon className="w-5 h-5 mr-2" />
              {t("auth.continueApple")}
            </Button>
            <p className="text-[11px] leading-relaxed text-muted-foreground text-center px-1">
              {t("auth.appleNote")}
            </p>
          </>
        )}
      </div>

      {!native && (
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-3 text-muted-foreground">{t("auth.or")}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.password")}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">{t("auth.confirmPassword")}</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t("auth.creatingAccount")}
            </>
          ) : (
            t("auth.createAccount")
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}