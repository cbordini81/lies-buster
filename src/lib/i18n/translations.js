// UI string catalog — English (en) and Italian (it).
// Flat keys; components call t("key") via useTranslation().

const en = {
  // Header / shell
  "app.tagline": "Neurolinguistic and behavioural deceit analysis based on real life professional expertise.",
  "app.footer": "Lies Buster provides a neurolinguistic and behavioural analysis for informational purposes only, and should not be used as evidence in legal, medical or employment decisions.",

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
  "toast.soulSealed.body": "The Draconic chart of your soul's deeper layer — the karmic memories, gifts and knots you carry from past lives — unlocks at 850 reckonings.",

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
  "twinflames.preview.unlocksAt": "This reading unlocks at 111 analyses",
  "twinflames.preview.walkRoad": "Complete {n} more {reckoning} and the flame will ignite — the karmic chart of you and your twin will be revealed.",
  "twinflames.preview.yourJourney": "Your journey",
  "twinflames.preview.sealedUntil": "Sealed until 111",

  // Soul preview
  "soul.preview.title": "Soul",
  "soul.preview.description": "The Draconic chart of your soul's deeper layer — the karmic memories, gifts and knots you carry from past lives. Compare your natal chart with your Draconic chart to see what your soul brought into this life.",
  "soul.preview.unlocksAt": "This reading unlocks at 150 analyses",
  "soul.preview.walkRoad": "Complete {n} more {reckoning} and the silver gate will open — the deeper layer of your soul will be revealed.",
  "soul.preview.yourJourney": "Your journey",
  "soul.preview.sealedUntil": "Sealed until 150",

  // Full Moon intro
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
  "fullmoon.lockedBodyStrong2": " 60 reckonings",
  "fullmoon.lockedBody3": ".",
  "fullmoon.lockedProgress1": "You have gathered ",
  "fullmoon.lockedProgress2": " so far. Continue your journey of truth-seeking, and the lunar path shall open to you in its own time.",

  // Plans extras
  "plans.name.weekly": "Weekly",
  "plans.name.monthly": "Monthly",
  "plans.name.yearly": "Yearly",
  "plans.desc.weekly": "Most flexible",
  "plans.desc.monthly": "Most popular — best balance",
  "plans.desc.yearly": "Best value — save 58%",
  "plans.trial.weekly": "1 week free trial",
  "plans.badge.50off": "50% off",
  "plans.feature.unlimited": "Unlimited analyses",
  "plans.feature.breakdown": "Full 600+ parameters breakdown",
  "plans.feature.history": "Save & compare history",
  "plans.feature.tarot": "Unlimited interactive Tarot reading",
  "plans.feature.community": "Full access to community board",
  "plans.feature.weekTrial": "1 week free, then pay weekly",
  "plans.feature.save50": "Save 50% vs weekly",
  "plans.feature.save58": "Save 58% vs weekly",
  "plans.feature.priority": "Priority support",
  "plans.feature.cancel": "Cancel anytime",
};

