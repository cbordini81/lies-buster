// The words of the Accessibility disclosure, and of the step after it.
//
// Play reviews this use from a recording of the disclosure, so every data type
// the app collects is still named here with its purpose. What changed is the
// telling: the same declarations, said once each, in short lines a person reads
// on a phone instead of a wall of paragraphs — and a second screen that says
// exactly where the switch is, because agreeing used to drop the person into
// Android's settings with no idea what to tap.
export const ONE_TAP_DISCLOSURE = {
  en: {
    title: "Why Lies Buster uses Accessibility",
    lead: "The gold coin over a message in another app is drawn by Android's Accessibility Service. It has one purpose: to bring the message you tap here, to be read.",
    points: [
      ["Reads only what you tap", "The message you touch, or the conversation on screen while you hold the coin. Nothing else."],
      ["Never passwords or typing", "Text fields, and screens with no message on them, are left alone."],
      ["Off whenever you like", "Android's Accessibility settings switch it off. Paste and share keep working without it."],
    ],
    dataLabel: "What the app collects, and why",
    dataRows: [
      ["Name", "When you make an account, so your readings stay yours."],
      ["Email", "When you make an account, to sign in and send receipts. Never read by the service."],
      ["Account and device IDs", "To keep your history, count free readings and keep you signed in."],
      ["The message you tap", "Sent to be scored, and not kept. Only the score stays on this phone."],
    ],
    note: "Never sold, never used for advertising.",
    privacy: "Privacy policy",
    next: "Next: Android's Accessibility screen opens, and you turn on Lies Buster chip.",
    agree: "Agree — open the switch",
    cancel: "Not now",

    guideTitle: "One switch left",
    guideLead: "Turn on Lies Buster chip in the screen that just opened, then come back here — this closes itself.",
    guideSteps: [
      "Tap Lies Buster chip in the list of services.",
      "Turn its switch on, then confirm Allow.",
    ],
    // Android moved the service list into a sub-page in 13, and the two versions
    // show different screens. The phone's own version decides which is said, so
    // nobody is told to look for a heading that is not there.
    stepsNew: [
      "Scroll to the bottom of the Accessibility page and tap Downloaded apps (or Installed apps).",
      "Tap Lies Buster chip.",
      "Turn the switch on, then confirm Allow.",
    ],
    stepsOld: [
      "Under Downloaded services (or Installed services), tap Lies Buster chip.",
      "Turn the switch on, then confirm Allow.",
    ],
    stillOff: "You're back and it's still off. Tap Lies Buster chip, then the switch beside it.",
    waiting: "Waiting for the switch…",
    openAgain: "Open it again",
    doneTitle: "Tap to bust is on",
    doneLead: "Tap any message, in any app — the coin appears with it.",
    done: "Done",
    skip: "Later",
  },
  it: {
    title: "Perché Lies Buster usa l'Accessibilità",
    lead: "La moneta d'oro sopra un messaggio in un'altra app è disegnata dal Servizio Accessibilità di Android. Ha un solo scopo: portare qui il messaggio che tocchi, per leggerlo.",
    points: [
      ["Legge solo ciò che tocchi", "Il messaggio che sfiori, o la conversazione sullo schermo mentre tieni premuta la moneta. Nient'altro."],
      ["Mai password o digitazione", "I campi di testo e le schermate senza messaggi restano intatti."],
      ["Si spegne quando vuoi", "Lo disattivi nelle Impostazioni Accessibilità di Android. Incolla e condividi funzionano anche senza."],
    ],
    dataLabel: "Quali dati raccoglie l'app, e perché",
    dataRows: [
      ["Nome", "Quando crei un account, così le tue letture restano tue."],
      ["Email", "Quando crei un account, per accedere e ricevere le ricevute. Mai letta dal servizio."],
      ["ID account e dispositivo", "Per tenere la cronologia, contare le letture gratuite e restare connesso."],
      ["Il messaggio che tocchi", "Inviato per essere valutato e non conservato. Sul telefono resta solo il punteggio."],
    ],
    note: "Mai venduti, mai usati per pubblicità.",
    privacy: "Informativa sulla privacy",
    next: "Poi: si apre la schermata Accessibilità di Android e attivi Lies Buster chip.",
    agree: "Accetto — apri l'interruttore",
    cancel: "Non ora",

    guideTitle: "Manca un interruttore",
    guideLead: "Attiva Lies Buster chip nella schermata appena aperta, poi torna qui: si chiude da solo.",
    guideSteps: [
      "Tocca Lies Buster chip nell'elenco dei servizi.",
      "Attiva l'interruttore e conferma Consenti.",
    ],
    stepsNew: [
      "Scorri in fondo alla pagina Accessibilità e tocca App scaricate (o App installate).",
      "Tocca Lies Buster chip.",
      "Attiva l'interruttore e conferma Consenti.",
    ],
    stepsOld: [
      "Sotto Servizi scaricati (o Servizi installati), tocca Lies Buster chip.",
      "Attiva l'interruttore e conferma Consenti.",
    ],
    stillOff: "Sei tornato e l'interruttore è ancora spento. Tocca Lies Buster chip, poi l'interruttore accanto.",
    waiting: "Aspetto l'interruttore…",
    openAgain: "Aprilo di nuovo",
    doneTitle: "Il tocco diretto è attivo",
    doneLead: "Tocca un messaggio qualsiasi, in qualsiasi app: la moneta compare con lui.",
    done: "Fatto",
    skip: "Più tardi",
  },
  es: {
    title: "Por qué Lies Buster usa Accesibilidad",
    lead: "La moneda dorada sobre un mensaje en otra app la dibuja el Servicio de Accesibilidad de Android. Tiene un solo propósito: traer aquí el mensaje que tocas, para leerlo.",
    points: [
      ["Lee solo lo que tocas", "El mensaje que tocas, o la conversación en pantalla mientras mantienes pulsada la moneda. Nada más."],
      ["Nunca contraseñas ni lo que escribes", "Los campos de texto y las pantallas sin mensajes se dejan intactos."],
      ["Se apaga cuando quieras", "Lo desactivas en los Ajustes de Accesibilidad de Android. Pegar y compartir siguen funcionando."],
    ],
    dataLabel: "Qué datos recoge la app, y para qué",
    dataRows: [
      ["Nombre", "Cuando creas una cuenta, para que tus lecturas sean tuyas."],
      ["Correo", "Cuando creas una cuenta, para iniciar sesión y enviarte recibos. Nunca lo lee el servicio."],
      ["ID de cuenta y dispositivo", "Para mantener tu historial, contar lecturas gratuitas y tu sesión."],
      ["El mensaje que tocas", "Se envía para puntuarlo y no se conserva. Solo la puntuación queda en este teléfono."],
    ],
    note: "Nunca se venden ni se usan para publicidad.",
    privacy: "Política de privacidad",
    next: "Ahora: se abre la pantalla de Accesibilidad de Android y activas Lies Buster chip.",
    agree: "Acepto — abrir el interruptor",
    cancel: "Ahora no",

    guideTitle: "Falta un interruptor",
    guideLead: "Activa Lies Buster chip en la pantalla que acaba de abrirse y vuelve aquí: esto se cierra solo.",
    guideSteps: [
      "Toca Lies Buster chip en la lista de servicios.",
      "Activa el interruptor y confirma Permitir.",
    ],
    stepsNew: [
      "Baja hasta el final de la página de Accesibilidad y toca Apps descargadas (o Apps instaladas).",
      "Toca Lies Buster chip.",
      "Activa el interruptor y confirma Permitir.",
    ],
    stepsOld: [
      "En Servicios descargados (o Servicios instalados), toca Lies Buster chip.",
      "Activa el interruptor y confirma Permitir.",
    ],
    stillOff: "Has vuelto y sigue desactivado. Toca Lies Buster chip y luego el interruptor de al lado.",
    waiting: "Esperando el interruptor…",
    openAgain: "Abrirlo otra vez",
    doneTitle: "El toque directo está activo",
    doneLead: "Toca cualquier mensaje, en cualquier app: la moneda aparece con él.",
    done: "Hecho",
    skip: "Más tarde",
  },
};