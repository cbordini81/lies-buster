// Tarot reading endpoint.
//
// The interpretation is composed on the client from a pre-written library
// (src/lib/tarotReading.js + tarotMajorArcana/tarotMinorArcana/tarotAngelCards/
// tarotVoices) — no LLM call, no integration-credit cost — so there is nothing
// on this side to protect and nothing to gate.
//
// It used to answer 401 to a visitor, and later 403 to a member without a
// subscription, while composing nothing here either way. The cards are unlimited
// for everyone now: a stranger and a signed-in member get the same answer. What
// the allowance covers is what costs something to answer — a reading with its
// expert opinion, and the daily briefs.
//
// The route stays because the builds already on people's phones call it before
// every reading. Answering them with a 404 would leave them with no cards at all.
export default async function () {
  return Response.json({ ok: true });
}