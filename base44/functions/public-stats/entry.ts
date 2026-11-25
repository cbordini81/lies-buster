import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public, aggregate-only: how many analyses the app has run, for the landing
// page's social proof. No record is read — only a count — so nothing personal
// leaves the database.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const analyses = await base44.asServiceRole.entities.Analysis.count({});
    return Response.json({ analyses });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}