const it = {
  // Header / shell
  "app.tagline": "Analisi neurolinguistica e comportamentale dell'inganno basata su competenza professionale reale.",
  "app.footer": "Lies Buster fornisce un'analisi neurolinguistica e comportamentale a scopo informativo only, e non deve essere usata come prova in decisioni legali, mediche o lavorative.",

  // Tabs
  "tab.analyze": "Analizza",
  "tab.history": "Cronologia",
  "tab.plans": "Piani",
  "tab.trends": "Funzioni",
  "tab.tarot": "Tarocchi",
  "tab.community": "Community",
  "tab.astro": "Astro",
  "tab.twinflames": "Fiamme Gemelle",
  "tab.fullmoon": "Luna piena",
  "tab.support": "Supporto",

  // Analyze tab
  "analyze.heading": "Smaschera chi ti mente",
  "analyze.subheading": "Il viaggio verso la chiarezza e la riconquista del tuo potere personale inizia qui.",
  "analyze.whoWrote": "Chi ha scritto questo messaggio? (facoltativo)",
  "analyze.whoPlaceholder": "es. Marco, Giulia…",
  "analyze.textPlaceholder": "Incolla il messaggio o l'email che vuoi analizzare…",
  "analyze.characters": "{n} caratteri",
  "analyze.trySample": "Prova un esempio",
  "analyze.clear": "Pulisci",
  "analyze.analyzeBtn": "Analizza",
  "analyze.analyzingBtn": "Analisi in corso…",
  "analyze.needRealMessage": "Serve un messaggio reale",
  "analyze.saveToHistory": "Salva in cronologia",
  "analyze.saving": "Salvataggio…",
  "analyze.savedToHistory": "Salvato in cronologia",
  "analyze.savedFlash": "Salvato in cronologia — vedi nella scheda Cronologia.",

  // History tab
  "history.heading": "Cronologia delle analisi",
  "history.subheading": "Seleziona due analisi per confrontarle fianco a fianco.",
  "history.selected": "{n}/2 selezionate",
  "history.compareHeading": "Confronto fianco a fianco",
  "history.empty.title": "Nessuna analisi salvata",
  "history.empty.body": "Esegui un'analizia dalla scheda Analizza e verrà salvata qui automaticamente.",

  // Analysis results
  "results.assessment": "Valutazione",
  "results.truthful": "Sincero",
  "results.deceitful": "Ingannevole",
  "results.likelyTruthful": "Probabilmente sincero",
  "results.likelyDeceitful": "Probabilmente ingannevole",
  "results.deceivingPotential": "Potenziale d'inganno",
  "results.mindFrameNote": "— analisi del loro stato mentale attuale",
  "results.downloadReport": "Scarica report",

  // Why verdict
  "why.title": "Perché questo verdetto?",
  "why.description": "Otteni una spiegazione chiara dei segnali d'inganno trovati.",
  "why.descriptionIt": "Otteni una spiegazione chiara dei segnali d'inganno trovati.",
  "why.explain": "Spiega",
  "why.analyzing": "Analisi in corso…",
  "why.show": "Mostra",
  "why.hide": "Nascondi",
  "why.keyReasons": "Motivi chiave",
  "why.error": "Impossibile generare la spiegazione.",

  // Reply suggestions
  "reply.title": "Strappiamo loro la maschera",
  "reply.description": "Risposte dirette che nominano la tattica e tengono la linea — senza addolcire, senza coprire.",
  "reply.suggest": "Suggerisci",
  "reply.drafting": "Bozze in corso…",
  "reply.show": "Mostra",
  "reply.hide": "Nascondi",
  "reply.tacticsUsed": "Tattiche usate — e come smascherarle",
  "reply.repliesExpose": "Risposte che smascherano la bugia",
  "reply.copy": "Copia",
  "reply.copied": "Copiato",
  "reply.error": "Impossibile generare le risposte.",

  // Compare
  "compare.selectSecond": "Seleziona una seconda analisi",
  "compare.pickTwo": "Scegline due dalla lista per confrontarle",
  "compare.analysisA": "Analisi A",
  "compare.analysisB": "Analisi B",
  "compare.triggered": "Attivati",
  "compare.confidence": "Confidenza",

  // Toasts
  "toast.astroSealed.title": "Lettura Astro sigillata",
  "toast.astroSealed.body": "Completa altre {n} {analyses} per sbloccare la lettura Astro.",
  "toast.twinFlamesSealed.title": "Fiamme Gemelle sigillate",
  "toast.twinFlamesSealed.body": "La lettura astrologica karmica definitiva del contratto animico tra due fiamme — i vertici, i nodi, gli asteroidi del karma e del destino, gli angoli che legano e molto altro... una VERA mappa del vostro percorso divino congiunto",
  "toast.soulSealed.title": "Anima sigillata",
  "toast.soulSealed.body": "Il tema Draconico dello strato più profondo della tua anima — le memorie karmiche, i doni e i nodi che porti da vite precedenti — si sblocca a 850 verdetti.",

  // Feature unlock hints (inline, shown on locked feature buttons)
  "features.toUnlock": "{n} per sbloccare",

  // Success
  "success.subscription": "Abbonamento attivo — grazie per esserti abbonato a Lies Buster Premium!",

  // Entertainment
  "entertainmentOnly": "Solo a scopo di intrattenimento",

  // Tarot
  "tarot.heading": "Lettura dei Tarocchi",
  "tarot.subheading": "Pesca le carte e lascia che parlino alla tua domanda.",
  "tarot.questionLabel": "La tua domanda",
  "tarot.questionPlaceholder": "Non aver paura... respira e chiedi. Siamo qui per te.",
  "tarot.deckLabel": "Scegli un mazzo",
  "tarot.readerLabel": "Scegli un lettore",
  "tarot.spreadLabel": "Scegli una stesa",
  "tarot.draw": "Pesca le carte",
  "tarot.drawing": "Pesca in corso…",
  "tarot.tuning": "Sintonizzando…",
  "tarot.overview": "Panoramica",
  "tarot.guidance": "Consiglio",
  "tarot.followUpTitle": "Un'altra domanda?",
  "tarot.followUpHint": "Fai una domanda di approfondimento e pesca un'altra carta per chiarire.",
  "tarot.followUpPlaceholder": "Cos'altro vuoi chiedere alle carte?",
  "tarot.followUpDraw": "Pesca un'altra",
  "tarot.followUpCard": "La carta di approfondimento",
  "tarot.needQuestion": "Fai prima una domanda.",
  "tarot.reset": "Nuova lettura",

  // Astro
  "astro.heading": "Lettura Astro",
  "astro.subheading": "Le stelle hanno storie da raccontare su di te.",
  "astro.mode.natal": "Natale",
  "astro.mode.synastry": "Sinastria",
  "astro.yourName": "Il tuo nome",
  "astro.yourDate": "La tua data di nascita",
  "astro.yourTime": "Ora di nascita (facoltativo)",
  "astro.yourPlace": "Luogo di nascita",
  "astro.partnerName": "Nome del partner",
  "astro.partnerDate": "Data di nascita del partner",
  "astro.partnerTime": "Ora di nascita del partner (facoltativo)",
  "astro.partnerPlace": "Luogo di nascita del partner",
  "astro.generate": "Genera lettura",
  "astro.generating": "Lettura delle stelle…",
  "astro.print": "Stampa lettura",
  "astro.needFields": "Nome, data e luogo sono obbligatori.",
  "astro.needBoth": "Nome, data e luogo di entrambi sono obbligatori.",
  "astro.datePlaceholder": "Giorno · Mese · Anno",

  // Twin Flames
  "twinflames.heading": "Fiamme Gemelle",
  "twinflames.subheading": "L'astrologia karmica di due anime legate dal destino.",
  "twinflames.mode.karmic": "Karmico",
  "twinflames.mode.composite": "Composito",
  "twinflames.you": "Tu",
  "twinflames.them": "Lui/Lei",
  "twinflames.generate": "Genera lettura",
  "twinflames.generating": "Lettura delle fiamme…",
  "twinflames.download": "Scarica",
  "twinflames.share": "Condividi",
  "twinflames.needFields": "Nome, data e luogo sono obbligatori per entrambi.",

  // Full Moon
  "fullmoon.heading": "Sentiero Lunare",
  "fullmoon.subheading": "I tuoi prossimi dodici pleniluni e le case che illuminano.",
  "fullmoon.generate": "Svela il sentiero",
  "fullmoon.generating": "Mappatura dei pleniluni…",
  "fullmoon.needFields": "Nome, data e luogo sono obbligatori.",
  "fullmoon.selectMoon": "Seleziona un plenilunio",
  "fullmoon.glossary": "Glossario",

  // Community
  "community.heading": "Community",
  "community.subheading": "Condividi, discuti e trova la tua gente.",
  "community.create": "Crea community",
  "community.createThread": "Nuova discussione",
  "community.name": "Nome",
  "community.description": "Descrizione",
  "community.category": "Categoria",
  "community.emoji": "Emoji",
  "community.createBtn": "Crea",
  "community.title": "Titolo",
  "community.body": "Contenuto",
  "community.post": "Pubblica",
  "community.reply": "Rispondi",
  "community.replies": "Risposte",
  "community.back": "Indietro",
  "community.empty": "Nessuna community ancora — crea la prima.",
  "community.threadsEmpty": "Nessuna discussione ancora — inizia la conversazione.",

  // Plans
  "plans.heading": "Piani",
  "plans.subheading": "Scegli il piano adatto al tuo percorso.",
  "plans.weekly": "Settimanale",
  "plans.monthly": "Mensile",
  "plans.yearly": "Annuale",
  "plans.subscribe": "Abbonati",
  "plans.currentPlan": "Piano attuale",
  "plans.perWeek": "/settimana",
  "plans.perMonth": "/mese",
  "plans.perYear": "/anno",
  "plans.promo": "Codice promozionale",
  "plans.apply": "Applica",
  "plans.currency": "Valuta",
  "plans.cancel": "Cancella in qualsiasi momento",

  // Expert opinion
  "expert.label": "Parere dell'esperto",

  // Trends
  "trends.heading": "Trend",
  "trends.subheading": "Il tuo percorso attraverso i verdetti, tracciato nel tempo.",
  "trends.totalAnalyses": "Analisi totali",
  "trends.avgScore": "Punteggio medio di verità",
  "trends.thisMonth": "Questo mese",

  // Support / Contact
  "support.heading": "Supporto",
  "support.subheading": "Ottieni aiuto o condividi un feedback.",
  "support.name": "Il tuo nome",
  "support.email": "La tua email",
  "support.message": "Messaggio",
  "support.send": "Invia",
  "support.sending": "Invio in corso…",
  "support.sent": "Messaggio inviato — ti contatteremo.",
  "support.error": "Impossibile inviare il messaggio. Riprova.",

  // Profile / account
  "profile.signOut": "Esci",
  "profile.signedInAs": "Connesso come",
  "profile.elevationsEarned": "Elevazioni ottenute",
  "profile.uploadPhoto": "Carica foto",
  "profile.chooseName": "Scegli il tuo nome",
  "profile.saveName": "Salva nome",
  "profile.cancel": "Annulla",
  "profile.yourProfile": "Il tuo profilo",
  "profile.editName": "Modifica nome",
  "profile.elevationsDeserved": "Elevazioni meritate",
  "profile.uploading": "Caricamento…",
  "profile.changePhoto": "Cambia foto",

  // Share
  "share.result": "Condividi risultato",
  "share.shareTo": "Condividi su",
  "share.copied": "Copiato!",
  "share.copyMessage": "Copia messaggio",
  "share.text": "Ho appena analizzato un messaggio con Lies Buster ed è risultato {verdict} — {truth}% sincero, {deceit}% ingannevole. Provalo anche tu!",
  "share.title": "Risultato Lies Buster",

  // Instagram share
  "ig.preparing": "Preparazione…",
  "ig.shareToInstagram": "Condividi su Instagram",
  "ig.imageSaved": "Immagine salvata — caricala sul tuo feed o story di Instagram.",
  "ig.assessment": "Valutazione",
  "ig.truthful": "Sincero",
  "ig.deceitful": "Ingannevole",
  "ig.indicatorsTriggered": "{triggered} di {total} indicatori attivati",
  "ig.analystConfidence": "Confidenza dell'analista: {n}%",
  "ig.runYourOwn": "Fai la tua analisi su Lies Buster",

  // Gauge
  "gauge.truthful": "Sincero",
  "gauge.uncertain": "Incerto",
  "gauge.deceitful": "Ingannevole",
  "gauge.deceitIndex": "INDICE·INGANNO",
  "gauge.heal": "QUI È DOVE GUARISCI",

  // Astro preview
"astro.preview.description": "Le tue letture astrologiche natali e di sinastria — le stelle riflettono ciò che il tuo discernimento ha già scoperto. Vedi la ruota del tuo tema, l'ascendente, i significati dei pianeti nelle case e gli aspetti karmici tra due persone.",
  "preview.title": "Il Calcolo dell'Astrologo",
  "preview.gift": "Un dono per chi ha percorso l'antica strada dei venti verdetti.",
  "preview.unlocksAt": "Questa lettura si sblocca a 20 analisi",
  "preview.walkRoad": "Percorri l'antica strada — completa altri {n} {reckoning} — e le stelle specchieranno ciò che il tuo discernimento ha già svelato.",
  "preview.reckoningSingular": "verdettto",
  "preview.reckoningPlural": "verdetti",
  "preview.yourJourney": "Il tuo percorso",
  "preview.glimpse": "Un assaggio di ciò che attende",
  "preview.sealedUntil": "Sigillato fino a 20",

  // Twin Flames preview
  "twinflames.preview.title": "Fiamme Gemelle",
  "twinflames.preview.description": "La lettura astrologica karmica definitiva del contratto animico tra due fiamme — i vertici, i nodi, gli asteroidi del karma e del destino, gli angoli che legano e molto altro. Una vera mappa del vostro percorso divino congiunto.",
  "twinflames.preview.unlocksAt": "Questa lettura si sblocca a 111 analisi",
  "twinflames.preview.walkRoad": "Completa altri {n} {reckoning} e la fiamma si accenderà — il tema karmico tra te e la tua fiamma gemella sarà rivelato.",
  "twinflames.preview.yourJourney": "Il tuo percorso",
  "twinflames.preview.sealedUntil": "Sigillato fino a 111",

  // Soul preview
  "soul.preview.title": "Anima",
  "soul.preview.description": "Il tema Draconico dello strato più profondo della tua anima — le memorie karmiche, i doni e i nodi che porti da vite precedenti. Confronta il tuo tema natale con il tema Draconico per vedere cosa la tua anima ha portato in questa vita.",
  "soul.preview.unlocksAt": "Questa lettura si sblocca a 150 analisi",
  "soul.preview.walkRoad": "Completa altri {n} {reckoning} e il cancello d'argento si aprirà — lo strato più profondo della tua anima sarà rivelato.",
  "soul.preview.yourJourney": "Il tuo percorso",
  "soul.preview.sealedUntil": "Sigillato fino a 150",

  // Full Moon intro
  "fullmoon.intro.title": "Transito di Luna Piena",
  "fullmoon.intro.description": "Scopri come la luna piena di ogni mese illumina il tuo tema di nascita — in quale casa cade, quali aspetti forma e dove la sua energia ti chiede di lasciare andare, riflettere o agire. Una bussola mensile per le tue maree emotive.",

  // Bunny companion
  "bunny.gift": "Ho un dono per te",
  "bunny.relax": "lascia rilassare la mente...respira...a volte devi seguire i tuoi piedi e vedere dove ti portano, scegli una Runa",
  "bunny.tapStone": "Tocca una pietra per girarla",
  "bunny.thankYou": "Grazie, piccolino",

  // Milestone popup
  "milestone.continue": "Continua il tuo percorso",

  // Trends extras
  "trends.elevation": "L'elevazione",
  "trends.elevationSub": "Ogni verità che nomini ti solleva più in alto — un respiro diventato brezza, una radice diventata ala.",
  "trends.analysisVolume": "Volume delle analisi",
  "trends.reach90": "✦ Raggiungi 20 passi di potere per sbloccare la tua lettura astrologica personale gratuita.",

  // Astro reading extras
  "astro.printReading": "Stampa lettura",

  // Twin flames extras
  "twinflames.ascendant": "Ascendente",
  "twinflames.midheaven": "Mezzo Cielo",

  // Community extras
  "community.cancel": "Annulla",
  "community.namePlaceholder": "Nome della community",
  "community.categoryPlaceholder": "Categoria (es. Guarigione, Narcisismo, Tarocchi)",
  "community.descriptionPlaceholder": "Di cosa tratta questa community?",
  "community.createBtnShort": "Crea",

  // Community hub extras
  "community.messages": "Messaggi",
  "community.myProfile": "Il mio profilo",
  "community.openThreadHint": "Apri qualsiasi discussione per leggere e scrivere messaggi, o creane una nuova.",
  "community.threadTitle": "Titolo della discussione",
  "community.threadTitlePlaceholder": "Dai un nome alla tua nuova discussione",
  "community.firstMessage": "Il tuo primo messaggio",
  "community.openingMessagePlaceholder": "Scrivi il tuo messaggio di apertura…",
  "community.createThreadBtn": "Crea discussione",
  "community.noThreadsYet": "Nessuna discussione ancora. Avviane una con il pulsante Nuova discussione.",
  "community.noDescription": "Nessuna descrizione",
  "community.by": "da",
  "community.deleteAdmin": "Elimina (admin)",
  "community.delete": "Elimina",
  "community.couldntDelete": "Impossibile eliminare la discussione",
  "community.couldntCreate": "Impossibile creare la discussione",
  "community.general": "Generale",
  "community.anonymous": "Anonimo",
  "community.allThreads": "Tutte le discussioni",
  "community.couldntLoad": "Impossibile caricare la community",
  "community.sendPrivateMessage": "Invia messaggio privato",
  "community.member": "Membro",
  "community.backToCommunity": "Torna alla community",
  "community.couldntLoadThread": "Impossibile caricare la discussione",
  "community.message": "Messaggio",

  // Profile / activity
  "profile.backToCommunities": "Torna alle community",
  "profile.activityHeading": "La tua attività nella community e letture salvate",
  "profile.recentThreads": "Discussioni recenti",
  "profile.noThreads": "Non hai ancora avviato nessuna discussione.",
  "profile.recentReplies": "Risposte recenti",
  "profile.noReplies": "Non hai ancora risposto a nessuna discussione.",
  "profile.savedReadings": "Letture dei Tarocchi salvate",
  "profile.noReadings": "Nessuna lettura salvata — pesca alcune carte nella scheda Tarocchi.",
  "profile.couldntLoadActivity": "Impossibile caricare la tua attività",
  "profile.couldntDeleteReading": "Impossibile eliminare la lettura",

  // Direct messages
  "dm.backToCommunities": "Torna alle community",
  "dm.privateMessages": "Messaggi privati",
  "dm.noConversations": "Nessuna conversazione ancora. Apri una discussione della community e tocca \"Messaggio\" sull'autore per iniziare una chat privata.",
  "dm.backToMessages": "Torna ai messaggi",
  "dm.noMessages": "Nessun messaggio ancora. Saluta!",
  "dm.typeMessage": "Scrivi un messaggio…",

  // City scroll
  "city.closeAtlas": "Chiudi l'atlante delle città",
  "city.chooseAtlas": "Scegli dall'atlante mondiale",

  // Elevation badges
  "badge.earned": "Ottenuto",
  "badge.sealed": "Sigillato",

  // Full moon locked
"fullmoon.preview.description": "Osserva i transiti della Luna alla massima forza e i capitoli che apre nel tuo tema. Ogni luna piena illumina una nuova casa e un nuovo capitolo del tuo mondo interiore.",
  "fullmoon.lockedTitle": "Il Sentiero Lunare",
  "fullmoon.lockedBody1": "La funzione ",
  "fullmoon.lockedBodyStrong1": "Luna Piena",
  "fullmoon.lockedBody2": " — che osserva i transiti della Luna alla massima forza e i capitoli che apre nel tuo tema — verrà sbloccata al traguardo di",
  "fullmoon.lockedBodyStrong2": " 60 verdetti",
  "fullmoon.lockedBody3": ".",
  "fullmoon.lockedProgress1": "Ne hai raccolti ",
  "fullmoon.lockedProgress2": " finora. Continua il tuo percorso di ricerca della verità, e il sentiero lunare ti si aprirà a tempo debito.",

  // Plans extras
  "plans.name.weekly": "Settimanale",
  "plans.name.monthly": "Mensile",
  "plans.name.yearly": "Annuale",
  "plans.desc.weekly": "Più flessibile",
  "plans.desc.monthly": "Più popolare — miglior equilibrio",
  "plans.desc.yearly": "Miglior valore — risparmia 58%",
  "plans.trial.weekly": "1 settimana di prova gratuita",
  "plans.badge.50off": "50% di sconto",
  "plans.feature.unlimited": "Analisi illimitate",
  "plans.feature.breakdown": "Analisi completa di 600+ parametri",
  "plans.feature.history": "Salva e confronta la cronologia",
  "plans.feature.tarot": "Lettura interattiva dei Tarocchi illimitata",
  "plans.feature.community": "Accesso completo alla bacheca della community",
  "plans.feature.weekTrial": "1 settimana gratis, poi pagamento settimanale",
  "plans.feature.save50": "Risparmia 50% rispetto al settimanale",
  "plans.feature.save58": "Risparmia 58% rispetto al settimanale",
  "plans.feature.priority": "Supporto prioritario",
  "plans.feature.cancel": "Cancella in qualsiasi momento",
};

