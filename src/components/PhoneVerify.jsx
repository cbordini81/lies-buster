import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

// Phone number + SMS code verification for the free-trial gate.
// Calls back with the verified E.164 number once the code matches.
export default function PhoneVerify({ onVerified }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | verifying | verified
  const [error, setError] = useState("");

  const send = async () => {
    setError("");
    const p = phone.trim();
    if (!/^\+\d{8,15}$/.test(p.replace(/[^\d+]/g, ""))) {
      setError("Enter your number with the country code, e.g. +1 415 555 1234.");
      return;
    }
    setStatus("sending");
    try {
      const res = await base44.functions.invoke("verify-phone", { action: "send", phone: p });
      if (res.data?.ok) {
        setStatus("sent");
      } else {
        setError(res.data?.error || "Could not send the code.");
        setStatus("idle");
      }
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Could not send the code.");
      setStatus("idle");
    }
  };

  const verify = async () => {
    setError("");
    setStatus("verifying");
    try {
      const res = await base44.functions.invoke("verify-phone", {
        action: "verify",
        phone: phone.trim(),
        code: code.trim()
      });
      if (res.data?.verified) {
        setStatus("verified");
        onVerified?.(phone.trim());
      } else {
        setError(res.data?.error || "Invalid code.");
        setStatus("sent");
      }
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Invalid code.");
      setStatus("sent");
    }
  };

  if (status === "verified") {
    return <p className="text-xs text-emerald-600 font-medium">✓ {phone.trim()} verified</p>;
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => { setPhone(e.target.value); setError(""); }}
          placeholder="+1 415 555 1234"
          disabled={status === "sending" || status === "sent"}
          className="flex-1 min-w-0 text-sm px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 focus:outline-none focus:border-slate-400 disabled:opacity-60" />
        {status !== "sent" && (
          <button
            type="button"
            onClick={send}
            disabled={status === "sending"}
            className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50">
            {status === "sending" ? "…" : "Send code"}
          </button>
        )}
      </div>
      {status === "sent" && (
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
            placeholder="6-digit code"
            className="flex-1 min-w-0 text-sm px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 focus:outline-none focus:border-slate-400" />
          <button
            type="button"
            onClick={verify}
            disabled={status === "verifying"}
            className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50">
            {status === "verifying" ? "…" : "Verify"}
          </button>
        </div>
      )}
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
}