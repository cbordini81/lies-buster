// Inspiration quotes are now composed locally on the client from a pre-written
// library of 444 quotes (src/lib/inspirationQuotes.js) — no LLM call, no
// integration-credit cost. This endpoint remains as a no-op health check in
// case any legacy caller still references it.
export default async function(req) {
  return Response.json({ quotes: [] });
}