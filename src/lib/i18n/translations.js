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
  "tab.trends": "Trends",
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

  // Success
  "success.subscription": "Subscription active — thanks for subscribing to Lies Buster Premium!",

  // Entertainment
  "entertainmentOnly": "For entertainment purposes only",
};

const it = {
  // Header / shell
  "app.tagline": "Analisi neurolinguistica e comportamentale dell'inganno basata su competenza professionale reale.",
  "app.footer": "Lies Buster fornisce un'analisi neurolinguistica e comportamentale a scopo informativo only, e non deve essere usata come prova in decisioni legali, mediche o lavorative.",

  // Tabs
  "tab.analyze": "Analizza",
  "tab.history": "Cronologia",
  "tab.plans": "Piani",
  "tab.trends": "Trend",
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

  // Success
  "success.subscription": "Abbonamento attivo — grazie per esserti abbonato a Lies Buster Premium!",

  // Entertainment
  "entertainmentOnly": "Solo a scopo di intrattenimento",
};

const catalogs = { en, it };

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