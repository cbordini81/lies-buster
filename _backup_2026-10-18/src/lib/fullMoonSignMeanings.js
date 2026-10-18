// The essence of a full moon in each zodiac sign — the emotional flavour and
// theme each lunation carries. Used by the narrative composer in
// fullMoonReading.js. EN + IT (ES falls back to EN, matching the existing
// aspect library's language coverage).

const SIGN_MEANINGS = {
  Aries: "A full moon in Aries brings emotional fire — a surge of courage, independence, and the drive to act on what you've been holding back. Tempers and passions run hot, and the impulse is to move first and think later.",
  Taurus: "A full moon in Taurus brings emotional steadiness and a hunger for the tangible — comfort, beauty, and the pleasures of the body. What has been quietly building in the realm of security and worth now comes to a head.",
  Gemini: "A full moon in Gemini brings a flood of mental energy — thoughts, conversations, and the urge to name what's been unsaid. The mind races, and the lunation asks you to sort signal from noise.",
  Cancer: "A full moon in Cancer brings emotional depth to the surface — feelings, family, and the need for safety rise strong. This is a lunation of tender vulnerability and the longing for home, inside and out.",
  Leo: "A full moon in Leo brings warmth, drama, and the desire to be seen — creative self-expression and the heart's pride swell to full. The lunation asks you to shine without apology and to share the light.",
  Virgo: "A full moon in Virgo brings discernment and the urge to refine — the emotional focus turns to order, health, and the small adjustments that make life work. What needs tending becomes clear.",
  Libra: "A full moon in Libra brings the emotional focus to relationship and balance — the pull between self and other, fairness and harmony, comes to a head. The lunation asks you to weigh what you give and what you receive.",
  Scorpio: "A full moon in Scorpio brings emotional intensity and depth — what was hidden rises into the light, and the lunation asks for honesty about power, intimacy, and the things you've been holding beneath the surface.",
  Sagittarius: "A full moon in Sagittarius brings emotional expansion and the hunger for meaning — the urge to seek, to travel, to believe. The lunation asks you to widen your view and trust the bigger picture.",
  Capricorn: "A full moon in Capricorn brings emotional gravity and the focus on structure, responsibility, and ambition. What you've been building in the world reaches a turning point, and the lunation asks for integrity.",
  Aquarius: "A full moon in Aquarius brings emotional detachment and the focus on community, freedom, and the future. The lunation asks you to step back, see the larger pattern, and honor what is uniquely yours to offer.",
  Pisces: "A full moon in Pisces brings emotional sensitivity and the dissolving of boundaries — dreams, compassion, and the unseen rise strong. The lunation asks you to feel deeply while keeping one foot on the ground.",
};

const SIGN_MEANINGS_IT = {
  Aries: "Una Luna piena in Ariete porta fuoco emotivo — un'ondata di coraggio, indipendenza e la spinta ad agire su ciò che trattenevi. Gli animi e le passioni sono caldi, e l'impulso è di muoversi prima e pensare dopo.",
  Taurus: "Una Luna piena in Toro porta stabilità emotiva e fame del tangibile — comfort, bellezza e i piaceri del corpo. Ciò che si costruiva silenziosamente nel regno della sicurezza e del valore ora viene a maturazione.",
  Gemini: "Una Luna piena in Gemelli porta un'inondazione di energia mentale — pensieri, conversazioni e l'urgenza di nominare ciò che non era detto. La mente corre, e il plenilunio chiede di distinguere il segnale dal rumore.",
  Cancer: "Una Luna piena in Cancro porta profondità emotiva in superficie — sentimenti, famiglia e il bisogno di sicurezza emergono forti. È un plenilunio di tenera vulnerabilità e del desiderio di casa, dentro e fuori.",
  Leo: "Una Luna piena in Leone porta calore, dramma e il desiderio di essere visti — l'autoespressione creativa e l'orgoglio del cuore si gonfiano al massimo. Il plenilunio chiede di brillare senza scuse e di condividere la luce.",
  Virgo: "Una Luna piena in Vergine porta discernimento e l'urgenza di affinare — il focus emotivo si rivolge all'ordine, alla salute e ai piccoli aggiustamenti che fanno funzionare la vita. Ciò che ha bisogno di cure diventa chiaro.",
  Libra: "Una Luna piena in Bilancia porta il focus emotivo sulle relazioni e l'equilibrio — il tiro tra sé e l'altro, equità e armonia, viene a maturazione. Il plenilunio chiede di pesare ciò che dai e ciò che ricevi.",
  Scorpio: "Una Luna piena in Scorpione porta intensità emotiva e profondità — ciò che era nascosto emerge in luce, e il plenilunio chiede onestà su potere, intimità e ciò che trattenevi sotto la superficie.",
  Sagittarius: "Una Luna piena in Sagittario porta espansione emotiva e fame di significato — l'urgenza di cercare, viaggiare, credere. Il plenilunio chiede di allargare lo sguardo e fidarsi del quadro più grande.",
  Capricorn: "Una Luna piena in Capricorno porta gravità emotiva e il focus su struttura, responsabilità e ambizione. Ciò che stavi costruendo nel mondo raggiunge un punto di svolta, e il plenilunio chiede integrità.",
  Aquarius: "Una Luna piena in Acquario porta distacco emotivo e il focus su comunità, libertà e futuro. Il plenilunio chiede di fare un passo indietro, vedere il disegno più grande e onorare ciò che è unicamente tuo da offrire.",
  Pisces: "Una Luna piena in Pesci porta sensibilità emotiva e lo scioglimento dei confini — sogni, compassione e l'invisibile emergono forti. Il plenilunio chiede di sentire profondamente mantenendo un piede a terra.",
};

export function fullMoonSignMeaning(sign, lang) {
  if (lang === "it") return SIGN_MEANINGS_IT[sign] || SIGN_MEANINGS[sign] || "";
  return SIGN_MEANINGS[sign] || "";
}