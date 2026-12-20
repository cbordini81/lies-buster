// The purchase bridge a store build must provide.
//
// The web app (src/lib/iap.js) talks to the App Store / Play Store through
// exactly one object, window.LiesBusterStore, and nothing else. This file builds
// that object on top of whatever transport the native shell offers: the
// WKScriptMessageHandler named "lbStore" on iOS, or the JavascriptInterface
// named "LiesBusterNative" on Android.
//
// This file is ANDROID'S copy. MainActivity reads it from assets and injects it
// before the page's own scripts run, so the app finds the bridge the first time
// it asks whether a purchase can be made. iOS does NOT read it: the iOS shell
// carries its own copy as a literal inside App.swift, compiled in. Never bundle
// this file into the iOS target — a second copy that nothing reads is exactly
// what drifted before (N10). tests/audit-all.mjs compares the two live copies, so
// a change made to one and not the other is still caught.
(function () {
  // A promoted purchase tapped in the store names the product it stands for.
  // It is remembered first, then announced, so the app takes it up whether it is
  // already running or still on the sign-in screen. Kept above the guard below:
  // the page must always find it.
  window.__lbPromoIntent = function (productId) {
    if (!productId) return;
    try { window.sessionStorage.setItem("lb_promo_plan", productId); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("lb-promo-intent", { detail: productId })); } catch (e) {}
  };

  // One-tap reading inside other apps.
  //
  // The Android build can draw a chip over a selection in WhatsApp, Messenger,
  // Instagram, Telegram, Facebook, Messages and Gmail, and that chip is only
  // switched on in the phone's own accessibility settings. This is how the page
  // asks whether it is on, and opens that switch. iOS has no such service and
  // nothing there answers, so the page shows the iPhone routes instead.
  window.LiesBusterOneTap = {
    chipEnabled: function () {
      try {
        if (window.LiesBusterNative && window.LiesBusterNative.chip) {
          return !!window.LiesBusterNative.chip();
        }
      } catch (e) {}
      return false;
    },
    openChipSettings: function () {
      try {
        if (window.LiesBusterNative && window.LiesBusterNative.chipSettings) {
          window.LiesBusterNative.chipSettings();
        }
      } catch (e) {}
    }
  };

  // Printing from inside the app.
  //
  // A web view refuses window.open, so the page's four print modules could not
  // open the document they build and told the person to "allow popups" in an app
  // with no such setting. They hand the finished page here instead, and the
  // shell prints it with the phone's own print service: a printer, or Save as
  // PDF. The website has no such object and keeps its popup.
  window.LiesBusterPrint = {
    html: function (html) {
      try {
        if (window.LiesBusterNative && window.LiesBusterNative.printHtml) {
          window.LiesBusterNative.printHtml(String(html || ""));
          return true;
        }
      } catch (e) {}
      return false;
    }
  };

  // 17-1: the handset's own name, handed to the page the way iOS hands over its
  // Keychain name, so the free analyses follow the phone and not the install.
  // Android had no equivalent at all before this, so a reinstall earned three
  // more. Read once, at document start, before any page script can ask.
  if (!window.__lbDeviceId) {
    try {
      var nativeId =
        window.LiesBusterNative && window.LiesBusterNative.deviceId
          ? window.LiesBusterNative.deviceId()
          : "";
      if (nativeId) window.__lbDeviceId = String(nativeId);
    } catch (e) {}
  }

  if (window.LiesBusterStore) return;

  var pending = {};
  var seq = 0;

  function send(message) {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lbStore) {
      window.webkit.messageHandlers.lbStore.postMessage(message);
      return;
    }
    if (window.LiesBusterNative && window.LiesBusterNative.post) {
      window.LiesBusterNative.post(message);
      return;
    }
    throw new Error("The store is unavailable");
  }

  function call(method, args) {
    return new Promise(function (resolve, reject) {
      var id = ++seq;
      pending[id] = { resolve: resolve, reject: reject };
      try {
        send(JSON.stringify({ id: id, method: method, args: args || [] }));
      } catch (e) {
        delete pending[id];
        reject(e);
      }
    });
  }

  // The native side answers one call with this. `payload` may be an object or a
  // JSON string; ok=false carries { message } for the error shown on screen.
  window.__lbStoreReply = function (id, ok, payload) {
    var entry = pending[id];
    if (!entry) return;
    delete pending[id];
    var data = payload;
    if (typeof data === "string") {
      try { data = JSON.parse(data); } catch (e) { data = null; }
    }
    if (ok) entry.resolve(data);
    else entry.reject(new Error((data && data.message) || "The store refused the request"));
  };

  window.LiesBusterStore = {
    platform: /Android/i.test(navigator.userAgent) ? "android" : "ios",
    products: function () { return call("products"); },
    purchase: function (productId, accountToken) { return call("purchase", [productId, accountToken || ""]); },
    // Names the member the purchase belongs to before the sheet opens, so the
    // token can only ever unlock the account that paid for it. Android only.
    setPurchaseAccount: function (accountId) { return call("setPurchaseAccount", [accountId]); },
    restore: function () { return call("restore"); },
    introOfferEligible: function (productId) { return call("introOfferEligible", [productId]); }
  };
})();