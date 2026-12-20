package com.liesbuster.app

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import org.json.JSONArray
import org.json.JSONObject

// The Play Store half of window.LiesBusterStore.
//
// Play hands the app an opaque purchase token and Google is the only authority
// on it, so the token goes straight to the server (verify-google-purchase),
// which asks Google and acknowledges the purchase. Nothing here unlocks access.
//
// Like MainActivity, this file must stay inside app/src/main/java so the build
// actually compiles it into the app.
class StoreBridge(context: Context, private val activity: Activity) {

    // Must match STORE_PRODUCTS in src/lib/iap.js and the subscriptions in
    // Play Console (one subscription per id, each with a base plan).
    private val productIds = listOf(
        "com.liesbuster.premium.weekly",
        "com.liesbuster.premium.monthly",
        "com.liesbuster.premium.yearly"
    )

    private var pending: ((Boolean, String) -> Unit)? = null

    // A one-way hash of the member who is buying, written onto the purchase so
    // Google records who paid. The server compares it with the signed-in
    // account and refuses a token that carries somebody else's. Blank until the
    // page sets it, which simply leaves the purchase untied.
    private var purchaseAccount = ""

    private val listener = PurchasesUpdatedListener { result, purchases ->
        val done = pending ?: return@PurchasesUpdatedListener
        pending = null
        // Backing out of the Play sheet is not a failure.
        if (result.responseCode == BillingClient.BillingResponseCode.USER_CANCELED) {
            done(true, JSONObject().put("cancelled", true).toString())
            return@PurchasesUpdatedListener
        }
        if (result.responseCode != BillingClient.BillingResponseCode.OK || purchases.isNullOrEmpty()) {
            val message = result.debugMessage.ifBlank { "The store could not complete that purchase" }
            done(false, error(message))
            return@PurchasesUpdatedListener
        }
        val purchase = purchases.first()
        // A pending payment is not a failed one: it has not been taken yet, so
        // the member is told to wait rather than asked to pay again.
        if (purchase.purchaseState != Purchase.PurchaseState.PURCHASED) {
            done(true, JSONObject().put("pending", true).toString())
            return@PurchasesUpdatedListener
        }
        done(true, JSONObject().put("purchaseToken", purchase.purchaseToken).toString())
    }

    private val client: BillingClient = BillingClient.newBuilder(context)
        .setListener(listener)
        // Billing 8 removed the no-argument form. This is the exact equivalent
        // Google documents, so pending payments still work.
        .enablePendingPurchases(
            PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()
        )
        .build()

    fun handle(method: String, args: List<String>, done: (Boolean, String) -> Unit) {
        try {
            dispatch(method, args, done)
        } catch (e: Throwable) {
            // A store that misbehaves answers with an error; it never takes the
            // app down with it.
            done(false, error("The store could not be reached"))
        }
    }

    private fun dispatch(method: String, args: List<String>, done: (Boolean, String) -> Unit) {
        connect { ok, message ->
            if (!ok) {
                done(false, error(message ?: "Google Play is not available on this device"))
                return@connect
            }
            when (method) {
                "products" -> queryProducts(done)
                "purchase" -> {
                    val productId = args.firstOrNull()
                    if (productId == null) done(false, error("No plan was named"))
                    else launch(productId, done)
                }
                "setPurchaseAccount" -> {
                    purchaseAccount = args.firstOrNull().orEmpty().take(64)
                    done(true, "true")
                }
                "restore" -> restore(done)
                "introOfferEligible" -> {
                    val productId = args.firstOrNull()
                    if (productId == null) done(true, "null") else freeWeek(productId, done)
                }
                else -> done(false, error("Unknown store method"))
            }
        }
    }

    private fun error(message: String) = JSONObject().put("message", message).toString()

    // A free trial in Play is a first pricing phase that costs nothing, so the
    // free week exists on a plan exactly when one of its offers opens that way.
    private fun freeOffer(detail: ProductDetails?): ProductDetails.SubscriptionOfferDetails? =
        detail?.subscriptionOfferDetails?.firstOrNull { offer ->
            val first = offer.pricingPhases.pricingPhaseList.firstOrNull()
            first != null && first.priceAmountMicros == 0L && first.billingPeriod.isNotBlank()
        }

    // The offer a purchase uses: the one carrying the free week when there is
    // one, so the trial is actually applied instead of quietly skipped.
    private fun offerForPurchase(detail: ProductDetails?): ProductDetails.SubscriptionOfferDetails? =
        freeOffer(detail) ?: detail?.subscriptionOfferDetails?.firstOrNull()

    // The plan's recurring price — the last phase, never the first, so a free
    // week is never shown to the member as "$0.00".
    private fun recurringPrice(detail: ProductDetails): String? =
        offerForPurchase(detail)
            ?.pricingPhases
            ?.pricingPhaseList
            ?.lastOrNull()
            ?.formattedPrice

