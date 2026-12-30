import { Suspense, useEffect } from 'react';
import lazyWithRetry from '@/lib/lazyWithRetry';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import RouteTransition from '@/components/RouteTransition';
import useSystemTheme from '@/hooks/useSystemTheme';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import VisitorTracking from '@/components/VisitorTracking';
import BuildFreshness from '@/components/BuildFreshness';
import DeviceGuard from '@/components/DeviceGuard';
import AccessibilityDisclosureGate from '@/components/AccessibilityDisclosureGate';
import ShareIntentReceiver from '@/components/ShareIntentReceiver';
import CanonicalPath from '@/components/CanonicalPath';
import ProtectedRoute from '@/components/ProtectedRoute';
import ConsentReturnRecorder from '@/components/ConsentReturnRecorder';
import GoogleAdsSignup from '@/components/GoogleAdsSignup';
import SignInGate from '@/components/SignInGate';
import BootScreen from '@/components/BootScreen';
import { Navigate } from 'react-router-dom';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
// The front door says what the app does: the mark, why it is different, and one
// button into the tool. The analyser itself is a tab of its own, so nothing here
// stands between a visitor and it once they have read what it is for.
// Add page imports here

// The analyser is loaded like every other page instead of with the entry bundle.
// Imported eagerly it was the single largest thing in the entry chunk, so the
// blog, the FAQ, the features page and the plans page each downloaded the whole
// analyser and its component tree before they could paint.
const Home = lazyWithRetry(() => import('@/pages/Home'));

// The introduction at "/": what the app does, and the one button into it.
const Landing = lazyWithRetry(() => import('@/pages/Landing'));

