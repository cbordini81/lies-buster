import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public, aggregate-only: how many analyses the app has run, for the landing
// page's social proof. No record is read — only a count — so nothing personal
// leaves the database.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    // Every message the app has read, not only the ones a member kept. A
    // visitor's reading is filed in GuestAnalysis, so counting Analysis alone
    // left this figure frozen at whatever signed-in members had saved — and
    // since most readings are run by people with no account, the number on the
    // page never moved however much the app was used.
    const [member, guest] = await Promise.all([
      base44.asServiceRole.entities.Analysis.count({}),
      base44.asServiceRole.entities.GuestAnalysis.count({}),
    ]);
    return Response.json({ analyses: (member || 0) + (guest || 0) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}