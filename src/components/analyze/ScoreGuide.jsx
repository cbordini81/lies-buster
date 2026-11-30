import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The long-form explanation of the two scores, under the tool.
//
// It answers the question a first-time reader actually has — what is this
// number made of — and it gives the page real text to be read for. The screen
// itself is mostly markup: cards, controls and icons, with very little copy, so
// a crawler saw a page that looked close to empty.
//
// English only, deliberately. The app's own strings are translated one by one
// and reviewed; an unreviewed paragraph in Italian is worse than none, so every
// other language keeps exactly the screen it has today.
export default function ScoreGuide() {
  const { lang } = useLanguage();
  if (lang !== "en") return null;

  return (
    <section className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 sm:p-7">
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
        What the two scores mean
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-neutral-400">
        Every message is read for two different things: the language that tends
        to appear when someone is being straight with you, and the language that
        tends to appear when they are managing how they come across. Those are
        the truth score and the deceit score, each on a scale of 0 to 100. The deceit score
        is counted from the markers that fire, and the truth score is that same
        count read the other way round — a message that trips nothing scores 100
        for truth. That is why a short message proves very little either way.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-white">The truth score</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
            Built from markers that point towards a straightforward account:
            specifics that could be checked, a timeline that holds together,
            feelings named plainly, and an answer to the question that was
            actually asked. A high score means the wording reads as unguarded.
            It is not a promise that the person is being honest with you.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">The deceit score</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
            Built from markers that tend to appear when someone is protecting
            themselves: distance in the wording, vagueness where detail was
            available, answering something other than what was asked, pressure
            turned back on the reader, and promises standing in for facts. A
            high score means the message is doing work beyond telling you
            something.
          </p>
        </div>
      </div>

      <h3 className="mt-6 text-sm font-semibold text-white">
        What a reading cannot tell you
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        A reading is about the wording, not the person. Sarcasm, a second
        language, stress, and plain bad luck with words all leave marks that can
        look like evasion. Treat the score as a reason to look closer at a
        message, never as proof of anything on its own.
      </p>

      <p className="mt-5 text-sm leading-relaxed text-neutral-400">
        The method comes from professional practice rather than a checklist: the
        signals it uses are the ones an experienced interviewer or negotiator
        notices in a written account, sorted into markers a program can look for
        consistently. It reads wording the way a careful reader would, at a
        scale no careful reader can manage.
      </p>

      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        Every marker that fires is quoted back to you, with the phrase that set
        it off, so the reading can be checked rather than taken on trust. Read
        the quoted phrases before the number: they are the part that tells you
        something you can act on.
      </p>

      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        It is worth saying what this is not. The scores are not a lie detector,
        and they are not a verdict you can hand to somebody else. They are a
        second reading of a message you have already read, which is useful
        precisely because none of us can read our own message the way a stranger
        would.
      </p>

      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        The wording that matters is rarely the dramatic line. It is the small
        shift in tense, the detail nobody asked for, the apology that apologises
        for the reaction instead of the act. A reading points at those and then
        leaves the judgement where it belongs.
      </p>

      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        A reading is yours to keep or drop. A visitor's message is analysed and
        shown and never stored; a member's readings are saved to their history,
        where any of them can be deleted in one tap. No reading is visible to
        anyone but the account that ran it.
      </p>

      <h3 className="mt-6 text-sm font-semibold text-white">
        To get a reading worth having
      </h3>
      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-neutral-400">
        <li>Paste the message exactly as you received it, punctuation included.</li>
        <li>A thread of several messages says far more than a single line.</li>
        <li>If the reading surprises you, ask about the specific phrase it flagged.</li>
        <li>Run the same message twice with different punctuation to see how far the reading moves.</li>
      </ul>
    </section>
  );
}