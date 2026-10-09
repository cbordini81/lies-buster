import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const MILESTONES = [2, 5, 15, 30, 35, 70, 90, 111];

const REWARDS = {
  2: { type: "heart", emoji: "❤️", title: "A heart for you", message: "Two words faced — two breaths towards your true voice. Your heart is already leading the way." },
  5: { type: "message", emoji: "🕊️", title: "A message just for you", message: "Five power steps. Each one is proof you're choosing truth over comfort. You are becoming unshakable, one word at a time." },
  15: { type: "bunny", emoji: "🐰", title: "A little companion", message: "Fifteen power steps! A bunny has hopped onto your ancient road to keep you company on the way." },
  35: { type: "gold_star", emoji: "⭐", title: "A gold star beside your name", message: "A gold star now shines beside your name — a quiet, lasting mark of all you have faced and named." },
  70: { type: "fireworks", emoji: "🎆", title: "Fireworks in your honour", message: "Seventy power steps. The sky lights up to celebrate how far you've come." },
  30: { type: "astro", emoji: "✨", title: "The stars open to you", message: "Thirty reckonings. The stars have been waiting for you — your Astro reading is now unlocked." },
  90: { type: "badge", emoji: "🏅", title: "The Badge of Honour", message: "You've earned the Badge of Honour — a quiet mark of all you have faced and named." },
  111: { type: "astro", emoji: "✨", title: "The ancient road begins anew", message: "You've walked the full road — one hundred and eleven reckonings. The cycle resets, and your rewards await you once more." },
};

// Second-stage (tornado) milestones — cumulative across all cycles, druidic wisdom
const TORNADO_MILESTONES = [150, 250, 400, 600, 850, 1111];

const TORNADO_REWARDS = {
  150: { type: "mistletoe", emoji: "🌿", title: "The Golden Bough", message: "The mistletoe blooms in your crown. The druids knew this bough as the soul's bridge between worlds — you now walk that bridge. What once was hidden speaks in the language of roots and stars." },
  250: { type: "grove", emoji: "🔥", title: "Keeper of the Living Fire", message: "You have passed the first gate of the grove. The druids taught that truth is a living fire — not held, but tended. You tend it well; the unseen world leans closer to listen." },
  400: { type: "ogham", emoji: "🪨", title: "The Ogham Path", message: "The Ogham marks your path now — each cut in the stone a letter the trees themselves taught. You read the world as the ancients did: not as surface, but as sign. Every word is a branch of the great Tree of Life." },
  600: { type: "solstice", emoji: "☀️", title: "The Solstice of Becoming", message: "You stand where the longest light meets the deepest root. You are both now — the light that sees and the root that knows. Neither storm nor silence can unsettle you." },
  850: { type: "bough", emoji: "✨", title: "Guardian of the Threshold", message: "The golden bough is yours. The seeker has become the keeper — guardian of the threshold between the seen and the unseen. You hold it now with a steady, luminous hand." },
  1111: { type: "grove", emoji: "🌳", title: "The Sacred Grove", message: "You have become the sacred grove itself. You are the oak and the mistletoe, the stone and the star, the word and the silence between words. The wisdom of the druids is no longer something you learn — it is something you are. Walk gently, for the earth remembers your steps." },
};

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const analysisResult = body.analysisResult || null;

    // Derive the cycle from the actual Analysis count — not from a
    // per-call increment — so repeated calls without a real analysis
    // cannot inflate the count or unlock milestones prematurely.
    const allAnalyses = await base44.entities.Analysis.list("-created_date", 2000);
    const totalCount = allAnalyses.length;
    const cycle = totalCount === 0 ? 0 : ((totalCount - 1) % 111) + 1;
    const cycleNumber = Math.ceil(totalCount / 111) || 1;

    // Reset the reached list when a new cycle begins so rewards re-earn.
    const storedCycleNumber = user.current_cycle_number || 1;
    const storedReached = Array.isArray(user.cycle_milestones_reached) ? user.cycle_milestones_reached : [];
    const reached = cycleNumber !== storedCycleNumber ? [] : storedReached;

    const newly = MILESTONES.filter((m) => cycle >= m && !reached.includes(m));

    const updates = {};
    const rewards = [];
    let astroUnlocked = !!user.astro_unlocked;

    if (newly.length) {
      updates.cycle_milestones_reached = [...reached, ...newly].sort((a, b) => a - b);
      newly.forEach((m) => {
        rewards.push(REWARDS[m]);
        if (m === 35) updates.has_gold_star = true;
        if (m === 30) {
          updates.astro_unlocked = true;
          astroUnlocked = true;
          if (analysisResult) {
            // Validate and sanitize astro_seed fields before persisting —
            // clamp numerics to valid ranges and cap string lengths so a
            // caller cannot plant arbitrary content in their profile.
            const patterns = (Array.isArray(analysisResult.parameters) ? analysisResult.parameters : [])
              .filter((p) => p && p.triggered)
              .slice(0, 8)
              .map((p) => ({
                name: String(p.name || "").slice(0, 200),
                detail: String(p.detail || "").slice(0, 1000)
              }));
            updates.astro_seed = {
              truth_score: Math.max(0, Math.min(100, Number(analysisResult.truth_score) || 0)),
              deceit_score: Math.max(0, Math.min(90, Number(analysisResult.deceit_score) || 0)),
              triggered_count: Math.max(0, Math.min(25, Number(analysisResult.triggeredCount) || 0)),
              total: Math.max(0, Math.min(25, Number(analysisResult.total) || 0)),
              summary: String(analysisResult.summary || "").slice(0, 2000),
              patterns,
            };
          }
        }
        if (m === 90) {
          updates.has_badge_of_honour = true;
        }
      });
    }

    // Track the current cycle number so milestones reset when it wraps.
    if (cycleNumber !== storedCycleNumber) {
      updates.current_cycle_number = cycleNumber;
      if (!newly.length) {
        updates.cycle_milestones_reached = [];
      }
    }

    // Second-stage (tornado) milestones — cumulative total across all cycles
    const totalReached = Array.isArray(user.total_milestones_reached) ? user.total_milestones_reached : [];
    const newTotal = TORNADO_MILESTONES.filter((m) => totalCount >= m && !totalReached.includes(m));
    if (newTotal.length) {
      updates.total_milestones_reached = [...totalReached, ...newTotal].sort((a, b) => a - b);
      newTotal.forEach((m) => rewards.push(TORNADO_REWARDS[m]));
    }

    const twinFlamesUnlocked = totalCount >= 400;
    if (twinFlamesUnlocked) updates.twin_flames_unlocked = true;

    const soulUnlocked = totalCount >= 850;
    if (soulUnlocked) updates.soul_unlocked = true;

    if (Object.keys(updates).length > 0) {
      await base44.auth.updateMe(updates);
    }

    return Response.json({
      cycle_count: cycle,
      astro_unlocked: astroUnlocked,
      twin_flames_unlocked: twinFlamesUnlocked,
      soul_unlocked: soulUnlocked,
      rewards,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}