// Original symbolic readings for all planet/point pairs emitted by astro-chart.
// NorthNode: developmental symbolism, not evidence of past lives.
// Vertex, Pallas, Eros, Juno and Industria have less interpretive consensus.
// These entries are possibilities for reflection, not factual personal claims.
// Array order: conjunction, opposition, trine, square, sextile.
const points = {
  "Sun|NorthNode": [
    "Developing a chosen identity may be a central growth question. You might need to become more visible or accept responsibility for your direction. The node does not establish a predetermined vocation.",
    "This also places the Sun near the South Node. A familiar identity may be easy to maintain even after it becomes restrictive. Consider which role feels safe but no longer allows a new choice.",
    "Personal confidence may support trying an unfamiliar direction. You can bring a recognisable sense of self into change. Familiar strengths should support the experiment rather than dictate its outcome.",
    "A preferred identity may conflict with a direction that asks you to change. You could dismiss an opportunity because it does not match who you have been. Examine the actual choice before defending the old label.",
    "A small decision made in your own name may clarify what development means to you. You can choose a role deliberately rather than inherit it. Visibility need not arrive as a grand turning point."
  ],
  "Moon|NorthNode": [
    "Emotional needs may become a focus of personal development. A new direction can require learning how to ask for care or create security differently. The aspect cannot tell you what happened in childhood.",
    "The Moon is also near the South Node. Familiar emotional habits may be reassuring even when they keep you in an old role. Ask whether the response answers today's situation or mainly restores yesterday's comfort.",
    "Your emotional awareness may help you recognise a workable next direction. You can use a need for security as information rather than a prohibition on change. A comfortable first step may still be a new one.",
    "A developmental choice may unsettle a familiar source of comfort. You might want change and reassurance from the very pattern you are leaving. Arrange actual support instead of requiring the discomfort to disappear first.",
    "Recognising an emotional need may make a new choice more manageable. A dependable routine or conversation can support movement without dismissing attachment. Growth does not require treating familiarity as weakness."
  ],
  "Mercury|NorthNode": [
    "Learning or finding a clear voice may be an important developmental theme. You may need to ask questions that a familiar story discourages. The significance lies in how you think and communicate, not in a promised message from destiny.",
    "Mercury is also near the South Node. A familiar explanation may be intellectually comfortable but limit what you can consider. Check which assumption you keep repeating without new evidence.",
    "Curiosity may help you approach an unfamiliar direction. You can learn a language, method, or perspective without abandoning all existing knowledge. An accurate question can be more useful than a complete plan.",
    "An established way of thinking may conflict with information that would change your direction. You could debate the new possibility instead of testing it. Identify what evidence would actually make the decision clearer.",
    "A course, discussion, or carefully framed question may support a new choice. You can revise an explanation in response to experience. Communication is a practical route to development, not a guarantee of a particular outcome."
  ],
  "Venus|NorthNode": [
    "Relationships, pleasure, and personal values may become central to what you are learning to choose. You might need to recognise a preference you have subordinated to approval. A node contact does not identify a destined partner.",
    "Venus is also near the South Node. Familiar attractions or social roles may be easy to repeat. Ask whether they still fit your values, rather than treating familiarity as proof of compatibility.",
    "Appreciating what you genuinely enjoy may support a new direction. Relationships can provide encouragement without becoming the entire reason for the choice. Let a preference have value even when nobody else shares it.",
    "A relationship or established taste may pull against a direction that is becoming important. You may fear losing approval if your values change. Distinguish a negotiable difference from an arrangement that requires self-abandonment.",
    "Choosing a different social setting or expressing an honest preference may widen your options. You can examine attraction through experience rather than a story of fate. Notice which connections respect the person you are becoming."
  ],
  "Mars|NorthNode": [
    "Initiative and the right to want something may be prominent developmental questions. You might need to act without waiting for universal permission. Purposeful assertion is different from treating every obstacle as a battle.",
    "Mars is also near the South Node. A familiar response of fighting, rushing, or doing everything yourself may feel effective but narrow your choices. Ask which situations no longer need that defence.",
    "Practical initiative may make a new direction easier to explore. You can test a choice through action rather than prolonged debate. A result provides information even when it is not the one you hoped for.",
    "An immediate desire may conflict with a longer-term direction. You might act to relieve frustration rather than move toward the actual objective. Separate the urge from the decision before committing effort.",
    "A concrete first action can make a developmental intention real. Set a boundary, begin training, or complete the neglected task. Choose a step that answers your aim rather than merely proving you can act."
  ],
  "Jupiter|NorthNode": [
    "Beliefs, learning, or the search for meaning may shape your sense of development. You can grow by examining the worldview behind a decision. Confidence in a path does not establish that it is fated or correct.",
    "Jupiter is also near the South Node. A familiar belief system may offer belonging while limiting new questions. Examine what you actually know rather than relying entirely on a teacher's or community's certainty.",
    "Learning beyond your usual environment may support a new direction. You can widen the choice by considering a different framework. Keep the practical details visible alongside the larger meaning.",
    "A conviction about what should happen may interfere with the next realistic choice. You might overpromise or dismiss useful limits as a failure of faith. Development can include revising the belief, not just expanding the plan.",
    "Study or a thoughtful mentor may help you explore an unfamiliar option. Ask questions about the costs as well as the promise. A useful opportunity gives you more informed choices, not a guarantee of fulfilment."
  ],
  "Saturn|NorthNode": [
    "Taking responsibility on chosen terms may be a developmental theme. You might need to build a skill or commit to something that takes time. The contact is not evidence that life must be unusually difficult.",
    "Saturn is also near the South Node. A familiar duty or rule may feel safer than a new possibility. Ask whether you still endorse it or mainly fear the consequences of disappointing someone.",
    "Patience and practical preparation may support a new direction. You can build confidence through a manageable commitment. Responsibility should make the choice possible rather than turn it into an endless qualification test.",
    "An obligation may appear to block development, or a fear of failure may resemble an external limit. Define what the responsibility actually requires. A negotiated change can be different from abandoning duty.",
    "A realistic timetable or a skill learned carefully may support a direction you want to explore. You can establish a workable structure before making a larger commitment. Progress need not depend on punishing yourself."
  ],
  "Uranus|NorthNode": [
    "Questioning an inherited expectation may be part of your developmental story. You can explore a direction that allows more autonomy. Disruption alone is not evidence of progress; consider what the new arrangement makes possible.",
    "Uranus is also near the South Node. Familiar rebellion may be as repetitive as conformity. Ask whether rejecting the expected choice actually serves your present aim or merely repeats an established identity.",
    "An unfamiliar method or community may support a new direction without requiring a complete break. You can let difference inform the choice. Evaluate what works, not only what feels unconventional.",
    "A sudden urge for freedom may conflict with a direction you also value. You might mistake impatience for a necessary life change. Test the restriction you want removed before overturning the whole plan.",
    "A small experiment can reveal an option the familiar path overlooks. You can try a different method while preserving commitments that remain useful. Autonomy becomes concrete through the terms you choose."
  ],
  "Neptune|NorthNode": [
    "Imagination, compassion, or a search for spiritual meaning may become developmental concerns. You can explore them without claiming certainty about a predetermined path. Clear boundaries help distinguish a meaningful practice from an undefined obligation to save others.",
    "Neptune is also near the South Node. A familiar ideal or longing may keep you attached to an elusive promise. Examine present behaviour and practical terms rather than assuming a powerful feeling confirms the direction.",
    "Creative or reflective work may support a new choice. You can allow a symbolic meaning to inform life without treating it as factual instruction. Keep room for your ordinary needs as well as the ideal.",
    "A hoped-for future may be difficult to distinguish from the actual opportunity. You might defer a decision because no option matches the imagined calling. Clarify what can be done now and what remains an aspiration.",
    "A bounded creative or caring activity may help you explore what feels meaningful. Choose something with a practical form and a clear finish. The experience can inform the next decision without needing to reveal a destiny."
  ],
  "Pluto|NorthNode": [
    "Agency, trust, or the willingness to revise an entrenched attachment may become developmental questions. You can examine what a choice is costing you. The node does not imply that a crisis is necessary or predetermined.",
    "Pluto is also near the South Node. A familiar control strategy may offer safety while keeping an old power arrangement intact. Consider which present choices remain available without demanding certainty about everyone else's motives.",
    "A willingness to examine uncomfortable facts may support a new direction. You can revise a commitment after recognising what no longer fits. Honest change does not require treating your previous choices as a failure.",
    "A need to secure the outcome may obstruct a developmental choice that involves uncertainty. You might hold tightly to a role because losing it seems to threaten belonging. Identify the concrete need before defending the entire arrangement.",
    "A focused inquiry or a clearer boundary may change an old pattern of dependence. You can choose a practical shift without a dramatic rupture. Notice whether the change gives you more agency, not just more control."
  ],
  "Sun|Vertex": [
    "An encounter may become a useful mirror for identity: someone notices or challenges a side of you that was not visible before. Vertex symbolism does not establish that the meeting was destined or that the person's judgement is true.",
    "Another person's presence may make you question the image you usually present. Consider which part of yourself the encounter highlights. A memorable impression is not a requirement to reshape your life around them.",
    "An encounter may affirm a direction you are already considering. You can appreciate the encouragement without treating it as an external verdict on your purpose. Your subsequent choices remain yours.",
    "A meeting may unsettle your sense of who you ought to be. You might feel judged or compelled to prove yourself. Examine what was actually said before making the encounter an identity crisis.",
    "A conversation may offer a new way to describe yourself or your aims. You can test that description in ordinary life. The Vertex is an interpretive point, not proof that the suggestion has special authority."
  ],
  "Moon|Vertex": [
    "An encounter may feel immediately familiar or emotionally significant. That response can reveal what reassures or unsettles you. It cannot establish a previous-life bond, mutual feeling, or the other person's reliability.",
    "A meeting may bring an emotional need into view through someone whose response differs from yours. Notice the feeling without assuming its intensity describes the whole relationship. Ask what support you actually want.",
    "A person or setting may make emotional expression feel unusually comfortable. You can value the ease while still learning who the person is. Familiarity is not a substitute for time and evidence.",
    "An encounter may activate a strong mood or memory that complicates your judgement. Separate the present interaction from the associations it evokes. The symbolic point cannot tell you which interpretation is correct.",
    "A conversation may help you recognise a need that was difficult to name. Let the insight inform a practical request. Emotional significance does not obligate either person to continue the connection."
  ],
  "Mercury|Vertex": [
    "A conversation may have lasting significance because it introduces a question or explanation you had not considered. Evaluate the idea on its merits. A striking meeting does not make the speaker an infallible guide.",
    "An encounter may present an account that challenges your usual reasoning. You can compare the claims without needing the disagreement to mean something fated. New evidence matters more than the speaker's impact.",
    "A discussion may help you articulate a thought you were already developing. The value lies in the clearer language or information it supplies. Keep authorship of your conclusion rather than handing it to the encounter.",
    "A memorable exchange may disturb an established explanation. You might replay it looking for hidden significance. Identify the answerable question and leave the rest uncertain rather than building a whole story from one conversation.",
    "A meeting may offer a useful contact, question, or source of learning. Follow up if the information is relevant. The opportunity can be ordinary and still valuable without a claim of destiny."
  ],
  "Venus|Vertex": [
    "An attraction may feel unusually significant or reveal a preference you had not acknowledged. Enjoy the information it gives about your values. It is not proof of a soulmate or of mutual commitment.",
    "A person may embody something you admire while also exposing a difference in values. Examine both parts of the response. The strength of attraction does not settle whether a relationship would be fair or compatible.",
    "An encounter may feel socially or aesthetically pleasing, allowing affection to emerge easily. Compatibility still needs time and practical knowledge. A symbolic contact cannot establish what the other person wants.",
    "An attraction may unsettle existing preferences or commitments. You could assign the feeling more authority because the meeting seems exceptional. Judge the actual choices by honesty, consent, and consequences rather than the dramatic impression.",
    "A social or creative encounter may introduce a pleasure or connection worth exploring. You can follow curiosity without promising a larger story. Let behaviour determine whether the connection deserves more investment."
  ],
  "Mars|Vertex": [
    "An encounter may prompt immediate action, attraction, or confrontation. Notice which desire it makes visible. Urgency does not establish that you must act, and another person's consent remains independent of your sense of significance.",
    "Someone's initiative may draw out your own wish to act or resist. The encounter can clarify a boundary. Decide the response by the practical situation rather than treating a challenge as something you are destined to accept.",
    "A meeting may make a practical intention easier to pursue. Shared activity can reveal useful energy or initiative. The experience does not require turning the other person into a permanent catalyst in your life.",
    "An encounter may evoke more urgency or irritation than its immediate circumstances explain. Pause to identify the actual trigger. Strong activation is not proof that conflict or attraction should be pursued.",
    "A new contact may offer a practical route for an idea you want to act on. Assess the task and the person separately. A useful opportunity does not require a story of a life-changing encounter."
  ],
  "Jupiter|Vertex": [
    "A teacher, traveller, or expansive conversation may become symbolically important to your worldview. Ask what you actually learn from it. Inspiration cannot establish that a guide's beliefs or promises are reliable.",
    "An encounter may challenge your assumptions about what is possible or meaningful. You can consider the perspective without giving it automatic authority. A different worldview is information, not a directive.",
    "A meeting may encourage study or a broader perspective. You can follow the interest through ordinary learning. The Vertex does not guarantee that the contact will provide success or a special path.",
    "A compelling person may encourage a larger promise than you can justify. Check evidence, costs, and expectations before investing. The feeling that a meeting matters does not remove the possibility of overreach.",
    "A conversation or introduction may widen your options. Investigate the opportunity in practical terms. A useful connection can remain a limited exchange without becoming the answer to your whole future."
  ],
  "Saturn|Vertex": [
    "An encounter may bring commitment, limitation, or responsibility into focus. You might feel the need to prove reliability. A sense of gravity does not establish an obligation; decide what you can genuinely agree to.",
    "A person may seem to hold judgement or authority over your next choice. Examine their actual role. A memorable encounter is not a requirement to seek their approval or accept their restrictions.",
    "A meeting may help you clarify a practical commitment or learn from experience. You can appreciate the guidance without treating it as a permanent rule. Responsibility remains something to negotiate.",
    "An encounter may activate caution or fear of being inadequate. Identify the actual expectation before trying to satisfy it. The Vertex does not imply that a difficult meeting was arranged to test you.",
    "A contact may provide useful structure through advice, training, or a realistic agreement. Evaluate whether the terms support your aim. Seriousness alone does not establish that the arrangement deserves your commitment."
  ],
  "Uranus|Vertex": [
    "A surprising encounter may challenge a familiar role or idea. You can explore the alternative it makes visible. Suddenness is not evidence of destiny, and change remains a choice to evaluate.",
    "Someone's unpredictability may expose a wish for freedom you have not expressed. Notice the wish without assigning the person responsibility for resolving it. An unusual connection still needs clear terms.",
    "An unconventional meeting may make a different approach feel possible. You can try the idea without overturning an existing commitment. Originality and practical usefulness should be assessed separately.",
    "A sudden contact may provoke an urge to abandon a familiar arrangement. Allow time to distinguish an actual restriction from the excitement of novelty. The aspect cannot determine whether a break is wise.",
    "An unexpected introduction may offer a new tool, group, or viewpoint. Explore it on a scale that preserves your options. A surprise can be valuable without needing to become a turning point."
  ],
  "Neptune|Vertex": [
    "A meeting may seem charged with idealised or spiritual significance. Keep the atmosphere distinguishable from what you know about the person. A feeling of recognition cannot verify a bond, motive, or promise.",
    "An encounter may highlight a longing for complete understanding or rescue. Ask which need the image represents. The other person should be evaluated by behaviour, not by how neatly they fit the longing.",
    "A person or setting may encourage imagination or compassion. You can appreciate the inspiration while leaving its larger significance uncertain. Clear boundaries make the encounter easier to assess.",
    "A powerful impression may obscure missing information. You might assume a meeting has meaning that the other person does not share. Ask directly about intentions before investing in the imagined story.",
    "A creative or reflective encounter may give a useful form to an intuition. Test the resulting idea in ordinary life. Inspiration is not the same as verified knowledge about why the meeting occurred."
  ],
  "Pluto|Vertex": [
    "An encounter may make power, trust, or an intense attachment noticeable. Examine what it reveals about your choices. A consuming impression is not proof of a destined bond or a reason to surrender boundaries.",
    "Someone's influence may expose a concern about agency or dependence. Assess what power they actually hold. The meeting does not require either submission or a struggle to control the outcome.",
    "An encounter may encourage serious reflection on an attachment or private motive. You can use the question without giving the person unrestricted access. Insight and obligation are different things.",
    "A meeting may feel threatening or magnetic enough to narrow your judgement. Return to observable facts, consent, and your available choices. Symbolic significance does not make pressure acceptable.",
    "A contact may prompt a useful question about trust or control. Explore the question carefully rather than making the person its final answer. A clearer boundary may be the most valuable result."
  ],
  "Sun|Pallas": [
    "Seeing patterns or developing a strategy may be part of how you define yourself. You can enjoy being the person who understands the design. Do not let identification with cleverness make an incomplete pattern unquestionable.",
    "You may admire a strategist while feeling that their plan overlooks your personal priorities. Distinguish the appeal of the solution from its fit with your identity. A well-designed approach is not automatically your approach.",
    "A sense of identity may support creative problem-solving. You can bring a recognisable personal judgement to a design or strategy. Leave room to revise the pattern when new facts appear.",
    "An elegant strategy may conflict with what you actually want. You might defend the plan because changing it feels like losing competence. Judge the method by whether it serves your aim.",
    "A practical design problem may help you express a strength you have not named. Try the solution and inspect its effect. Pattern recognition becomes useful through testing, not self-description alone."
  ],
  "Moon|Pallas": [
    "You may organise emotional experience by noticing recurring patterns. This can make a feeling easier to describe, but analysis can also become distance. Ask what care the pattern requires, not only why it exists.",
    "A rational strategy may not address the reassurance you need. You could recognise a pattern in someone else's behaviour while struggling to name your own feeling. Both observation and emotional need deserve a place in the decision.",
    "Emotional awareness may help you notice what makes an arrangement work for people. You can design around actual needs. Check the pattern with those involved instead of assuming your impression is complete.",
    "Trying to solve an emotion can make it harder to experience honestly. You might treat a recurring need as a design flaw. Give the feeling language before deciding what arrangement should change.",
    "A small adjustment based on an observed emotional pattern may improve daily comfort. Identify what repeatedly helps or unsettles you. A workable routine need not explain your whole inner life."
  ],
  "Mercury|Pallas": [
    "Thinking may be drawn toward structure, analogy, and the relationship between details. You can enjoy explaining how a system fits together. A convincing pattern needs checking against exceptions, not just a tidy description.",
    "Your verbal account may conflict with a larger pattern you or someone else perceives. Compare the actual details before choosing the elegant explanation. Neither an isolated fact nor a theory should erase the other.",
    "You may find it comfortable to translate a complex pattern into usable language. Strategy can become a clear sequence of steps. Ask whether the audience can follow the reasoning, not only admire the result.",
    "A theory may become more persuasive to you than the details that contradict it. You could argue for consistency rather than accuracy. Identify which observation would require the pattern to change.",
    "Mapping a problem or comparing examples may help clarify an idea. You can use pattern recognition to formulate a better question. Test the proposed connection before presenting it as a conclusion."
  ],
  "Venus|Pallas": [
    "Taste may be connected to proportion, design, or recognising how separate elements fit together. You can enjoy a coherent visual or social arrangement. Beauty should not conceal whether the arrangement is fair to the people inside it.",
    "An elegant plan may conflict with a personal preference or a relationship's needs. You might value the design while disliking the experience it creates. Let the actual pleasure and fairness influence the solution.",
    "Aesthetic judgement may support practical design or tactful problem-solving. You can notice a pleasing arrangement that also works. Check whose preferences were assumed in making it.",
    "Keeping a relationship orderly may interfere with expressing what you actually like. You could manage the atmosphere rather than address a difference. An attractive solution still needs both people's agreement.",
    "A design project or thoughtful negotiation may let you combine taste with strategy. Choose a concrete problem to work on. The quality of the result matters more than making the arrangement look harmonious."
  ],
  "Mars|Pallas": [
    "Action may be shaped by a tactical eye for where effort will matter. You can prefer a plan to indiscriminate force. When winning becomes the main objective, revisit what the strategy was originally meant to achieve.",
    "Immediate action may conflict with a plan that requires timing or restraint. You could experience a strategist as obstructive. Clarify whether the delay protects the result or merely avoids a necessary decision.",
    "You may connect a practical plan with the initiative to carry it out. A defined objective can keep effort focused. Leave room to revise tactics when the situation changes.",
    "Impatience can undermine a sound plan, while overplanning can inhibit action. Identify the smallest decision that can be made with current information. The next step need not settle every possibility.",
    "A tactical adjustment may make a difficult task more manageable. You can direct effort where it has the most useful effect. Evaluate the method by the objective achieved, not the cleverness of the manoeuvre."
  ],
  "Jupiter|Pallas": [
    "A strategy may be guided by a broad belief about how a system should work. You can see possibilities across several domains. Keep local evidence visible so that a large vision does not erase important exceptions.",
    "A broad principle may conflict with the practical pattern in front of you. You might defend the ideal or the method too absolutely. Ask which part of the proposal would actually change the result.",
    "A wider perspective may help you recognise how separate problems connect. You can design a solution with room for development. The broader view remains credible when it includes the costs and details.",
    "An ambitious plan may look coherent while depending on assumptions you have not checked. You could scale the design before testing its function. Begin with a case small enough to reveal the weaknesses.",
    "Learning from another field may offer a useful strategic model. You can adapt it rather than import it wholesale. Compare its assumptions with the actual conditions of the problem."
  ],
  "Saturn|Pallas": [
    "You may take systematic design seriously and prefer a strategy that can withstand practical limits. Careful planning can be satisfying. A dependable method still needs revision when the circumstances it was built for change.",
    "A creative solution may meet rules that make it difficult to implement. You could identify with either the restriction or the reform. Clarify which function the rule protects before deciding how to alter it.",
    "Patient organisation may support a strategy with durable results. You can work with constraints rather than simply resent them. Check that the structure still serves the problem instead of becoming an end in itself.",
    "Fear of failure may make a plan increasingly elaborate and harder to execute. You could demand certainty that no design can offer. Define an acceptable trial and a way to measure it.",
    "A checklist, model, or carefully scoped experiment may make a strategic idea usable. You can improve the method through repeated observation. Precision should help the work finish rather than perpetually delay it."
  ],
  "Uranus|Pallas": [
    "Pattern-seeing may be attracted to unusual systems or a sudden alternative explanation. You can question a standard design. Novelty does not establish accuracy; show what the revised pattern explains better.",
    "A disruptive idea may challenge a strategy you had considered complete. You might defend the system or reject it too quickly. Test the actual exception before deciding which account should change.",
    "You may find it comfortable to redesign a method around a new insight. Experimentation can support practical strategy. Make the reasoning accessible to people who must use the result.",
    "Rapid new ideas may interrupt the coherence a plan requires. You could change the method before discovering whether the previous version worked. Establish a testing interval rather than redesigning at every surge of excitement.",
    "An unfamiliar tool or model may help you see a problem differently. You can trial the alternative without discarding useful structure. Compare the result rather than defending innovation as a principle."
  ],
  "Neptune|Pallas": [
    "Imagery and associations may influence how you recognise patterns. This can support art or symbolic thinking. A felt connection is not established causation; keep creative meaning separate from factual explanation.",
    "A clear strategy may conflict with a compelling but indistinct impression. You could alternate between overexplaining and relying on intuition alone. Ask which details can be checked and which belong to interpretation.",
    "Imagination may help you design an expressive or sensitive solution. You can notice an atmosphere that a purely mechanical plan misses. Check with the people involved before claiming that the design meets their needs.",
    "An attractive pattern may gather unrelated details into a story that feels certain. You might overlook information that does not fit. Test the connection and allow a symbolic reading to remain symbolic.",
    "A sketch, metaphor, or prototype may make an intuitive pattern discussable. You can use feedback to distinguish shared meaning from private association. The form gives the idea a useful limit."
  ],
  "Pluto|Pallas": [
    "Strategy may focus on hidden leverage, motives, or the structure beneath appearances. You can be drawn to intensive investigation. Seeing a possible pattern of power does not establish every person's intention within it.",
    "A competing strategy may feel like a challenge to your influence. You could read disagreement as manipulation. Examine the actual terms and evidence before treating the exchange as a struggle for control.",
    "You may sustain attention through a complex strategic problem. Research can help reveal a systemic weakness. A strong explanation should show its evidence rather than depend on the force of your conviction.",
    "Suspicion can make a strategy increasingly defensive or controlling. You might organise around a threat that remains unverified. Identify what evidence would justify the response and what action is proportionate.",
    "A targeted inquiry may expose a weak point in an arrangement. You can use the finding to make a limited, accountable change. Strategic depth need not become management of every possible outcome."
  ],
  "Sun|Eros": [
    "Desire or creative vitality may feel closely connected to self-expression. You can discover preferences through what captures your attention. Attraction is not a complete identity, and another person's response does not determine your worth.",
    "A compelling desire may challenge the image you maintain of yourself. You might see a freer or more expressive quality in someone else. Consider whether that quality can be acknowledged without turning the person into its sole source.",
    "Creative or erotic interest may feel compatible with your sense of self. You can enjoy attraction without immediately defending or explaining it. Actual expression still requires context and mutual consent.",
    "Desire may conflict with the role you believe you should occupy. You could suppress the preference or pursue it as a protest. Name it honestly before deciding what action, if any, fits your values.",
    "A creative interest may help you express a more engaged side of yourself. You can explore the attraction through a bounded activity. Enjoyment does not require making it the defining story of your life."
  ],
  "Moon|Eros": [
    "Attraction may be closely linked to comfort, familiarity, or emotional responsiveness. You might want desire to feel personally reassuring. Chemistry cannot by itself establish that the other person offers dependable care.",
    "What excites you may differ from what makes you feel secure. You can want intensity and reassurance from the same encounter. Recognise both needs before asking a single feeling to settle the choice.",
    "Pleasure and emotional comfort may reinforce one another. You can enjoy an intimate or creative experience without feeling that it must threaten security. Ask about the other person's rhythm rather than assuming it matches yours.",
    "A strong attraction may unsettle emotional safety or make reassurance more urgent. You could interpret intensity as a promise of care. Separate the desired experience from the dependable support you actually need.",
    "A creative or affectionate exchange may give an emotion a pleasurable form. You can express interest while still naming your boundaries. The experience should allow your mood to change without penalty."
  ],
  "Mercury|Eros": [
    "Curiosity, words, or intellectual contact may be part of attraction. You can enjoy an idea that feels alive and engaging. A stimulating conversation does not establish compatibility outside the conversation.",
    "An explanation may not contain the desire you are experiencing. You could debate a feeling instead of acknowledging it, or be attracted to an opposing mind. Keep interest separate from agreement.",
    "Language may help you communicate an attraction or creative interest clearly. You can discuss preferences without losing spontaneity. Listening is necessary when the other person's meaning differs from your interpretation.",
    "A compelling thought may intensify desire beyond what the actual exchange supports. You could read a message as more suggestive than intended. Ask directly rather than letting an imagined conversation determine the conclusion.",
    "Writing, talking, or exploring a shared interest may make desire easier to express. Use words to clarify preferences and consent. The conversation does not need an exceptional meaning to be enjoyable."
  ],
  "Venus|Eros": [
    "Affection and erotic or creative pleasure may be closely linked. You can want attraction to express what you genuinely value. Enjoying someone is still different from knowing that a relationship would be mutual and sustainable.",
    "What excites you may not match your preferred form of affection. You could value harmony while being drawn to a more intense dynamic. Discuss the actual preferences rather than judging one of them as inherently wrong.",
    "Warmth and desire may feel compatible. You can enjoy expressing interest through beauty, touch, or creative exchange. No aspect guarantees mutual attraction; the other person's preferences remain independent.",
    "Attraction may complicate a value or relationship agreement. You might confuse the strength of desire with permission to act. Let honesty and consent determine the choice, not the intensity of the feeling.",
    "A shared pleasure may help affection become more expressive. You can explore a preference in a considerate way. Check the response rather than assuming that the enjoyable atmosphere settles what both people want."
  ],
  "Mars|Eros": [
    "Desire may quickly prompt pursuit or creative action. You can feel energised by what attracts you. Urgency does not remove the need to ask, and initiative is not a claim on another person's response.",
    "A wish to pursue may meet a preference for a different pace or form of desire. Frustration can make the encounter competitive. Clarify what is wanted before treating resistance as a challenge to overcome.",
    "Action may give attraction a direct, confident expression. Physical or creative activity can feel satisfying. Confidence remains compatible with checking consent and accepting a different response.",
    "Frustrated desire may turn into pressure or irritation. You might act before understanding whether the pursuit serves you. Pause to distinguish excitement from entitlement and choose an action that respects all involved.",
    "A practical initiative may give a creative or intimate preference a clear form. You can suggest rather than assume. An invitation leaves the other person genuinely free to decline."
  ],
  "Jupiter|Eros": [
    "Desire may expand through learning, novelty, or a sense that an experience could mean more. You can enjoy exploration. Keep the promise of the experience proportionate to what you actually know about it.",
    "A desire may compete with a belief about what is appropriate or fulfilling. You could swing between indulgence and moralising. Ask which value the belief protects before using it to condemn a preference.",
    "Exploration may make creative or erotic interests feel less confined. You can approach pleasure with curiosity and goodwill. Openness still needs practical limits and mutual agreement.",
    "Excitement may encourage more pursuit, spending, or promise than the experience can support. You could expect pleasure to answer a larger need for meaning. Separate the enjoyable possibility from the future you attach to it.",
    "A new perspective may help you understand or express a preference without shame. You can explore carefully rather than make a sweeping commitment. Curiosity is useful when it includes respect for limits."
  ],
  "Saturn|Eros": [
    "Desire may be approached cautiously or linked to responsibility and self-control. You can prefer an experience that feels dependable. A boundary should protect consent and wellbeing, not make ordinary pleasure feel undeserved.",
    "Attraction may meet an expectation of rejection or a rule about what you should want. You might see restraint in another person while struggling with your own. Discuss the actual limit rather than guessing its meaning.",
    "Commitment and pleasure may feel compatible when terms are clear. You can appreciate desire that remains considerate over time. Reliability does not require eliminating play or uncertainty.",
    "An inner prohibition may make a preference difficult to acknowledge. You could alternate between inhibition and resentful pursuit. Identify the specific concern, such as trust or safety, instead of condemning the desire as a whole.",
    "A clear agreement or patient creative practice may make pleasure easier to explore. You can choose a pace that feels safe. Limits are more useful when they can be discussed rather than silently enforced."
  ],
  "Uranus|Eros": [
    "Desire may be stimulated by novelty, independence, or an unexpected connection. You can prefer room for experimentation. Excitement about difference does not establish that a person or arrangement is compatible.",
    "A wish for attraction may coexist with resistance to its expectations. Distance can make an experience seem more appealing than availability does. Clarify what freedom means before asking uncertainty to supply the excitement.",
    "You may enjoy unusual creative or intimate preferences without finding difference threatening. Experimentation can be consensual and considerate. An unconventional arrangement still needs clear expectations.",
    "Routine may trigger restlessness even when the experience remains pleasurable. You could change course to avoid feeling constrained. Discuss the specific preference before making abruptness the only source of stimulation.",
    "A modest experiment may renew a creative or intimate interest. You can suggest something different while keeping consent explicit. Novelty works better as a choice than as a demand to keep proving freedom."
  ],
  "Neptune|Eros": [
    "Desire may be strongly coloured by fantasy, imagery, or an ideal of intimacy. Imagination can enrich the experience. Keep the imagined person distinguishable from the one whose actual wishes and behaviour you can know.",
    "Longing may attach itself to an elusive experience or unavailable person. You could value the fantasy more than the practical encounter. Ask what need the image answers before investing in its literal fulfilment.",
    "Imagination may make attraction or creative pleasure subtle and evocative. You can enjoy an image without requiring it to describe reality. Clear consent allows the fantasy to remain a shared choice rather than an assumption.",
    "A powerful fantasy may obscure a mismatch in availability or intention. You might interpret ambiguity as invitation. Confirm what is actually offered before treating desire as evidence of a special bond.",
    "Art, music, or a shared imaginative experience may help express a preference. You can give the fantasy a bounded form. The experience does not need to promise perfect understanding or permanent fulfilment."
  ],
  "Pluto|Eros": [
    "Desire may feel intense enough to raise questions about trust and agency. You can want depth beyond a casual impression. Intensity is not permission to test, possess, or demand access to another person.",
    "An attraction may make dependence or control especially noticeable. You could feel drawn toward what also unsettles you. Judge the encounter by consent and actual power, not by the strength of fascination.",
    "You may be willing to acknowledge complex desires without keeping them superficial. Candour can support an intimate or creative experience. Privacy and the right to refuse remain part of that honesty.",
    "A consuming attraction may narrow attention and make uncertainty hard to tolerate. You could seek reassurance through pressure or repeated checking. Return to the actual agreement; desire does not make someone responsible for resolving every fear.",
    "A candid discussion about a strong preference may make it easier to choose responsibly. You can explore depth without giving up boundaries. The useful result is greater clarity, not maximum emotional intensity."
  ],
  "Sun|Juno": [
    "Commitment may be closely linked to identity or the kind of life you want to represent. You can take a partnership role seriously. A chosen bond should allow you to be a person, not only a spouse or reliable counterpart.",
    "A partnership expectation may challenge your independent sense of purpose. You might admire a committed person while resisting the role they offer. Discuss which aims belong to each person and which are genuinely shared.",
    "You may find personal expression compatible with a mutual commitment. A partnership can support a clear sense of self. Check that the agreement remains open to both people's development.",
    "A commitment role may conflict with who you want to become. You could perform loyalty while feeling privately constrained. Identify the expectation that needs renegotiation rather than making either independence or partnership the enemy.",
    "A shared decision may help define commitment in terms that fit your identity. You can choose a responsibility without making it your whole self. The value lies in the agreement, not in appearing perfectly devoted."
  ],
  "Moon|Juno": [
    "Commitment may mean emotional dependability more than formal status. You can want reassurance that care will remain available. Spell out what that care looks like rather than assuming a promise settles the daily need.",
    "A partnership agreement may not match your emotional rhythm. You could feel bound to remain composed when you need support. Ask whether the terms allow vulnerability, not only endurance.",
    "Emotional care may fit naturally within a committed relationship. You can value routines that make availability credible. Recheck the need when circumstances change rather than relying only on an established role.",
    "A wish for reassurance may conflict with what a commitment actually requires or provides. You might treat a formal promise as a substitute for care. Evaluate the lived arrangement, including how safely needs can be expressed.",
    "A small dependable ritual may help a commitment feel emotionally real. You can agree on check-ins or practical support. The promise is useful when both people recognise its everyday meaning."
  ],
  "Mercury|Juno": [
    "A commitment may be defined through discussion, explicit terms, or a need for intellectual companionship. You can want the agreement understood precisely. Conversation should leave room for a changed view, not merely establish a permanent contract.",
    "What a promise means may differ between you and another person. You could hear the same words and infer different duties. Clarify examples rather than assuming that verbal agreement equals shared understanding.",
    "You may find it comfortable to discuss responsibilities within a commitment. Clear language can help differences remain manageable. Confirm that agreement reflects actual consent rather than a persuasive explanation.",
    "A partnership rule may conflict with your reasoning or the way you communicate. Debate can become a way to avoid a practical renegotiation. State what needs changing and what would count as a fair result.",
    "A focused conversation may improve the terms of a commitment. You can revise a responsibility after comparing assumptions. Specific wording is helpful when it makes the arrangement easier to live, not merely harder to question."
  ],
  "Venus|Juno": [
    "Affection and the idea of commitment may be closely linked. You can want a promise to express appreciation and shared values. A formal bond is not proof of reciprocity; daily pleasure and fairness still matter.",
    "What you enjoy may differ from what you believe a committed relationship requires. You could equate loyalty with giving up preferences. Discuss which differences can be accommodated rather than treating affection as permanent agreement.",
    "You may appreciate a commitment that allows warmth and consideration. Shared values can make the arrangement pleasant. Leave space for preferences to change without turning the difference into disloyalty.",
    "A relationship agreement may conflict with personal values or the kind of affection you want. You might maintain harmony while dissatisfaction grows. Name the actual mismatch rather than relying on the promise to resolve it.",
    "A shared pleasure or fair practical agreement may strengthen the lived meaning of a commitment. You can express appreciation without concealing a need. The bond is more convincing when both people enjoy its actual terms."
  ],
  "Mars|Juno": [
    "Commitment may involve shared action, strong loyalty, or the right to assert a preference. You can want a partner who participates decisively. A promise does not grant either person authority over the other's will.",
    "A personal desire may clash with what a partner expects from commitment. You could feel blocked or compete for control. Discuss the specific decision rather than treating disagreement as a failure of loyalty.",
    "Practical initiative may support a shared commitment. You can work together without needing every choice to be identical. A clear division of agency prevents cooperation from becoming command.",
    "An obligation may frustrate an immediate desire, making the relationship seem obstructive. You might act first and explain later. Renegotiate the actual expectation before turning a shared promise into a contest.",
    "A joint task can make a commitment concrete. You can also practise stating an individual preference within the bond. Shared action should preserve both people's right to choose."
  ],
  "Jupiter|Juno": [
    "Commitment may be linked to shared beliefs, learning, or an ideal of a generous life together. You can want the bond to widen possibility. Agreement about a worldview does not settle practical expectations automatically.",
    "A broad belief about relationships may clash with the terms a particular person wants. You might defend the ideal rather than hear the request. Compare the lived arrangement with the principle it supposedly expresses.",
    "Goodwill and a shared perspective may support commitment. You can encourage one another's development without demanding identical ambitions. Fairness includes the person whose growth follows a different direction.",
    "Expectations of commitment may become larger than either person can fulfil. You could promise expansion while overlooking time or resources. Set realistic terms before interpreting a limit as lack of faith in the bond.",
    "Learning or a thoughtful discussion may broaden how you define partnership. You can revise an inherited expectation into a fairer agreement. Keep the practical obligations visible alongside the ideal."
  ],
  "Saturn|Juno": [
    "A promise may carry considerable seriousness and a preference for demonstrated reliability. You can be willing to maintain a bond through difficulty. Responsibility should be mutual; hardship is not evidence that a commitment is meaningful.",
    "Commitment may evoke either dependence on a reliable person or resistance to obligation. You could interpret a limit as rejection. Clarify what is actually promised before assuming that the bond requires sacrifice or withdrawal.",
    "You may value a partnership that becomes dependable through ordinary acts. Structure can support affection rather than replace it. An established agreement still needs revision when capacities change.",
    "A promise may feel binding beyond what is fair or sustainable. You might fear that asking for change makes you unreliable. Examine consent and reciprocity, not only the duration of the commitment.",
    "A realistic agreement about duties may make commitment more secure. You can define what each person can maintain. A smaller promise kept is more useful than unlimited obligation accepted under pressure."
  ],
  "Uranus|Juno": [
    "Commitment may need an unconventional form or explicit room for independence. You can question inherited assumptions about couples. A flexible bond still needs terms others can rely on.",
    "A promise may feel at odds with your need for autonomy. You could encounter the conflict through a partner's unpredictability. Define the space and contact each person wants rather than letting uncertainty manage the relationship.",
    "You may accommodate difference within a commitment without needing a conventional arrangement. Flexibility can be chosen together. Independence does not remove responsibility for decisions that affect the other person.",
    "An expectation of permanence may provoke restlessness or a wish to escape. You might break a rule before asking to change it. Renegotiate the specific restriction rather than assuming every commitment is confining.",
    "A trial arrangement may help you discover a form of commitment that allows more autonomy. Agree on how it will be reviewed. Experimentation is fairer when neither person has to guess the promise."
  ],
  "Neptune|Juno": [
    "Commitment may carry an ideal of spiritual closeness or unconditional devotion. You can want the bond to mean more than a contract. Clear boundaries help prevent devotion from becoming an undefined duty to rescue.",
    "A dream of partnership may differ from the agreement actually available. You could rely on implication or hope. Ask what the other person is explicitly willing to commit to.",
    "Compassion and imagination may enrich a committed bond. You can accept imperfection while remaining realistic about responsibilities. Empathy is not a substitute for clarity about what each person can offer.",
    "An ideal of devotion may make unequal terms difficult to acknowledge. You might explain away missing care because the promise feels sacred. Compare the claim with repeated behaviour and your actual consent.",
    "A clear, bounded act of care may give a commitment's ideal practical meaning. You can offer tenderness without promising unlimited availability. The bond needs terms as well as feeling."
  ],
  "Pluto|Juno": [
    "Commitment may bring trust, exclusivity, and power into focus. You can take a promise deeply seriously. A bond must still allow privacy and refusal; total control is not proof of loyalty.",
    "A committed relationship may expose a fear of dependence or losing influence. You could alternate between wanting complete assurance and resisting obligation. Assess the actual balance of choice within the agreement.",
    "You may be willing to discuss difficult issues within a commitment rather than preserve a superficial peace. Candour can support trust. Each person must remain free to set limits on disclosure.",
    "A promise may become a way to secure control or prevent loss. Testing loyalty can make the bond less safe. Look for mutual freedom to disagree rather than treating intensity as evidence of devotion.",
    "A practical discussion about trust or shared resources may clarify a commitment. You can change a power imbalance through specific terms. Accountability matters more than a dramatic promise of permanent transformation."
  ],
  "Sun|Industria": [
    "Using Industria as a tentative symbol of work, productivity may feel connected to identity. You can want to be known for what you make. There is no well-established basis for treating this asteroid as a measure of talent or worth.",
    "A productive role may feel at odds with the person you want to be. Consider whether the work represents your priorities or mainly earns approval. This is a symbolic question, not an asteroid-based verdict on vocation.",
    "Craft or useful work may offer a comfortable form of self-expression. You can appreciate the activity without making output your only identity. Rest remains legitimate when nothing measurable is produced.",
    "A demand to be productive may conflict with personal purpose. You could defend a task because abandoning it feels like failure. Ask what the work is for before giving it more of yourself.",
    "A manageable practical project may help you explore a preferred role. You can judge the activity through experience. Industria's interpretation is tentative, so the actual satisfaction matters more than the chart label."
  ],
  "Moon|Industria": [
    "Practical usefulness may become associated with emotional security. You might feel settled while caring through tasks. Notice whether activity supports wellbeing or mainly postpones acknowledging a need for rest.",
    "A work rhythm may differ from what makes you emotionally comfortable. You could feel useful yet uncared for. Discuss the practical support you need rather than expecting productivity to bring reassurance automatically.",
    "Routine work may provide a reassuring emotional rhythm. You can value a craft or household task that genuinely settles you. Being competent does not mean you have no need for care.",
    "A productivity expectation may override your mood or need for recovery. You could judge tiredness as inadequacy. Assess actual capacity before making emotional comfort conditional on finishing everything.",
    "A small change in working routine may improve emotional comfort. You can choose a task that gives structure without consuming the whole day. A need for care does not require a productive justification."
  ],
  "Mercury|Industria": [
    "Thinking may become absorbed in method, craft, or making a task efficient. You can enjoy explaining how work is done. A useful system should reduce confusion, not turn every moment into a productivity calculation.",
    "Your understanding of a task may differ from the method expected of you. You could discuss the process endlessly while practical work waits. Identify which instruction genuinely needs clarification.",
    "Learning a method may fit comfortably with doing useful work. You can organise steps clearly. Leave room to question whether the process still serves the actual task.",
    "A mental rule about efficiency may make work harder rather than easier. You could overanalyse a simple task or rush the explanation. Test which method produces a clear result with reasonable effort.",
    "A checklist or concise instruction may improve a practical task. You can learn through doing and revise the explanation afterward. The best method is one the actual worker can use."
  ],
  "Venus|Industria": [
    "Pleasure may be found in craft, design, or work that makes something appealing. You can value the quality of an ordinary object. Enjoyment does not require proving that every interest should become productive.",
    "A work expectation may conflict with your taste or the pleasure you want from an activity. You could turn a hobby into a duty. Ask which parts you want to keep for enjoyment alone.",
    "Taste may support patient craft or making something useful and pleasing. You can appreciate the process as well as the result. Aesthetic quality need not be measured only by recognition or sale.",
    "Productivity may compete with enjoyment or relationship time. You might polish a result past the point of satisfaction. Define completion so that the activity does not consume the pleasure it was meant to provide.",
    "A small design improvement may make everyday work more enjoyable. You can choose tools or surroundings that suit your preferences. Pleasure can matter without needing to increase output."
  ],
  "Mars|Industria": [
    "Energy may be invested directly in practical work or craft. You can prefer to make progress through action. Define the finish so that effort does not become an endless test of strength.",
    "A demand for output may conflict with how you want to use your energy. You could resist the task or push beyond capacity. Clarify the actual priority before treating work as an opponent.",
    "Practical activity may give energy a straightforward outlet. You can work toward a visible result. A sustainable pace includes recovery rather than relying entirely on momentum.",
    "Frustration with a task may encourage force where a revised method would help. You could keep pushing because stopping feels inefficient. Check whether the problem needs energy, information, or a different tool.",
    "A specific task may help you direct restless energy usefully. You can make progress by choosing a manageable step. Completion is more useful than merely demonstrating how hard you can work."
  ],
  "Jupiter|Industria": [
    "Work may be connected to a larger ambition or belief about contributing something useful. You can want room to develop a craft. Keep the scale of the project proportional to the resources it actually has.",
    "A broad work ambition may conflict with the practical process. You could want a larger result while overlooking repetitive steps. Compare the promise with the labour needed to support it.",
    "Learning may make practical work more satisfying. You can connect a skill with a larger purpose. The purpose should clarify the activity rather than excuse unrealistic demands.",
    "An expansive project may require more effort than you originally imagined. You could overpromise output because the idea feels worthwhile. Revise the estimate openly rather than letting enthusiasm conceal the workload.",
    "Training or a wider perspective may improve a craft. You can choose a learning opportunity with a practical application. More activity is not automatically more meaningful work."
  ],
  "Saturn|Industria": [
    "Work may be approached through discipline and a wish for dependable standards. You can value mastery developed patiently. Productivity should not become the condition for feeling entitled to rest or respect.",
    "A task may feel constrained by rules or an authority's expectations. You could become dutiful without endorsing the purpose. Clarify which standard is useful and which merely maintains pressure.",
    "A reliable routine may support careful practical work. You can tolerate the repeated effort a skill requires. Durability is helped by rest, not by pretending that fatigue is irrelevant.",
    "Fear of poor performance may make work rigid or difficult to finish. You could demand perfection to avoid criticism. Establish a fair standard and a stopping point before beginning another revision.",
    "A realistic timetable may make a demanding task manageable. You can develop competence through steady practice. The structure should protect capacity as well as ensure completion."
  ],
  "Uranus|Industria": [
    "Practical work may attract an experimental method or a wish to operate independently. You can enjoy redesigning a familiar process. An innovation is useful when it improves the work, not merely when it breaks convention.",
    "A routine may conflict with your need for autonomy. You could reject the task because its method feels imposed. Distinguish the necessary result from the rule about how it must be produced.",
    "You may find it comfortable to improve a practical method through experimentation. A new tool can offer real flexibility. Test its function before replacing a dependable process entirely.",
    "Restlessness may interrupt the repeated practice a skill requires. You could change tools before discovering whether the method works. Set a limited trial period and evaluate the result.",
    "A modest technical experiment may make work less restrictive. You can try an alternative while preserving useful routine. The improvement should be judged by actual conditions, not the excitement of novelty."
  ],
  "Neptune|Industria": [
    "Work may be inspired by an image, ideal, or wish to help. You can enjoy making something expressive. Define the task so that meaningful work does not become an obligation with no clear boundary.",
    "An ideal of useful work may not fit the process actually available. You could feel disappointed by ordinary limits. Separate the inspiration from the practical conditions needed to carry it out.",
    "Imagination may find a place in practical craft or a caring task. You can express a subtle idea through a tangible result. Clear responsibilities are still necessary when the activity feels intuitive.",
    "A vague objective may make effort disappear into revisions or unbounded helping. You might not know when enough has been done. Establish the deliverable and whose need it is intended to meet.",
    "A small creative task may give an inspiration a usable form. You can evaluate the result without demanding that it fulfil a whole ideal. A bounded practice leaves room for imagination and rest."
  ],
  "Pluto|Industria": [
    "Work may become intensely absorbing, particularly when it offers influence or control over a result. You can investigate a task thoroughly. Decide when completion is enough rather than making productivity a defence against helplessness.",
    "A work arrangement may expose an imbalance in control or responsibility. You could feel compelled to prove capability. Assess the actual terms before accepting a struggle over output as unavoidable.",
    "You may sustain effort through a complex practical problem. Careful investigation can improve a process. The method should remain accountable rather than depend on one person's exclusive control.",
    "Pressure to produce may become consuming when failure feels personally threatening. You could tighten control over every detail. Identify the real consequence of an imperfect result before demanding unlimited effort.",
    "A focused review may reveal where work is inefficient or power is unevenly distributed. You can make a targeted change. Greater agency is more useful than simply gaining control over more tasks."
  ]
};
export default points;