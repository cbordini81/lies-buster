// Compassionate reply playbook — maps each triggered deception parameter to a
// calm, empathic reply tactic. Deterministic; mirrors the analyzer's philosophy.
// Tone: compassionate, empathic, calm. Reminds the user that the other person's
// behaviour is a projection of *them*, not a reflection of the user's worth.

const PLAYBOOK = {
  1: "They opened with harsh words — that's their agitation, not your fault. You can reply calmly without matching their tone: 'I hear you're upset. I want to understand, so let's slow down.'",
  2: "They led with 'I' — the message is centred on their experience. Acknowledge it once, then gently bring it back to shared understanding: 'I hear this is about you. Can you tell me what you need from me right now?'",
  3: "They're anchored in the past. You can stay present without arguing the history: 'That was then — what would help us move forward from here?'",
  4: "The double negatives muddy what they actually mean. Ask for one clear thing: 'I'm not sure what you're asking of me. Can you say it in one sentence?'",
  5: "The pet-name-then-comma is a charm move, not warmth. You don't have to refuse it, but don't be softened by it — keep your boundary: 'Thanks — but I still need clarity on what happened.'",
  6: "The heavy spacing reads as manufactured drama. Don't match the theatrics; stay steady and plain: 'I've read this carefully. What's the one thing you most want me to know?'",
  7: "They reached for heavy topics early — a bid for sympathy. You can be kind without being pulled in: 'That sounds hard. I don't want to dismiss it, and I also want to keep this conversation honest.'",
  8: "They opened with 'you' — pointing at you before saying anything else. Notice it's a deflection, and stay grounded: 'I notice this starts with me. I'd like to hear your part in it too.'",
  9: "They dropped a third party's name early — building a story around someone else. You can ask what *they* did, not what the other person did: 'What was your part in that?'",
  10: "'You don't know' dismisses you before you've spoken. You don't have to prove you know — just name it: 'Maybe I don't. Help me understand, then.'",
  11: "The dramatic phrases are meant to overwhelm. Stay calm and refuse to be swept up: 'I can see this feels big. I'd like to respond to the actual point — what is it?'",
  12: "'Hope you're good' is a niceness shield before something harder. You can accept the greeting and still ask for the real message: 'I'm okay — thanks. What did you want to say underneath that?'",
  13: "They used the word 'narcissist' early — often a projection. Don't take the label on; stay curious: 'That's a strong word. What makes you use it here?'",
  14: "Family/legal words up front raise the stakes to pressure you. You can acknowledge the stakes and still ask for facts: 'I know this is serious. What actually happened, in your words?'",
  15: "The emotional ellipsis is a guilt-trail — 'I just…'. Don't fill the silence for them; let them finish, or ask plainly: 'You trailed off — what were you going to say?'",
  16: "Accusatory words early are meant to put you on the back foot. You don't have to defend; you can re-centre: 'I'm hearing a lot of blame. Can we talk about what each of us did?'",
  17: "The choppy sentences read as rehearsed or controlled. You can ask for the plain version: 'I'm trying to follow — can you say this in your own words, simply?'",
  18: "Multiple '!!!' is shouting. You can stay calm and name it gently: 'I can feel this is intense. I'd like to hear it without the volume.'",
  19: "'If I apologise' makes the apology conditional — not a real one. You can name it kindly: 'I hear you're sorry. A real 'I'm sorry' doesn't need an 'if' — can you say it plainly?'",
  20: "'Mind tricks' is an accusation, not a fact. Don't defend against it; redirect: 'I'm not trying to trick you. What made you feel that way?'",
  21: "'Coward' is meant to provoke. You don't have to prove your courage — stay steady: 'I don't think name-calling helps. I'm here to talk, not fight.'",
  22: "'Pure intentions' is over-asserting goodness. You can judge actions, not claims: 'I hear your intentions feel pure to you. I'm looking at what happened — can we start there?'",
  23: "'I have a kind heart' is self-praise, not evidence. You can receive it and ask for proof in behaviour: 'I believe you think so. What would kindness look like to you in this moment?'",
  24: "'Come on now, baby' is charm to lower your guard. Stay warm but firm: 'I appreciate the warmth — and I still need an honest answer.'",
  25: "The slip or fragment may reveal more than they intended. You don't need to point it out; just note it for yourself and ask for the whole thought: 'You started something there — can you finish it?'",
  26: "Over-asserting honesty ('honestly, literally') often means the opposite. You don't have to call it out — just ask for the simple version: 'You don't have to convince me you're honest — just tell me plainly what happened.'",
  27: "The hedging ('I think, maybe') softens their claim so they can't be held to it. You can ask them to stand behind it: 'Is that what you believe, or are you unsure? I'd like to know which.'",
  28: "Using generic 'you' instead of 'I' distances them from their own actions. Gently bring it back to them: 'When you say \"you\", do you mean yourself? I'd like to hear your part.'",
  29: "Passive voice hides who did what. You can ask for the actor: 'Things 'were done' — by whom? I'd like to hear your part in it.'",
  30: "Sudden formal phrasing is a performance, not sincerity. You can ask for the real voice: 'That sounds rehearsed. Can you say it the way you'd say it to a friend?'",
  31: "Deflection ('that's not the point') dodges the question. You can hold the line gently: 'It might not be the point to you — it is to me. Can we come back to it?'",
  32: "Answering a question with a question turns it back on you. You can answer once, then return: 'Here's my answer — now I'd like yours.'",
  33: "Over-explaining buries the truth in detail. You can ask for the one thing that matters: 'There's a lot here — what's the single thing you most want me to understand?'",
  34: "An evasive opening ('Well…, Look…') stalls before answering. You can wait, then ask directly: 'I'm listening — what's your actual answer?'",
  35: "Scattered sentence starts suggest a story being assembled on the fly. You can ask for the simple thread: 'I'm losing the thread — can you tell me what happened, start to finish?'",
  36: "Feigned indignation ('how dare you') is a shield against accountability. Don't rise to it — stay soft: 'I'm not attacking you. I'm asking a question — and I'd like an answer.'",
  37: "Guilt-tripping ('after everything I've done') trades on debt, not love. You can honour the past without being bound by it: 'I'm grateful for what you've done — and that doesn't cancel what I'm asking now.'",
  38: "Excessive 'I promise, I swear' often covers the opposite. You don't need promises — you need one fact: 'I don't need a promise. Can you give me one thing I can check?'",
  39: "Victim positioning flips the blame. You can hold both truths: 'I believe you're hurt — and I can also be hurt. Both can be true.'",
  40: "Minimisation ('you're overreacting') dismisses your feelings. You can name your feelings without arguing the size: 'I'm not overreacting — I'm reacting. This matters to me.'",
  41: "The self-contradiction means their story isn't holding. You don't have to trap them — just ask for one version: 'I'm hearing two different things — which one is true for you?'",
  42: "Conflicting time references mean the timeline doesn't add up. You can ask them to settle it: 'You said 'always' and 'never' — can you pick one? It helps me understand.'",
  43: "Pronoun shifts (I → we → you) blur who's responsible. You can ask them to own their part: 'Are you speaking for yourself, or for both of us? I'd like to hear just your part.'",
  44: "Statement-turned-question ('I was at home??') is defensive, not inquiring. You can answer the implied question plainly: 'I'm not accusing you — I'm asking. What's your answer?'",
  45: "All-caps is shouting. You can stay calm and name it without shaming: 'I can feel this matters a lot. I'd rather hear it quietly — I'll listen better.'",
  46: "Trailing off ('I just… never mind') leaves you to fill in the guilt. You can let it stay unfinished, or invite it gently: 'You don't have to finish — but if you want to, I'm here.'",
};

const REMINDER = "Remember: how they're showing up right now is a projection of *them* — their fear, their habits, their need to control — and it says nothing about your worth. You get to respond from your own calm centre, not from their storm.";

export function getReplyTips(triggeredParams = [], deceitScore = 0) {
  const tips = triggeredParams
    .filter((p) => p && p.triggered && PLAYBOOK[p.number])
    .map((p) => ({ number: p.number, name: p.name, tactic: PLAYBOOK[p.number] }));

  // Sort by deceit severity so the strongest signals come first when score is high.
  if (deceitScore >= 45) tips.reverse();

  return { tips, reminder: REMINDER };
}