import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const MILESTONES = [2, 5, 15, 35, 70, 90, 111];

const REWARDS = {
  2: { type: "heart", emoji: "❤️", title: "A heart for you", message: "Two words faced — two breaths towards your true voice. Your heart is already leading the way." },
  5: { type: "message", emoji: "🕊️", title: "A message just for you", message: "Five power steps. Each one is proof you're choosing truth over comfort. You are becoming unshakable, one word at a time." },
  15: { type: "bunny", emoji: "🐰", title: "A little companion", message: "Fifteen power steps! A bunny has hopped onto your ancient road to keep you company on the way." },
  35: { type: "gold_star", emoji: "⭐", title: "A gold star beside your name", message: "A gold star now shines beside your name — a quiet, lasting mark of all you have faced and named." },
  70: { type: "fireworks", emoji: "🎆", title: "Fireworks in your honour", message: "Seventy power steps. The sky lights up to celebrate how far you've come." },
  90: { type: "badge", emoji: "🏅", title: "The Badge of Honour", message: "You've earned the Badge of Honour — and the Astro reading is now unlocked. The stars have been waiting for you." },
  111: { type: "astro", emoji: "✨", title: "The ancient road begins anew", message: "You've walked the full road — one hundred and eleven reckonings. The cycle resets, and your rewards await you once more." },
};

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const analysisResult = body.analysisResult || null;

    // Cycle count resets to 0 every time it reaches 111, so rewards re-earn each cycle.
    const cycle = (user.analysis_cycle_count || 0) + 1;
    const reached = Array.isArray(user.cycle_milestones_reached) ? user.cycle_milestones_reached : [];
    const newly = MILESTONES.filter((m) => cycle >= m && !reached.includes(m));

    const updates = {};
    const rewards = [];
    let astroUnlocked = !!user.astro_unlocked;

    if (newly.length) {
      updates.cycle_milestones_reached = [...reached, ...newly].sort((a, b) => a - b);
      newly.forEach((m) => {
        rewards.push(REWARDS[m]);
        if (m === 35) updates.has_gold_star = true;
        if (m === 90) {
          updates.has_badge_of_honour = true;
          updates.astro_unlocked = true;
          astroUnlocked = true;
          if (analysisResult) {
            const patterns = (analysisResult.parameters || [])
              .filter((p) => p.triggered)
              .slice(0, 8)
              .map((p) => ({ name: p.name, detail: p.detail }));
            updates.astro_seed = {
              truth_score: analysisResult.truth_score,
              deceit_score: analysisResult.deceit_score,
              triggered_count: analysisResult.triggeredCount,
              total: analysisResult.total,
              summary: analysisResult.summary,
              patterns,
            };
          }
        }
      });
    }

    if (cycle >= 111) {
      // Capstone reached: reset the cycle so rewards re-earn each round.
      updates.analysis_cycle_count = 0;
      updates.cycle_milestones_reached = [];
    } else {
      updates.analysis_cycle_count = cycle;
    }

    await base44.auth.updateMe(updates);

    return Response.json({
      cycle_count: updates.analysis_cycle_count !== undefined ? updates.analysis_cycle_count : cycle,
      astro_unlocked: astroUnlocked,
      rewards,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}