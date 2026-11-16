// UI string catalog — English (en).
// Always loaded as the fallback for missing keys in other languages.
// Flat keys; components call t("key") via useTranslation().

const en = {
  // Header / shell
  "app.tagline": "Neurolinguistic and behavioural deceit analysis based on real life professional expertise.",
  "app.footer": "Lies Buster provides a neurolinguistic and behavioural analysis for informational purposes only. It is not a substitute for independent evidence and must not be relied on as the sole basis for legal, medical or employment decisions. You are solely responsible for any decisions or actions you take based on the app's results.",

  // Tabs
  "tab.analyze": "Analyze",
  "tab.history": "History",
  "tab.plans": "Plans",
  "tab.trends": "Features",
  "tab.tarot": "Tarot",
  "tab.community": "Community",
  "tab.astro": "Astro",
  "tab.twinflames": "Twin Flames",
  "tab.fullmoon": "Full moon",
  "tab.dailies": "Dailies",
  "tab.support": "Support",

  // Analyze tab
  "analyze.heading": "Expose who is lying to you",
  "analyze.subheading": "The journey towards clarity and regaining your personal power begins here.",
  "analyze.whoWrote": "Who wrote this message? (optional)",
  "analyze.whoPlaceholder": "e.g. John, Sarah…",
  "analyze.textPlaceholder": "Paste the message or email you want to analyze…",
  "analyze.characters": "{n} characters",
  "analyze.trySample": "Try a sample",
  "analyze.clear": "Clear",
  "analyze.analyzeBtn": "Analyze",
  "analyze.analyzingBtn": "Analyzing…",
  "analyze.needRealMessage": "A real message is needed",
  "analyze.saveToHistory": "Save to history",
  "analyze.saving": "Saving…",
  "analyze.savedToHistory": "Saved to history",
  "analyze.savedFlash": "Saved to history — view it in the History tab.",

  // First-visit intro
  "intro.title": "How it works",
  "intro.whatItDoes": "Lies Buster provides a neurolinguistic analysis of language patterns along with specific cryptology markers designed to flag any potential deceit in any text. It is primarily for intrapersonal use.",
  "intro.whatItDoesnt": "Every marker is designed by professionals in their field, use it as a valuable instrument to protect your peace. Any Oak was just rain once, explore the 10 years in the making features to allow your growth.",
  "intro.signIn": "Explore, sign in and enjoy a 7 days FREE trial to find truth, and through our knowledge....direction.",
  "intro.dismiss": "Yep",

  // History tab
  "history.heading": "Analysis History",
  "history.subheading": "Select two analyses to compare them side by side.",
  "history.selected": "{n}/2 selected",
  "history.compareHeading": "Side-by-Side Comparison",
  "history.empty.title": "No saved analyses yet",
  "history.empty.body": "Run an analysis from the Analyze tab and it'll be saved here automatically.",

  // Analysis results
  "results.assessment": "Assessment",
  "results.truthful": "Truthful",
  "results.deceitful": "Deceitful",
  "results.likelyTruthful": "Likely Truthful",
  "results.likelyDeceitful": "Likely Deceitful",
  "results.deceivingPotential": "Deceiving potential",
  "results.mindFrameNote": "— analysis of their current mind frame",
  "results.downloadReport": "Download report",
  "markers.title": "Markers detected",
  "markers.subtitle": "The exact wording each marker matched.",

  // Why verdict
  "why.title": "Why this verdict?",
  "why.description": "Get a plain-English breakdown of the deception signals found.",
  "why.descriptionIt": "Get a plain-Italian breakdown of the deception signals found.",
  "why.explain": "Explain",
  "why.analyzing": "Analyzing…",
  "why.show": "Show",
  "why.hide": "Hide",
  "why.keyReasons": "Key reasons",
  "why.error": "Could not generate explanation.",

  // Reply suggestions
  "reply.title": "Let's rip their mask off",
  "reply.description": "Direct replies that name the tactic and hold the line — no softening, no cover.",
  "reply.suggest": "Suggest",
  "reply.drafting": "Drafting…",
  "reply.show": "Show",
  "reply.hide": "Hide",
  "reply.tacticsUsed": "Tactics they used — and how to call them out",
  "reply.repliesExpose": "Replies that expose the lie",
  "reply.copy": "Copy",
  "reply.copied": "Copied",
  "reply.error": "Could not generate replies.",

  // Compare
  "compare.selectSecond": "Select a second analysis",
  "compare.pickTwo": "Pick two from the list to compare",
  "compare.analysisA": "Analysis A",
  "compare.analysisB": "Analysis B",
  "compare.triggered": "Triggered",
  "compare.confidence": "Confidence",

  // Toasts
  "toast.astroSealed.title": "Astro reading sealed",
  "toast.astroSealed.body": "Complete {n} more {analyses} to unlock the Astro reading.",
  "toast.twinFlamesSealed.title": "Twin Flames sealed",
  "toast.twinFlamesSealed.body": "The ultimate karmic astrology reading of the soul contract between two flames — the vertices, the nodes, the asteroids of karma and destiny, the angles that bind and so much more...a TRUE map of your joint divine path",
  "toast.soulSealed.title": "Soul sealed",
  "toast.soulSealed.body": "The Draconic chart of your soul's deeper layer — the karmic memories, gifts and knots you carry from past lives — unlocks at 400 reckonings.",

  // Feature unlock hints (inline, shown on locked feature buttons)
  "features.toUnlock": "{n} to unlock",

  // Success
  "success.subscription": "Subscription active — thanks for subscribing to Lies Buster Premium!",

  // Entertainment
  "entertainmentOnly": "For entertainment purposes only",

  // Tarot
  "tarot.heading": "Tarot Reading",
  "tarot.subheading": "Draw the cards and let them speak to your question.",
  "tarot.questionLabel": "Your question",
  "tarot.questionPlaceholder": "Don't be afraid... breathe and just ask. We're right here for you.",
  "tarot.deckLabel": "Choose a deck",
  "tarot.readerLabel": "Choose a reader",
  "tarot.spreadLabel": "Choose a spread",
  "tarot.draw": "Draw the cards",
  "tarot.drawing": "Drawing…",
  "tarot.tuning": "Tuning in…",
  "tarot.overview": "Overview",
  "tarot.guidance": "Guidance",
  "tarot.followUpTitle": "One more question?",
  "tarot.followUpHint": "Ask a follow-up and draw one more card for clarity.",
  "tarot.followUpPlaceholder": "What else do you want to ask the cards?",
  "tarot.followUpDraw": "Draw one more",
  "tarot.followUpCard": "The follow-up card",
  "tarot.needQuestion": "Ask a question first.",
  "tarot.reset": "New reading",

  // Astro
  "astro.heading": "Astro Reading",
  "astro.subheading": "The stars have stories to tell about you.",
  "astro.mode.natal": "Natal",
  "astro.mode.synastry": "Synastry",
  "astro.yourName": "Your name",
  "astro.yourDate": "Your date of birth",
  "astro.yourTime": "Time of birth (optional)",
  "astro.yourPlace": "Place of birth",
  "astro.partnerName": "Partner's name",
  "astro.partnerDate": "Partner's date of birth",
  "astro.partnerTime": "Partner's time of birth (optional)",
  "astro.partnerPlace": "Partner's place of birth",
  "astro.generate": "Generate reading",
  "astro.generating": "Reading the stars…",
  "astro.print": "Print reading",
  "astro.needFields": "Name, date and place are required.",
  "astro.needBoth": "Both people's names, dates and places are required.",
  "astro.datePlaceholder": "Day · Month · Year",
  "astro.placePlaceholder": "e.g. London, United Kingdom",
  "astro.timeUnknown": "Time unknown",

  // City atlas
  "city.open": "Choose from the world atlas",
  "city.close": "Close city atlas",
  "city.search": "Search any town on Earth…",
  "city.empty": "No places found. Try a different spelling.",
  "city.fromAtlas": "From the atlas",
  "city.worldwide": "From the whole world",
  "city.searching": "· searching…",
  "city.noExtra": "· no extra matches",

  // Twin Flames
  "twinflames.heading": "Twin Flames",
  "twinflames.subheading": "The karmic astrology of two souls bound by destiny.",
  "twinflames.mode.karmic": "Karmic",
  "twinflames.mode.composite": "Composite",
  "twinflames.you": "You",
  "twinflames.them": "Them",
  "twinflames.generate": "Generate reading",
  "twinflames.generating": "Reading the flames…",
  "twinflames.download": "Download",
  "twinflames.sealed": "Twin Flames opens at 250 reckonings — keep analysing and the flames draw nearer.",
  "twinflames.needDates": "Both dates of birth must be valid to cast the reading.",
  "twinflames.needPlaces": "Tap the matching city in the list under each Birth Place so both locations are confirmed — typing the name alone does not confirm it.",
  "twinflames.error": "The reading could not be cast just now. Please try again.",
  "twinflames.share": "Share",
  "twinflames.needFields": "Name, date and place are required for both.",

  // Full Moon
  "fullmoon.heading": "Lunar Path",
  "fullmoon.subheading": "Your next twelve full moons and the houses they illuminate.",
  "fullmoon.generate": "Reveal the path",
  "fullmoon.generating": "Charting the moons…",
  "fullmoon.needFields": "Name, date and place are required.",
  "fullmoon.selectMoon": "Select a full moon",
  "fullmoon.glossary": "Glossary",

  // Community
  "community.heading": "Community",
  "community.subheading": "Share, discuss, and find your people.",
  "community.create": "Create community",
  "community.createThread": "New thread",
  "community.name": "Name",
  "community.description": "Description",
  "community.category": "Category",
  "community.emoji": "Emoji",
  "community.createBtn": "Create",
  "community.title": "Title",
  "community.body": "Body",
  "community.post": "Post",
  "community.reply": "Reply",
  "community.replies": "Replies",
  "community.back": "Back",
  "community.empty": "No communities yet — be the first to create one.",
  "community.threadsEmpty": "No threads yet — start the conversation.",

  // Plans
  "plans.heading": "Pricing Plans",
  "plans.subheading": "Choose the plan that fits your journey.",
  "plans.weekly": "Weekly",
  "plans.monthly": "Monthly",
  "plans.yearly": "Yearly",
  "plans.subscribe": "Subscribe",
  "plans.currentPlan": "Current plan",
  "plans.perWeek": "/week",
  "plans.perMonth": "/month",
  "plans.perYear": "/year",
  "plans.promo": "Promo code",
  "plans.apply": "Apply",
  "plans.currency": "Currency",
  "plans.cancel": "Cancel anytime",

  // Expert opinion
  "expert.label": "Expert opinion",

  // Trends
  "trends.heading": "Trends",
  "trends.subheading": "Your journey through the reckoning, charted over time.",
  "trends.totalAnalyses": "Total analyses",
  "trends.avgScore": "Average truth score",
  "trends.thisMonth": "This month",

  // Support / Contact
  "support.heading": "Support",
  "support.subheading": "Get help or share feedback.",
  "support.name": "Your name",
  "support.email": "Your email",
  "support.message": "Message",
  "support.send": "Send",
  "support.sending": "Sending…",
  "support.sent": "Message sent — we'll be in touch.",
  "support.error": "Could not send message. Please try again.",

  // Profile / account
  "profile.signOut": "Sign out",
  "profile.deleteAccount": "Delete account",
  "profile.deleteAccountTitle": "Delete your account?",
  "profile.deleteAccountBody": "This permanently deletes your account along with your analyses, private messages, community threads and saved tarot readings. It cannot be undone.",
  "profile.deleteAccountConfirm": "Delete my account",
  "profile.deleteAccountFinalTitle": "This cannot be undone",
  "profile.deleteAccountFinalBody": "Check once more: your account and everything saved under it will be erased for good. Delete it now?",
  "profile.deleteAccountFinalConfirm": "Yes, delete permanently",
  "profile.deleteAccountCancel": "Keep my account",
  "profile.deleteAccountDeleting": "Deleting…",
  "profile.deleteAccountError": "Could not delete your account. Please try again.",
  "profile.deleteAccountDone": "Your account has been deleted",
  "profile.deleteAccountSigningOut": "Signing you out…",
  "profile.accountSection": "Account",
  "profile.signedInAs": "Signed in as",
  "profile.elevationsEarned": "Elevations earned",
  "profile.uploadPhoto": "Upload photo",
  "profile.chooseName": "Choose your name",
  "profile.saveName": "Save name",
  "profile.cancel": "Cancel",
  "profile.yourProfile": "Your profile",
  "profile.editName": "Edit name",
  "profile.elevationsDeserved": "Elevations deserved",
  "profile.uploading": "Uploading…",
  "profile.changePhoto": "Change photo",
  "profile.manageSubscription": "Manage subscription",
  "profile.managePaypal": "Manage or cancel your subscription in PayPal.",
  "profile.noSubscription": "No active subscription found.",
  "profile.manageError": "Could not open subscription settings.",

  // Share
  "share.result": "Share result",
  "share.shareTo": "Share to",
  "share.copied": "Copied!",
  "share.copyMessage": "Copy message",
  "share.text": "I just ran a message through Lies Buster and it came back {verdict} — {truth}% truthful, {deceit}% deceitful. Try it yourself!",
  "share.title": "Lies Buster result",

  // Instagram share
  "ig.preparing": "Preparing…",
  "ig.shareToInstagram": "Share to Instagram",
  "ig.imageSaved": "Image saved — upload it to your Instagram feed or story.",
  "ig.assessment": "Assessment",
  "ig.truthful": "Truthful",
  "ig.deceitful": "Deceitful",
  "ig.indicatorsTriggered": "{triggered} of {total} indicators triggered",
  "ig.analystConfidence": "Analyst confidence: {n}%",
  "ig.runYourOwn": "Run your own at Lies Buster",

  // Gauge
  "gauge.truthful": "Truthful",
  "gauge.uncertain": "Uncertain",
  "gauge.deceitful": "Deceitful",
  "gauge.deceitIndex": "DECEIT·INDEX",
  "gauge.heal": "THIS IS WHERE YOU HEAL",

  // Astro preview
"astro.preview.description": "Your personal natal and synastry astrology readings — the stars mirror what your own discernment has already uncovered. See your chart wheel, rising sign, planet-in-house meanings, and the karmic aspects between two people.",
  "preview.title": "The Astrologer's Reckoning",
  "preview.gift": "A gift for those who have walked the ancient road of twenty reckonings.",
  "preview.unlocksAt": "This reading unlocks at 20 analyses",
  "preview.walkRoad": "Walk the ancient road — complete {n} more {reckoning} — and the stars will mirror what your own discernment has already uncovered.",
  "preview.reckoningSingular": "reckoning",
  "preview.reckoningPlural": "reckonings",
  "preview.yourJourney": "Your journey",
  "preview.glimpse": "A glimpse of what awaits",
  "preview.sealedUntil": "Sealed until 20",

  // Twin Flames preview
  "twinflames.preview.title": "Twin Flames",
  "twinflames.preview.description": "The ultimate karmic astrology reading of the soul contract between two flames — the vertices, the nodes, the asteroids of karma and destiny, the angles that bind and so much more. A true map of your joint divine path.",
  "twinflames.preview.unlocksAt": "This reading unlocks at 250 analyses",
  "twinflames.preview.walkRoad": "Complete {n} more {reckoning} and the flame will ignite — the karmic chart of you and your twin will be revealed.",
  "twinflames.preview.yourJourney": "Your journey",
  "twinflames.preview.sealedUntil": "Sealed until 250",

  // Soul preview
  "soul.preview.title": "Soul",
  "soul.preview.description": "The Draconic chart of your soul's deeper layer — the karmic memories, gifts and knots you carry from past lives. Compare your natal chart with your Draconic chart to see what your soul brought into this life.",
  "soul.preview.unlocksAt": "This reading unlocks at 400 analyses",
  "soul.preview.walkRoad": "Complete {n} more {reckoning} and the silver gate will open — the deeper layer of your soul will be revealed.",
  "soul.preview.yourJourney": "Your journey",
  "soul.preview.sealedUntil": "Sealed until 400",

  // Full Moon intro
  "dailies.heading": "Dailies",
  "dailies.today": "Today",
  "dailies.readFor": "Read for",
  "dailies.intro.description": "Today, read for you alone and handed over in plain words you can work with — what to do, what to watch, what is better left for tomorrow",
  "dailies.generate": "Read today's brief",
  "dailies.reading": "Reading the day…",
  "dailies.needValidDate": "A date of birth is needed to read the day.",
  "dailies.failed": "The day could not be read just now. Please try again.",
  "dailies.checking": "One moment…",
  "dailies.gateSignInTitle": "Sign in for today's brief",
  "dailies.gateSignInBody": "The brief is read from your own birth details, so it needs an account to keep them. Sign in and the form is ready and waiting for you.",
  "dailies.gateSignInCta": "Sign in",
  "dailies.gateExpiredTitle": "Your access has ended",
  "dailies.gateExpiredBody": "The daily brief is part of the paid app. Choose a plan to keep opening it every morning.",
  "dailies.gateExpiredCta": "See the plans",
  "dailies.errDate": "That date of birth cannot be read. Check it and try again.",
  "dailies.errPlace": "That place could not be found. Pick one from the list as you type.",
  "fullmoon.intro.title": "Full Moon Transit",
  "fullmoon.intro.description": "See how each month's full moon lights up your birth chart — which house it touches, what it aspects, and where its energy asks you to release, reflect, or act. A monthly compass for your emotional tides.",

  // Bunny companion
  "bunny.gift": "I have a gift for you",
  "bunny.relax": "let your mind relax...breath...sometimes you gotta follow your feet and see where they lead, choose a Rune",
  "bunny.tapStone": "Tap a stone to turn it",
  "bunny.thankYou": "Thank you, little one",

  // Milestone popup
  "milestone.continue": "Continue your journey",

  // Trends extras
  "trends.elevation": "The elevation",
  "trends.elevationSub": "Each truth you name lifts you higher — a breath become a breeze, a root become a wing.",
  "trends.analysisVolume": "Analysis volume",
  "trends.reach90": "✦ Reach 20 power steps to unlock your free personal astro reading.",

  // Astro reading extras
  "astro.printReading": "Print Reading",

  // Twin flames extras
  "twinflames.ascendant": "Ascendant",
  "twinflames.midheaven": "Midheaven",

  // Community extras
  "community.cancel": "Cancel",
  "community.namePlaceholder": "Community name",
  "community.categoryPlaceholder": "Category (e.g. Healing, Narcissism, Tarot)",
  "community.descriptionPlaceholder": "What is this community about?",
  "community.createBtnShort": "Create",

  // Community hub extras
  "community.messages": "Messages",
  "community.myProfile": "My Profile",
  "community.musicOn": "Music on",
  "community.musicOff": "Music off",
  "community.openThreadHint": "Open any thread to read and write messages, or create a new thread.",
  "community.threadTitle": "Thread title",
  "community.threadTitlePlaceholder": "Name your new thread",
  "community.firstMessage": "Your first message",
  "community.openingMessagePlaceholder": "Write your opening message…",
  "community.createThreadBtn": "Create thread",
  "community.noThreadsYet": "No threads yet. Start one with the New thread button.",
  "community.noDescription": "No description",
  "community.by": "by",
  "community.deleteAdmin": "Delete (admin)",
  "community.delete": "Delete",
  "community.couldntDelete": "Couldn't delete thread",
  "community.couldntCreate": "Couldn't create thread",
  "community.general": "General",
  "community.anonymous": "Anonymous",
  "community.allThreads": "All threads",
  "community.couldntLoad": "Couldn't load community",
  "community.sendPrivateMessage": "Send private message",
  "community.member": "Member",
  "community.backToCommunity": "Back to community",
  "community.couldntLoadThread": "Couldn't load thread",
  "community.message": "Message",

  // Notification bell
  "notif.title": "Notifications",
  "notif.empty": "No notifications yet.",
  "notif.reply": "{name} replied to your thread",
  "notif.message": "{name} sent you a private message",
  "notif.markAll": "Mark all as read",

  // Profile / activity
  "profile.backToCommunities": "Back to communities",
  "profile.activityHeading": "Your community activity & saved readings",
  "profile.recentThreads": "Recent Threads",
  "profile.noThreads": "You haven't started any threads yet.",
  "profile.recentReplies": "Recent Replies",
  "profile.noReplies": "You haven't replied to any threads yet.",
  "profile.savedReadings": "Saved Tarot Readings",
  "profile.noReadings": "No saved readings yet — draw some cards in the Tarot tab.",
  "profile.couldntLoadActivity": "Couldn't load your activity",
  "profile.couldntDeleteReading": "Couldn't delete reading",

  // Direct messages
  "dm.backToCommunities": "Back to communities",
  "dm.privateMessages": "Private Messages",
  "dm.noConversations": "No conversations yet. Open a community thread and tap \"Message\" on the author to start a private chat.",
  "dm.backToMessages": "Back to messages",
  "dm.noMessages": "No messages yet. Say hello!",
  "dm.typeMessage": "Type a message…",

  // City scroll
  "city.closeAtlas": "Close city atlas",
  "city.chooseAtlas": "Choose from the world atlas",

  // Elevation badges
  "badge.earned": "Earned",
  "badge.sealed": "Sealed",

  // Full moon locked
"fullmoon.preview.description": "Watch the Moon's transits at full strength and the chapters they open in your chart. Each full moon lights up a new house and a new chapter of your inner world.",
  "fullmoon.lockedTitle": "The Lunar Path",
  "fullmoon.lockedBody1": "The ",
  "fullmoon.lockedBodyStrong1": "Full Moon",
  "fullmoon.lockedBody2": " feature — which watches the Moon's transits at full strength and the chapters they open in your chart — will be unblocked at the milestone of",
  "fullmoon.lockedBodyStrong2": " 111 reckonings",
  "fullmoon.lockedBody3": ".",
  "fullmoon.lockedProgress1": "You have gathered ",
  "fullmoon.lockedProgress2": " so far. Continue your journey of truth-seeking, and the lunar path shall open to you in its own time.",

  // Plans extras
  "plans.name.weekly": "Weekly",
  "plans.name.monthly": "Monthly",
  "plans.name.yearly": "Yearly",
  "plans.desc.weekly": "Most flexible",
  "plans.desc.pass": "One payment, one week",
  "plans.desc.monthly": "Most popular — best balance",
  "plans.desc.yearly": "Best value — save 39%",
  "plans.name.pass": "7-day pass",
  "plans.perPass": "/ 7 days",
  "plans.buyPass": "Buy the pass",
  "plans.badge.popular": "Most popular",
  "plans.feature.passNoRenewal": "7 days of access, no auto-renewal",
  "plans.trial.weekly": "First week free",
  "plans.trial.billingStart": "Then {price} per week, cancel anytime",
  "plans.trial.planSeparate": "The plan's own free week, kept separate from your app trial.",
  "plans.trial.repeat": "This plan's free week has already been used, so billing starts today",

  // Trial status note (pricing screen and account menu)
  "trial.status.title": "Your free trial is active",
  "trial.status.endsOn": "Ends on {date}. {days}.",
  "trial.status.daysLeft": "{n} days left",
  "trial.status.dayLeft": "Last day",
  "trial.status.noCharge": "Nothing is charged when it ends, and you can subscribe any time to keep going.",
  "trial.status.expiredTitle": "Your free trial has ended",
  "trial.status.expiredOn": "Ended on {date}, with no payment taken.",
  "trial.status.expiredBody": "Choose one of the subscriptions to keep using the app's features. Until then the app stays open to browse, and the community is still there for you.",
  "trial.status.passEndedTitle": "Your 7-day pass has ended",
  "trial.status.passEndedOn": "It ran out on {date}. Nothing renewed, so nothing more was charged.",
  "trial.status.passEndedBody": "Choose a membership to keep every feature open. Until then the app stays open to browse, and the community is still there for you.",
  "trial.status.seePlans": "See plans",
  "trial.status.support": "Still need help? Contact support",
  "plans.badge.50off": "50% off",
  "plans.feature.unlimited": "Unlimited analyses",
  "plans.feature.breakdown": "Full 600+ parameters breakdown",
  "plans.feature.history": "Save & compare history",
  "plans.feature.tarot": "Unlimited interactive Tarot reading",
  "plans.feature.community": "Full access to community board",
  "plans.feature.weekTrial": "Pay week by week",
  "plans.feature.save50": "About half the cost of weekly passes",
  "plans.feature.save58": "Save 39% vs monthly",
  "plans.feature.priority": "Priority support",
  "plans.feature.cancel": "Cancel anytime",

  // Plans — additional
  "plans.choosePlan": "Choose your plan",
  "plans.unlockUnlimited": "Unlock unlimited deception and behaviour analysis. Cancel anytime.",
  "plans.paypalOnly": "PayPal is only available for USD payments.",
  "plans.allowPopups": "Allow popups to continue to checkout.",
  "plans.paypalError": "Unable to open PayPal checkout. Please try again.",
  "plans.planUnavailable": "This plan is temporarily unavailable. Please try again.",
  "plans.invalidPromo": "Invalid promo code",
  "plans.checkoutError": "Unable to open checkout. Please try again.",
  "plans.alreadySubscribed": "You already have an active membership.",
  "plans.paypal": "PayPal",
  "plans.paypalTrial": "First week free with PayPal, then {price} per week.",
  "plans.codeApplied": "Code \"{code}\" will be applied at checkout →",
  "plans.allPrices": "All prices shown in {currency}. Secure checkout powered by Stripe.",
  "plans.autoRenew": "Subscriptions auto-renew unless cancelled. Manage or cancel your subscription anytime from your account settings or via Stripe. Prices and availability are subject to change. Lies Buster is provided for informational purposes only and does not constitute legal, medical, or professional advice.",
  "plans.feature.unlimitedFeatures": "Unlimited next generation features usage",

  // Tarot — additional
  "tarot.spread.one": "Single Card",
  "tarot.spread.one.desc": "One card — a quick, focused answer.",
  "tarot.spread.three": "Three Card Spread",
  "tarot.spread.three.desc": "Past · Present · Future.",
  "tarot.spread.celtic": "Celtic Cross",
  "tarot.spread.celtic.desc": "Ten cards — a deep, layered reading.",
  "tarot.yourDraw": "Your draw",
  "tarot.error": "The cards couldn't be read right now.",
  "tarot.followUpError": "The card couldn't be read right now.",

  // Profile — additional
  "profile.supportInbox": "Support Inbox",

  // Soul tab
  "tab.soul": "Soul",

  // Contact — additional
  "support.honeypot": "Website (leave empty)",
  "support.emailPlaceholder": "you@example.com",

  // Clarity gained
  "clarity.msg0": "Every journey begins with a single step. You've started seeing clearly — that takes courage.",
  "clarity.msg3": "You're learning to trust yourself again. Each text you face makes you wiser.",
  "clarity.msg8": "Look how far you've come. Your awareness is growing, and so is your strength.",
  "clarity.msg15": "You've faced so much with open eyes. That kind of clarity is hard-won — be proud.",
  "clarity.msg25": "You are no longer in the dark. The wisdom you've gathered is yours to keep.",
  "clarity.msg40": "What a journey. You've turned confusion into clarity, and doubt into self-trust.",
  "clarity.begins": "Your journey toward clarity begins with your first analysis.",
  "clarity.gainedOverTime": "Clarity gained over time",
  "clarity.insightSingular": "insight",
  "clarity.insightPlural": "insights",
  "clarity.earned": "earned",

  // Astro shared
  "astro.validDate": "Please enter a valid date of birth.",
  "astro.confirmPlace": "Choose this place from the world atlas above to confirm its location.",

  // Twin Flames — additional
  "twinflames.yourFlame": "Thy Flame",
  "twinflames.theirFlame": "Their Flame",
  "twinflames.starsAligning": "The stars are aligning…",
  "twinflames.revealComposite": "Reveal our composite chart",
  "twinflames.revealKarmic": "Reveal our karmic bond",

  // Full Moon — additional
  "fullmoon.moonRising": "The moon is rising…",
  "fullmoon.needValidDate": "A valid date of birth is required to trace the lunar path.",

  // Plans paywall (native)
  "paywall.heading": "Lies Buster Premium",
  "paywall.body": "Premium unlocks every analysis, the full parameter breakdown, saved history and all of the readings. Your access belongs to your account, so signing in on any device brings it with you.",

  // Access gate (trial expired / subscription required)
  "gate.subscribeToContinue": "Subscribe to continue",
  "gate.trialEnded": "Your free trial has ended",
  "gate.trialEndedBody": "Your 7-day free trial is over. Subscribe to keep running analyses and using all features. Your saved history remains available to view.",
  "gate.trialActiveBody": "Your free trial is active — {n} days left. Subscribe anytime to keep full access after it ends.",
  "gate.subscribeBody": "Subscribe to run new analyses and unlock all features. Your saved history remains available to view.",
  "gate.trialBanner": "Free trial — {n} days left",
  "paywall.feature1": "Unlimited deception & behaviour analyses",
  "paywall.feature2": "Full 600+ parameters breakdown",
  "paywall.feature3": "Save & compare history",
  "paywall.feature4": "Unlimited interactive Tarot reading",
  "paywall.feature5": "Full access to the community board",
  "paywall.feature6": "Astro, Twin Flames & Full Moon tools",
  "paywall.continue": "Continue to website",
  "paywall.opensInBrowser": "Opens in your browser. Cancel anytime.",
  "nativeEnded.heading": "Your trial has ended",
  "nativeEnded.body": "Your trial has ended. Choose a plan on this screen, or restore a membership you already have.",
  "nativeEnded.restore": "Restore access",
  "nativeEnded.restoring": "Checking…",
  "nativeEnded.none": "No active membership was found on this account yet.",
  "nativeEnded.signOut": "Sign out",

  // In-app purchase (App Store build)
  "store.subscribe": "Subscribe",
  "store.working": "One moment…",
  "store.verified": "Your membership is active.",
  "store.failed": "The purchase could not be completed. Please try again.",
  "store.restore": "Restore purchases",
  "store.restoring": "Restoring…",
  "store.none": "No previous purchase was found on this Apple account.",
  "store.none.google": "No previous purchase was found on this Google account.",
  "store.renewal.google": "Payment is charged to your Google Play account at confirmation. The subscription renews automatically for the same period unless cancelled at least 24 hours before it ends, and can be managed or cancelled in your Play Store subscriptions.",
  "store.renewal": "Payment is charged to your App Store account at confirmation. The subscription renews automatically for the same period unless cancelled at least 24 hours before it ends, and can be managed or cancelled in your App Store account settings.",
  "store.terms": "Terms of Use",
  "store.privacy": "Privacy Policy",

  // Membership dialog (plans window)
  "subDialog.eyebrow": "Premium membership",
  "subDialog.title": "Membership plans",
  "subDialog.features": "What membership unlocks",
  "subDialog.cancelMembership": "Cancel my membership",
  "subDialog.appleManage": "Your membership is billed by Apple. You can manage or cancel it in your App Store subscription settings.",
  "subDialog.appleOpen": "Open App Store settings",
  "subDialog.googleManage": "Your membership is billed by Google Play. You can manage or cancel it in your Play Store subscriptions.",
  "subDialog.googleOpen": "Open Play Store subscriptions",
  "subDialog.cancelConfirmBody": "Are you sure? Your premium access ends right away, and you can subscribe again anytime below.",
  "subDialog.cancelConfirm": "Yes, cancel my membership",
  "subDialog.cancelKeep": "Keep my membership",
  "subDialog.cancelling": "Cancelling…",
  "subDialog.cancelDone": "Your membership has been cancelled. You can subscribe again below whenever you like.",
  "subDialog.cancelError": "Could not cancel right now. Please try again.",

  // Owner-only all-features grant
  "admin.grants": "All-features access",
  "admin.grantsTitle": "Grant all features",
  "admin.grantsBody": "Open every feature for one member now, without waiting for the analysis milestones. Their role and their subscription stay exactly as they are.",
  "admin.grantsEmail": "Member email",
  "admin.grantsGrant": "Grant access",
  "admin.grantsRevoke": "Revoke access",
  "admin.grantsDone": "All features unlocked for {email}.",
  "admin.grantsRevoked": "All-features access removed for {email}.",
  "admin.grantsError": "Could not update access. Please try again.",
};

export default en;