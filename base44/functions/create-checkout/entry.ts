import { secrets } from "base44:runtime";

export default async function(req) {
  try {
    const body = await req.json();
    const { price_id, origin, email, promotion_code } = body;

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

    // If a promo code was provided, resolve it and apply as a discount;
    // otherwise allow entering promo codes on the Stripe checkout page
    if (promotion_code) {
      const promoRes = await fetch(`https://api.stripe.com/v1/promotion_codes?code=${encodeURIComponent(promotion_code)}&active=true&limit=1`, {
        headers: { "Authorization": `Bearer ${key}`, "Stripe-Version": "2025-10-29.clover" }
      });
      const promoData = await promoRes.json();
      if (!promoRes.ok) {
        console.error("Promo lookup error:", promoData);
        return Response.json({ error: "Invalid promo code" }, { status: 400 });
      }
      if (!promoData.data || promoData.data.length === 0) {
        return Response.json({ error: "Invalid promo code" }, { status: 400 });
      }
      params.append("discounts[0][promotion_code]", promoData.data[0].id);
    } else {
      params.append("allow_promotion_codes", "true");
    }

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Stripe-Version": "2025-10-29.clover",
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID()
      },
      body: params
    });

    if (!res.ok) {
      const err = await res.json();
      console.error("Stripe checkout error:", err);
      return Response.json({ error: err.error?.message || "Checkout failed" }, { status: 500 });
    }

    const session = await res.json();
    return Response.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}