    // Whether the free week is available on this plan. Play never says whether
    // this Google account is still eligible for a first-time offer — only the
    // purchase sheet knows — so the member is told the free week exists, and the
    // sheet shows the true charge before anything is taken.
    private fun freeWeek(productId: String, done: (Boolean, String) -> Unit) {
        client.queryProductDetailsAsync(productParams(listOf(productId))) { result, details ->
            if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                done(true, "null")
                return@queryProductDetailsAsync
            }
            val eligible = freeOffer(details?.productDetailsList?.firstOrNull()) != null
            done(true, JSONObject().put("eligible", eligible).toString())
        }
    }

    private fun connect(done: (Boolean, String?) -> Unit) {
        if (client.isReady) {
            done(true, null)
            return
        }
        client.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                if (result.responseCode == BillingClient.BillingResponseCode.OK) done(true, null)
                else done(false, result.debugMessage.ifBlank { "Google Play is not available on this device" })
            }

            override fun onBillingServiceDisconnected() {
                // The next call reconnects.
            }
        })
    }

    private fun productParams(ids: List<String>) =
        QueryProductDetailsParams.newBuilder()
            .setProductList(
                ids.map {
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(it)
                        .setProductType(BillingClient.ProductType.SUBS)
                        .build()
                }
            )
            .build()

    // The store's own localised prices, so the app never shows a website price
    // beside a store purchase.
    private fun queryProducts(done: (Boolean, String) -> Unit) {
        client.queryProductDetailsAsync(productParams(productIds)) { result, details ->
            if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                done(false, error(result.debugMessage.ifBlank { "The store did not answer" }))
                return@queryProductDetailsAsync
            }
            val list = JSONArray()
            details?.productDetailsList.orEmpty().forEach { detail ->
                list.put(
                    JSONObject()
                        .put("id", detail.productId)
                        .put("displayPrice", recurringPrice(detail) ?: "")
                )
            }
            done(true, list.toString())
        }
    }

    private fun launch(productId: String, done: (Boolean, String) -> Unit) {
        client.queryProductDetailsAsync(productParams(listOf(productId))) { result, details ->
            // Play hands back no details at all when it refuses, so the answer is
            // read before the list is touched — reading it first crashed the app
            // the moment a plan could not be looked up.
            val detail = details?.productDetailsList?.firstOrNull()
            val plain = detail?.subscriptionOfferDetails?.firstOrNull()
            if (result.responseCode != BillingClient.BillingResponseCode.OK || detail == null || plain == null) {
                done(false, error("That plan is not available in the store"))
                return@queryProductDetailsAsync
            }
            val trial = freeOffer(detail)
            pending = done
            activity.runOnUiThread {
                // A member who has already used the free week cannot buy that
                // offer, so the plain plan is opened instead of leaving them
                // with a button that does nothing.
                val opened = startFlow(detail, offerForPurchase(detail))
                if (opened.responseCode != BillingClient.BillingResponseCode.OK &&
                    trial != null && trial.offerToken != plain.offerToken) {
                    val retried = startFlow(detail, plain)
                    if (retried.responseCode != BillingClient.BillingResponseCode.OK) {
                        pending = null
                        done(false, error(retried.debugMessage.ifBlank { "The store could not open the purchase" }))
                    }
                } else if (opened.responseCode != BillingClient.BillingResponseCode.OK) {
                    pending = null
                    done(false, error(opened.debugMessage.ifBlank { "The store could not open the purchase" }))
                }
            }
        }
    }

    private fun startFlow(
        detail: ProductDetails,
        offer: ProductDetails.SubscriptionOfferDetails?
    ): BillingResult {
        val builder = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(
                listOf(
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(detail)
                        .setOfferToken(offer?.offerToken ?: "")
                        .build()
                )
            )
        // Ties this purchase to the member making it. Play stores it on the
        // subscription and hands it back with the token, so the server can tell
        // whose money it was.
        if (purchaseAccount.isNotBlank()) builder.setObfuscatedAccountId(purchaseAccount)
        return client.launchBillingFlow(activity, builder.build())
    }

    // Everything this Google account already owns, so a membership bought on
    // another device lands on this account too.
    private fun restore(done: (Boolean, String) -> Unit) {
        val params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.SUBS)
            .build()
        client.queryPurchasesAsync(params) { result, purchases ->
            if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                done(false, error("The store did not answer"))
                return@queryPurchasesAsync
            }
            val list = JSONArray()
            purchases
                .filter { it.purchaseState == Purchase.PurchaseState.PURCHASED }
                .forEach { list.put(JSONObject().put("purchaseToken", it.purchaseToken)) }
            done(true, list.toString())
        }
    }
}