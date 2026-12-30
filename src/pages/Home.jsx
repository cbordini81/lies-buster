import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import localize from "@/lib/i18n/localize";
import lazyWithRetry from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { selectUnderCaret } from "@/lib/textSelection";
import { ShieldCheck, RotateCcw, History, Search, GitCompare, Check, Orbit, MessagesSquare, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { validateAnalysisInput } from "@/lib/analysisGuard";
import BunnyCompanion from "@/components/BunnyCompanion";
import ProfileMenu from "@/components/ProfileMenu";
import NotificationBell from "@/components/NotificationBell";
import AstroSubNav from "@/components/AstroSubNav";
import LanguageSelector from "@/components/LanguageSelector";
import GuestInvite from "@/components/GuestInvite";
import GuestLimitNote from "@/components/GuestLimitNote";
import OpenDoorsBanner from "@/components/OpenDoorsBanner";
import { freeReadingTotal } from "@/lib/openDoors";
import OneTapPanel from "@/components/OneTapPanel";
import PasteMessageButton from "@/components/PasteMessageButton";
import AppStoreBadge from "@/components/AppStoreBadge";
import GooglePlayBadge from "@/components/GooglePlayBadge";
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

// The verdict panel: on screen from the first paint on both compositions, so
// the answer has a home and the person can see where it will land.
import VerdictStage from "@/components/analyze/VerdictStage";

// The one filled action, in the app's own metal — the same button on the phone
// and on the desktop screen.
import AnalyzeButton from "@/components/analyze/AnalyzeButton";

// Lazy-load feature tab components so they only load when their tab is opened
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
// The strip under the astrology screens is drawn only on those screens, and it
// carries an animated flame. Loading it with the tab keeps that animation
// library off the analyser's first paint.
const FeatureBottomBar = lazyWithRetry(() => import("@/components/FeatureBottomBar"));
// Only pulled in when a milestone reward actually appears — keeps confetti and
// the reward animation off the first screen entirely.
const MilestoneRewardPopup = lazyWithRetry(() => import("@/components/MilestoneRewardPopup"));
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { getAccessStatus, allFeaturesUnlocked, hasAccess, astroGiftUnlocked } from "@/lib/accessCheck";
import { isNativeMobileApp, isInstalledApp } from "@/lib/nativeApp";
import { onPromoIntent, readPromoPlan } from "@/lib/promoPurchase";
import { onSharedText, takeSharedText } from "@/lib/shareHandoff";
import { playClickSound } from "@/lib/clickSound";
import { LOGO_URL } from "@/components/BrandMark";
import { applyHead } from "@/lib/blogHead";
import { headFor } from "@/lib/appHead";
import { trackEvent, visitorId, deviceKey, deviceKeyLegacy } from "@/lib/visitorTracking";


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

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  // The address decides the screen. Every tab has its own path, so /tarot opens
  // the tarot, /astro the natal chart, and so on — from a link, a bookmark, the
  // editor's route picker or a reload alike. There used to be a guard here that
  // quietly sent any directly-opened feature address back to the analyser, which
  // is why typing /tarot landed on a screen that was not the tarot.
  const tab = tabFromPath(location.pathname);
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

  // The Features screens load on demand, and each of their pieces waited for the
  // one before it: a chain of four downloads that only began when the tab was
  // tapped, which is what made that switch feel slow. They are fetched here while
  // the analyser sits idle instead, so a tap has nothing left to wait for.
  useEffect(() => {
    const warm = () => {
      import("@/components/TrendsDashboard");
      import("@/components/JourneyOak");
      import("@/components/VolumeLedger");
      import("@/components/FeatureBottomBar");
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(warm, { timeout: 4000 })
      : window.setTimeout(warm, 2500);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  // A subscription tapped on the App Store's product page opens the app on that
  // plan: Plans is opened, and the store paywall there buys it.
  useEffect(() => {
    const openPlans = (plan) => { if (plan) setTab("plans"); };
    openPlans(readPromoPlan());
    return onPromoIntent(openPlans);
  }, []);
  const [text, setText] = useState("");
  // A message that arrived from another app — the chip over a selection in
  // WhatsApp, the share sheet, the text-selection menu — held here until the
  // session has answered, then read on its own.
  const [arrived, setArrived] = useState(null);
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
  // The message last read in this browser, and the reading it produced. A second
  // tap on Analyze for the same message — because the answer came back below the
  // fold and looked like nothing had happened — used to spend another of the
  // three free looks. It now shows the reading that is already here.
  const lastRun = useRef({ text: "", at: 0, result: null });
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
  // A visitor's three free analyses in total: how many are left, and whether
  // they have run out. Subscribing is what lifts the cap.
  const [guestLeft, setGuestLeft] = useState(null);
  const [guestLimited, setGuestLimited] = useState(false);
  const { toast } = useToast();
  const { lang, t } = useLanguage();
  const { user, refreshUser, isAuthenticated, isLoadingAuth, authChecked, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();
  // Running inside the iOS / Android build: no checkout exists there.
  const native = isNativeMobileApp();
  // A real shell, for the things a visitor must always be given: the store
  // badges stay on the page in every browser, including the one a social app
  // opens a link in.
  const installed = isInstalledApp();
  // A visitor with no account. The whole app is theirs to use: the only things
  // that need an account are their own records — saved history, the community —
  // so the ask appears there and nowhere earlier.
  //
  // "Not signed in" is only true once the session has actually answered. Read
  // as !isAuthenticated, every open started as a visitor and became a member a
  // moment later: the free-analysis note, the invitation and the guest copy all
  // painted first and were then replaced, which is the app appearing to change
  // its mind about who is looking at it while it opens.
  const guest = authChecked && !isAuthenticated;

  // A message that arrives from another app: the chip over a selection inside
  // WhatsApp, the share sheet, the text-selection menu. It goes into the box
  // before the first paint, and the reading starts on its own — the effect
  // below. Before the first paint, not after it: a share used to land one frame
  // late, so the analyser flashed empty and then filled — which read as the app
  // swallowing the message and spitting it back.
  useLayoutEffect(() => {
    const applyShared = () => {
      const shared = takeSharedText();
      if (!shared || !shared.trim()) return;
      setText(shared);
      // A shared message replaces the box wholesale, so the name given for the
      // previous message is cleared with it. Left behind, the new message was
      // read against whoever the last one was about — the one field on this
      // screen that silently attaches the wrong person to a reading.
      setSubjectName("");
      setResult(null);
      setAnalyzedText("");
      setSaved(false);
      setSavedFlash(false);
      navigate(TAB_PATHS.analyze, { replace: true });
      setArrived(shared.trim());
    };
    applyShared();
    return onSharedText(applyShared);
    // Rebuilt when the language changes, so the reading that follows is written
    // in the language now in force. Re-running applyShared is harmless: the
    // staged text is handed over once and the second call finds nothing.
  }, [lang]);

  // The reading a shared message gets, without a second tap.
  //
  // Sending a message to a lie detector is the whole of the intent: the chip was
  // tapped over that selection, or Share → Lies Buster was chosen in the app the
  // message lives in. Asking for Analyze again on the next screen made the
  // one-tap reading two taps and left the message sitting in a box with nothing
  // happening, which is what made the selling point feel unfinished. The session
  // answers first, so a member is read as a member and a visitor as a visitor.
  //
  // The clipboard path is not this one: what was copied earlier is offered, never
  // read on its own, because an address or a password copied for another reason
  // must never be treated as a message.
  useEffect(() => {
    if (!arrived || !authChecked) return;
    const message = arrived;
    setArrived(null);
    runAnalysis(message);
  }, [arrived, authChecked]);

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
    // The same message, just read: the answer is already on screen, so it is
    // shown again rather than paid for again.
    const asked = source.trim();
    if (lastRun.current.text === asked && Date.now() - lastRun.current.at < 30000 && lastRun.current.result) {
      setResult(lastRun.current.result);
      setAnalyzedText(asked);
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    playClick();
    setAnalyzing(true);
    // The message being read, on screen while it is read: the stage under the
    // tool shows it instead of standing empty. It is replaced by the answer.
    setAnalyzedText(asked);
    // Only once the session has answered. A message that arrives at a cold start
    // is read before that answer lands, and asking the access question about
    // someone who is not yet known was a wasted round trip that could stop the
    // reading before it began. The server decides who may read regardless.
    if (!guest && authChecked) {
      const access = await getAccessStatus({ force: true });
      setAccessStatus(access);
      // The access read still refreshes what the screen shows, but it no longer
      // stands in front of the analyser. A member without a plan is metered by the
      // server to the same three free readings a visitor gets, so the server's own
      // answer — never a cached grant — is what sends them to the plans. Signing in
      // must never cost someone the three.
    }
    let res;
    try {
      const response = await base44.functions.invoke("deceptionAnalyze", {
        text: source,
        lang,
        // So the message is attached to this browser's own visit.
        visitor_key: visitorId(),
        // The two free analyses belong to the device: deleting the app and
        // installing it again must not hand out two more.
        device_key: deviceKey(),
        // The same device as it was recognised before, so what it has already
        // spent is still counted against it.
        device_key_legacy: deviceKeyLegacy(),
      });
      res = response.data;
      if (guest && typeof res?.guest_remaining === "number") setGuestLeft(res.guest_remaining);
    } catch (e) {
      setAnalyzing(false);
      // 429 is the visitor's three free analyses being spent.
      const status = e?.response?.status || e?.status;
      if (status === 429) {
        // A member's three free readings are spent: the plans page is where that
        // is answered, with the card that lifts the cap.
        if (!guest) { setTab("plans"); return; }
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
    lastRun.current = { text: source.trim(), at: Date.now(), result: res };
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
    // How many of the three free analyses are left, asked before the visitor has
    // typed anything. The count belongs on screen from the first paint: read only
    // from an analysis, it arrived after one had already been spent, so a new
    // visitor saw no allowance at all and the three looked as though they had
    // been taken away.
    if (!guest) return;
    let cancelled = false;
    base44.functions
      .invoke("deceptionAnalyze", { peek: true, visitor_key: visitorId() })
      .then((res) => {
        if (cancelled) return;
        const left = res?.data?.guest_remaining;
        if (typeof left !== "number") return;
        setGuestLeft(left);
        if (left <= 0) setGuestLimited(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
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
    // Read against the session as it now stands: bound once at mount it kept
    // whatever the first render saw, so it either asked on behalf of a visitor
    // or never asked for a member at all.
  }, [guest]);

  // A grant made while the member already has the app open — the owner
  // unlocking a tester, a membership confirmed elsewhere — landed on a session
  // that had cached its answer at launch, so every feature stayed shut until the
  // app was reopened. Opening a feature screen now asks the server again, which
  // also refreshes the shared answer Dailies and Tarot read.
  useEffect(() => {
    if (guest || !FEATURE_TABS.includes(tab)) return;
    let cancelled = false;
    getAccessStatus({ force: true })
      .then((status) => {
        if (cancelled) return;
        setAllFeatures(allFeaturesUnlocked(status));
        setAccessStatus(status);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tab, guest]);

  useEffect(() => {
    // Derive Astro (20), Twin Flames (250) and Soul (400) unlock state directly
    // from the user's actual analysis count, so access never depends on a flag.
    // An owner-granted override opens all three regardless of the count.
    // A visitor has no records of their own to count.
    if (guest) return;
    // The milestones live on the astrology screens, so the count is read when
    // one of them is open — never on the analyser, where it is not on screen
    // and the request would only stand beside the tool's first paint.
    if (!FEATURE_TABS.includes(tab)) return;
    base44.entities.Analysis.count({}).then((total) => {
      setAnalysisTotalCount(total);
      setAstroUnlocked(allFeatures || astroGiftUnlocked(accessStatus) || total >= 20);
      setTwinFlamesUnlocked(allFeatures || total >= 250);
      setSoulUnlocked(allFeatures || total >= 400);
    }).catch(() => {}).finally(() => setAnalysisCountLoading(false));
  }, [allFeatures, guest, accessStatus?.astro_gift, tab]);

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
  // There is no whole-app wall here any more. The free tier is open to a member
  // exactly as it is to a visitor, and every other feature shows its own preview
  // rather than being replaced by a subscription card, so no access flag is
  // needed to decide what the body renders.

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
                onClick={() => { playClick(); navigate("/register"); }}
                className="h-9 px-4 rounded-full bg-amber-400 text-black hover:bg-amber-300 font-semibold"
              >
                {lang === "it" ? "Crea account" : lang === "es" ? "Crear cuenta" : "Create account"}
              </Button>
            ) : (
              <>
                <NotificationBell onOpen={(item) => { setCommunityIntent(item); setTab("community"); }} />
                {/* The introduction lives on the front door now, so the menu
                    opens that page rather than a card inside the analyser. */}
                <ProfileMenu onNavigate={setTab} onShowIntro={() => navigate("/features")} />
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
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-bold transition bg-black text-red-500 active:scale-95 ${tab === "analyze" ? "shadow-md ring-2 ring-red-500/60 tab-shimmer tab-shimmer-red" : "hover:text-red-400"}`}>
            <Search className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.analyze")}</span>
          </button>
          <button
            onClick={() => { playClick(); setTab("trends"); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-bold transition bg-black text-amber-300 active:scale-95 ${tab === "trends" || ["astro","twinflames","fullmoon","soul","tarot"].includes(tab) ? "shadow-md ring-2 ring-amber-400/80 bg-amber-500/10 tab-shimmer tab-shimmer-amber" : "hover:text-amber-200 ring-1 ring-amber-500/30"}`}>
            <Orbit className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.trends")}</span>
          </button>
          <button
            onClick={() => { playClick(); setTab("community"); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-2.5 sm:py-2 rounded-xl text-sm font-medium transition bg-black text-teal-300 active:scale-95 ${tab === "community" ? "shadow-md ring-2 ring-teal-400/60 tab-shimmer tab-shimmer-teal" : "hover:text-teal-200"}`}>
            <MessagesSquare className="w-4 h-4 shrink-0" /> <span className="truncate">{t("tab.community")}</span>
          </button>
        </div>

        {showSuccess &&
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-950/50 border border-emerald-800 px-4 py-3 text-sm text-emerald-400">
            <Check className="w-4 h-4" /> {t("success.subscription")}
          </div>
        }

        {/* The open doors, announced above whatever tab is open: while the
            window runs, every feature is reachable and this says so. It renders
            nothing once the window has closed. */}
        <OpenDoorsBanner />

        <React.Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" /></div>}>
        {/* The analyser is the app's front door and is open to everyone, so it
            paints straight away while the access read is still in flight —
            waiting on that request was a spinner on every launch. The locked
            screens behind it still wait for the answer. */}
        {accessStatus === null && tab !== "analyze" ?
        <div className="flex items-center justify-center py-20"><div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" /></div> :
        // A member without a plan is not walled out of a feature. Every tab
        // opens on its own preview — the glimpse, the sealed cards, the road to
        // it — so the thing being sold is on screen instead of a card that only
        // says to buy it. Replacing the whole app with one subscription note hid
        // the very features that make the membership worth having, and left a
        // member looking at the same grey box on all six tabs.
        //
        // The plans screen is one tap away in the profile menu, and the free week
        // is started there, where the promise about the first charge sits beside
        // the card that is entered.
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
          onSignIn={() => { playClick(); navigate("/register"); }}
          onSeePlans={() => { playClick(); setTab("plans"); }}
          saving={saving}
          saved={saved}
          savedFlash={savedFlash}
          onSave={saveAnalysis}
          resultsRef={resultsRef}
          playClick={playClick}
          skipScrollRef={skipScroll}
        />
        </> :
        <>
        <PullToRefresh onRefresh={refreshAnalyze}>
        {/* The tool is the page. From the desktop breakpoint the reading it
            returns sits beside it, so the instrument and its verdict are in view
            together; on a phone the verdict follows the tool, and the page
            scrolls to it when an analysis finishes. */}
        {/* One column, one task, centred. The two-column split left an empty
            panel on the right until an analysis ran, and the reading is long
            enough to want the whole width once it arrives. */}
        <div className="mx-auto w-full max-w-[720px]">

          {/* The analyser */}
          <div>
            <div className="mb-5">
              <h1 className="text-[2rem] sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-red-500 leading-[1.1]">{t("analyze.heading")}</h1>
              <p className="mt-2.5 max-w-lg text-[15px] sm:text-base text-neutral-400 leading-relaxed">{t("analyze.subheading")}</p>
            </div>

            <Card className="p-4 sm:p-6 rounded-2xl border-neutral-800 bg-neutral-900 shadow-xl shadow-black/30 ring-1 ring-white/5">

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
              {/* One row under the box: clearing it, and the one-tap example for
                  someone with nothing to paste. The example used to sit above the
                  box as a full-width button with an "or" divider, which made the
                  screen look like it was asking which of two things to do first.
                  It is an alternative to typing, so it sits beside Clear. */}
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(text || result) ? (
                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-neutral-400 transition hover:text-white active:scale-95"
                    >
                      <RotateCcw className="h-4 w-4" /> {t("analyze.clear")}
                    </button>
                  ) : null}
                  {/* Always here, never only once the box holds something: an
                      empty box is exactly when someone needs to paste, and this
                      button used to be hidden in that state. It reads the
                      clipboard inside the tap itself and fills the box, so the
                      one direction given is the whole of the work. */}
                  <PasteMessageButton
                    onPaste={changeText}
                    disabled={analyzing}
                    className={
                      text.trim()
                        ? "inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-neutral-400 transition hover:text-white active:scale-95 disabled:opacity-60"
                        : "inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3.5 py-1.5 text-[13px] font-semibold text-gold-light transition hover:border-gold/80 hover:bg-neutral-800/60 active:scale-95 disabled:opacity-60"
                    }
                  />
                </div>
                <button
                  type="button"
                  onClick={() => runSample()}
                  disabled={analyzing}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3.5 py-1.5 text-[13px] font-semibold text-gold-light transition hover:border-gold/80 hover:bg-neutral-800/60 active:scale-95 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {lang === "it" ? "Guarda un esempio" : lang === "es" ? "Ver un ejemplo" : "See an example"}
                </button>
              </div>

              {/* Asked before the action, never after it: whose message this is
                  belongs to the question, and a field below the button reads as
                  a second step the person thought they had finished. */}
              <div className="mt-4">
                <label htmlFor="who-wrote" className="mb-1.5 block text-[13px] font-medium text-neutral-300">
                  {t("analyze.whoWrote")}
                </label>
                <input
                  id="who-wrote"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder={t("analyze.whoPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-700 bg-neutral-800 text-[16px] text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-gold/25" />
              </div>

              {/* The allowance, before the action it limits. */}
              {guest && guestLeft > 0 && !guestLimited &&
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-neutral-800 px-3 py-1.5 text-xs text-neutral-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  {lang === "it" ? `${guestLeft} di ${freeReadingTotal()} analisi gratuite rimaste`
                    : lang === "es" ? `${guestLeft} de ${freeReadingTotal()} análisis gratuitos restantes`
                      : `${guestLeft} of ${freeReadingTotal()} free analyses left`}
                </p>
              }

              {guest && (guestLimited || guestLeft === 0) &&
              <GuestLimitNote
                onSignIn={() => { playClick(); navigate("/register"); }}
                onSeePlans={() => { playClick(); setTab("plans"); }} />
              }

              {/* The single filled action, and the last thing in the card:
                  everything above it is the question, so the button ends the
                  thought instead of interrupting it. Gold, because gold is the
                  brand's own metal and red is kept for the wordmark and for a
                  high deception score. */}
              <AnalyzeButton
                analyzing={analyzing}
                disabled={analyzing || (guest && guestLimited)}
                onClick={runAnalysis}
                className="mt-4 h-12 text-[15px]"
                label={t("analyze.analyzeBtn")}
                busyLabel={lang === "it" ? "Analisi…" : lang === "es" ? "Analizando…" : "Analyzing…"} />

              {/* Said at the moment of hesitation rather than at the top of the
                  page, where it was read before anything had been asked. */}
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[12px] text-neutral-500">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500/80" />
                {lang === "it" ? "Niente di ciò che incolli qui viene condiviso con nessuno."
                  : lang === "es" ? "Nada de lo que pegues aquí se comparte con nadie."
                    : "Nothing you paste here is ever shared with anyone."}
              </p>

            </Card>

          </div>

          {/* The reading: under the tool, in the same column, so the answer
              arrives where the question was asked. */}
          <div className="mt-6">
            <VerdictStage
              result={result}
              analyzing={analyzing}
              analyzedText={analyzedText}
              subjectName={subjectName}
              lang={lang}
              t={t}
              guest={guest}
              saving={saving}
              saved={saved}
              savedFlash={savedFlash}
              onSave={saveAnalysis}
              resultsRef={resultsRef} />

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

          </div>
        </div>

        {/* Below the stage: the invitation for someone browsing on an iPhone,
            and nothing else. The running total of messages analysed used to sit
            here too, with a line about the method behind it: neither said
            anything about the message just read, and both pushed the page down
            to say it. No wrapper around the prompt either — it draws nothing at
            all outside an iPhone browser, and a border around nothing was a
            stray line and a gap of empty page on every other device. */}
        <AppStorePrompt className="mt-10" />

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
          {astroUnlocked ? <AstroReading /> : <AstroPreview analysisTotalCount={analysisTotalCount} onSubscribe={() => { playClick(); setTab("plans"); }} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "fullmoon" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          <FullMoonTransit analysisTotalCount={analysisTotalCount} allFeaturesUnlocked={allFeatures} onSubscribe={() => { playClick(); setTab("plans"); }} />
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
          {twinFlamesUnlocked ? <TwinFlames /> : <TwinFlamesPreview analysisTotalCount={analysisTotalCount} onSubscribe={() => { playClick(); setTab("plans"); }} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :
        tab === "soul" ?
        <PullToRefresh onRefresh={refreshTab}>
        <div>
          <AstroSubNav tab={tab} setTab={setTab} astroUnlocked={astroUnlocked} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisCycleCount={analysisCycleCount} analysisTotalCount={analysisTotalCount} />
          {soulUnlocked ? <Soul /> : <SoulPreview analysisTotalCount={analysisTotalCount} onSubscribe={() => { playClick(); setTab("plans"); }} />}
          <FeatureBottomBar setTab={setTab} twinFlamesUnlocked={twinFlamesUnlocked} soulUnlocked={soulUnlocked} analysisTotalCount={analysisTotalCount} />
        </div>
        </PullToRefresh> :

        <PullToRefresh onRefresh={refreshTab}>
          <PricingPlans headingAs="h1" />
        </PullToRefresh>
        }
        </React.Suspense>

        {/* How a message leaves WhatsApp, Messenger, Instagram, Telegram,
            Facebook, Messages or a mail app and lands here — on the analyser
            only, where it is the question being asked. */}
        {tab === "analyze" && <OneTapPanel />}
      </main>

      <MobileTabBar tab={tab} onSelect={selectBottomTab} onPlay={playClick} />

      {/* On phones the tab bar is fixed to the foot of the screen, so the
          footer keeps its last line clear of it. */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-5 pt-8 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-sm text-neutral-300 leading-relaxed">
          {t("app.footer")}
        </p>
        <RelatedReading className="mt-4" />
        <LegalLinks className="mt-4" />
        <p className="mt-3 text-[13px] text-neutral-300">
          © 2026 Lies Buster™. All rights reserved.
        </p>
        {/* The store listing lives here, in the footer, instead of under the
            verdict where it competed with the reading. Hidden inside the store
            build itself: asking someone who just installed the app from the App
            Store to download it again is what made this badge absurd. */}
        {!installed && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <AppStoreBadge />
            <GooglePlayBadge />
          </div>
        )}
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