import React, { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, Check, AlertCircle } from "lucide-react";

// Public support form: no sign-in, and every message lands straight in the
// Support Inbox the admin reads inside the app.
export default function PublicSupportForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  // The form's own token, signed by the server and tied to this connection and
  // to the moment it was asked for. A message posted without one is refused, so
  // a script cannot write into the support inbox. Asked for as the form opens,
  // because it has to be a moment old before the server accepts it.
  const [form, setForm] = useState(null);
  // The quick check that came with it: the server holds the answer, the page only
  // ever shows the question.
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const loadForm = useCallback(async () => {
    try {
      const res = await base44.functions.invoke("public-support-message", { action: "challenge" });
      const data = res?.data || res || {};
      if (data?.token) setForm({ token: data.token, at: data.issued_at });
      setQuestion(data?.question || "");
      setAnswer("");
    } catch {
      // A form that could not get its token is refused on send, and the send is
      // where the person is told to try again.
    }
  }, []);

  useEffect(() => {
    loadForm();
  }, [loadForm]);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email and message.");
      return;
    }
    if (!answer.trim()) {
      setError("Please answer the quick check so we know you're a person.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await base44.functions.invoke("public-support-message", {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        website: honeypot,
        form_token: form?.token || "",
        form_at: form?.at || 0,
        form_answer: answer.trim(),
      });
      if (res?.data?.error) throw new Error(res.data.error);
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not send. Please try again.");
      // A token that has aged out, or one this send could not use, is replaced
      // for the retry the error has just asked for.
      loadForm();
    }
    setSending(false);
  };

  const field =
    "w-full rounded-xl bg-neutral-900 border border-neutral-800 text-white placeholder-neutral-600 px-4 py-3 text-sm focus:outline-none focus:border-neutral-600";

  if (sent) {
    return (
      <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-3">
          <Check className="w-6 h-6 text-emerald-400" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-white">Message received</h2>
        <p className="mt-1 text-sm text-neutral-400">
          It's in our support inbox. We'll reply to {email}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setName("");
            setEmail("");
            setMessage("");
          }}
          className="mt-5 text-sm font-medium text-neutral-300 underline underline-offset-4 hover:text-white"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 sm:p-6 space-y-4"
    >
      <div>
        <h2 className="text-base font-semibold text-white">Send us a message</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Goes straight to our support inbox. We reply by email.
        </p>
      </div>

      <div>
        <label htmlFor="support-name" className="block text-xs font-medium text-neutral-400 mb-1.5">
          Your name
        </label>
        <input
          id="support-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={field}
          autoComplete="name"
        />
      </div>

      <div>
        <label htmlFor="support-email" className="block text-xs font-medium text-neutral-400 mb-1.5">
          Your email
        </label>
        <input
          id="support-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={field}
          autoComplete="email"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="support-message" className="block text-xs font-medium text-neutral-400 mb-1.5">
          Message
        </label>
        <textarea
          id="support-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className={field + " resize-y min-h-[120px]"}
        />
      </div>

      {/* The quick check. One small sum, answered here and verified on the
          server against the signed token, so a script filling the form blind
          cannot send anything. */}
      {question && (
        <div>
          <label htmlFor="support-check" className="block text-xs font-medium text-neutral-400 mb-1.5">
            Quick check: {question}
          </label>
          <input
            id="support-check"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className={field}
            inputMode="numeric"
            autoComplete="off"
          />
        </div>
      )}

      {/* Honeypot, hidden from people */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
        <label>Website</label>
        <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-rose-300 bg-rose-950/40 border border-rose-900 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" /> {error}
        </div>
      )}

      <button
        type="submit"
        disabled={sending}
        className="flex items-center justify-center gap-2 w-full rounded-xl bg-white text-neutral-900 font-semibold px-5 py-3.5 hover:bg-neutral-200 transition disabled:opacity-60"
      >
        {sending ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="w-4 h-4" aria-hidden="true" />
        )}
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}