package com.liesbuster.app

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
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
class StoreBridge(context: Context, private val activity: Activity) {

    // Must match STORE_PRODUCTS in src/lib/iap.js and the subscriptions in
    // Play Console (one subscription per id, each with a base plan).
    private val productIds = listOf(
        "com.liesbuster.premium.weekly",
        "com.liesbuster.premium.monthly",
        "com.liesbuster.premium.yearly"
    )

    private var pending: ((Boolean, String) -> Unit)? = null

    private val listener = PurchasesUpdatedListener { result, purchases ->
        val done = pending ?: return@PurchasesUpdatedListener
        pending = null
        if (result.responseCode != BillingClient.BillingResponseCode.OK || purchases.isNullOrEmpty()) {
            val message = result.debugMessage.ifBlank { "The store could not complete that purchase" }
            done(false, error(message))
            return@PurchasesUpdatedListener
        }
        val purchase = purchases.first()
        if (purchase.purchaseState != Purchase.PurchaseState.PURCHASED) {
            done(false, error("The purchase is pending approval"))
            return@PurchasesUpdatedListener
        }
        done(true, JSONObject().put("purchaseToken", purchase.purchaseToken).toString())
    }

    private val client: BillingClient = BillingClient.newBuilder(context)
        .setListener(listener)
        .enablePendingPurchases()
        .build()

    fun handle(method: String, args: List<String>, done: (Boolean, String) -> Unit) {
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
                "restore" -> restore(done)
                // Play cannot answer this without an offer token on the device,
                // so it stays unknown and the app falls back to its own record
                // of whether the free first week has been spent.
                "introOfferEligible" -> done(true, "null")
                else -> done(false, error("Unknown store method"))
            }
        }
    }

    private fun error(message: String) = JSONObject().put("message", message).toString()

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
            details.forEach { detail ->
                val price = detail.subscriptionOfferDetails
                    ?.firstOrNull()
                    ?.pricingPhases
                    ?.pricingPhaseList
                    ?.firstOrNull()
                    ?.formattedPrice
                list.put(JSONObject().put("id", detail.productId).put("displayPrice", price ?: ""))
            }
            done(true, list.toString())
        }
    }

    private fun launch(productId: String, done: (Boolean, String) -> Unit) {
        client.queryProductDetailsAsync(productParams(listOf(productId))) { result, details ->
            val detail = details.firstOrNull()
            val offer = detail?.subscriptionOfferDetails?.firstOrNull()
            if (result.responseCode != BillingClient.BillingResponseCode.OK || detail == null || offer == null) {
                done(false, error("That plan is not available in the store"))
                return@queryProductDetailsAsync
            }
            val flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(
                    listOf(
                        BillingFlowParams.ProductDetailsParams.newBuilder()
                            .setProductDetails(detail)
                            .setOfferToken(offer.offerToken)
                            .build()
                    )
                )
                .build()
            pending = done
            activity.runOnUiThread { client.launchBillingFlow(activity, flow) }
        }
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