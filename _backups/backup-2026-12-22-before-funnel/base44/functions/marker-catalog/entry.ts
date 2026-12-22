import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { analyzeText } from "../../shared/deception/engine.js";
import { SEVERITY, COUNT_CAP } from "../../shared/deception/severity.js";

// The complete marker catalogue, for the owner's own reference.
//
// The marker names and their weights are the asset this app is built on, so the
// list is served from here rather than written into a page: a page would put all
// ninety of them in the public JavaScript bundle, where anyone could download
// them. Owner-only, and read-only.
//
// The list is not maintained by hand. The engine pushes every one of its markers
// into a result whether or not it fired, so one reading of a neutral sentence
// returns the whole set, with the names the engine itself uses and the weights
// the scorer actually applies. Add a marker to the engine and it appears here.

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const probe = analyzeText("Plain sentence about nothing in particular today.", "en");
    const markers = probe.parameters
      .map((p) => ({
        number: p.number,
        name: p.name,
        weight: SEVERITY[p.number] ?? 1,
        cap: COUNT_CAP[p.number] ?? 3,
      }))
      .sort((a, b) => a.number - b.number);

    return Response.json({ total: markers.length, markers });
  } catch (error) {
    console.error('marker-catalog error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}