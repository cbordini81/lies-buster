// Written readings for the node contacts — the ones a karmic synastry is
// actually made of. The node is where the bond is going (North) or what it came
// in carrying (South); paired with a planet, it says what that planet is in the
// story. Without these, the most karmically weighted contacts of a reading fell
// back to the generic template.
//
// Keyed by the sorted pair; each array runs conjunction, opposition, trine,
// square, sextile.
export const KARMIC_NODE_PAIRS = {
  "Ascendant|NorthNode": [
    "Your Ascendant rests on their North Node: the way you show up is the direction their soul was already walking. They meet you and recognise a road they had only suspected.",
    "Your Ascendant faces their North Node: the manner you wear is what their growth keeps turning away from. The same pull draws them to you and pushes them to become someone else.",
    "Your Ascendant flows with their North Node: your presence makes their forward path feel natural. With you, they move toward what they came for without noticing the effort.",
    "Your Ascendant squares their North Node: how you appear keeps blocking the direction they are trying to grow in. Irritating, and precisely what sends them the longer way round.",
    "Your Ascendant opens toward their North Node: your presence offers their growth an easy entrance. Nothing forces it — the road is simply wider when you are on it.",
  ],
  "Ascendant|SouthNode": [
    "Your Ascendant rests on their South Node: the way you show up is what they already know by heart. The bond is instant and familiar, and it asks them not to stay.",
    "Your Ascendant faces their South Node: how you appear is exactly what they are leaving behind. They are drawn to you and wary of you in the same breath.",
    "Your Ascendant flows with their South Node: your presence makes their old ways comfortable. Warm and easy, and it can hold them where they were.",
    "Your Ascendant squares their South Node: how you show up keeps catching them in an old self. Uncomfortable, and it is what finally moves them.",
    "Your Ascendant opens toward their South Node: your presence offers their past a gentle way to be put down. It works whenever either of you lets go.",
  ],
  "Midheaven|NorthNode": [
    "Your Midheaven rests on their North Node: the life you are building is the direction their soul is walking. They find their purpose in your ambition, and you find your calling in their becoming.",
    "Your Midheaven faces their North Node: what you are building is what their growth must leave behind. Everything you represent pulls them forward and cannot be kept.",
    "Your Midheaven flows with their North Node: your public path and their soul's direction are the same road. The bond carries you both toward what you came for.",
    "Your Midheaven squares their North Node: your direction keeps crossing the path they are trying to take. It forces them to name their own road out loud.",
    "Your Midheaven opens toward their North Node: your standing gives their growth somewhere to arrive. It is an offer, made every time you include them.",
  ],
  "Midheaven|SouthNode": [
    "Your Midheaven rests on their South Node: the life you are building is the one they already lived. Familiar, impressive, and a place they must not settle.",
    "Your Midheaven faces their South Node: what you are building is what they are growing out of. The bond is drawn backwards even as it moves forward.",
    "Your Midheaven flows with their South Node: your direction makes their old life feel workable. Easy, and it keeps you both in a shape that has already been lived.",
    "Your Midheaven squares their South Node: your ambition keeps pressing them back into an old role. It is the friction that makes them leave it.",
    "Your Midheaven opens toward their South Node: your standing offers their past a dignified ending. Taken up, it frees you both.",
  ],
  "NorthNode|Sun": [
    "Your North Node rests on their Sun: they are the direction you are walking toward, and they feel it as a calling. The bond asks you to become, and gives you someone to become toward.",
    "Your North Node faces their Sun: they embody what you are growing away from, and the pull is enormous. Loving them means leaving something behind.",
    "Your North Node flows with their Sun: being with them moves you forward without effort. They make your growth feel like coming home rather than leaving.",
    "Your North Node squares their Sun: they keep standing exactly where you must grow past. Painful, and the most teaching contact in the book.",
    "Your North Node opens toward their Sun: they offer you a way forward you had not considered. Available, never forced.",
  ],
  "Moon|NorthNode": [
    "Your Moon rests on their North Node: your feeling is the direction their soul is walking. They are soothed by what they are also becoming.",
    "Your Moon faces their North Node: what comforts you is what their growth must release. The bond asks one of you to be homesick.",
    "Your Moon flows with their North Node: your tenderness carries them toward what they came for. Being cared for by you is itself the path.",
    "Your Moon squares their North Node: your needs keep catching on the direction they are trying to take. It teaches both of you what comfort is actually for.",
    "Your Moon opens toward their North Node: your feeling offers their growth a way in. The bond deepens whenever either of you accepts it.",
  ],
  "NorthNode|Venus": [
    "Your North Node rests on their Venus: what they love is exactly the direction you are walking. They feel chosen, and slightly fated, and they are right about one of those.",
    "Your North Node faces their Venus: their affection holds you to what you are growing out of. The bond is sweet, and it asks you to keep moving.",
    "Your North Node flows with their Venus: their love makes your forward path beautiful. Being loved by them is not a distraction from your growth but its shape.",
    "Your North Node squares their Venus: what they find lovely keeps pulling against where you are going. It teaches you both what love is for when it is not comfort.",
    "Your North Node opens toward their Venus: their affection offers your growth a gentler way. It is there whenever either of you takes it.",
  ],
  "Mars|NorthNode": [
    "Your Mars rests on their North Node: your drive is the direction their soul is walking. They are provoked into becoming, and cannot quite resent you for it.",
    "Your Mars faces their North Node: your will pushes against the road they are trying to take. The bond is a contest that moves them forward whether they like it or not.",
    "Your Mars flows with their North Node: your energy carries them along their own path. Things get done here, and the doing is the growth.",
    "Your Mars squares their North Node: your drive keeps blocking the direction they are growing in. The hardest of these, and it makes both of you choose.",
    "Your Mars opens toward their North Node: your energy offers their growth a way to move. Available whenever either of you acts.",
  ],
  "NorthNode|Saturn": [
    "Your North Node rests on their Saturn: their limits are the direction you are walking. They give your growth a shape, and they will not let you skip the work.",
    "Your North Node faces their Saturn: their caution stands exactly where you must go. The bond asks you to grow past the fear of them, and them past the fear of you.",
    "Your North Node flows with their Saturn: their discipline carries you along your own path. What the two of you build tends to last.",
    "Your North Node squares their Saturn: their restraint keeps refusing the direction you must take. A long lesson in whose life you are living.",
    "Your North Node opens toward their Saturn: their steadiness offers your growth a structure. Taken up, it holds.",
  ],
  "NorthNode|Pluto": [
    "Your North Node rests on their Pluto: they are the direction your soul is walking, and the walk is a transformation. Nothing about this bond stays the same size.",
    "Your North Node faces their Pluto: their intensity holds you to everything you are trying to leave. The bond either remakes you or must be walked away from.",
    "Your North Node flows with their Pluto: their depth carries you toward what you came for. You can grow here without being broken first.",
    "Your North Node squares their Pluto: their power keeps opposing the road you must take. The lesson is about who owns your becoming.",
    "Your North Node opens toward their Pluto: their depth offers your growth an opening. It is there whenever either of you chooses the harder honesty.",
  ],
  "SouthNode|Sun": [
    "Your South Node rests on their Sun: they are the past you came in carrying, familiar before you met. The bond is comfortable, and it asks you not to stay.",
    "Your South Node faces their Sun: they are what you are growing away from, and they know it. Loving them is a rehearsal for leaving something behind.",
    "Your South Node flows with their Sun: they make your old habits feel natural. Easy, warm, and it can keep you where you were.",
    "Your South Node squares their Sun: they keep standing in the shape of your old self. Uncomfortable, and the reason you move.",
    "Your South Node opens toward their Sun: they offer your past a way to be put down gently. The bond lets you leave without a fight.",
  ],
  "Moon|SouthNode": [
    "Your Moon rests on their South Node: your tenderness is the comfort they came in knowing. Real, and a place to leave.",
    "Your Moon faces their South Node: what soothes you is what they are outgrowing. The bond asks one of you to stop being homesick.",
    "Your Moon flows with their South Node: your care makes their old patterns feel safe. Gentle, and it can hold them too long.",
    "Your Moon squares their South Node: your needs keep pulling them back to what they left. It teaches both of you what comfort is not for.",
    "Your Moon opens toward their South Node: your feeling offers their past an easy exit. It works whenever either of you lets go.",
  ],
  "SouthNode|Venus": [
    "Your South Node rests on their Venus: what they love is what you already know how to be. The bond is sweet and slightly backward-looking.",
    "Your South Node faces their Venus: their affection holds you to an old version of yourself. Lovely, and not where you are going.",
    "Your South Node flows with their Venus: their love makes your old ways pleasant. Enjoy it, and do not mistake it for the road.",
    "Your South Node squares their Venus: what they find lovely keeps catching you in the past. It teaches you what you actually value now.",
    "Your South Node opens toward their Venus: their affection offers your past a graceful ending. Taken up, it frees you both.",
  ],
  "Mars|SouthNode": [
    "Your Mars rests on their South Node: your drive repeats a fight they already know. Familiar, and it changes nothing until one of you stops.",
    "Your Mars faces their South Node: your will pushes against the very thing they are leaving. The bond is a contest with their history.",
    "Your Mars flows with their South Node: your energy makes their old patterns work smoothly. Easy, and it keeps you both there.",
    "Your Mars squares their South Node: your drive keeps digging them back into the past. It is the friction that finally moves them.",
    "Your Mars opens toward their South Node: your energy offers their past a way out. Available whenever either of you acts.",
  ],
  "SouthNode|Saturn": [
    "Your South Node rests on their Saturn: their limits are the walls you came in already knowing. The bond is a lesson in putting them down.",
    "Your South Node faces their Saturn: their caution holds you to a fear you are outgrowing. The bond asks both of you to loosen.",
    "Your South Node flows with their Saturn: their discipline makes your old habits durable. Solid, and it can last too long.",
    "Your South Node squares their Saturn: their restraint keeps you in the structure you must leave. The hardest, and it moves you.",
    "Your South Node opens toward their Saturn: their steadiness offers your past an orderly ending. Taken up, it releases you.",
  ],
  "SouthNode|Pluto": [
    "Your South Node rests on their Pluto: they carry the power you came in already knowing. Familiar, deep, and it asks you to stop returning.",
    "Your South Node faces their Pluto: their intensity holds you to a transformation you are trying to finish. The bond completes what was started.",
    "Your South Node flows with their Pluto: their depth makes your old patterns feel inevitable. Real, and a place to leave.",
    "Your South Node squares their Pluto: their power keeps pulling you back into what you survived. It is the friction that ends it.",
    "Your South Node opens toward their Pluto: their depth offers your past a clean closing. There whenever either of you chooses it.",
  ],
};