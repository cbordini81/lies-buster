import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// How the plans are billed, under the cards: the free week and when the first
// charge lands, what the pass is, what a membership renews, and where a store
// purchase is cancelled.
//
// Every line here is checked against the way the app actually bills: the card
// is saved at checkout and nothing is taken until the seven days are up, the
// pass is a single payment that never renews, and a membership runs until it is
// cancelled. It also gives the screen the text a search engine needs — the plan
// cards alone are mostly markup.
//
// English only for now, for the same reason as the analyser's guide: the other
// languages keep the screen they already have until the copy is translated.
export default function BillingGuide() {
  const { lang } = useLanguage();
  if (lang !== "en") return null;

  return (
    <section className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5 sm:p-7 text-left">
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
        How billing works
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-neutral-400">
        The free week is the only place a card is saved without a charge. You
        save the card at checkout, nothing is taken that day, and the first
        payment is taken when the seven days are up. Cancel before then and
        nothing is charged at all.
      </p>

      <h3 className="mt-6 text-sm font-semibold text-white">The 7-day pass</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        One payment, seven days, and that is the end of it. No card is kept on
        file, nothing renews, and there is nothing to cancel. When the week is
        over, access ends and this screen is where you choose what comes next —
        another pass, a membership, or nothing at all.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Monthly and yearly</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        These renew automatically until you cancel. Cancelling is done inside
        the app, from your profile menu, and it ends the membership straight
        away rather than at the end of the period — so cancel when you mean to
        stop, not as a reminder to yourself.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">The currency and the price</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        Prices are shown in the currency that matches where you are, and the
        amount shown on the button is the amount charged. The switch under the
        plans shows every plan in each currency we bill in.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Bought in an app store?</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        A subscription bought through the Apple App Store or Google Play is
        billed by that store, not by us. Cancel it in the store's own
        subscription settings — deleting the app does not cancel anything.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">What membership opens</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        Unlimited analyses, every marker quoted back with the wording that set it
        off, your saved history and the comparison view, and the tarot readings.
        One account carries the same access to every device you sign in on.

        The astrology screens open as you use the app rather than at the moment
        of payment: the natal chart after 20 analyses, twin flames after 250 and
        the soul reading after 400, with the daily brief for members.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">When the free week ends</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        On day eight the plan you chose is charged at the price shown on the
        card, and it renews on the same day each period until you cancel.
        Nothing from the free week is charged afterwards, and no part of the
        week is billed retroactively.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Cancelling</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        Cancelling is done inside the app, from your profile menu, not by writing
        to us, and it ends premium access at once — so cancel when you are ready
        to stop rather than as a reminder. You can subscribe again whenever you
        like, and your saved readings stay in your account for when you do.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Which plan suits what</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        The pass suits one conversation you need to be sure about: a week is
        enough to read a thread from start to finish. Monthly suits something
        still unfolding, where new messages keep arriving. Yearly costs less per
        month than any other way to stay subscribed, and it is where most
        members end up once the analyser is part of their week.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Without a card</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        You do not need an account or a card to try it. A visitor gets two
        analyses, in full, with every marker quoted. The free week is a separate
        thing: it starts when a card is saved, runs for seven days, and is
        charged from day eight.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">One free week per address</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        The free week is offered once per address. Cancelling and subscribing
        again later does not bring it back, and a second account on the same
        address does not earn another one.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Receipts</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        Receipts come from whoever took the payment: the card processor for a
        payment on the web, PayPal where it is offered, or the store for an
        in-app purchase. Keep the receipt with its date — it is the fastest way
        for us to find a payment if you ever need to ask about one.
      </p>

      <h3 className="mt-5 text-sm font-semibold text-white">Questions before you buy</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
        If anything on this screen is unclear — what a plan includes, what a
        charge was for, whether a pass or a membership suits you better — the
        support screen reaches a person, and the questions page covers the
        things people ask most.
      </p>

      <p className="mt-5 text-sm leading-relaxed text-neutral-400">
        If a payment ever looks wrong, write to us from the support screen with
        the date, the amount and where you paid, and we will look at the record
        with you.
      </p>
    </section>
  );
}