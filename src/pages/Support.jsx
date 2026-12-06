import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, LifeBuoy, CreditCard, ShieldCheck } from "lucide-react";
import LegalLinks from "@/components/LegalLinks";
import PublicSupportForm from "@/components/PublicSupportForm";
import { applyHead } from "@/lib/blogHead";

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
  useEffect(() => applyHead({
    title: "Contact Lies Buster Support for Help, Billing and Data",
    description: "Questions about a reading, your membership or your data? Message the Lies Buster team from this page; we usually reply within two business days.",
    canonical: "https://liesbuster.com/support",
    type: "website",
  }), []);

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

        <div className="mt-6 rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
          <h2 className="text-base font-semibold text-white">Before you write</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">
            A useful message tells us the email address you want the reply to
            reach, what you were doing when something went wrong, and the date it
            happened. That is usually enough for us to find the record and answer
            in one go.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            For anything about a payment, tell us where you paid — the web, the
            Apple App Store or Google Play — and which plan you bought. For a
            reading that looks wrong, the message you pasted and the score you saw
            are the quickest way for us to see what happened.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            For your data, deleting your account and its saved analyses is done
            from inside the app. If you would rather have a copy of what is
            stored, or want something removed that the app cannot reach, write to
            us here and we will handle it.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            We answer from Australia, in English, and a person reads every
            message — there is no ticket robot on the other end. If your question
            is about how a score was reached, the questions page may answer it
            faster.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            One thing we cannot do is tell you whether somebody is lying.
            Support can help with the app, the account and the payment; the
            reading itself is the analyser's job, and the wording it quotes is
            the part worth arguing with.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            If the app will not open or a screen is stuck, tell us the device you
            are on and whether you are using the website or the app from the
            store. That saves a round trip.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            If you are writing about a reading, keep the message you analysed:
            it is the only thing that lets us reproduce what you saw on screen.
            A reply on the same thread reaches us faster than a new message.
          </p>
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