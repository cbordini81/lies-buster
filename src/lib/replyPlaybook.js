// "Rip their mask off" reply playbook — maps each triggered deception parameter
// to a direct reply that NAMES the tactic and holds the line. Deterministic.
// Tone: calm, precise, unyielding. The reader defends themselves and exposes
// the lie — no softening, no cover. The sender's behaviour is their mask, not
// a reflection of the reader's worth.

const PLAYBOOK = {
  1: "They opened with harsh words — agitation as intimidation. Don't flinch; name it and refuse the volume: 'You can shout if you want. It won't change my question.'",
  2: "They led with 'I' — the whole message is centred on them. Hand it back: 'This is all about you. What about my part in it?'",
  3: "They're anchored in the past to dodge the present. Pull them forward: 'The past isn't what I asked about. What's true right now?'",
  4: "Double negatives muddy what they mean — on purpose. Pin it down: 'Say it plainly — yes or no. Which is it?'",
  5: "Pet-name-then-comma is charm, not warmth. Don't be softened: 'Skip the pet name. I need a straight answer.'",
  6: "Heavy spacing is manufactured drama. Refuse the theatre: 'I don't need the dramatic spacing. What actually happened?'",
  7: "Heavy topics early — a sympathy bid to lower your guard. Don't bite: 'That's hard, and it's not what I asked. Answer the question.'",
  8: "They opened with 'you' — pointing at you before speaking. Call it: 'You started this with 'you' — what's your part in it?'",
  9: "A third party's name dropped early — building a story around someone else. Refocus: 'I didn't ask about them. I asked about you.'",
  10: "'You don't know' dismisses you before you've spoken. Don't prove — push back: 'Saying I don't know doesn't answer me. Try again.'",
  11: "Dramatic phrases meant to overwhelm. Stay flat: 'Cut the drama. What's the actual point?'",
  12: "'Hope you're good' is a niceness shield. Strip it: 'I'm fine. Now the real message — what is it?'",
  13: "'Narcissist' used early — often a projection. Don't take the label: 'That's a big word to throw. What makes it fit you?'",
  14: "Family/legal words to raise the stakes and pressure you. Don't rise: 'I don't care about the stakes. I care about the facts. Give me one.'",
  15: "Emotional ellipsis — 'I just…' — a guilt-trail. Don't fill it: 'You trailed off. Finish the sentence — what were you going to say?'",
  16: "Accusatory words early — putting you on the back foot. Don't defend; re-centre: 'That's a lot of blame. What did you do?'",
  17: "Choppy, rehearsed sentences. Ask for the real version: 'That sounds scripted. Say it like you actually talk.'",
  18: "Multiple '!!!' is shouting. Refuse the volume: 'I'll listen when you stop shouting.'",
  19: "'If I apologise' makes it conditional — not a real apology. Reject it: 'An apology with 'if' isn't an apology. Mean it or don't say it.'",
  20: "'Mind tricks' is an accusation, not a fact. Don't defend; flip it: 'I'm not playing tricks. You are — answer the question.'",
  21: "'Coward' is meant to provoke. Don't perform courage: 'Name-calling won't work. Answer what I asked.'",
  22: "'Pure intentions' over-asserts goodness. Judge actions, not claims: 'I don't care about your intentions. I care what you did.'",
  23: "'I have a kind heart' is self-praise. Demand proof: 'Then show me — what kind thing did you actually do here?'",
  24: "'Come on now, baby' is charm to lower your guard. Stay hard: 'Don't 'baby' me. Give me a straight answer.'",
  25: "A slip or fragment that reveals more than intended. Point at it: 'You started to say something — finish it. All of it.'",
  26: "Over-asserting honesty ('honestly, literally') usually means the opposite. Call it: 'You don't need to tell me you're honest. Honest people don't.'",
  27: "Hedging ('I think, maybe') so they can't be held to it. Make them commit: 'Is that what you believe, or are you hedging? Pick one.'",
  28: "Generic 'you' instead of 'I' distances them from their own actions. Pin it: 'You said 'you' — you mean yourself. Say 'I.'",
  29: "Passive voice hides who did what. Name the actor: 'Things 'were done' — by who? Say the name.'",
  30: "Sudden formal phrasing is a performance. Ask for the real voice: 'Stop performing. Say it the way you'd say it to my face.'",
  31: "Deflection ('that's not the point') dodges the question. Hold the line: 'It is the point — to me. Answer it.'",
  32: "Answering a question with a question turns it back on you. Return it: 'I asked first. Answer mine, then I'll answer yours.'",
  33: "Over-explaining buries the truth in detail. Cut through: 'That's a lot of words. What's the one thing you don't want me to notice?'",
  34: "Evasive opening ('Well…, Look…') stalls before answering. Don't wait: 'Skip the 'well.' Just answer.'",
  35: "Scattered starts — a story assembled on the fly. Pin the thread: 'You're making this up as you go. Tell it again, in order.'",
  36: "Feigned indignation ('how dare you') shields accountability. Don't rise: 'I dared. Now answer the question.'",
  37: "Guilt-tripping ('after everything I've done') trades on debt. Refuse the debt: 'What you've done doesn't buy you a pass on this.'",
  38: "Excessive 'I promise, I swear' covers the opposite. Reject the promise: 'Don't promise. Give me one fact I can check.'",
  39: "Victim positioning flips the blame. Hold both: 'You can be hurt and still be wrong. What did you do?'",
  40: "Minimisation ('you're overreacting') dismisses your feelings. Name it: 'I'm not overreacting. You're under-reacting — on purpose.'",
  41: "Self-contradiction means the story isn't holding. Force one version: 'You just said two different things. Which one is true?'",
  42: "Conflicting time references — the timeline doesn't add up. Make them settle: 'You said 'always' and 'never.' Both can't be true. Which?'",
  43: "Pronoun shifts (I → we → you) blur responsibility. Pin them: 'Are you speaking for you, or for both of you? Just you — go.'",
  44: "Statement-turned-question ('I was at home??') is defensive. Answer the real question: 'I didn't ask if you were home. I asked what you did. Answer that.'",
  45: "All-caps is shouting. Refuse it: 'I don't do all-caps conversations. Calm down and answer.'",
  46: "Trailing off ('I just… never mind') leaves you to fill the guilt. Don't: 'Don't 'never mind' me. Say it.'",
};

const REMINDER = "How they're showing up is their mask, not your reflection. You don't owe a lie a soft answer — name the tactic, hold the line, and let the silence do the work.";

export function getReplyTips(triggeredParams = [], deceitScore = 0) {
  const tips = triggeredParams
    .filter((p) => p && p.triggered && PLAYBOOK[p.number])
    .map((p) => ({ number: p.number, name: p.name, tactic: PLAYBOOK[p.number] }));

  // Sort by deceit severity so the strongest signals come first when score is high.
  if (deceitScore >= 45) tips.reverse();

  return { tips, reminder: REMINDER };
}