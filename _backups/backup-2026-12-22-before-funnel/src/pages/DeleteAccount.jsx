import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { applyHead } from "@/lib/blogHead";
import { ArrowLeft, Mail, Trash2 } from "lucide-react";
import LegalLinks from "@/components/LegalLinks";
import DeleteMyData from "@/components/DeleteMyData";
import { useAuth } from "@/lib/AuthContext";

// The public deletion page the app stores require: a link anyone can open,
// without installing the app or remembering a password, that explains exactly
// what is removed and gives two ways to have it done — inside the app, or by
// email from the address on the account.
const SUPPORT_EMAIL = "support@liesbuster.com";
const MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Delete my account and data"
)}&body=${encodeURIComponent(
  "Please delete my Lies Buster account and all data associated with it.\n\nThe email address on my account is: "
)}`;

const REMOVED = [
  "Your account record and sign-in details.",
  "Every message you submitted for analysis, and the results saved from them.",
  "Your saved readings: tarot, astrology, full moon, twin flames and soul.",
  "Birth details you entered, for yourself and for anyone else.",
  "Community posts, replies, direct messages and display name.",
  "Notifications, daily briefs and your free-trial record.",
];

export default function DeleteAccount() {
  const { user } = useAuth();

  useEffect(() => applyHead({
    title: "Delete Your Account and Saved Data — Lies Buster Help",
    description: "How to have your Lies Buster account and every saved analysis, reading and message deleted: from inside the app, or by email from the address on the account.",
    canonical: "https://liesbuster.com/delete-account",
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

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">
          Delete your account and data
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-neutral-400">
          You can have your Lies Buster account and everything saved under it deleted at any
          time. There are two ways to do it, and neither costs anything.
        </p>

        <div className="mt-9 space-y-4">
          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
            <div className="flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">In the app</h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
              Sign in, open your profile menu at the top of the screen, and choose{" "}
              <span className="text-neutral-200">Delete account</span> under Account. The
              deletion happens immediately, after two confirmations.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-200 transition"
            >
              Sign in to delete my account
            </Link>
          </section>

          <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">By email</h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
              If you cannot open the app, write to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-neutral-200 underline underline-offset-4"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              from the email address on your account and ask us to delete it. We verify the
              request, delete the account and its content, and reply to confirm — normally
              within 30 days.
            </p>
            <a
              href={MAILTO}
              className="mt-4 inline-flex items-center justify-center rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition"
            >
              Request deletion by email
            </a>
          </section>

          {user ? (
            <DeleteMyData />
          ) : (
            <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-white">Delete some of your data</h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
                You do not have to delete your account to have data removed. Sign in to choose
                which parts of your saved data go, or email us from the address on your account
                and tell us what to delete.
              </p>
              <Link
                to="/login"
                className="mt-4 inline-flex items-center justify-center rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition"
              >
                Sign in to choose
              </Link>
            </section>
          )}
        </div>

        <section className="mt-9">
          <h2 className="text-base font-semibold text-white">What gets deleted</h2>
          <ul className="mt-3 space-y-2">
            {REMOVED.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-neutral-400">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-neutral-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            We may keep limited payment and tax records where the law requires it, and backups
            can take a short period to expire. Posts you already shared in the community may
            remain visible to the people who saw them.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-amber-900/60 bg-amber-950/30 p-5">
          <h2 className="text-base font-semibold text-white">Cancel store subscriptions first</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-amber-100/80">
            Deleting your account does not cancel a subscription bought through the App Store or
            Google Play. Cancel it in your store's subscription settings, or the store will keep
            charging you.
          </p>
        </section>

        <div className="mt-12 border-t border-neutral-800 pt-6">
          <LegalLinks />
        </div>
      </div>
    </div>
  );
}