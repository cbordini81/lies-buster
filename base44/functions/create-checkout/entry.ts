import { secrets } from "base44:runtime";

export default async function(req) {
  try {
    const body = await req.json();
    const { price_id, origin, email } = body;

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