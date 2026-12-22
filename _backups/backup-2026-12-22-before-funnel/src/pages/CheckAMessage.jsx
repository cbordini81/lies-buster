import { Link } from "react-router-dom";
import { Smartphone, Hand, Mic, ClipboardCopy, ArrowLeft, Zap } from "lucide-react";
import { isNativeMobileApp } from "@/lib/nativeApp";

// Where the phone's own buttons are taught, honestly.
//
// The app has carried a "Check a message" intent for a while — the Action
// Button, Back Tap and Siri all run it — and it was mentioned on no screen, so
// nobody could find it. This is that screen.
//
// It is gated on iPhone on purpose. The first draft was not, and told an Android
// user and a desktop visitor that "your iPhone has three buttons". That is the
// same unkeepable promise this app has been carrying elsewhere, and it is not
// repeated here: anyone who is not on an iPhone gets the route that is actually
// theirs.

const STEPS = [
  {
    icon: Smartphone,
    title: "The side button",
    subtitle: "iPhone 15 and later",
    body: "Settings → Action Button → scroll to Shortcut → choose Check a message. Then copy any message and squeeze the side button.",
  },
  {
    icon: Hand,
    title: "Back Tap",
    subtitle: "Any iPhone with iOS 14 or later",
    body: "Settings → Accessibility → Touch → Back Tap → Double Tap → Check a message. Then copy a message and tap the back of the phone twice.",
  },
  {
    icon: Mic,
    title: "Siri",
    subtitle: "Nothing to set up",
    body: "Copy a message and say “Hey Siri, check a message in Lies Buster”. Siri hands it straight to the analyser.",
  },
];

export default function CheckAMessage() {
  const native = isNativeMobileApp();
  const android =
    typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent || "");
  const iphone = native && !android;

  return (
    <div className="min-h-screen bg-neutral-950 px-5 py-8">
      <div className="mx-auto w-full max-w-xl">
        <Link
          to="/analyze"
          className="mb-8 inline-flex items-center gap-2 text-sm text-neutral-400 transition hover:text-neutral-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the analyser
        </Link>

        {iphone ? (
          <>
            <h1 className="font-heading text-3xl font-semibold text-neutral-50">
              Check a message without opening the app
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-400">
              Your iPhone has three buttons that can send a copied message
              straight to Lies Buster. Each one is set up by you, once, in
              Settings — iOS does not let an app claim them for itself.
            </p>

            <div className="mt-8 space-y-3">
              {STEPS.map(({ icon: Icon, title, subtitle, body }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
                      <Icon className="h-4 w-4 text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-neutral-100">{title}</p>
                      <p className="text-xs text-neutral-500">{subtitle}</p>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-800">
                  <ClipboardCopy className="h-4 w-4 text-neutral-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-neutral-100">Two things to know</p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    Copy the message first — all three read what is on your clipboard.
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    The first time, iOS asks “Allow Paste?”. That is the message
                    being read, and nothing is stored or sent until you tap Analyze.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-heading text-3xl font-semibold text-neutral-50">
              Check a message from wherever you are
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-neutral-400">
              The side-button and Back Tap shortcuts are an iPhone feature. What
              you have instead is below.
            </p>

            <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
                  <Zap className="h-4 w-4 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-neutral-100">
                    {android && native ? "Tap-to-bust" : "Paste and read"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    {android && native
                      ? "On Android, switch on tap-to-bust in the app: long-press a message in any other app and tap Bust this. The analyser opens with it already in the box."
                      : "Copy the message, open the analyser and paste it in. One tap, and nothing leaves your device until you press Analyze."}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}