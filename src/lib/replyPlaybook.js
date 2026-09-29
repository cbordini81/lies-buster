// "Rip their mask off" reply playbook — maps each triggered deception parameter
// to a direct reply that NAMES the tactic and holds the line. Deterministic.
// Tone: strong, cunning, calm. Each entry states what was detected, then gives
// a ready reply under Suggestion:. The reader defends themselves and exposes
// the lie. The sender's behaviour is their mask, not a reflection of the reader.

const PLAYBOOK = {
  1: "They opened with a curse word to intimidate. Suggestion: You can shout all you like. It will not change my question.",
  2: "They led with I, centering the whole message on themselves. Suggestion: This is all about you. What about my part in it?",
  3: "They anchored the story in the past to dodge the present. Suggestion: The past is not what I asked about. What is true right now?",
  4: "They stacked double negatives to muddy their meaning. Suggestion: Say it plainly. Yes or no. Which is it?",
  5: "They opened with a pet name to soften you before the ask. Suggestion: Skip the pet name. I need a straight answer.",
  6: "They used heavy spacing to manufacture drama. Suggestion: I do not need the theatrical spacing. What actually happened?",
  7: "They dropped a heavy topic early to lower your guard. Suggestion: That is hard, and it is not what I asked. Answer the question.",
  8: "They opened with you, pointing the finger before speaking. Suggestion: You started this with you. What is your part in it?",
  9: "They dropped a third party name to build a story around someone else. Suggestion: I did not ask about them. I asked about you.",
  10: "They dismissed you with you do not know before you spoke. Suggestion: Saying I do not know does not answer me. Try again.",
  11: "They reached for dramatic phrases to overwhelm. Suggestion: Cut the drama. What is the actual point?",
  12: "They opened with hope you are good as a niceness shield. Suggestion: I am fine. Now the real message. What is it?",
  13: "They threw narcissist early, often as a projection. Suggestion: That is a big word to throw. What makes it fit you?",
  14: "They raised the stakes with family or legal words to pressure you. Suggestion: I do not care about the stakes. I care about the facts. Give me one.",
  15: "They trailed off with an emotional ellipsis to leave you holding the guilt. Suggestion: Finish the sentence. What were you going to say?",
  16: "They opened with accusatory words to put you on the back foot. Suggestion: That is a lot of blame. What did you do?",
  17: "They used choppy rehearsed sentences. Suggestion: That sounds scripted. Say it the way you actually talk.",
  18: "They shouted with multiple exclamation marks. Suggestion: I will listen when you stop shouting.",
  19: "They made the apology conditional with if. Suggestion: An apology with if is not an apology. Mean it or leave it.",
  20: "They accused you of mind tricks to flip the blame. Suggestion: I am not playing tricks. You are. Answer the question.",
  21: "They called you a coward to provoke. Suggestion: Name calling will not work. Answer what I asked.",
  22: "They over-asserted pure intentions to claim goodness. Suggestion: I do not care about your intentions. I care what you did.",
  23: "They declared a kind heart as self-praise. Suggestion: Then show me. What kind thing did you actually do here?",
  24: "They reached for a pet name to lower your guard. Suggestion: Skip the baby talk. Give me a straight answer.",
  25: "They slipped and revealed more than intended. Suggestion: You started to say something. Finish it. All of it.",
  26: "They over-asserted honesty, which usually means the opposite. Suggestion: You do not need to tell me you are honest. Honest people never do.",
  27: "They hedged so they cannot be held to a claim. Suggestion: Is that what you believe, or are you hedging. Pick one.",
  28: "They used generic you to distance themselves from their own actions. Suggestion: You said you. You mean yourself. Say I.",
  29: "They used passive voice to hide who did what. Suggestion: Things were done. By who. Say the name.",
  30: "They switched to formal phrasing as a performance. Suggestion: Stop performing. Say it the way you would say it to my face.",
  31: "They deflected to dodge the question. Suggestion: It is the point. To me. Answer it.",
  32: "They answered a question with a question to turn it back on you. Suggestion: I asked first. Answer mine, then I will answer yours.",
  33: "They over-explained to bury the truth in detail. Suggestion: That is a lot of words. What is the one thing you do not want me to notice?",
  34: "They stalled with an evasive opening. Suggestion: Skip the well. Just answer.",
  35: "They scattered their starts, assembling the story on the fly. Suggestion: You are making this up as you go. Tell it again, in order.",
  36: "They feigned indignation to shield accountability. Suggestion: I dared. Now answer the question.",
  37: "They guilt-tripped you over a debt. Suggestion: What you have done does not buy you a pass on this.",
  38: "They over-promised to cover the opposite. Suggestion: Skip the promise. Give me one fact I can check.",
  39: "They flipped into the victim to reverse the blame. Suggestion: You can be hurt and still be wrong. What did you do?",
  40: "They minimized your reaction to dismiss your feelings. Suggestion: I am not overreacting. You are under-reacting. On purpose.",
  41: "They contradicted themselves, so the story is not holding. Suggestion: You just said two different things. Which one is true?",
  42: "They gave conflicting time references, so the timeline does not add up. Suggestion: You said always and never. Both cannot be true. Which?",
  43: "They shifted pronouns to blur responsibility. Suggestion: Are you speaking for you, or for both of you. Just you. Go.",
  44: "They turned a statement into a question to dodge. Suggestion: I did not ask if you were home. I asked what you did. Answer that.",
  45: "They shouted in all caps. Suggestion: I do not do all-caps conversations. Calm down and answer.",
  46: "They trailed off and left you to fill the silence. Suggestion: Finish what you were going to say. Do not leave it to me.",
};

const REMINDER = "How they show up is their mask, not your reflection. You owe a lie a clear, hard answer, not a soft one. Name the tactic, hold the line, and let the silence do the work.";

export function getReplyTips(triggeredParams = [], deceitScore = 0) {
  const tips = triggeredParams
    .filter((p) => p && p.triggered && PLAYBOOK[p.number])
    .map((p) => ({ number: p.number, name: p.name, tactic: PLAYBOOK[p.number] }));

  // Sort by deceit severity so the strongest signals come first when score is high.
  if (deceitScore >= 45) tips.reverse();

  return { tips, reminder: REMINDER };
}