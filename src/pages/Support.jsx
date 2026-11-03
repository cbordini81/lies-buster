import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, LifeBuoy, CreditCard, ShieldCheck } from "lucide-react";
import LegalLinks from "@/components/LegalLinks";
import PublicSupportForm from "@/components/PublicSupportForm";

const TOPICS = [
  {
    icon: Mail,
    title: "Message us",
    body: "Use the form on this page and tell us the email address to reply to. We usually reply within two business days.",
  },
  {
    icon: CreditCard,
    title: "Subscriptions and billing",
    body: "You can cancel from the Plans screen inside the app. If you subscribed through the Apple App Store or Google Play, cancel in that store's subscription settings — deleting the app does not cancel it.",
  },
  {
    icon: ShieldCheck,
    title: "Your data",
    body: "You can delete your account and its saved analyses from inside the app. For a copy of your information or any other privacy request, email us.",
  },
];

export default function Support() {
  return (
    <div className="min-h-screen bg-neutral-950 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Lies Buster
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-neutral-900 border border-neutral-800">
            <LifeBuoy className="w-5 h-5 text-neutral-300" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Support</h1>
            <p className="text-sm text-neutral-400">Help with Lies Buster</p>
          </div>
        </div>

        <div className="mt-8">
          <PublicSupportForm />
        </div>

        <div className="mt-6 space-y-4">
          {TOPICS.map((topic) => (
            <div
              key={topic.title}
              className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5"
            >
              <div className="flex items-center gap-2">
                <topic.icon className="w-4 h-4 text-neutral-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-white">{topic.title}</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{topic.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-neutral-500">
          Lies Buster is operated from Australia. Signed-in members can also use the
          Contact tab in the app to reach the same inbox.
        </p>

        <div className="mt-10 border-t border-neutral-800 pt-6">
          <LegalLinks />
        </div>
      </div>
    </div>
  );
}