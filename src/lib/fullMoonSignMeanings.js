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
  Aries: "Una Luna piena in Ariete porta fuoco emotivo — un'ondata di coraggio, indipendenza e la voglia di agire su ciò che finora hai tenuto fermo. Gli animi si scaldano, e l'impulso è muoversi prima di pensare. Ciò che covava sotto la cenere chiede di uscire allo scoperto.",
  Taurus: "Una Luna piena in Toro porta stabilità emotiva e fame di cose concrete — comfort, bellezza, i piaceri del corpo. Quello che stavi costruendo in silenzio sul terreno della sicurezza e del valore personale arriva ora al punto di maturazione.",
  Gemini: "Una Luna piena in Gemelli porta una piena di energia mentale — pensieri, conversazioni e l'urgenza di dare un nome a ciò che restava taciuto. La mente corre, e il plenilunio chiede di distinguere il segnale dal rumore.",
  Cancer: "Una Luna piena in Cancro porta in superficie la profondità emotiva — sentimenti, famiglia e il bisogno di sicurezza si fanno sentire forti. È un plenilunio di tenera vulnerabilità e di nostalgia di casa, dentro e fuori.",
  Leo: "Una Luna piena in Leone porta calore, teatro e voglia di essere visto — l'espressione creativa e l'orgoglio del cuore toccano il colmo. Il plenilunio chiede di brillare senza scuse e di condividere la luce.",
  Virgo: "Una Luna piena in Vergine porta discernimento e voglia di rifinire — l'attenzione emotiva si sposta sull'ordine, sulla salute e su quei piccoli aggiustamenti che fanno funzionare la vita. Ciò che chiede cura diventa evidente.",
  Libra: "Una Luna piena in Bilancia porta l'attenzione sulle relazioni e sull'equilibrio — la tensione tra sé e l'altro, tra equità e armonia, arriva al punto di svolta. Il plenilunio chiede di soppesare ciò che dai e ciò che ricevi.",
  Scorpio: "Una Luna piena in Scorpione porta intensità emotiva e profondità — ciò che era nascosto viene alla luce, e il plenilunio chiede onestà su potere, intimità e ciò che trattenevi sotto la superficie.",
  Sagittarius: "Una Luna piena in Sagittario porta espansione emotiva e fame di significato — la voglia di cercare, di viaggiare, di credere. Il plenilunio chiede di allargare lo sguardo e di fidarti del quadro più grande.",
  Capricorn: "Una Luna piena in Capricorno porta gravità emotiva e concentrazione su struttura, responsabilità e ambizione. Ciò che stavi costruendo nel mondo raggiunge un punto di svolta, e il plenilunio chiede integrità.",
  Aquarius: "Una Luna piena in Acquario porta distacco emotivo e attenzione alla comunità, alla libertà e al futuro. Il plenilunio chiede di fare un passo indietro, vedere il disegno più ampio e onorare ciò che solo tu puoi offrire.",
  Pisces: "Una Luna piena in Pesci porta sensibilità emotiva e lo scioglimento dei confini — sogni, compassione e invisibile si fanno sentire. Il plenilunio chiede di sentire in profondità senza staccare del tutto i piedi da terra.",
};

const SIGN_MEANINGS_ES = {
  Aries: "Una Luna llena en Aries trae fuego emocional — un oleaje de coraje, independencia y el impulso de actuar sobre lo que venías conteniendo. Los ánimos y las pasiones corren calientes, y el impulso es moverse primero y pensar después.",
  Taurus: "Una Luna llena en Tauro trae estabilidad emocional y un hambre de lo tangible — confort, belleza y los placeres del cuerpo. Lo que se construía silenciosamente en el reino de la seguridad y el valor ahora llega a un punto culminante.",
  Gemini: "Una Luna llena en Géminis trae una inundación de energía mental — pensamientos, conversaciones y el impulso de nombrar lo no dicho. La mente acelera, y el plenilunio te pide distinguir la señal del ruido.",
  Cancer: "Una Luna llena en Cáncer trae profundidad emocional a la superficie — los sentimientos, la familia y la necesidad de seguridad emergan fuertes. Es un plenilunio de tierna vulnerabilidad y el anhelo de hogar, dentro y fuera.",
  Leo: "Una Luna llena en Leo trae calidez, drama y el deseo de ser visto — la autoexpresión creativa y el orgullo del corazón se hinchan al máximo. El plenilunio te pide brillar sin disculpa y compartir la luz.",
  Virgo: "Una Luna llena en Virgo trae discernimiento y el impulso de refinar — el foco emocional se vuelve hacia el orden, la salud y los pequeños ajustes que hacen funcionar la vida. Lo que necesita atención se vuelve claro.",
  Libra: "Una Luna llena en Libra trae el foco emocional a la relación y el equilibrio — la tensión entre uno mismo y el otro, la justicia y la armonía, llega a un punto culminante. El plenilunio te pide sopesar lo que das y lo que recibes.",
  Scorpio: "Una Luna llena en Escorpio trae intensidad emocional y profundidad — lo oculto emerge a la luz, y el plenilunio pide honestidad sobre el poder, la intimidad y lo que has estado sosteniendo bajo la superficie.",
  Sagittarius: "Una Luna llena en Sagitario trae expansión emocional y el hambre de significado — el impulso de buscar, viajar, creer. El plenilunio te pide ampliar tu mirada y confiar en el cuadro más grande.",
  Capricorn: "Una Luna llena en Capricornio trae gravedad emocional y el foco en la estructura, la responsabilidad y la ambición. Lo que has estado construyendo en el mundo llega a un punto de inflexión, y el plenilunio pide integridad.",
  Aquarius: "Una Luna llena en Acuario trae desapego emocional y el foco en la comunidad, la libertad y el futuro. El plenilunio te pide dar un paso atrás, ver el patrón más grande y honrar lo que es únicamente tuyo para ofrecer.",
  Pisces: "Una Luna llena en Piscis trae sensibilidad emocional y la disolución de las fronteras — sueños, compasión y lo invisible emergan fuertes. El plenilunio te pide sentir profundamente manteniendo un pie en la tierra.",
};

export function fullMoonSignMeaning(sign, lang) {
  if (lang === "it") return SIGN_MEANINGS_IT[sign] || SIGN_MEANINGS[sign] || "";
  if (lang === "es") return SIGN_MEANINGS_ES[sign] || SIGN_MEANINGS[sign] || "";
  return SIGN_MEANINGS[sign] || "";
}