import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Heart, Loader2, Check, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await base44.functions.invoke("send-contact", {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(err?.response?.data?.error || "Something went wrong. Please try again.");
    }
    setSending(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-7">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 leading-tight">Get in touch</h2>
        <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
          Questions, feedback, or just want to say hi? Send us a message and we'll get back to you.
        </p>
      </div>

      <Card className="p-6 shadow-sm border-slate-200/80 rounded-2xl">
        {sent ? (
          <div className="flex flex-col items-center text-center py-10">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Check className="w-7 h-7 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900">Message sent!</h3>
            <p className="text-slate-500 mt-1.5 text-[15px]">Thanks for reaching out — we'll reply soon.</p>
            <Button variant="outline" size="sm" className="mt-5 rounded-full" onClick={() => setSent(false)}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="min-h-[140px] resize-y rounded-xl" />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Mail className="w-3.5 h-3.5" /> Replies go to cbordini@gmail.com
              </span>
              <Button type="submit" disabled={sending} className="bg-slate-900 hover:bg-slate-800 text-white rounded-full">
                {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Heart className="w-4 h-4 mr-2" />}
                {sending ? "Sending…" : "Send message"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}