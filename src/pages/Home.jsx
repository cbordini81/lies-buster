import React, { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import localize from "@/lib/i18n/localize";
import lazyWithRetry from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { selectUnderCaret } from "@/lib/textSelection";
import { ShieldCheck, RotateCcw, History, Search, GitCompare, Check, Orbit, MessagesSquare, Quote, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { validateAnalysisInput } from "@/lib/analysisGuard";
import BunnyCompanion from "@/components/BunnyCompanion";
import ProfileMenu from "@/components/ProfileMenu";
import NotificationBell from "@/components/NotificationBell";
import AstroSubNav from "@/components/AstroSubNav";
import FeatureBottomBar from "@/components/FeatureBottomBar";
import LanguageSelector from "@/components/LanguageSelector";
import FirstVisitIntro from "@/components/FirstVisitIntro";
import GuestInvite from "@/components/GuestInvite";
import GuestLimitNote from "@/components/GuestLimitNote";
import SocialProof from "@/components/SocialProof";
import AppStoreBadge from "@/components/AppStoreBadge";
import AppStorePrompt from "@/components/AppStorePrompt";
import CommunityAmbience from "@/components/CommunityAmbience";
import MobileTabBar from "@/components/MobileTabBar";
import LegalLinks from "@/components/LegalLinks";
import RelatedReading from "@/components/RelatedReading";
import PullToRefresh from "@/components/PullToRefresh";
import useTabScrollMemory from "@/hooks/useTabScrollMemory";
import useIsDesktop from "@/hooks/useIsDesktop";

// The desktop composition of the analyser: its own layout, loaded when a desktop
// screen opens the app and never on a phone or a tablet.
const AnalyzeDesktop = lazyWithRetry(() => import("@/components/analyze/AnalyzeDesktop"));

// Lazy-load feature tab components so they only load when their tab is opened
const AnalysisResults = lazyWithRetry(() => import("@/components/AnalysisResults"));
const AnalysisHistory = lazyWithRetry(() => import("@/components/AnalysisHistory"));
const AnalysisCompare = lazyWithRetry(() => import("@/components/AnalysisCompare"));
const PricingPlans = lazyWithRetry(() => import("@/components/PricingPlans"));
const TrendsDashboard = lazyWithRetry(() => import("@/components/TrendsDashboard"));
const TarotReading = lazyWithRetry(() => import("@/components/TarotReading"));
const CommunityHub = lazyWithRetry(() => import("@/components/community/CommunityHub"));
const Contact = lazyWithRetry(() => import("@/components/Contact"));
const AstroReading = lazyWithRetry(() => import("@/components/AstroReading"));
const AstroPreview = lazyWithRetry(() => import("@/components/AstroPreview"));
const TwinFlames = lazyWithRetry(() => import("@/components/TwinFlames"));
const FullMoonTransit = lazyWithRetry(() => import("@/components/FullMoonTransit"));
const Soul = lazyWithRetry(() => import("@/components/Soul"));
const TwinFlamesPreview = lazyWithRetry(() => import("@/components/TwinFlamesPreview"));
const SoulPreview = lazyWithRetry(() => import("@/components/SoulPreview"));
const CommunityInspiration = lazyWithRetry(() => import("@/components/CommunityInspiration"));
const Dailies = lazyWithRetry(() => import("@/components/Dailies"));
// Only pulled in when a milestone reward actually appears — keeps confetti and
// the reward animation off the first screen. (The animation library itself is
// still on the first screen: the fire-flame badge in the bottom bar uses it.)
const MilestoneRewardPopup = lazyWithRetry(() => import("@/components/MilestoneRewardPopup"));
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { getAccessStatus, allFeaturesUnlocked, hasAccess, astroGiftUnlocked } from "@/lib/accessCheck";
import AnalyzeGate from "@/components/AnalyzeGate";
import StartFreeWeek from "@/components/StartFreeWeek";
import NativeTrialEnded from "@/components/NativeTrialEnded";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { onPromoIntent, readPromoPlan } from "@/lib/promoPurchase";
import { usePrefetchCommunities } from "@/components/community/useCommunities";
import { playClickSound } from "@/lib/clickSound";
import { LOGO_URL } from "@/components/BrandMark";
import { applyHead } from "@/lib/blogHead";
import { headFor } from "@/lib/appHead";
import MethodologySection from "@/components/features/MethodologySection";
import KeywordHeadings from "@/components/seo/KeywordHeadings";
import { trackEvent, visitorId } from "@/lib/visitorTracking";


// One route path per tab. The tab is read from the URL and a tab change pushes
// a history entry, so the WebView back gesture returns through the app instead
// of closing it — and Home itself never remounts, so nothing in progress is lost.
const TAB_PATHS = {
  analyze: "/analyze",
  history: "/history",
  plans: "/plans",
  trends: "/trends",
  tarot: "/tarot",
  community: "/community",
  contact: "/contact",
  astro: "/astro",
  twinflames: "/twinflames",
  fullmoon: "/fullmoon",
  soul: "/soul",
  dailies: "/dailies"
};

// Where each tab was last left. The map lives outside the component so a tab's
// stack survives everything Home itself re-renders through.
const tabStacks = new Map();

const tabFromPath = (pathname) => {
  const slug = String(pathname || "").split("/").filter(Boolean)[0] || "";
  return TAB_PATHS[slug] ? slug : "analyze";
};

// The astrology screens hang under Features; the bottom bar treats them as one
// group.
const FEATURE_TABS = ["trends", "astro", "twinflames", "fullmoon", "soul", "tarot", "dailies"];

// An arrival the ad paid for: a click id from Google, Meta or TikTok, or a
// campaign tag naming a paid source. Those visitors meet the example already
// read; someone who found the site on their own still meets the empty box.
function arrivedFromAd() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("gclid") || params.get("gbraid") || params.get("wbraid") || params.get("fbclid") || params.get("ttclid")) return true;
    const medium = (params.get("utm_medium") || "").toLowerCase();
    if (/^(cpc|ppc|paid|paid_social|paid-social)$/.test(medium)) return true;
    const source = (params.get("utm_source") || "").toLowerCase();
    return /^(ig|instagram|fb|facebook|meta|tiktok)$/.test(source);
  } catch (e) {
    return false;
  }
}

// The builder's own windows, where the ad arrival is shown to the owner before
// publishing. The live site never matches this, however it is opened.
function inBuilderPreview() {
  try {
    if (window.self !== window.top) return true;
    return /^(preview|commit|preview-sandbox)--/.test(window.location.hostname);
  } catch (e) {
    return true;
  }
}

