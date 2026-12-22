// Natal readings for the fate-bearing points: Eros (desire and creative force),
// Industria (devoted craft), Karma (cause and consequence), Lilith (the exiled
// instinct), Pallas (pattern-seeing wisdom), and the two nodes with the Vertex.
// These complete the pairs the chart engine can emit that had no reading.
// Each array: conjunction, opposition, trine, square, sextile.
const fatePairs = {
  "Eros|Karma": [
    "Desire and consequence are linked, so what you want tends to arrive with a sense of debt attached. Attraction can feel like something you owe rather than something you choose. Name the want plainly and check whether the obligation is real.",
    "You may pursue intensity as if it were a reckoning, repeating the same charged situation with different people. The loop is the lesson. Ask what you are trying to settle and whether this is the place to settle it.",
    "Appetite and consequence cooperate: you tend to want what actually builds your life rather than what dismantles it. That is a quiet gift. Trust it while it is working.",
    "Desire meets consequence as friction, and the friction shows up as wanting something that costs more than it gives. Notice the pattern before the bill arrives. Choose the pleasure that leaves you intact.",
    "There is an opening to want something cleanly, without debt attached. It may be smaller than your usual appetite. Say yes to it.",
  ],
  "Eros|Lilith": [
    "Desire and the exiled self are the same current here: what you were told not to want is exactly what moves you. That charge is information, not corruption. Give it language before you give it a decision.",
    "You may split desire into the acceptable and the forbidden, then feel shame about the second. The work is to bring the two into one honest appetite. Say a true thing about what you want.",
    "You can be sensual and unashamed, and that freedom tends to make you magnetic. This is a genuine gift for intimacy and creative work. Keep it honest rather than performative.",
    "The wild want collides with the wish to be good, and the friction shows up as secrecy or sudden intensity. Both are ways of managing shame. Bring one hidden preference into the open.",
    "There is an opening to reclaim a desire you abandoned early. It may arrive as a curiosity. Follow it without justifying it.",
  ],
  "Eros|SouthNode": [
    "Your desires have a familiar shape, and you can recognise the charge before you can explain it. Familiarity makes appetite feel like identity. Ask whether you still want this or simply know it.",
    "You may keep returning to the same kind of attraction while a different life waits elsewhere. The pull backwards is strong and it is only a pull. Choose one desire that belongs to your future.",
    "You know your own appetite well, and that self-knowledge makes you generous and unawkward with other people's. Use it to keep moving rather than to keep repeating.",
    "An old wanting interrupts better judgement, often right when something new is beginning. Expect the return of the familiar taste. Name it before it decides for you.",
    "There is an opening to want something you have never wanted before. It will feel unfamiliar rather than electric. Give it a second look.",
  ],
  "Industria|Karma": [
    "The work you are devoted to carries a sense of duty that predates your choice of it, as though the craft were handed to you. You can honour the inheritance without being bound to it. Ask whether this is your calling or your assignment.",
    "You may work as if finishing something old, and no amount of effort closes it. The tension is between devotion and debt. Let one project be enough.",
    "Discipline and consequence agree here: steady work produces results that last, and the results teach you. This supports long apprenticeships and craft built over years. Keep the pace sustainable.",
    "The same effort, the same obstacle, the same lesson — the loop is asking for a different method, not more stamina. Change one habit in how you work. The result will tell you quickly.",
    "There is an opening to finish something you inherited rather than something you chose. Finish it cleanly and then choose the next thing freely.",
  ],
  "Industria|Lilith": [
    "The craft is where the exiled self gets to work: what you were told you could not be becomes the thing you build. That is a powerful arrangement. Keep the wildness in the making rather than in the resentment.",
    "You may conform in your work and rebel in private, or refuse the discipline the craft actually needs. The friction is between acceptance and integrity. Make one choice your work cannot misinterpret.",
    "Devotion and instinct cooperate: you can follow a discipline and stay honest inside it, which is rare. Protect the part of the work that is nobody else's business.",
    "The pressure to be respectable fights the wish to make something true, and the friction shows up as procrastination or sudden rebellion. Name the constraint out loud. Then decide whether to keep it.",
    "There is an opening to make something that would have embarrassed you a year ago. Start it before you talk about it.",
  ],
  "Industria|SouthNode": [
    "Your competence arrived early, and you may still be doing the work you were praised for as a younger person. Skill is not a contract. Ask which of your abilities you would choose again from scratch.",
    "You may keep refining a craft whose purpose has already been served. The past rewards you for staying and the future asks you to move. Take one step toward the unfamiliar skill.",
    "You can work steadily and let go of what no longer fits, which is a mature combination. Use it to keep the craft alive rather than merely maintained.",
    "An old habit of over-preparing interrupts the work that would actually teach you. Notice when you retreat into rehearsal. Ship the imperfect version.",
    "There is an opening to begin a second craft without abandoning the first. Let them sit side by side for a while.",
  ],
  "Karma|Lilith": [
    "The exile and the debt share a root: you were taught that something in you had to go, and you have been paying for it since. The repayment is not required. Take one piece of yourself back.",
    "You may alternate between self-punishment and defiant excess, both of them attempts to settle the same account. The middle is a self that neither apologises nor punishes. Name what you were blamed for.",
    "You can learn from the old shame without being ruled by it, which makes you unusually forgiving of other people's outcast parts. Keep some of that forgiveness for yourself.",
    "The ledger and the shadow keep each other alive, and the friction shows up as guilt that arrives without a cause. Check the evidence before you accept the verdict. Some guilt is only memory.",
    "There is an opening to stop paying for something you did not do. It may arrive as a sentence you finally say out loud. Say it.",
  ],
  "Karma|NorthNode": [
    "The past and the direction of growth meet in the same place: the lesson you keep meeting is the lesson you came for. That is not a punishment, it is a curriculum. Take the small brave step rather than the familiar one.",
    "You may keep returning to what you know while your life quietly asks for something else. Consequence and growth are pulling in different directions. Choose the direction that requires a new response.",
    "Learning comes relatively easily and the lessons tend to stick. This supports any path where experience is turned into wisdom and passed on. Keep walking forward rather than looking back for approval.",
    "The old pattern keeps interrupting the new direction, and the friction is the same lesson arriving again. Change your response rather than your destination. Repetition ends when the answer changes.",
    "There is an opening to close an old chapter and take the lesson with you. It may look like forgiving someone. Do it for your own forward motion.",
  ],
  "Karma|Pallas": [
    "You can see the pattern of cause and consequence clearly, which makes you a good strategist and a hard judge of yourself. Understanding is not the same as absolution. Let the analysis end somewhere kind.",
    "You may use intelligence to argue that the pattern is unfixable, or to plan around a consequence you would rather feel. The friction is between cleverness and honesty. Say the simple true thing.",
    "Insight and consequence work together: you tend to learn from experience quickly and apply it well. This supports teaching, advising, and any work that needs a clear eye. Keep the counsel applied to yourself too.",
    "The mind builds an account of why things happen, and the account sometimes replaces the change. Notice when explaining has become the way of staying still. Do one thing differently today.",
    "There is an opening to translate a hard lesson into a method that helps someone else. Write down what you actually learned, plainly.",
  ],
  "Karma|SouthNode": [
    "The past is layered here: an inherited pattern and a personal habit reinforce each other. You can recognise the family script in your own reactions. Naming the inheritance is how it stops being destiny.",
    "You may feel bound to a repetition that is older than your own choices. The pull is real and it is not compulsory. Choose one action your family would not have taken.",
    "You have digested a great deal of history and can carry it without bitterness, which is a rare achievement. Use it to keep moving rather than to keep explaining.",
    "The old account keeps reopening, usually when life is about to change. Expect the regression and answer it differently. The pattern loses force each time you do.",
    "There is an opening to end something that has been running in your family for generations. It may require only one decision. Make it deliberately.",
  ],
  "Karma|Vertex": [
    "Fated encounters tend to arrive carrying a lesson, and the people who matter most are often the ones who reopen an old account. That is not a reason to avoid them. Stay long enough to learn what the meeting is teaching.",
    "You may seek out encounters that feel destined and then find them repeating an old consequence. The tension is between fate and habit. Ask whether this is new or familiar.",
    "The right people arrive at the right moment and the lessons land gently. This supports meetings that change your direction without breaking you. Say the appreciative thing while it is true.",
    "A fated meeting presses on an old pattern and the pressure can make you leave before the lesson lands. Notice the impulse to exit. Give it one more honest conversation.",
    "There is an opening through an ordinary introduction to close an old account. It will not look dramatic. Take it seriously anyway.",
  ],
  "Lilith|Pallas": [
    "You can see the shape of your own exile clearly, which is a gift and a way of keeping it at arm's length. Understanding the shadow is not the same as living past it. Act on one insight rather than cataloguing it.",
    "You may analyse your instincts instead of trusting them, or dismiss strategy as a betrayal of authenticity. The friction is between the wild and the wise. Let them consult each other.",
    "Instinct and intelligence cooperate here: your gut tends to be right and your mind knows how to use it. This is a strong pairing for creative and strategic work. Trust the first reading.",
    "The wild part resists being explained, and the mind insists on explaining it, and the argument consumes the energy. Stop interpreting and do something physical. The answer arrives in motion.",
    "There is an opening to bring a shamed instinct into a form others can use — a piece of work, a boundary, a method. Make it without polishing.",
  ],
  "Lilith|SouthNode": [
    "The exile is old, possibly inherited: a wildness in your family that was punished and passed down as a warning. You can recognise the warning in your own caution. Take one step outside it.",
    "You may keep returning to the role of the one who must be acceptable, while something in you keeps refusing. The pull backwards is strong. Choose the honest refusal over the comfortable compliance.",
    "You have made peace with much of your history, and that ease lets other people be unashamed around you. It is a real gift. Keep the honesty pointed inward as well.",
    "An old shame interrupts your intentions, often right when you are about to be seen. Expect it and proceed. The discomfort is memory, not warning.",
    "There is an opening to put down an inherited idea of what a woman or a man should be. It begins with one private decision. Make it.",
  ],
  "NorthNode|SouthNode": [
    "The axis is the whole story in miniature: the comfort you came from and the direction you are growing toward sit opposite each other, and both are real. You will spend your life moving between them. Choose the forward step more often than the familiar one.",
    "The opposition is exact by nature, so the pull of the past and the call of the future are equally strong and equally yours. There is no final victory, only a direction. Let the future win by a small margin each day.",
    "Past and future cooperate: what you learned before genuinely serves where you are going. This is a quietly fortunate alignment. Use the old skills in new territory.",
    "The old pattern interrupts the new direction whenever change accelerates, and the friction is the signal to keep going. Expect the regression. Return the same day.",
    "There is an opening to carry something valuable out of your history into your future. Name what you are keeping and what you are leaving.",
  ],
  "Pallas|SouthNode": [
    "Your intelligence was shaped early, and the way you think may still be answering an old problem. Ask which of your strategies you chose and which were handed to you. Keep the ones that still work.",
    "You may plan in the shape of your past rather than your present, solving the problem you learned to solve. The tension is between skill and situation. Re-read the actual conditions.",
    "Wisdom comes easily and old lessons make you a good advisor. This supports teaching and counsel. Make sure you are not advising from a life you have already left.",
    "An old strategy interrupts the new situation, and the friction shows up as competence that does not fit. Notice when you are performing an old skill. Ask what this moment actually needs.",
    "There is an opening to learn a genuinely new way of thinking. It will feel clumsy. Stay with it past the awkward stage.",
  ],
  "SouthNode|Vertex": [
    "The encounters that matter most tend to arrive carrying your history with them: the same kind of person, the same invitation, the same test. Fate and repetition are hard to tell apart here. Ask what would be different this time.",
    "You may be drawn to people who return you to an old role, and the pull feels like destiny. It is familiarity wearing fate's clothes. Choose the meeting that asks you to be new.",
    "The past and the fated meeting cooperate when you stay awake: old relationships can be renewed on better terms. This is a chance for repair. Take it deliberately rather than sentimentally.",
    "A fated encounter presses on an old pattern, and the pressure can make you repeat it faster than usual. Slow down. Say what you notice rather than acting it out.",
    "There is an opening to meet someone from your past in a genuinely different way. It may be a conversation rather than a reunion. Have it.",
  ],
};

export default fatePairs;