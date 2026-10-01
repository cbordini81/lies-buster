import { secrets } from "base44:runtime";

export default async function(req) {
  try {
    const body = await req.json();
    const { price_id, origin, email, promotion_code, trial_days } = body;

    if (!price_id) return Response.json({ error: "price_id required" }, { status: 400 });

    const key = secrets.get("STRIPE_SECRET_KEY");
    const appId = secrets.get("BASE44_APP_ID");

    const params = new URLSearchParams();
    params.append("mode", "subscription");
    params.append("line_items[0][price]", price_id);
    params.append("line_items[0][quantity]", "1");
    params.append("success_url", `${origin || ""}/?success=true`);
    params.append("cancel_url", `${origin || ""}/`);
    params.append("metadata[base44_app_id]", appId || "");
    params.append("subscription_data[metadata][base44_app_id]", appId || "");
    if (email) params.append("customer_email", email);
    if (trial_days && Number(trial_days) > 0) {
      params.append("subscription_data[trial_period_days]", String(Math.floor(Number(trial_days))));
    }

    let promoInvalid = false;
    let promotionId = null;
    if (promotion_code) {
      const promoRes = await fetch(`https://api.stripe.com/v1/promotion_codes?code=${encodeURIComponent(promotion_code.trim())}&active=true&limit=1`, {
        headers: { "Authorization": `Bearer ${key}`, "Stripe-Version": "2025-10-29.clover" }
      });
      const promoData = await promoRes.json();
      if (!promoRes.ok) {
        console.error("Promo lookup error:", promoData);
        return Response.json({ error: "Could not start checkout" }, { status: 502 });
      }
      promotionId = promoData.data?.[0]?.id || null;
      promoInvalid = !promotionId;
    }
    if (promotionId) {
      params.append("discounts[0][promotion_code]", promotionId);
    } else {
      params.append("allow_promotion_codes", "true");
    }

    const createSession = () => fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Stripe-Version": "2025-10-29.clover",
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID()
      },
      body: params
    });
    let res = await createSession();
    let session = await res.json();

    // A real code can still be expired or ineligible for this purchase.
    if (!res.ok && promotionId && (
      session.error?.param?.startsWith("discounts") ||
      session.error?.code?.startsWith("promotion_code") ||
      session.error?.code === "coupon_expired"
    )) {
      console.error("Promo rejected by Stripe:", session.error);
      promoInvalid = true;
      params.delete("discounts[0][promotion_code]");
      params.set("allow_promotion_codes", "true");
      res = await createSession();
      session = await res.json();
    }
    if (!res.ok) {
      console.error("Stripe checkout error:", session);
      return Response.json({ error: session.error?.message || "Checkout failed" }, { status: 500 });
    }

    return Response.json({ url: session.url, promo_invalid: promoInvalid });
  } catch (error) {
    console.error("Checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}