// Auth and support screens load on navigation instead of with the first screen.
const Login = lazyWithRetry(() => import('@/pages/Login'));
const Register = lazyWithRetry(() => import('@/pages/Register'));
const ForgotPassword = lazyWithRetry(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazyWithRetry(() => import('@/pages/ResetPassword'));
// A Google, Apple or SSO sign-in that needs a second step comes back here.
const Mfa = lazyWithRetry(() => import('@/pages/Mfa'));
const SupportInbox = lazyWithRetry(() => import('@/pages/SupportInbox'));
// The owner's permanent block list: addresses that may never hold an account.
const BlockedEmails = lazyWithRetry(() => import('@/pages/BlockedEmails'));
// Everyone who ever signed up, kept after the account is closed.
const Signups = lazyWithRetry(() => import('@/pages/Signups'));
// Every message people asked to have read, members and visitors alike.
const VisitorAnalyses = lazyWithRetry(() => import('@/pages/VisitorAnalyses'));
// Every browser that has come to the site, and the screens it opened.
const Visitors = lazyWithRetry(() => import('@/pages/Visitors'));
const Privacy = lazyWithRetry(() => import('@/pages/Privacy'));
const Terms = lazyWithRetry(() => import('@/pages/Terms'));
const Support = lazyWithRetry(() => import('@/pages/Support'));
// The full FAQ, kept off the ad landing page but open to anyone.
const Faq = lazyWithRetry(() => import('@/pages/Faq'));
// Where a buyer lands the moment a payment goes through.
const ThankYou = lazyWithRetry(() => import('@/pages/ThankYou'));
// The blog the publishing service fills, and the one article screen behind it.
const Blog = lazyWithRetry(() => import('@/pages/Blog'));
const BlogPost = lazyWithRetry(() => import('@/pages/BlogPost'));
// The public tour of everything the app does.
const Features = lazyWithRetry(() => import('@/pages/Features'));
// The verdict-in-the-chat idea, working live: the real engine, the real plate.
const VerdictLens = lazyWithRetry(() => import('@/pages/VerdictLens'));
// What a share does: the message arrives already read, and leaves as a receipt.
const ShareReceipt = lazyWithRetry(() => import('@/pages/ShareReceipt'));
// How to bind the side button, Back Tap and Siri to the analyser.
const CheckAMessage = lazyWithRetry(() => import('@/pages/CheckAMessage'));
// The public deletion page the stores require a URL for: it must open without
// an account and without the app installed.
const DeleteAccount = lazyWithRetry(() => import('@/pages/DeleteAccount'));
// The Accessibility disclosure on its own address, so Play's review video can
// be recorded from it in one take.
const AccessibilityDisclosure = lazyWithRetry(() => import('@/pages/AccessibilityDisclosure'));
// The trade mark filing pack is a printable document, so it loads on its own.
const TradeMarkPack = lazyWithRetry(() => import('@/pages/TradeMarkPack'));
// The takedown pack: complaint texts, the letter, and the proof-of-use log.
const IPEnforcementPack = lazyWithRetry(() => import('@/pages/IPEnforcementPack'));
// The owner's release door: takes a built .aab and puts it on Play.
const ReleaseUpload = lazyWithRetry(() => import('@/pages/ReleaseUpload'));
// The consent screen an AI client is shown before it may read this app's data.
const OAuthConsent = lazyWithRetry(() => import('@/pages/OAuthConsent'));
// Every marker the engine weighs, with its weight. Owner-only: the names and
// weights are the asset and never travel in the public bundle.
const Markers = lazyWithRetry(() => import('@/pages/Markers'));
// The owner's social accounts, and the numbers each network reports for them.
const SocialStats = lazyWithRetry(() => import('@/pages/SocialStats'));

// Google Ads conversion tracking. Installed once, at module scope, so a
// conversion fired as a page mounts (the return from a checkout, for example)
// still finds window.gtag ready. The relay forwards events to the builder so
// they show up in the event debugger while the app runs in an iframe.
if (typeof document !== 'undefined' && !window.__gads_loaded) {
    window.__gads_loaded = true;
    window.dataLayer = window.dataLayer || [];
    const inIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();
    window.gtag = function gtag() {
        window.dataLayer.push(arguments);
        if (inIframe) {
            try {
                const args = Array.prototype.slice.call(arguments);
                const cmd = args[0];
                window.parent.postMessage({
                    type: 'base44_gtag_event',
                    event: {
                        source: 'gtag',
                        timestamp: new Date().toLocaleTimeString(),
                        command: cmd,
                        params: args.slice(1),
                        type: cmd === 'event' ? (args[1] || 'event') : cmd,
                    },
                }, '*');
            } catch (_e) { /* relay must not break gtag */ }
        }
    };
    // One gtag.js serves every destination. The Analytics tag in index.html is
    // the only copy of the library the page downloads: asking for a second one
    // under the Ads id fetched the same 155 KB file all over again, on every
    // visit, to configure something the loaded library already understands. The
    // commands below are queued at once and drained by that library when it
    // arrives, so a conversion fired on a page's first paint is still counted.
    window.gtag('js', new Date());
    window.gtag('config', 'AW-18594958662', { send_page_view: false });
}

// Every tab path renders the same app screen, so they share one transition key:
// switching tabs must never remount it, or the analysis in progress and the
// thread a notification asked for would both be lost. Other routes are screens
// of their own and animate in and out on their own.
const HOME_PATHS = new Set([
  // "/" is the introduction, a screen of its own, so it is deliberately not in
  // this set. Every tab of the tool below is, so tapping between them never
  // remounts the app and never throws away the message just pasted.
  "/analyze",
  "/history",
  "/plans",
  "/trends",
  "/tarot",
  "/community",
  "/contact",
  "/astro",
  "/twinflames",
  "/fullmoon",
  "/soul",
  "/dailies",
]);

// The owner's own tools: these cannot draw anything until the member is known,
// so they are the only screens that wait for the session read.
const OWNER_PATHS = new Set([
  "/support-inbox",
  "/blocked-emails",
  "/signups",
  "/visitor-analyses",
  "/visitors",
  "/trade-mark-pack",
  "/ip-pack",
  "/release-upload",
  "/markers",
  "/social-stats",
]);

const AuthenticatedApp = () => {
  const { isLoadingAuth, authError, navigateToLogin } = useAuth();
  const location = useLocation();
  // Nested paths — a community thread, a private conversation — are the same
  // screen as their tab, so they share its transition key too.
  const basePath = "/" + (location.pathname.split("/").filter(Boolean)[0] || "");
  const transitionKey = HOME_PATHS.has(basePath) ? "app" : location.pathname;

  // The app's own screens are open to visitors and draw nothing from the
  // session, so they no longer wait for it: the analyser paints as soon as the
  // code is ready and the header fills in when the session answers. Waiting on
  // that read first is what kept the boot ring on screen for two round trips.
  // The owner's screens cannot render without a member, so they still wait.
  if (isLoadingAuth && OWNER_PATHS.has(basePath)) {
    return <BootScreen />;
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // A lapsed or rejected session is still "not signed in", so the visitor
      // meets the same first screen as everyone else and reaches the login form
      // from there. Redirecting straight to login skipped the opening page for
      // anyone who had ever signed on this device.
      return <SignInGate />;
    }
  }

  // Render the main app
  return (
    <Suspense fallback={<BootScreen />}>
    {/* Records the Terms and Privacy acceptance for Google and Apple sign-ups,
        which return to the app from the provider. */}
    <ConsentReturnRecorder />
    {/* Counts a brand-new signup once, after the provider or the OTP flow
        lands the member back inside the app. */}
    <GoogleAdsSignup />
    <RouteTransition transitionKey={transitionKey}>
    <Routes location={location}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      {/* Public legal and support pages: the stores require these to be open
          before anyone signs in, so they sit outside the protected block. */}
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/support" element={<Support />} />
      <Route path="/faq" element={<Faq />} />
      {/* The checkout return: open without a gate, because the buyer has just
          paid and must never be asked for anything to see their thank you. */}
      <Route path="/thank-you" element={<ThankYou />} />
      <Route path="/features" element={<Features />} />
      {/* Open to anyone: the disclosure Play reviews, recordable on its own. */}
      <Route path="/accessibility-disclosure" element={<AccessibilityDisclosure />} />
      <Route path="/verdict-lens" element={<VerdictLens />} />
      <Route path="/share" element={<ShareReceipt />} />
      {/* The phone's own buttons, explained: nothing here needs an account. */}
      <Route path="/check-a-message" element={<CheckAMessage />} />
      {/* The blog, open like the FAQ: a list, and one article per slug. */}
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/delete-account" element={<DeleteAccount />} />
      {/* Open like the other legal pages: an AI client sends the person here to
          approve or refuse access before anything is read. */}
      <Route path="/oauth-consent" element={<OAuthConsent />} />
      {/* The app itself is open to anyone: a visitor walks in and uses it before
          being asked for anything. The screens below are the owner's own tools,
          which is what still needs a signed-in member. */}
      <Route element={<ProtectedRoute unauthenticatedElement={<SignInGate />} />}>
        <Route path="/support-inbox" element={<SupportInbox />} />
        <Route path="/blocked-emails" element={<BlockedEmails />} />
        <Route path="/signups" element={<Signups />} />
        <Route path="/visitor-analyses" element={<VisitorAnalyses />} />
        <Route path="/visitors" element={<Visitors />} />
        <Route path="/trade-mark-pack" element={<TradeMarkPack />} />
        <Route path="/ip-pack" element={<IPEnforcementPack />} />
        <Route path="/release-upload" element={<ReleaseUpload />} />
        <Route path="/markers" element={<Markers />} />
        <Route path="/social-stats" element={<SocialStats />} />
      </Route>
      {/* One route per tab: switching tabs pushes a real history entry, so the
          WebView back gesture walks back through the app instead of closing it.
          The member's records — history, community — ask for an account inside
          the app, at the moment they are used, instead of at the door. */}
      <Route path="/analyze" element={<Home />} />
      <Route path="/history" element={<Home />} />
      <Route path="/plans" element={<Home />} />
      <Route path="/trends" element={<Home />} />
      <Route path="/tarot" element={<Home />} />
      <Route path="/community" element={<Home />} />
      {/* Community sub-views are real path segments, so the back gesture walks
          list → community → thread instead of leaving the app. */}
      <Route path="/community/*" element={<Home />} />
      <Route path="/contact" element={<Home />} />
      <Route path="/astro" element={<Home />} />
      <Route path="/twinflames" element={<Home />} />
      <Route path="/fullmoon" element={<Home />} />
      <Route path="/dailies" element={<Home />} />
      <Route path="/soul" element={<Home />} />
      {/* The front door is the introduction: what the app does, and one gold
          button into it. It stays the front door — it is what a new visitor and
          a store reviewer meet — and the tool is one tap from it, with the three
          free readings waiting and no account asked for. /welcome stays as an
          alias, so older links and the store listing keep landing here. */}
      <Route path="/" element={<Landing />} />
      <Route path="/welcome" element={<Landing />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </RouteTransition>
    </Suspense>
  );
};


function App() {
  // Keeps the app in step with the phone's own light/dark setting.
  useSystemTheme();

  // The first paint in index.html has done its job once React owns the page.
  useEffect(() => {
    document.getElementById("boot")?.remove();
  }, []);

  return (
    <AuthProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            {/* A republish must reach the phone that is already open. */}
            <BuildFreshness />
            <GoogleAnalytics />
            {/* One record per screen a visitor opens, kept for the owner. */}
            <VisitorTracking />
            {/* 17-2: the member's three handsets, and the fourth that must
                free a slot before it can use the membership. */}
            <DeviceGuard />
            {/* The prominent disclosure Play reviews: shown once, on its own, the
                first time the Android app opens. */}
            <AccessibilityDisclosureGate />
            {/* A message shared into the app opens on the analyser, wherever the
                app happened to be when it arrived. */}
            <ShareIntentReceiver />
            <CanonicalPath />
            <ScrollToTop />
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}

export default App