// True until the first screen of this page load has been decided. A cold entry
// — the app opened from a bookmark, a home-screen icon, a restored tab or a
// typed address — always opens on the analyser.
let coldEntryPending = true;

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathTab = tabFromPath(location.pathname);
  // A feature screen is only ever reached by tapping it inside the app, so an
  // old address that still points at one can never become the app's front door:
  // the first screen of every page load is the analyser.
  const coldFeature = coldEntryPending && FEATURE_TABS.includes(pathTab);
  const tab = coldFeature ? "analyze" : pathTab;
  // From the desktop breakpoint up the analyser has a composition of its own;
  // the phone and tablet screen is left exactly as it was.
  const isDesktop = useIsDesktop();
  const setTab = (next) => {
    if (!TAB_PATHS[next]) return;
    // Tapping the tab you are already on returns to that tab's main screen —
    // from inside a community thread, for instance, back to the list — and
    // forgets where it had been left, so it opens at its root next time.
    if (next === tab) {
      tabStacks.delete(next);
      if (location.pathname !== TAB_PATHS[next]) navigate(TAB_PATHS[next], { replace: true });
      return;
    }
    // Every other tab keeps its own stack: the screen it was last left on is
    // where it opens again, so a thread stays open inside Community while the
    // member looks at their history and comes back.
    // The switch replaces the current entry instead of adding one: tabs are
    // sibling screens, so the back gesture must never walk back through the
    // tabs visited beforehand, only through the stack inside the tab in view.
    navigate(tabStacks.get(next) || TAB_PATHS[next], { replace: true });
  };

  // The bottom bar keeps the astrology screens under Features. Choosing that
  // group while one of its screens is already open returns to the group's own
  // root, and forgets the screens reached inside it however deep they went.
  const selectBottomTab = (next) => {
    const sameGroup = next === "trends" ? FEATURE_TABS.includes(tab) : tab === next;
    if (!sameGroup) {
      setTab(next);
      return;
    }
    FEATURE_TABS.forEach((key) => tabStacks.delete(key));
    tabStacks.delete(next);
    if (location.pathname !== TAB_PATHS[next]) navigate(TAB_PATHS[next], { replace: true });
  };
  // The stale address itself is cleaned out of the bar, so a reload or a
  // bookmark taken now carries the analyser, not the feature screen.
  useEffect(() => {
    if (!coldEntryPending) return;
    coldEntryPending = false;
    if (coldFeature) navigate("/", { replace: true });
  }, []);

  // Every tab keeps its own place in the page, so coming back to one resumes
  // where the member left it instead of at the top.
  useTabScrollMemory(tab);

  // Each tab's stack is the deepest screen reached inside it, remembered as the
  // member moves so a tab switch never resets it.
  useEffect(() => {
    // "/" is the same screen as /analyze, so it is stored under its tab path and
    // a tab switch always lands on a real tab route.
    const screen = location.pathname === "/" ? TAB_PATHS[tab] : location.pathname + location.search;
    tabStacks.set(tab, screen);
  }, [tab, location.pathname, location.search]);

  // Each app screen carries its own title and description. Without this every
  // route was served the same generated description, which Search Console
  // filed as duplicate meta descriptions across the home page and /plans.
  useEffect(() => {
    const head = headFor(tab);
    return applyHead({ title: head.title, description: head.description, type: "website" });
  }, [tab]);

  // A subscription tapped on the App Store's product page opens the app on that
  // plan: Plans is opened, and the store paywall there buys it.
  useEffect(() => {
    const openPlans = (plan) => { if (plan) setTab("plans"); };
    openPlans(readPromoPlan());
    return onPromoIntent(openPlans);
  }, []);
  const [text, setText] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [result, setResult] = useState(null);
  // The text the current result belongs to — kept separate from the editable
  // box so editing the next message cannot re-file an opinion for this one.
  const [analyzedText, setAnalyzedText] = useState("");
  // On a phone the result lands below a tall form, so a member who has just
  // tapped Analyze is brought straight to the score instead of being left
  // looking at the form they already filled in.
  const resultsRef = useRef(null);
  // A reading made on arrival must not pull the page down to the verdict: the
  // visitor meets the message in the box and the analysis under it in order.
  const skipScroll = useRef(false);
  useEffect(() => {
    if (!result || typeof window === "undefined" || window.innerWidth >= 768) return;
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);
  // The engine answers over the network, so the Analyze button reports the wait
  // instead of appearing to do nothing.
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [analyses, setAnalyses] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [rewardQueue, setRewardQueue] = useState([]);
  const [astroUnlocked, setAstroUnlocked] = useState(false);
  const [twinFlamesUnlocked, setTwinFlamesUnlocked] = useState(false);
  const [soulUnlocked, setSoulUnlocked] = useState(false);
  // Owner-granted override that opens every feature without the analyses.
  const [allFeatures, setAllFeatures] = useState(false);
  // The member's own access status (trial running, subscribed, or expired).
  const [accessStatus, setAccessStatus] = useState(null);
  const [analysisCycleCount, setAnalysisCycleCount] = useState(0);
  const [analysisTotalCount, setAnalysisTotalCount] = useState(0);
  const [analysisCountLoading, setAnalysisCountLoading] = useState(true);
  const [showBunny, setShowBunny] = useState(false);
  // A tapped notification tells the Community tab which thread or conversation
  // to open, so the bell lands the member straight on the reply.
  const [communityIntent, setCommunityIntent] = useState(null);
  // A visitor's two free analyses in total: how many are left, and whether
  // they have run out. Subscribing is what lifts the cap.
  const [guestLeft, setGuestLeft] = useState(null);
  const [guestLimited, setGuestLimited] = useState(false);
  const [forceIntro, setForceIntro] = useState(false);
  const { toast } = useToast();
  const { lang, t } = useLanguage();
  const { user, refreshUser, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const prefetchCommunities = usePrefetchCommunities();
  const queryClient = useQueryClient();
  // Running inside the iOS / Android build: no checkout exists there.
  const native = isNativeMobileApp();
  // A visitor with no account. The whole app is theirs to use: the only things
  // that need an account are their own records — saved history, the community —
  // so the ask appears there and nowhere earlier.
  const guest = !isAuthenticated;

  // Pulling the community feed down re-reads the communities it lists.
  // Pulling a screen down re-reads what it shows: every live query behind it.
  // Screens with their own loader (analyze, history, community) pass that
  // loader instead, so a pull always refreshes the list the member is reading.
  const refreshTab = async () => {
    // A pull re-reads the whole screen: every live query is invalidated, and
    // the lists kept in local state are loaded again.
    await queryClient.invalidateQueries();
    if (tab === "history") await loadHistory();
    if (tab === "analyze") await refreshAnalyze();
  };

  const playClick = playClickSound;
  // A reading belongs to the message it was run on. The moment the box holds
  // different text — a new message pasted in — the previous verdict and its
  // explanation are taken down, so nothing from the last reading is left
  // sitting under a message it was never about.
  const changeText = (next) => {
    setText(next);
    if (result && next.trim() !== analyzedText.trim()) {
      setResult(null);
      setAnalyzedText("");
      setSaved(false);
      setSavedFlash(false);
    }
  };
  const runAnalysis = async (overrideText) => {
    // A tapped sample hands its own message in; the button hands in the box.
    const source = typeof overrideText === "string" ? overrideText : text;
    // An empty box does nothing at all — not even an access check.
    if (!source.trim()) return;
    // The analysis is run by the server, so the server's answer — not a flag
    // held in the browser — is what opens it. Every analysis asks afresh:
    // a cached grant, a trial that ran out while the screen stayed open, and a
    // read that came back "unknown" all fail closed, so the lock can never be
    // outlived by leaving the screen open or by a badly answered request.
    // A visitor has no trial or subscription to read, so nothing is checked and
    // nothing is asked of them: the analyser is the app's opening screen, and
    // the server caps how often a guest may use it.
    // The tap is answered before the network is asked anything: the message is
    // checked here, the press sound plays and the button switches to its working
    // state on the spot. Waiting on the access read first left the button looking
    // dead for a whole round trip.
    const guard = validateAnalysisInput(source, lang);
    if (!guard.ok) {
      toast({ title: t("analyze.needRealMessage"), description: guard.message });
      return;
    }
    playClick();
    setAnalyzing(true);
    if (!guest) {
      const access = await getAccessStatus({ force: true });
      setAccessStatus(access);
      // Only an answer that says the free week has actually ended sends the
      // member to the subscribe screen. A read that failed answers "unknown",
      // and that is not the same thing: opening the payment screen because one
      // request went unanswered is what made it appear days before day eight.
      if (!hasAccess(access)) {
        setAnalyzing(false);
        // An ended week, or one that has not been started yet: both are answered
        // on the plans screen, where a card starts the free week.
        if (access?.access === "expired" || access?.access === "trial_required") { setTab("plans"); return; }
        toast({
          title: lang === "it" ? "Analisi non disponibile" : lang === "es" ? "Análisis no disponible" : "Analysis unavailable",
          description:
            lang === "it" ? "Non siamo riusciti a controllare il tuo accesso. Riprova tra un momento."
              : lang === "es" ? "No pudimos comprobar tu acceso. Vuelve a intentarlo en un momento."
                : "We couldn't check your access just now. Please try again in a moment.",
        });
        return;
      }
    }
    let res;
    try {
      const response = await base44.functions.invoke("deceptionAnalyze", {
        text: source,
        lang,
        // So the message is attached to this browser's own visit.
        visitor_key: visitorId(),
      });
      res = response.data;
      if (guest && typeof res?.guest_remaining === "number") setGuestLeft(res.guest_remaining);
    } catch (e) {
      setAnalyzing(false);
      // 429 is the visitor's two free analyses being spent.
      const status = e?.response?.status || e?.status;
      if (status === 429) {
        setGuestLimited(true);
        setGuestLeft(0);
        return;
      }
      // 403 is the server refusing the analysis because the trial has ended and
      // there is no subscription. It answers the same way the screen does, so
      // the member lands on the plans page instead of an error they cannot act on.
      if (status === 403) {
        setAccessStatus({ access: "expired", premium: false, trial_end_date: null });
        setTab("plans");
        return;
      }
      // 413 is a message longer than the analyser accepts. "Try again in a
      // moment" would be a lie: nothing about waiting shortens the text.
      if (status === 413) {
        toast({
          title: lang === "it" ? "Messaggio troppo lungo" : lang === "es" ? "Mensaje demasiado largo" : "Message too long",
          description:
            lang === "it" ? "Incolla un brano più corto (massimo 20.000 caratteri)."
              : lang === "es" ? "Pega un fragmento más corto (máximo 20.000 caracteres)."
                : "Paste a shorter passage (20,000 characters at most).",
        });
        return;
      }
      toast({
        title: lang === "it" ? "Analisi non disponibile" : lang === "es" ? "Análisis no disponible" : "Analysis unavailable",
        description: lang === "it" ? "Riprova tra poco." : lang === "es" ? "Vuelve a intentarlo en un momento." : "Please try again in a moment.",
      });
      return;
    }
    setAnalyzing(false);
    setResult(res);
    setAnalyzedText(source.trim());
    setSaved(false);
    // The visit's record keeps what the visitor did, not only what they opened.
    trackEvent("analysis");
    // A visitor's result stays on their screen and is never stored — there is
    // no account to store it in. Keeping it is the moment an account is asked
    // for, and only then.
    if (guest) return;
    try {
      await base44.entities.Analysis.create({
        text: source.trim(),
        truth_score: res.truth_score,
        deceit_score: res.deceit_score,
        triggered_count: res.triggeredCount,
        weighted_count: res.weightedCount,
        total: res.total,
        confidence: res.confidence,
        summary: res.summary,
        parameters: res.parameters
      });
      setAnalysisTotalCount((total) => total + 1);
      setTimeout(() => {
        setSaved(true);
        checkMilestones(res);
      }, 150);
    } catch (e) {



      // ignore save errors — result still displays
    }};

  // Where the sample rotation stands, kept in this browser: the next tap asks
  // the server for the message after this one, so the same reading never comes
  // back twice in a row.
  const sampleCursor = (l) => {
    try { return Number(window.localStorage.getItem(`lb-sample-${l}`)) || 0; } catch { return 0; }
  };
  const rememberSample = (l, next) => {
    try { window.localStorage.setItem(`lb-sample-${l}`, String(next)); } catch { /* the rotation still moves within the visit */ }
  };

  const runSample = async (withSound = true, index) => {
    // A visitor with nothing to paste still gets to see what the tool does. The
    // message is the app's own, read on the server from the app's fixed set, so
    // the sample costs the visitor nothing: it never spends one of the two free
    // analyses and is never recorded as something a visitor brought.
    if (analyzing) return;
    if (withSound !== false) playClick();
    skipScroll.current = withSound === false;
    setAnalyzing(true);
    try {
      // A named place in the rotation is used as given — an arrival reads the
      // strongest example, and leaves the visitor's own rotation where it was.
      const fixed = Number.isInteger(index);
      const response = await base44.functions.invoke("sample-reading", { lang, index: fixed ? index : sampleCursor(lang) });
      const data = response.data;
      if (data.count && !fixed) rememberSample(lang, (Number(data.index) + 1) % data.count);
      setText(data.text);
      setAnalyzedText(data.text);
      setResult(data.result);
      setSaved(false);
    } catch (e) {
      skipScroll.current = false;
      toast({
        title: lang === "it" ? "Esempio non disponibile" : lang === "es" ? "Ejemplo no disponible" : "Sample unavailable",
        description: lang === "it" ? "Riprova tra poco." : lang === "es" ? "Vuelve a intentarlo en un momento." : "Please try again in a moment.",
      });
    }
    setAnalyzing(false);
  };

  // A visitor who arrives from an ad meets the tool already working: the app's
  // own example is read the moment the screen settles, so the first thing they
  // see is a finished analysis instead of an empty box asking for a private
  // message. Guests only, on the analyser, once per visit.
  const adSampleDone = useRef(false);
  useEffect(() => {
    if (adSampleDone.current || isLoadingAuth || tab !== "analyze" || result) return;
    // In the builder preview the arrival is shown whatever the address says, so
    // it can be looked at before publishing. The live site does it only for a
    // paid arrival, and only for a visitor with no account.
    const preview = inBuilderPreview();
    if (!preview && (!guest || !arrivedFromAd())) return;
    adSampleDone.current = true;
    if (!preview) {
      try {
        if (sessionStorage.getItem("lb-ad-sample")) return;
        sessionStorage.setItem("lb-ad-sample", "1");
      } catch (e) {
        // private mode: the example simply reads again on the next visit
      }
    }
    // A gentle example, not a harsh one: the message a visitor meets first is
    // evasive but never a fight, so the tool is seen noticing something quiet
    // rather than a hostile message they were not ready for.
    runSample(false, 4);
  }, [isLoadingAuth, guest, tab]);

  const saveAnalysis = async () => {
    if (!isAuthenticated) { navigateToLogin(); return; }
    if (!result) return;
    setSaving(true);
    try {
      await base44.entities.Analysis.create({
        // The text the reading was run on — not whatever is in the box now.
        text: analyzedText || text.trim(),
        truth_score: result.truth_score,
        deceit_score: result.deceit_score,
        triggered_count: result.triggeredCount,
        weighted_count: result.weightedCount,
        total: result.total,
        confidence: result.confidence,
        summary: result.summary,
        parameters: result.parameters
      });
      setAnalysisTotalCount((total) => total + 1);
      setSaved(true);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);
    } catch (e) {



      // ignore
    }setSaving(false);};
  const reset = () => {
    setText("");
    setSubjectName("");
    setResult(null);
    setAnalyzedText("");
  };

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const items = await base44.entities.Analysis.list("-created_date", 50);
      setAnalyses(items);
    } catch (e) {
      setAnalyses([]);
    }
    setLoadingHistory(false);
  };

  // Pull-to-refresh on the analyze screen: re-reads the member's access and the
  // analysis count from the server, so a trial that ended or a milestone newly
  // reached shows up without reopening the app.
  const refreshAnalyze = async () => {
    // A visitor has nothing to re-read: no trial and no records of their own.
    if (guest) return;
    const [status, total] = await Promise.all([
      getAccessStatus({ force: true }),
      base44.entities.Analysis.count({}),
    ]);
    const unlocked = allFeaturesUnlocked(status);
    setAllFeatures(unlocked);
    setAccessStatus(status);
    setAnalysisTotalCount(total);
    setAstroUnlocked(unlocked || astroGiftUnlocked(status) || total >= 20);
    setTwinFlamesUnlocked(unlocked || total >= 250);
    setSoulUnlocked(unlocked || total >= 400);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const deleteAnalysis = async (id) => {
    try {
      await base44.entities.Analysis.delete(id);
      setAnalysisTotalCount((total) => Math.max(0, total - 1));
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } catch (e) {



      // ignore
    }};useEffect(() => {
    if (tab === "history") loadHistory();
  }, [tab]);

  useEffect(() => {
    // The auth layer has already loaded the user — reuse it rather than asking
    // for the same profile a second time on every app open.
    if (!user) return;
    setAnalysisCycleCount(user.analysis_cycle_count || 0);
    // First use of the app — starts the one-time 7-day trial through the
    // get-access function, so every gated feature opens for trial users.
    getAccessStatus().then((status) => {
      setAllFeatures(allFeaturesUnlocked(status));
      setAccessStatus(status);
    });
  }, [user?.id]);

  useEffect(() => {
    // A visitor is never locked out, so there is no trial to read: without this
    // the screen would wait forever on an access answer nobody can give.
    if (!guest) return;
    setAccessStatus({ access: "guest" });
    setAnalysisCountLoading(false);
  }, [guest]);

  useEffect(() => {
    // A granted override is recognised without a reload: when the member comes
    // back to the app, the access status is re-read once.
    const onVisible = () => {
      if (document.visibilityState !== "visible" || guest) return;
      getAccessStatus({ force: true }).then((status) => {
        setAllFeatures(allFeaturesUnlocked(status));
        setAccessStatus(status);
      });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    // Derive Astro (20), Twin Flames (250) and Soul (400) unlock state directly
    // from the user's actual analysis count, so access never depends on a flag.
    // An owner-granted override opens all three regardless of the count.
    // A visitor has no records of their own to count.
    if (guest) return;
    base44.entities.Analysis.count({}).then((total) => {
      setAnalysisTotalCount(total);
      setAstroUnlocked(allFeatures || astroGiftUnlocked(accessStatus) || total >= 20);
      setTwinFlamesUnlocked(allFeatures || total >= 250);
      setSoulUnlocked(allFeatures || total >= 400);
    }).catch(() => {}).finally(() => setAnalysisCountLoading(false));
  }, [allFeatures, guest, accessStatus?.astro_gift]);

  useEffect(() => {
    // The Community tab used to wait for its code and its list only after the
    // click. Warm both while the analyze screen sits idle, so the tab paints
    // with the list already there.
    const warm = () => {
      import("@/components/CommunityInspiration").catch(() => {});
      import("@/components/community/CommunityHub").catch(() => {});
      prefetchCommunities();
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(warm, { timeout: 3000 })
      : setTimeout(warm, 1500);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [prefetchCommunities]);

  const checkMilestones = async (analysisResult) => {
    try {
      const res = await base44.functions.invoke("check-milestones", { analysisResult });
      const data = res.data;
      if (data.astro_unlocked) setAstroUnlocked(true);
      if (data.twin_flames_unlocked) setTwinFlamesUnlocked(true);
      if (data.soul_unlocked) setSoulUnlocked(true);
      setAnalysisCycleCount(data.cycle_count || 0);
      const cycle = data.cycle_count || 0;
      if (cycle > 0 && cycle % 10 === 0) {
        setShowBunny(true);
      }
      if (Array.isArray(data.rewards) && data.rewards.length) {
        setRewardQueue((q) => [...q, ...data.rewards]);
      }
      // Refresh the shared user so ProfileMenu badges reflect new milestones.
      refreshUser();
    } catch (e) {



      // ignore
    }};useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // A returning checkout lands here with the query string still on the URL —
    // the tab path replaces it so the browser history stays clean.
    if (params.get("success") === "true") {
      setShowSuccess(true);
      // A checkout came back confirmed: the purchase conversion, for Google Ads.
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18594958662/yFRZCJaBkr8dEMaa4qJF" });
      }
      navigate("/analyze", { replace: true });
      // PayPal sends the buyer back the moment they approve, which can be a
      // second or two before its activation event reaches us. Keep re-reading
      // until access is actually open, so a paying member is never left on a
      // locked screen. A read that fails answers "unknown" — that is not a
      // grant, so it keeps retrying rather than settling.
      let tries = 0;
      const checkAccess = async () => {
        tries += 1;
        const status = await getAccessStatus({ force: true });
        setAccessStatus(status);
        setAllFeatures(allFeaturesUnlocked(status));
        if (hasAccess(status) || tries >= 6) clearInterval(poll);
      };
      const poll = setInterval(checkAccess, 3000);
      checkAccess();
      return () => clearInterval(poll);
    }
    const tabParam = params.get("tab");
    if (tabParam && TAB_PATHS[tabParam] && tabParam !== tab) {
      navigate(TAB_PATHS[tabParam], { replace: true });
    }
  }, []);

  const selectedAnalyses = selectedIds.map((id) => analyses.find((a) => a.id === id)).filter(Boolean);
  const canCompare = selectedAnalyses.length === 2;
  // Only an answer that has actually arrived closes the analysis: a failed or
  // pending read must never lock out a member who is paying or inside a trial.
  const analysisLocked = accessStatus?.access === "expired";
  // Signed in, but the free week has not begun: it begins at checkout, where
  // the card is saved and nothing is charged until the seven days are up.
  const needsCard = accessStatus?.access === "trial_required";

  return localize(
    <div className="min-h-screen bg-neutral-950">
      {/* The bar owns the top layer, above every card in the page: the feature
          cards sit at z-10 inside main, which is later in the document, so at an
          equal z-index they painted over the bar and slid across the top of the
          screen as the page scrolled. Opaque, too, so nothing showing through it
          ever muddies the top of the screen. Dialogs stay above it at z-50. */}
      <header className="bg-black sticky top-0 z-40 border-b border-amber-500/15 pt-safe">
        <div className="max-w-5xl mx-auto px-4 py-3 sm:px-5 sm:py-4 flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-sm shrink-0 ring-1 ring-amber-500/20">
            <Image src={LOGO_URL} alt="Lies Buster logo" className="w-full h-full" fittingType="fill" />
          </div>
          <div>
            {/* The brand is a wordmark, not the page's heading: the benefit
                headline inside the analyser is the h1. */}
            <div className="text-base sm:text-lg font-semibold tracking-tight text-red-500 leading-none">Lies Buster™</div>
            <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">{t("app.tagline")}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {/* The way to the tour, built out of the brand mark itself: the same
                mask at the same size as the header's logo, and the words set in
                the wordmark's own font, filled with the logo's gold — lit metal
                at the top, its body through the middle, shadow at the foot.
                Only the desktop screen has it here: on a phone and on an iPad
                the About button in the bottom bar is the one way in. */}
            <Link
              to="/features"
              onClick={() => playClick()}
              className="hidden lg:inline-flex items-center gap-2 rounded-full border border-gold/45 bg-neutral-900/60 p-1 pr-3.5 transition hover:border-gold/80 hover:bg-neutral-800/70 active:scale-95"
            >
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg ring-1 ring-gold/30">
                <Image src={LOGO_URL} alt="" className="h-full w-full" fittingType="fill" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-base font-semibold tracking-tight text-transparent">
                  {lang === "it" ? "Chi siamo" : lang === "es" ? "Quiénes somos" : "About us"}
                </span>
                {/* Everything the app does sits under About, instead of as a
                    card of its own further down the page. */}
                <span className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-gold-light/75">
                  {lang === "it" ? "Tutto ciò che fa Lies Buster" : lang === "es" ? "Todo lo que hace Lies Buster" : "Everything Lies Buster does"}
                </span>
              </span>
            </Link>
            <LanguageSelector />
            {/* A visitor gets one thing in the corner: the way in, whenever they
                want it — not a profile menu for an account they don't have.
                Until the session has answered, the corner stays empty: the
                screen now paints before that read returns, and a member should
                never see "Sign in" appear and then turn into their own avatar. */}
            {isLoadingAuth ? null : guest ? (
              <Button
                onClick={() => { playClick(); navigate("/login"); }}
                className="h-9 px-4 rounded-full bg-amber-400 text-black hover:bg-amber-300 font-semibold"
              >
                {lang === "it" ? "Accedi" : lang === "es" ? "Entrar" : "Sign in"}
              </Button>
            ) : (
              <>
                <NotificationBell onOpen={(item) => { setCommunityIntent(item); setTab("community"); }} />
                <ProfileMenu onNavigate={setTab} onShowIntro={() => setForceIntro(true)} />
              </>
            )}
          </div>
        </div>
      </header>

      {/* One width for every screen: the landing page needs the room for the
          tool and its reading to sit side by side from the desktop breakpoint. */}
      <main className="mx-auto max-w-5xl px-4 sm:px-5 py-6 sm:py-8 no-scrollbar">
        {/* Tabs */}
        {/* Phones use the fixed bottom bar below; from the tablet breakpoint up
            this is the tab control. */}
        <div className="hidden lg:inline-flex w-auto gap-1 mb-6 bg-neutral-900/80 p-1.5 rounded-2xl border border-neutral-800/60">
          <button
            onClick={() => { playClick(); setTab("analyze"); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-bold transition bg-black text-red-500 active:scale-95 ${tab === "analyze" ? "shadow-md ring-2 ring-red-500/60 animate-tab-shimmer bg-[length:220%_100%] bg-[linear-gradient(110deg,rgba(239,68,68,0)_35%,rgba(239,68,68,0.55)_50%,rgba(239,68,68,0)_65%)]" : "hover:text-red-400"}`}>
            <Search className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.analyze")}</span>
          </button>
          <button
            onClick={() => { playClick(); setTab("trends"); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-bold transition bg-black text-amber-300 active:scale-95 ${tab === "trends" || ["astro","twinflames","fullmoon","soul","tarot"].includes(tab) ? "shadow-md ring-2 ring-amber-400/80 bg-amber-500/10 animate-tab-shimmer bg-[length:220%_100%] bg-[linear-gradient(110deg,rgba(251,191,36,0)_35%,rgba(251,191,36,0.5)_50%,rgba(251,191,36,0)_65%)]" : "hover:text-amber-200 ring-1 ring-amber-500/30"}`}>
            <Orbit className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.trends")}</span>
          </button>
          <button
            onClick={() => { playClick(); setTab("community"); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-medium transition bg-black text-teal-300 active:scale-95 ${tab === "community" ? "shadow-md ring-2 ring-teal-400/60 animate-tab-shimmer bg-[length:220%_100%] bg-[linear-gradient(110deg,rgba(45,212,191,0)_35%,rgba(45,212,191,0.5)_50%,rgba(45,212,191,0)_65%)]" : "hover:text-teal-200"}`}>
            <MessagesSquare className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.community")}</span>
          </button>
        </div>

        {showSuccess &&
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-950/50 border border-emerald-800 px-4 py-3 text-sm text-emerald-400">
            <Check className="w-4 h-4" /> {t("success.subscription")}
          </div>
        }

        <React.Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" /></div>}>
        {/* The analyser is the app's front door and is open to everyone, so it
            paints straight away while the access read is still in flight —
            waiting on that request was a spinner on every launch. The locked
            screens behind it still wait for the answer. */}
        {accessStatus === null && tab !== "analyze" ?
        <div className="flex items-center justify-center py-20"><div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" /></div> :
        // An ended trial closes every feature, not only the analysis: the same
        // note stands in place of each tab so nothing is left running for free.
        // Plans (where the subscription is taken), Support and the Community
        // stay open, so the app itself is still there to look at.
        // The free week needs a card: it is started at checkout, so the promise
        // about when the first charge lands is on screen before any card is
        // entered. Inside the store build there is no web checkout, so the
        // store's own sheet is the only way in and the trial-ended screen leads
        // there.
        needsCard && !native && tab !== "plans" && tab !== "contact" && tab !== "community" ?
        <StartFreeWeek
          firstChargeDate={accessStatus?.first_charge_date}
          onStart={() => { playClick(); setTab("plans"); }}
          onSupport={() => setTab("contact")} /> :
        (analysisLocked || (needsCard && native)) && tab !== "plans" && tab !== "contact" && tab !== "community" ?
        // Inside the store build there is nothing to buy, so the ended trial
        // offers the only allowed action: pull down a membership bought on the
        // website. On the web the usual route to the plans screen still stands.
        native ?
        // A member who has not started the free week yet meets the start of it,
        // not the end of one: the store sheet is where the card is saved.
        <NativeTrialEnded firstWeek={needsCard} onRestored={(status) => { setAccessStatus(status); setAllFeatures(allFeaturesUnlocked(status)); }} /> :
        <AnalyzeGate onSeePlans={() => setTab("plans")} onSupport={() => setTab("contact")} /> :
        // Their own records are the only screens that ask: a visitor is invited
        // to create an account exactly where those records would be.
        guest && (tab === "history" || tab === "community") ?
        <GuestInvite kind={tab} /> :
        tab === "analyze" ?
        (isDesktop ?
        <>
        <AnalyzeDesktop
          lang={lang}
          t={t}
          text={text}
          setText={changeText}
          subjectName={subjectName}
          setSubjectName={setSubjectName}
          result={result}
          analyzedText={analyzedText}
          analyzing={analyzing}
          onAnalyze={runAnalysis}
          onSample={runSample}
          onReset={reset}
          guest={guest}
          guestLeft={guestLeft}
          guestLimited={guestLimited}
          onSignIn={() => { playClick(); navigate("/login"); }}
          onSeePlans={() => { playClick(); setTab("plans"); }}
          saving={saving}
          saved={saved}
          savedFlash={savedFlash}
          onSave={saveAnalysis}
          forceIntro={forceIntro}
          setForceIntro={setForceIntro}
          resultsRef={resultsRef}
          playClick={playClick}
          skipScrollRef={skipScroll}
        />
        {/* Under the tool on a wide screen too, so the method is on the page a
            crawler and a first-time visitor both land on. */}
        <MethodologySection compact />
        <KeywordHeadings />
        </> :
        <>
        <PullToRefresh onRefresh={refreshAnalyze}>
        {/* The tool is the page. From the desktop breakpoint the reading it
            returns sits beside it, so the instrument and its verdict are in view
            together; on a phone the verdict follows the tool, and the page
            scrolls to it when an analysis finishes. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-8">

          {/* The analyser */}
          <div>
            <div className="mb-5">
              <h1 className="text-[2rem] sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-amber-300 leading-[1.1]">{t("analyze.heading")}</h1>
              <p className="mt-2.5 max-w-lg text-[15px] sm:text-base text-neutral-400 leading-relaxed">{t("analyze.subheading")}</p>
              {/* Said before anything is asked of them: what they bring here
                  stays theirs. */}
              <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-neutral-500">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500/80" />
                {lang === "it" ? "Niente di ciò che incolli qui viene condiviso con nessuno."
                  : lang === "es" ? "Nada de lo que pegues aquí se comparte con nadie."
                    : "Nothing you paste here is ever shared with anyone."}
              </p>
            </div>

            <Card className="p-4 sm:p-6 rounded-2xl border-neutral-800 bg-neutral-900 shadow-xl shadow-black/30 ring-1 ring-white/5">
              {/* The welcome mat. Someone arriving from a reel has nothing to
                  paste yet, and an empty box asks them to leave. The app's own
                  message is read in one tap instead, so the tool can be seen
                  working before anything is typed. */}
              <Button
                onClick={runSample}
                disabled={analyzing}
                className="h-12 w-full rounded-xl bg-gradient-to-b from-gold-light via-gold to-gold-deep text-[15px] font-bold text-neutral-950 shadow-lg shadow-black/40 hover:brightness-110 active:scale-95 disabled:opacity-70"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {lang === "it" ? "Niente da incollare o scrivere? Guarda un esempio"
                  : lang === "es" ? "¿Nada que pegar o escribir? Ver un ejemplo"
                    : "Nothing to paste or write? See an example"}
              </Button>
              <p className="mt-2 text-center text-[12px] text-neutral-400">
                {lang === "it" ? "E guarda come lavoriamo."
                  : lang === "es" ? "Y mira cómo trabajamos."
                    : "And watch how we work."}
              </p>
              <div className="my-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-neutral-800" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
                  {lang === "it" ? "oppure" : lang === "es" ? "o" : "or"}
                </span>
                <span className="h-px flex-1 bg-neutral-800" />
              </div>
              {/* The count sits inside the box, so the box is the whole of what
                  is being measured and the button below stays unobstructed. */}
              {/* The box carries its own visible label: a placeholder alone
                  disappears the moment a message is typed into it. */}
              <label htmlFor="message-text" className="mb-1.5 block text-sm font-medium text-neutral-200">
                {lang === "it" ? "Il messaggio da analizzare" : lang === "es" ? "El mensaje que quieres analizar" : "The message to analyze"}
              </label>
              <div className="relative">
                <Textarea
                id="message-text"
                value={text}
                onChange={(e) => changeText(e.target.value)}
                // On a phone the return key sends the message for reading, the
                // same way it does in a messaging app, so it is labelled Send.
                // Only a return that can actually send is taken: an empty or
                // busy box keeps its line break, so the key never goes dead.
                enterKeyHint="send"
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  if (analyzing || (guest && guestLimited) || !text.trim()) return;
                  e.preventDefault();
                  runAnalysis();
                }}
                // A word on a double click and the whole message on a third,
                // done here rather than left to the browser: a framed shell can
                // swallow the native gesture and leave the box holding a bare
                // caret. Nothing is drawn over the field to do it — the
                // browser's own selection is kept when it made one, and the word
                // is taken at the caret when it did not.
                onMouseUp={(e) => selectUnderCaret(e.currentTarget, e.detail)}
                maxLength={20000}
                placeholder={t("analyze.textPlaceholder")}
                className="min-h-[140px] sm:min-h-[280px] resize-y border-0 select-text focus-visible:ring-0 text-[16px] leading-relaxed text-neutral-100 placeholder:text-neutral-400 pb-9" />
                <span className="pointer-events-none absolute bottom-2.5 right-3 text-[13px] text-neutral-400 tabular-nums">{t("analyze.characters", { n: text.length })}</span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                {(text || result) &&
                <Button variant="ghost" size="sm" onClick={reset} className="text-neutral-400 hover:text-white">
                    <RotateCcw className="w-4 h-4 mr-1.5" /> {t("analyze.clear")}
                  </Button>
                }
                {/* Never drawn as switched off: an empty box leaves the button
                    live and the hint below it says what a tap needs. */}
                <Button onClick={runAnalysis} disabled={analyzing || (guest && guestLimited)} className="flex-1 sm:flex-initial h-12 sm:h-11 bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg shadow-red-900/30 px-4 sm:px-8 active:scale-95 disabled:bg-red-600 disabled:text-white disabled:opacity-80">
                  <ShieldCheck className={`w-4 h-4 mr-2${analyzing ? " animate-pulse" : ""}`} />
                  {analyzing ? (lang === "it" ? "Analisi…" : lang === "es" ? "Analizando…" : "Analyzing…") : t("analyze.analyzeBtn")}
                </Button>
              </div>

              {/* Asked after the action, never before it: the message is what
                  someone came to have read, and whose it is stays optional. */}
              <div className="mt-4 border-t border-neutral-800 pt-3.5">
                <label htmlFor="who-wrote" className="mb-1.5 block text-sm font-medium text-neutral-200">
                  {t("analyze.whoWrote")}{" "}
                  <span className="font-normal text-neutral-500">
                    {lang === "it" ? "(facoltativo)" : lang === "es" ? "(opcional)" : "(optional)"}
                  </span>
                </label>
                <input
                  id="who-wrote"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder={t("analyze.whoPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-700 bg-neutral-800 text-[16px] text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>


              {guest && guestLeft > 0 && !guestLimited &&
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-neutral-800 px-3 py-1.5 text-xs text-neutral-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  {lang === "it" ? `${guestLeft} di 2 analisi gratuite rimaste`
                    : lang === "es" ? `${guestLeft} de 2 análisis gratuitos restantes`
                      : `${guestLeft} of 2 free analyses left`}
                </p>
              }

              {guest && (guestLimited || guestLeft === 0) &&
              <GuestLimitNote
                onSignIn={() => { playClick(); navigate("/login"); }}
                onSeePlans={() => { playClick(); setTab("plans"); }} />
              }
            </Card>

            {/* Why this reading is different, read straight after the tool
                rather than in front of it: the message box and the Analyse
                button are what a visitor came for. It is the page's own content,
                not a prompt — a visitor meets it, a member meets it once — and
                the profile menu can open it again in full. */}
            <FirstVisitIntro forceOpen={forceIntro} onClose={() => setForceIntro(false)} />

            {/* The store listing is offered once the tool has been seen, never
                in front of it: an iPhone visitor meets the message box first. */}
            <AppStorePrompt />

            {/* Proof sits directly under the button it is meant to support: the
                live number of messages analysed, the method behind the score and
                a member's own words. */}
            <SocialProof />


          </div>

          {/* The reading: beside the tool on a desktop, under it on a phone. */}
          <div className="mt-6 lg:mt-0">
            <div ref={resultsRef}>
              {result && <>
                  <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />

                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={saveAnalysis}
                      disabled={saving || saved}
                      className="rounded-full border-neutral-700 text-neutral-300 hover:text-white">
                      {saved ? <Check className="w-4 h-4 mr-1.5 text-emerald-600" /> : <History className="w-4 h-4 mr-1.5" />}
                      {guest
                        ? (lang === "it" ? "Accedi per salvare" : lang === "es" ? "Inicia sesión para guardar" : "Sign in to save")
                        : saving ? t("analyze.saving") : saved ? t("analyze.savedToHistory") : t("analyze.saveToHistory")}
                    </Button>
                  </div>

                  {savedFlash &&
                  <p className="flex items-center gap-1.5 text-xs text-emerald-400 mt-3 animate-in fade-in">
                      <Check className="w-3.5 h-3.5" /> {t("analyze.savedFlash")}
                    </p>
                  }
                </>
              }
            </div>

            {/* The store listing: the phone app is the other way to use it,
                never the only one. */}
            <div className="mt-4 flex justify-center">
              <AppStoreBadge />
            </div>

            {/* The blog, given a button of its own under the analyser: it used to
                be reachable only from the tour page, which nobody opens. */}
            <div className="mt-6 text-center">
              {/* The same gold as the About us pill in the top bar: the same
                  border, the same surface, and the same three-part gradient
                  filled through the letters — lit metal, body, shadow — rather
                  than a flat amber that reads as a different metal. */}
              <Link
                to="/blog"
                className="inline-flex items-center rounded-full border border-gold/45 bg-neutral-900/60 px-6 py-2.5 transition hover:border-gold/80 hover:bg-neutral-800/70 active:scale-95"
              >
                <span className="bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-sm font-semibold tracking-tight text-transparent">
                  {lang === "it" ? "Leggi il blog" : lang === "es" ? "Leer el blog" : "Read the blog"}
                </span>
              </Link>
            </div>

            {/* The questions get their own page, one click away. */}
            <div className="mt-3 text-center">
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-amber-300 transition-colors"
              >
                <Quote className="w-4 h-4" />
                {lang === "it"
                  ? "Domande frequenti sull'analisi dei messaggi"
                  : lang === "es"
                  ? "Preguntas frecuentes sobre el análisis de mensajes"
                  : "Frequently asked questions about message analysis"}
              </Link>
            </div>
          </div>
        </div>

        {/* The method, under the tool: what the analysis reads, how the score
            is built and what it cannot do — the same block the tour and the
            questions page carry. */}
        <MethodologySection compact />
        <KeywordHeadings />
        </PullToRefresh>
        </>) :
        tab === "history" ?
        <>
            <div className="flex items-end justify-between mb-5 gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-white">{t("history.heading")}</h2>
                <p className="text-sm text-neutral-400 mt-1">{t("history.subheading")}</p>
              </div>
              {selectedIds.length > 0 &&
            <div className="flex items-center gap-2 text-sm font-medium text-neutral-300 shrink-0">
                  <GitCompare className="w-4 h-4" />
                  <span>{t("history.selected", { n: selectedIds.length })}</span>
                </div>
            }
            </div>

            {canCompare &&
            <div className="mb-7">
                <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wide mb-3">{t("history.compareHeading")}</h3>
                <AnalysisCompare analyses={selectedAnalyses} />
              </div>
            }

            <PullToRefresh onRefresh={refreshTab}>
              <AnalysisHistory
                analyses={analyses}
                loading={loadingHistory}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onDelete={deleteAnalysis} />
            </PullToRefresh>
          </>
        :
        tab === "trends" ?
        <TrendsDashboard onNavigate={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} analysisCountLoading={analysisCountLoading} /> :
        tab === "tarot" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          <div className="max-w-3xl mx-auto">
            <TarotReading />
            <p className="mt-6 text-center text-[10px] text-neutral-600 leading-relaxed select-none" title={t("entertainmentOnly")}>
              {t("entertainmentOnly")}
            </p>
          </div>
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "community" ?
        <PullToRefresh onRefresh={refreshTab}>
          <div className="rounded-2xl p-5 sm:p-6 bg-neutral-900 border border-neutral-800">
            <CommunityAmbience />
            <CommunityInspiration />
            <CommunityHub intent={communityIntent} onIntentHandled={() => setCommunityIntent(null)} />
          </div>
        </PullToRefresh> :
        tab === "contact" ?
        <PullToRefresh onRefresh={refreshTab}>
          <Contact />
        </PullToRefresh> :
        tab === "astro" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          {astroUnlocked ? <AstroReading /> : <AstroPreview analysisTotalCount={analysisTotalCount} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "fullmoon" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          <FullMoonTransit analysisTotalCount={analysisTotalCount} allFeaturesUnlocked={allFeatures} />
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "dailies" ?
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          <Dailies />
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div> :
        tab === "twinflames" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          {twinFlamesUnlocked ? <TwinFlames /> : <TwinFlamesPreview analysisTotalCount={analysisTotalCount} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "soul" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          {soulUnlocked ? <Soul /> : <SoulPreview analysisTotalCount={analysisTotalCount} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :

        <PullToRefresh onRefresh={refreshTab}>
          <PricingPlans headingAs="h1" />
        </PullToRefresh>
        }
        </React.Suspense>
      </main>

      <MobileTabBar tab={tab} onSelect={selectBottomTab} onPlay={playClick} />

      {/* On phones the tab bar is fixed to the foot of the screen, so the
          footer keeps its last line clear of it. */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-5 pt-8 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-sm text-neutral-300 leading-relaxed">
          {t("app.footer")}
        </p>
        {/* The name of this build, so this exact version can be recognised at a
            glance on any tab while older versions are previewed. */}
        <RelatedReading className="mt-4" />
        <LegalLinks className="mt-4" />
        <p className="mt-3 text-[13px] text-neutral-300">
          © 2026 Lies Buster™. All rights reserved.
        </p>
        <span className="inline-block mt-3 px-2.5 py-1 rounded-full border border-neutral-800 bg-neutral-900/60 text-[11px] font-medium tracking-[0.18em] text-neutral-400 select-none">
          Buster26/10
        </span>
      </footer>

      {rewardQueue.length > 0 && !showBunny &&
      <React.Suspense fallback={null}>
        <MilestoneRewardPopup
          reward={rewardQueue[0]}
          onClose={() => setRewardQueue((q) => q.slice(1))} />
      </React.Suspense>
      }

      {showBunny && <BunnyCompanion onClose={() => setShowBunny(false)} />}
    </div>);

}