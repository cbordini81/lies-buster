// Elder Futhark — the 24 ancient Germanic runes with their traditional meanings.
// Used by the Bunny Companion's rune draw.

export const ELDER_FUTHARK = [
  { name: "Fehu", symbol: "ᚠ", keyword: "Wealth", meaning: "Abundance is moving toward you, but wealth is not stillness — it flows. Hold it lightly, spend it wisely, and let what you earn in clarity be shared. What you give freely returns." },
  { name: "Uruz", symbol: "ᚢ", keyword: "Strength", meaning: "Raw, untamed strength lives in you — the kind that does not need to announce itself. You have weathered worse than this. Stand in your own ground and let the storm pass around you." },
  { name: "Thurisaz", symbol: "ᚦ", keyword: "Thorn", meaning: "A thorn stands in your path, but thorns protect as well as wound. Pause before you react. What feels like an attack may be the universe shielding you from something you were not meant to touch." },
  { name: "Ansuz", symbol: "ᚨ", keyword: "Message", meaning: "A message is trying to reach you — listen beneath the words. Truth often arrives in whispers, not shouts. The clarity you seek is already being spoken; you only need to quiet the noise enough to hear it." },
  { name: "Raidho", symbol: "ᚱ", keyword: "Journey", meaning: "You are in motion, and the road itself is the teacher. Do not rush the arrival. Every step is shaping who you become, and the destination matters far less than the steadiness of your stride." },
  { name: "Kenaz", symbol: "ᚲ", keyword: "Torch", meaning: "Insight breaks through like a torch in a dark room. You can finally see what was hidden — use that light gently. Understanding is a gift, not a weapon, and the clearest view belongs to the calmest eye." },
  { name: "Gebo", symbol: "ᚷ", keyword: "Gift", meaning: "A gift asks for balance, not debt. What is freely given needs no repayment, and what you give freely frees you. Let generosity move both ways without keeping score — that is where real connection lives." },
  { name: "Wunjo", symbol: "ᚹ", keyword: "Joy", meaning: "Joy is near, and it is earned, not luck. After the heavy weather, the road opens and the light returns. Let yourself feel it without bracing for the next storm. You are allowed to rest in the good." },
  { name: "Hagalaz", symbol: "ᚺ", keyword: "Disruption", meaning: "Hail falls and cannot be stopped — but it always melts. What breaks apart now was never built to hold you. Let the old structure fall; the ground it clears is where something truer will grow." },
  { name: "Nauthiz", symbol: "ᚾ", keyword: "Need", meaning: "Need is a hard teacher, but it is honest. What you lack right now is pointing you toward what truly matters. Friction is not failure — it is the resistance that builds the muscle you will need." },
  { name: "Isa", symbol: "ᛁ", keyword: "Stillness", meaning: "Ice has paused the river, and that is not your enemy. Some things must not be forced. Rest in the stillness, gather yourself, and trust that the thaw comes in its own time — it always does." },
  { name: "Jera", symbol: "ᛃ", keyword: "Harvest", meaning: "What you planted in patience is coming to fruit. The harvest does not hurry, and neither should you. Keep tending what you began; the reward is real, and it is closer than it feels." },
  { name: "Eihwaz", symbol: "ᛇ", keyword: "Endurance", meaning: "You are stronger than the pressure you are under. The yew bends in the storm and does not break. This is not the end of anything — it is the spine being built for what comes next." },
  { name: "Perthro", symbol: "ᛈ", keyword: "Mystery", meaning: "Not everything is meant to be known yet. Some truths reveal themselves only when you stop gripping for answers. Let the mystery stay mysterious a while longer — the unseen is working in your favor." },
  { name: "Algiz", symbol: "ᛉ", keyword: "Protection", meaning: "You are being shielded, even when it does not feel that way. Trust the instinct that tells you to step back. Protection is not fear — it is wisdom recognizing what is not yet safe to engage." },
  { name: "Sowilo", symbol: "ᛋ", keyword: "Sun", meaning: "The sun breaks through and the road clears. Energy returns, and with it the will to move. Let it warm what was cold in you — success is not a distant thing, it is already touching your edges." },
  { name: "Tiwaz", symbol: "ᛏ", keyword: "Justice", meaning: "Truth has a way of balancing the scales, even slowly. Do not lower yourself to meet dishonesty. Hold your integrity and let time do the weighing — justice does not need your anger to find its mark." },
  { name: "Berkano", symbol: "ᛒ", keyword: "Growth", meaning: "Something tender is taking root in you. Nurture it the way spring nurtures the birch — quietly, patiently, without forcing. New growth is fragile, and that is exactly how it should be." },
  { name: "Ehwaz", symbol: "ᛖ", keyword: "Movement", meaning: "Forward motion is possible now, and it comes through trust, not force. The right partnership — with a person, a path, or your own next step — is carrying you. Stop resisting the ride." },
  { name: "Mannaz", symbol: "ᛗ", keyword: "Self", meaning: "Look closely at who you are becoming, not just who you were. The self is not fixed — it is shaped by every honest choice. Meet yourself with the same fairness you would offer a friend." },
  { name: "Laguz", symbol: "ᛚ", keyword: "Flow", meaning: "Water finds its way around every obstacle, and so will you. Stop pushing against what will not move and flow around it instead. Intuition is your current — let it carry you, not fight you." },
  { name: "Ingwaz", symbol: "ᛜ", keyword: "Fertility", meaning: "A seed of something new has been planted and is gestating in the dark. Do not dig it up to check on it. Rest, trust, and let it emerge in its own season — it is already growing." },
  { name: "Dagaz", symbol: "ᛞ", keyword: "Awakening", meaning: "A breakthrough is close — the dawn after a long dark. What felt stuck is about to shift. Hold on a little longer; the light is not a hope, it is a fact, and it is nearly here." },
  { name: "Othala", symbol: "ᛟ", keyword: "Heritage", meaning: "Remember where you come from, but do not be bound by it. What is truly yours — your worth, your values, your steadiness — cannot be taken. Carry your roots as strength, never as a cage." },
];

// Returns n random runes from the full set, without repeats.
export function drawRunes(n = 6) {
  const pool = [...ELDER_FUTHARK];
  const drawn = [];
  for (let i = 0; i < n && pool.length; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    drawn.push(pool.splice(idx, 1)[0]);
  }
  return drawn;
}