const es = {
  // Header / shell
  "app.tagline": "Análisis neurolingüístico y conductual del engaño basado en experiencia profesional real.",
  "app.footer": "Lies Buster proporciona un análisis neurolingüístico y conductual con fines informativos únicamente, y no debe usarse como prueba en decisiones legales, médicas o laborales.",

  // Tabs
  "tab.analyze": "Analizar",
  "tab.history": "Historial",
  "tab.plans": "Planes",
  "tab.trends": "Funciones",
  "tab.tarot": "Tarot",
  "tab.community": "Comunidad",
  "tab.astro": "Astro",
  "tab.twinflames": "Llamas Gemelas",
  "tab.fullmoon": "Luna llena",
  "tab.support": "Soporte",

  // Analyze tab
  "analyze.heading": "Expón quién te miente",
  "analyze.subheading": "El viaje hacia la claridad y la recuperación de tu poder personal comienza aquí.",
  "analyze.whoWrote": "¿Quién escribió este mensaje? (opcional)",
  "analyze.whoPlaceholder": "ej. Juan, María…",
  "analyze.textPlaceholder": "Pega el mensaje o email que quieres analizar…",
  "analyze.characters": "{n} caracteres",
  "analyze.trySample": "Probar un ejemplo",
  "analyze.clear": "Limpiar",
  "analyze.analyzeBtn": "Analizar",
  "analyze.analyzingBtn": "Analizando…",
  "analyze.needRealMessage": "Se necesita un mensaje real",
  "analyze.saveToHistory": "Guardar en historial",
  "analyze.saving": "Guardando…",
  "analyze.savedToHistory": "Guardado en historial",
  "analyze.savedFlash": "Guardado en historial — míralo en la pestaña Historial.",

  // History tab
  "history.heading": "Historial de análisis",
  "history.subheading": "Selecciona dos análisis para compararlos lado a lado.",
  "history.selected": "{n}/2 seleccionados",
  "history.compareHeading": "Comparación lado a lado",
  "history.empty.title": "Aún no hay análisis guardados",
  "history.empty.body": "Ejecuta un análisis desde la pestaña Analizar y se guardará aquí automáticamente.",

  // Analysis results
  "results.assessment": "Evaluación",
  "results.truthful": "Sincero",
  "results.deceitful": "Engañoso",
  "results.likelyTruthful": "Probablemente sincero",
  "results.likelyDeceitful": "Probablemente engañoso",
  "results.deceivingPotential": "Potencial de engaño",
  "results.mindFrameNote": "— análisis de su estado mental actual",
  "results.downloadReport": "Descargar informe",

  // Why verdict
  "why.title": "¿Por qué este veredicto?",
  "why.description": "Obtén una explicación clara de las señales de engaño encontradas.",
  "why.descriptionIt": "Obtén una explicación clara de las señales de engaño encontradas.",
  "why.explain": "Explicar",
  "why.analyzing": "Analizando…",
  "why.show": "Mostrar",
  "why.hide": "Ocultar",
  "why.keyReasons": "Razones clave",
  "why.error": "No se pudo generar la explicación.",

  // Reply suggestions
  "reply.title": "Arranquémosles la máscara",
  "reply.description": "Respuestas directas que nombran la táctica y mantienen la línea — sin suavizar, sin cubrir.",
  "reply.suggest": "Sugerir",
  "reply.drafting": "Redactando…",
  "reply.show": "Mostrar",
  "reply.hide": "Ocultar",
  "reply.tacticsUsed": "Tácticas que usaron — y cómo desenmascararlas",
  "reply.repliesExpose": "Respuestas que exponen la mentira",
  "reply.copy": "Copiar",
  "reply.copied": "Copiado",
  "reply.error": "No se pudieron generar las respuestas.",

  // Compare
  "compare.selectSecond": "Selecciona un segundo análisis",
  "compare.pickTwo": "Elige dos de la lista para compararlos",
  "compare.analysisA": "Análisis A",
  "compare.analysisB": "Análisis B",
  "compare.triggered": "Activados",
  "compare.confidence": "Confianza",

  // Toasts
  "toast.astroSealed.title": "Lectura Astro sellada",
  "toast.astroSealed.body": "Completa {n} {analyses} más para desbloquear la lectura Astro.",
  "toast.twinFlamesSealed.title": "Llamas Gemelas selladas",
  "toast.twinFlamesSealed.body": "La lectura astrológica kármica definitiva del contrato de alma entre dos llamas — los vértices, los nodos, los asteroides del karma y el destino, los ángulos que atan y mucho más... un VERDADERO mapa de su camino divino conjunto",
  "toast.soulSealed.title": "Alma sellada",
  "toast.soulSealed.body": "La carta Dracónica de la capa más profunda de tu alma — las memorias kármicas, los dones y los nudos que llevas de vidas pasadas — se desbloquea a 850 veredictos.",

  // Feature unlock hints (inline, shown on locked feature buttons)
  "features.toUnlock": "{n} para desbloquear",

  // Success
  "success.subscription": "Suscripción activa — ¡gracias por suscribirte a Lies Buster Premium!",

  // Entertainment
  "entertainmentOnly": "Solo con fines de entretenimiento",

  // Tarot
  "tarot.heading": "Lectura de Tarot",
  "tarot.subheading": "Saca las cartas y deja que hablen a tu pregunta.",
  "tarot.questionLabel": "Tu pregunta",
  "tarot.questionPlaceholder": "No tengas miedo... respira y solo pregunta. Estamos aquí para ti.",
  "tarot.deckLabel": "Elige una baraja",
  "tarot.readerLabel": "Elige un lector",
  "tarot.spreadLabel": "Elige una tirada",
  "tarot.draw": "Sacar las cartas",
  "tarot.drawing": "Sacando…",
  "tarot.tuning": "Sintonizando…",
  "tarot.overview": "Visión general",
  "tarot.guidance": "Consejo",
  "tarot.followUpTitle": "¿Una pregunta más?",
  "tarot.followUpHint": "Haz una pregunta de seguimiento y saca una carta más para aclarar.",
  "tarot.followUpPlaceholder": "¿Qué más quieres preguntar a las cartas?",
  "tarot.followUpDraw": "Sacar una más",
  "tarot.followUpCard": "La carta de seguimiento",
  "tarot.needQuestion": "Haz una pregunta primero.",
  "tarot.reset": "Nueva lectura",

  // Astro
  "astro.heading": "Lectura Astro",
  "astro.subheading": "Las estrellas tienen historias que contar sobre ti.",
  "astro.mode.natal": "Natal",
  "astro.mode.synastry": "Sinastria",
  "astro.yourName": "Tu nombre",
  "astro.yourDate": "Tu fecha de nacimiento",
  "astro.yourTime": "Hora de nacimiento (opcional)",
  "astro.yourPlace": "Lugar de nacimiento",
  "astro.partnerName": "Nombre de tu pareja",
  "astro.partnerDate": "Fecha de nacimiento de tu pareja",
  "astro.partnerTime": "Hora de nacimiento de tu pareja (opcional)",
  "astro.partnerPlace": "Lugar de nacimiento de tu pareja",
  "astro.generate": "Generar lectura",
  "astro.generating": "Leyendo las estrellas…",
  "astro.print": "Imprimir lectura",
  "astro.needFields": "Nombre, fecha y lugar son obligatorios.",
  "astro.needBoth": "Los nombres, fechas y lugares de ambos son obligatorios.",
  "astro.datePlaceholder": "Día · Mes · Año",

  // Twin Flames
  "twinflames.heading": "Llamas Gemelas",
  "twinflames.subheading": "La astrología kármica de dos almas unidas por el destino.",
  "twinflames.mode.karmic": "Kármico",
  "twinflames.mode.composite": "Compuesto",
  "twinflames.you": "Tú",
  "twinflames.them": "Él/Ella",
  "twinflames.generate": "Generar lectura",
  "twinflames.generating": "Leyendo las llamas…",
  "twinflames.download": "Descargar",
  "twinflames.share": "Compartir",
  "twinflames.needFields": "Nombre, fecha y lugar son obligatorios para ambos.",

  // Full Moon
  "fullmoon.heading": "Sendero Lunar",
  "fullmoon.subheading": "Tus próximos doce plenilunios y las casas que iluminan.",
  "fullmoon.generate": "Revelar el sendero",
  "fullmoon.generating": "Mapeando las lunas…",
  "fullmoon.needFields": "Nombre, fecha y lugar son obligatorios.",
  "fullmoon.selectMoon": "Selecciona una luna llena",
  "fullmoon.glossary": "Glosario",

  // Community
  "community.heading": "Comunidad",
  "community.subheading": "Comparte, discute y encuentra a los tuyos.",
  "community.create": "Crear comunidad",
  "community.createThread": "Nuevo hilo",
  "community.name": "Nombre",
  "community.description": "Descripción",
  "community.category": "Categoría",
  "community.emoji": "Emoji",
  "community.createBtn": "Crear",
  "community.title": "Título",
  "community.body": "Contenido",
  "community.post": "Publicar",
  "community.reply": "Responder",
  "community.replies": "Respuestas",
  "community.back": "Volver",
  "community.empty": "Aún no hay comunidades — sé el primero en crear una.",
  "community.threadsEmpty": "Aún no hay hilos — inicia la conversación.",

  // Plans
  "plans.heading": "Planes",
  "plans.subheading": "Elige el plan que se adapte a tu camino.",
  "plans.weekly": "Semanal",
  "plans.monthly": "Mensual",
  "plans.yearly": "Anual",
  "plans.subscribe": "Suscribirse",
  "plans.currentPlan": "Plan actual",
  "plans.perWeek": "/semana",
  "plans.perMonth": "/mes",
  "plans.perYear": "/año",
  "plans.promo": "Código promocional",
  "plans.apply": "Aplicar",
  "plans.currency": "Moneda",
  "plans.cancel": "Cancela cuando quieras",

  // Expert opinion
  "expert.label": "Opinión del experto",

  // Trends
  "trends.heading": "Tendencias",
  "trends.subheading": "Tu viaje a través de los veredictos, trazado en el tiempo.",
  "trends.totalAnalyses": "Análisis totales",
  "trends.avgScore": "Puntuación media de verdad",
  "trends.thisMonth": "Este mes",

  // Support / Contact
  "support.heading": "Soporte",
  "support.subheading": "Obtén ayuda o comparte un comentario.",
  "support.name": "Tu nombre",
  "support.email": "Tu email",
  "support.message": "Mensaje",
  "support.send": "Enviar",
  "support.sending": "Enviando…",
  "support.sent": "Mensaje enviado — nos pondremos en contacto.",
  "support.error": "No se pudo enviar el mensaje. Inténtalo de nuevo.",

  // Profile / account
  "profile.signOut": "Cerrar sesión",
  "profile.signedInAs": "Sesión iniciada como",
  "profile.elevationsEarned": "Elevaciones obtenidas",
  "profile.uploadPhoto": "Subir foto",
  "profile.chooseName": "Elige tu nombre",
  "profile.saveName": "Guardar nombre",
  "profile.cancel": "Cancelar",
  "profile.yourProfile": "Tu perfil",
  "profile.editName": "Editar nombre",
  "profile.elevationsDeserved": "Elevaciones merecidas",
  "profile.uploading": "Subiendo…",
  "profile.changePhoto": "Cambiar foto",

  // Share
  "share.result": "Compartir resultado",
  "share.shareTo": "Compartir en",
  "share.copied": "¡Copiado!",
  "share.copyMessage": "Copiar mensaje",
  "share.text": "Acabo de analizar un mensaje con Lies Buster y salió {verdict} — {truth}% sincero, {deceit}% engañoso. ¡Pruébalo tú mismo!",
  "share.title": "Resultado de Lies Buster",

  // Instagram share
  "ig.preparing": "Preparando…",
  "ig.shareToInstagram": "Compartir en Instagram",
  "ig.imageSaved": "Imagen guardada — súbela a tu feed o story de Instagram.",
  "ig.assessment": "Evaluación",
  "ig.truthful": "Sincero",
  "ig.deceitful": "Engañoso",
  "ig.indicatorsTriggered": "{triggered} de {total} indicadores activados",
  "ig.analystConfidence": "Confianza del analista: {n}%",
  "ig.runYourOwn": "Haz el tuyo en Lies Buster",

  // Gauge
  "gauge.truthful": "Sincero",
  "gauge.uncertain": "Incierto",
  "gauge.deceitful": "Engañoso",
  "gauge.deceitIndex": "ÍNDICE·ENGAÑO",
  "gauge.heal": "AQUÍ ES DONDE SANAS",

  // Astro preview
"astro.preview.description": "Tus lecturas astrológicas natales y de sinastria — las estrellas reflejan lo que tu propio discernimiento ya ha descubierto. Ve la rueda de tu carta, el ascendente, los significados de los planetas en las casas y los aspectos kármicos entre dos personas.",
  "preview.title": "El Cómputo del Astrólogo",
  "preview.gift": "Un regalo para quienes han recorrido el antiguo camino de veinte veredictos.",
  "preview.unlocksAt": "Esta lectura se desbloquea a 20 análisis",
  "preview.walkRoad": "Recorre el antiguo camino — completa {n} {reckoning} más — y las estrellas reflejarán lo que tu propio discernimiento ya ha descubierto.",
  "preview.reckoningSingular": "veredicto",
  "preview.reckoningPlural": "veredictos",
  "preview.yourJourney": "Tu viaje",
  "preview.glimpse": "Un vistazo de lo que espera",
  "preview.sealedUntil": "Sellado hasta 20",

  // Twin Flames preview
  "twinflames.preview.title": "Llamas Gemelas",
  "twinflames.preview.description": "La lectura astrológica kármica definitiva del contrato de alma entre dos llamas — los vértices, los nodos, los asteroides del karma y el destino, los ángulos que atan y mucho más. Un verdadero mapa de su camino divino conjunto.",
  "twinflames.preview.unlocksAt": "Esta lectura se desbloquea a 111 análisis",
  "twinflames.preview.walkRoad": "Completa {n} {reckoning} más y la llama se encenderá — la carta kármica entre tú y tu llama gemela será revelada.",
  "twinflames.preview.yourJourney": "Tu viaje",
  "twinflames.preview.sealedUntil": "Sellado hasta 111",

  // Soul preview
  "soul.preview.title": "Alma",
  "soul.preview.description": "La carta Dracónica de la capa más profunda de tu alma — las memorias kármicas, los dones y los nudos que llevas de vidas pasadas. Compara tu carta natal con tu carta Dracónica para ver lo que tu alma trajo a esta vida.",
  "soul.preview.unlocksAt": "Esta lectura se desbloquea a 150 análisis",
  "soul.preview.walkRoad": "Completa {n} {reckoning} más y la puerta de plata se abrirá — la capa más profunda de tu alma será revelada.",
  "soul.preview.yourJourney": "Tu viaje",
  "soul.preview.sealedUntil": "Sellado hasta 150",

  // Full Moon intro
  "fullmoon.intro.title": "Tránsito de Luna Llena",
  "fullmoon.intro.description": "Descubre cómo la luna llena de cada mes ilumina tu carta natal — en qué casa cae, qué aspectos forma y dónde su energía te pide soltar, reflexionar o actuar. Una brújula mensual para tus mareas emocionales.",

  // Bunny companion
  "bunny.gift": "Tengo un regalo para ti",
  "bunny.relax": "deja que tu mente se relaje...respira...a veces tienes que seguir tus pies y ver a dónde te llevan, elige una Runa",
  "bunny.tapStone": "Toca una piedra para girarla",
  "bunny.thankYou": "Gracias, pequeño",

  // Milestone popup
  "milestone.continue": "Continúa tu viaje",

  // Trends extras
  "trends.elevation": "La elevación",
  "trends.elevationSub": "Cada verdad que nombras te eleva más alto — un aliento convertido en brisa, una raíz convertida en ala.",
  "trends.analysisVolume": "Volumen de análisis",
  "trends.reach90": "✦ Alcanza 20 pasos de poder para desbloquear tu lectura astrológica personal gratuita.",

  // Astro reading extras
  "astro.printReading": "Imprimir Lectura",

  // Twin flames extras
  "twinflames.ascendant": "Ascendente",
  "twinflames.midheaven": "Medio Cielo",

  // Community extras
  "community.cancel": "Cancelar",
  "community.namePlaceholder": "Nombre de la comunidad",
  "community.categoryPlaceholder": "Categoría (ej. Sanación, Narcisismo, Tarot)",
  "community.descriptionPlaceholder": "¿De qué trata esta comunidad?",
  "community.createBtnShort": "Crear",

  // Community hub extras
  "community.messages": "Mensajes",
  "community.myProfile": "Mi perfil",
  "community.openThreadHint": "Abre cualquier hilo para leer y escribir mensajes, o crea uno nuevo.",
  "community.threadTitle": "Título del hilo",
  "community.threadTitlePlaceholder": "Nombra tu nuevo hilo",
  "community.firstMessage": "Tu primer mensaje",
  "community.openingMessagePlaceholder": "Escribe tu mensaje de apertura…",
  "community.createThreadBtn": "Crear hilo",
  "community.noThreadsYet": "Aún no hay hilos. Inicia uno con el botón Nuevo hilo.",
  "community.noDescription": "Sin descripción",
  "community.by": "por",
  "community.deleteAdmin": "Eliminar (admin)",
  "community.delete": "Eliminar",
  "community.couldntDelete": "No se pudo eliminar el hilo",
  "community.couldntCreate": "No se pudo crear el hilo",
  "community.general": "General",
  "community.anonymous": "Anónimo",
  "community.allThreads": "Todos los hilos",
  "community.couldntLoad": "No se pudo cargar la comunidad",
  "community.sendPrivateMessage": "Enviar mensaje privado",
  "community.member": "Miembro",
  "community.backToCommunity": "Volver a la comunidad",
  "community.couldntLoadThread": "No se pudo cargar el hilo",
  "community.message": "Mensaje",

  // Profile / activity
  "profile.backToCommunities": "Volver a las comunidades",
  "profile.activityHeading": "Tu actividad en la comunidad y lecturas guardadas",
  "profile.recentThreads": "Hilos recientes",
  "profile.noThreads": "Aún no has iniciado ningún hilo.",
  "profile.recentReplies": "Respuestas recientes",
  "profile.noReplies": "Aún no has respondido a ningún hilo.",
  "profile.savedReadings": "Lecturas de Tarot guardadas",
  "profile.noReadings": "Aún no hay lecturas guardadas — saca algunas cartas en la pestaña Tarot.",
  "profile.couldntLoadActivity": "No se pudo cargar tu actividad",
  "profile.couldntDeleteReading": "No se pudo eliminar la lectura",

  // Direct messages
  "dm.backToCommunities": "Volver a las comunidades",
  "dm.privateMessages": "Mensajes privados",
  "dm.noConversations": "Aún no hay conversaciones. Abre un hilo de la comunidad y toca \"Mensaje\" en el autor para iniciar un chat privado.",
  "dm.backToMessages": "Volver a los mensajes",
  "dm.noMessages": "Aún no hay mensajes. ¡Saluda!",
  "dm.typeMessage": "Escribe un mensaje…",

  // City scroll
  "city.closeAtlas": "Cerrar el atlas de ciudades",
  "city.chooseAtlas": "Elegir del atlas mundial",

  // Elevation badges
  "badge.earned": "Obtenido",
  "badge.sealed": "Sellado",

  // Full moon locked
"fullmoon.preview.description": "Observa los tránsitos de la Luna en su máxima fuerza y los capítulos que abre en tu carta. Cada luna llena ilumina una nueva casa y un nuevo capítulo de tu mundo interior.",
  "fullmoon.lockedTitle": "El Sendero Lunar",
  "fullmoon.lockedBody1": "La función ",
  "fullmoon.lockedBodyStrong1": "Luna Llena",
  "fullmoon.lockedBody2": " — que observa los tránsitos de la Luna en su máxima fuerza y los capítulos que abre en tu carta — será desbloqueada en el hito de",
  "fullmoon.lockedBodyStrong2": " 60 veredictos",
  "fullmoon.lockedBody3": ".",
  "fullmoon.lockedProgress1": "Has reunido ",
  "fullmoon.lockedProgress2": " hasta ahora. Continúa tu viaje de búsqueda de la verdad, y el sendero lunar se abrirá para ti a su debido tiempo.",

  // Plans extras
  "plans.name.weekly": "Semanal",
  "plans.name.monthly": "Mensual",
  "plans.name.yearly": "Anual",
  "plans.desc.weekly": "Más flexible",
  "plans.desc.monthly": "Más popular — mejor equilibrio",
  "plans.desc.yearly": "Mejor valor — ahorra 58%",
  "plans.trial.weekly": "1 semana de prueba gratis",
  "plans.badge.50off": "50% de descuento",
  "plans.feature.unlimited": "Análisis ilimitados",
  "plans.feature.breakdown": "Desglose completo de 600+ parámetros",
  "plans.feature.history": "Guarda y compara el historial",
  "plans.feature.tarot": "Lectura interactiva de Tarot ilimitada",
  "plans.feature.community": "Acceso completo al tablón de la comunidad",
  "plans.feature.weekTrial": "1 semana gratis, luego paga semanalmente",
  "plans.feature.save50": "Ahorra 50% frente al semanal",
  "plans.feature.save58": "Ahorra 58% frente al semanal",
  "plans.feature.priority": "Soporte prioritario",
  "plans.feature.cancel": "Cancela cuando quieras",
};

const catalogs = { en, it, es };

export function translate(lang, key, vars) {
  const cat = catalogs[lang] || en;
  let str = cat[key] || en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return str;
}