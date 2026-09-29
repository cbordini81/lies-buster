// "Rip their mask off" reply playbook — maps each triggered deception parameter
// to a direct reply that NAMES the tactic and holds the line. Deterministic.
// Tone: colloquial, cunning, calm. Each entry states what was detected, then gives
// a ready reply under Suggestion:. The reader defends themselves and exposes
// the lie. The sender's behaviour is their mask, not a reflection of the reader.

const PLAYBOOK = {
  1: "They came in swinging with a curse word to rattle you. Suggestion: Loud does not make you right. Try again, quieter.",
  2: "They made the whole thing about them, right out the gate. Suggestion: Cool story about you. Now where do I fit in it?",
  3: "They dug up the past so they would not have to answer for today. Suggestion: That was then. I am asking about now. Stay with me.",
  4: "They tangled their words in double negatives so you could not pin them down. Suggestion: Strip the doubles. Just give me a yes or a no.",
  5: "They sweetened you with a pet name before the ask. Suggestion: Save the pet name. I want a straight answer, not sugar.",
  6: "They spaced it all out like it was a movie poster. Suggestion: Drop the dramatic spacing. What actually happened, in plain words?",
  7: "They slid a heavy topic in early to make you go soft. Suggestion: That is heavy, sure. It is also not what I asked. Answer the question.",
  8: "They pointed at you before they even got going. Suggestion: You opened with you. Funny. What is your part in this?",
  9: "They name-dropped somebody else to hide behind. Suggestion: I did not ask about them. I asked about you. Eyes back here.",
  10: "They told you that you do not know before you said a word. Suggestion: Saying I do not know is not an answer. It is a dodge. Try again.",
  11: "They reached for the big dramatic phrases to flood you. Suggestion: Lose the drama. What is the plain point you keep dancing around?",
  12: "They led with hope you are good like a little shield. Suggestion: I am good. Now drop the niceties and tell me the real thing.",
  13: "They threw narcissist at you early, which is usually a mirror. Suggestion: Big word. What makes it fit you, specifically?",
  14: "They dragged in family or legal words to turn up the heat. Suggestion: I do not care about the stakes. I care about a fact. Hand me one.",
  15: "They trailed off mid-feeling to drop the guilt in your lap. Suggestion: Finish that sentence. What were you about to say?",
  16: "They came out accusing to put you on the back foot. Suggestion: That is a lot of blame flying. What did you do, though?",
  17: "They talked in choppy little rehearsed bursts. Suggestion: That sounds rehearsed. Say it the way you actually talk.",
  18: "They shouted with all those exclamation marks. Suggestion: I will wait till you stop yelling. Then we can talk.",
  19: "They slid an if in front of the apology. Suggestion: An apology with an if is not an apology. It is a hedge. Mean it or skip it.",
  20: "They accused you of mind tricks to flip it around. Suggestion: I am not playing tricks. You are. Now answer what I asked.",
  21: "They called you a coward to bait you. Suggestion: Name-calling is not an answer. It is a tantrum. Answer the question.",
  22: "They swore their intentions were pure, like that settles it. Suggestion: I am not grading your intentions. I am looking at what you did.",
  23: "They announced they have a kind heart, all on their own. Suggestion: Then point to one kind thing you actually did here. I will wait.",
  24: "They reached for a pet name to pull you back in. Suggestion: Skip the baby talk. Give me a straight answer for once.",
  25: "They slipped and let more out than they meant to. Suggestion: You started to say something. Go on. All of it.",
  26: "They kept insisting they were honest, which is the tell. Suggestion: Honest people do not announce it. They just are. So what are you covering?",
  27: "They hedged every which way so they could wriggle later. Suggestion: Is that what you think, or are you leaving room to backtrack. Pick one.",
  28: "They talked about you when they meant themselves. Suggestion: You said you. You mean you. Say I. Own it.",
  29: "They hid behind passive voice so nobody did the thing. Suggestion: Things just happened, huh. By who. Say the name.",
  30: "They suddenly went all formal, like a lawyer reading a script. Suggestion: Drop the act. Say it the way you would to my face.",
  31: "They swerved with that is not the point to dodge the question. Suggestion: It is the point. To me. So answer it.",
  32: "They answered your question with a question to bounce it back. Suggestion: I asked first. Answer mine, then I will entertain yours.",
  33: "They buried you in words to hide the one thing that matters. Suggestion: That is a mountain of detail. What is the one piece you hope I skim past?",
  34: "They stalled with a well or a look before answering. Suggestion: Skip the warm-up. Just answer.",
  35: "They kept starting over, building the story as they went. Suggestion: You are making this up as you go. Tell it again. In order this time.",
  36: "They pulled out the how dare you to act wounded. Suggestion: I dared. Now stop performing and answer the question.",
  37: "They dragged out everything they ever did for you like a bill. Suggestion: Nothing you did buys you a pass on this. Answer it.",
  38: "They piled on the promises and swears to cover the gap. Suggestion: Skip the oath. Give me one fact I can actually check.",
  39: "They flipped into the victim to reverse the whole thing. Suggestion: You can be hurt and still be the one who did wrong. What did you do?",
  40: "They told you you were overreacting to shrink it down. Suggestion: I am not overreacting. You are under-reacting, and on purpose.",
  41: "They said two things that cancel each other out. Suggestion: You just contradicted yourself. So which version is the real one?",
  42: "They mixed always and never in the same breath. Suggestion: Always and never in the same sentence. Both cannot be true. Which is it?",
  43: "They bounced between I and we and you to blur who did what. Suggestion: Are you speaking for you, or for both of you. Just you. Go.",
  44: "They turned a statement into a question to slip away. Suggestion: I did not ask if you were home. I asked what you did. Answer that.",
  45: "They started shouting in all caps. Suggestion: I do not do all-caps conversations. Lower the volume and answer.",
  46: "They trailed off and left the silence for you to fill. Suggestion: Finish what you were going to say. Do not hand me the silence.",
};

const REMINDER = "How they show up is their mask, not your reflection. You owe a lie a clear, hard answer, not a soft one. Name the move, hold the line, and let the quiet do the rest.";

export function getReplyTips(triggeredParams = [], deceitScore = 0) {
  const tips = triggeredParams
    .filter((p) => p && p.triggered && PLAYBOOK[p.number])
    .map((p) => ({ number: p.number, name: p.name, tactic: PLAYBOOK[p.number] }));

  // Sort by deceit severity so the strongest signals come first when score is high.
  if (deceitScore >= 45) tips.reverse();

  return { tips, reminder: REMINDER };
}