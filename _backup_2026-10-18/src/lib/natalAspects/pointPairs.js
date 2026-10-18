// Exploratory symbolic readings, not established predictions. These minor-point
// combinations have limited interpretive consensus and are not attributed to
// Liz Greene or presented as research-verified character descriptions.
// Each array: conjunction, opposition, trine, square, sextile.
const pointPairs = {
  "NorthNode|Vertex": [
    "A memorable encounter may become part of how you describe a new direction. Ask what choice it made visible. Neither point can establish that the meeting was destined or that you must continue the connection.",
    "An encounter may feel familiar while your chosen direction asks for something different. Notice which old role the meeting invites. Familiarity is not an instruction to return to it.",
    "A new contact may encourage an option you were already considering. You can value the support without assigning the person authority over your future. Your own decision remains the important part.",
    "A meeting may complicate a direction you had thought settled. Separate the actual opportunity from the dramatic significance you attach to it. A strong impression does not settle what you should choose.",
    "An introduction may offer information useful to your next choice. Follow up for a practical reason rather than a claim of fate. The connection can remain limited and still matter."
  ],
  "NorthNode|Pallas": [
    "Learning to recognise or question a pattern may be part of a new direction. A strategy can help you choose deliberately. It should not become a theory of what your whole life is supposed to mean.",
    "An established strategy may keep you efficient within a role you are outgrowing. Ask whether the method supports your current aim. Familiar competence is not a reason to preserve the old objective.",
    "Seeing how choices connect may help you approach an unfamiliar direction. You can design a manageable route rather than wait for certainty. Revise the pattern as experience supplies new details.",
    "A plan may conflict with the direction you actually want. You could protect the design because it is coherent. Judge whether it serves the choice, not whether the choice preserves the plan.",
    "Mapping options may reveal a practical next step. You can compare patterns without assigning every event a purpose. A strategy is useful when it increases informed choice."
  ],
  "NorthNode|Eros": [
    "A desire or creative interest may make a new direction noticeable. You can learn what engages you without treating attraction as a command. The node does not certify a destined intimate connection.",
    "A familiar attraction may draw you toward an old pattern rather than a chosen direction. Enjoyment and compatibility are separate questions. Decide what the actual experience supports now.",
    "Creative pleasure may make an unfamiliar choice feel more approachable. You can use interest as motivation. It remains one source of information, not a complete account of what is right for you.",
    "A compelling desire may conflict with a direction you also value. You could interpret intensity as permission to abandon the plan. Consider consent, consequences, and your priorities before acting.",
    "Exploring a creative preference may widen your options. Choose a bounded experience that you can evaluate. Personal development need not depend on making the attraction a permanent story."
  ],
  "NorthNode|Juno": [
    "The terms of commitment may become part of a developmental choice. You can ask what kind of partnership fits your current values. Neither point establishes a predestined marriage or required relationship.",
    "A familiar commitment role may keep you in a pattern that no longer fits. Consider which promise is still chosen and which is maintained mainly from habit. Duration alone cannot answer that question.",
    "A fair commitment may support trying a new direction. You can ask for practical cooperation without handing the decision to the relationship. Both people need room to develop.",
    "An agreement may conflict with a direction that has become important. Clarify which term needs revision. Development does not automatically require ending a bond, but it does require honest consent.",
    "A conversation about shared obligations may make a new choice feasible. You can adjust the promise to present circumstances. The node is a reflective symbol, not an authority over the agreement."
  ],
  "NorthNode|Industria": [
    "Work or craft may be a setting in which you explore development. Ask which activity offers learning rather than only output. Industria's tentative symbolism cannot establish the career you are meant to follow.",
    "A familiar productive role may leave little room for a new choice. You could remain efficient while losing interest in the objective. Consider whether the work still fits rather than measuring its value only by habit.",
    "A practical skill may support an unfamiliar direction. You can bring competence into change without allowing it to determine the entire path. The next choice may require learning as well as producing.",
    "A work expectation may obstruct a direction you want to explore. Separate the actual duty from the fear of becoming less useful. A revised schedule can reveal whether the conflict is practical or assumed.",
    "A limited project may let you test a new interest. Evaluate the experience rather than treating productivity as proof of purpose. The useful result may be knowledge about what you do not want to continue."
  ],
  "Vertex|Pallas": [
    "An encounter may suggest a pattern or strategy you had not noticed. Treat it as a hypothesis to test. A memorable introduction does not make the explanation more reliable than its evidence.",
    "A person may challenge the pattern you use to explain a situation. Compare the actual details before adopting or rejecting their account. The encounter need not carry a larger message.",
    "A discussion may help organise a problem more clearly. You can use the proposed strategy without investing in a story about the meeting. Its practical function is enough to evaluate.",
    "An encounter may tempt you to fit unrelated events into one design. Ask which connection is actually supported. A tidy story about coincidence is not necessarily a sound explanation.",
    "A new contact may offer a useful method or perspective. Trial it on a manageable problem. The value lies in what it helps you understand, not why the person happened to appear."
  ],
  "Vertex|Eros": [
    "An attraction may make an encounter feel exceptional. Notice what preference it reveals while remaining realistic about mutual interest. Neither point can establish a soulmate, sexual compatibility, or a requirement to act.",
    "A memorable person may evoke desire that differs from your usual expectations. You can acknowledge the feeling without assigning it a permanent role. The other person's wishes cannot be inferred from the aspect.",
    "A creative or intimate encounter may feel readily engaging. Enjoyment can be meaningful without a larger explanation. Time and explicit communication remain necessary to establish compatibility.",
    "A strong attraction may disrupt your judgement about a meeting. You could treat intensity as proof that the connection must be pursued. Assess the actual situation, consent, and commitments instead.",
    "A meeting may introduce a creative interest or an attraction worth exploring cautiously. An invitation should leave room for refusal. The experience need not become a predetermined turning point."
  ],
  "Vertex|Juno": [
    "A meeting may prompt questions about commitment or the kind of bond you want. Evaluate the actual person and the terms available. A symbolic contact cannot establish that someone is your future partner.",
    "An encounter may challenge an existing idea of partnership. You can reconsider the expectation without assuming the person must replace it. The useful insight may be about an agreement, not a relationship with them.",
    "A contact may clarify what a dependable bond would look like. You can use the conversation to refine your expectations. A pleasant sense of fit is not evidence of a promise.",
    "A memorable meeting may complicate a commitment or provoke an unrealistic expectation of one. Separate the attraction from what has actually been agreed. Significance does not create an obligation.",
    "An introduction may offer a useful conversation about partnership. You can explore the idea without predicting the relationship's future. Let actual agreement determine what follows."
  ],
  "Vertex|Industria": [
    "A contact connected with work may become memorable because it introduces a task or skill. Assess the opportunity on its practical terms. These points cannot establish that the meeting reveals your vocation.",
    "An encounter may question the productive role you usually occupy. Consider whether the comment fits your actual experience. You do not need to accept another person's definition of useful work.",
    "A meeting may make a craft or work method easier to explore. You can follow up because the skill interests you. There is no need to make the introduction part of a predetermined career story.",
    "A work-related encounter may create urgency around a role you have not assessed. Check the duties and conditions before committing. A striking impression is not a substitute for a realistic agreement.",
    "A contact may provide information useful to a practical project. Keep the follow-up proportionate to the task. Industria and the Vertex have tentative interpretations, so lived usefulness is the firmer guide."
  ],
  "Pallas|Eros": [
    "Desire or creative interest may be shaped by pattern, design, or an engaging concept. You can enjoy an experience that feels intelligently composed. Do not turn a person's response into a puzzle to solve or manage.",
    "A strategy may conflict with spontaneous attraction. You could analyse an experience so thoroughly that its actual pleasure disappears. Let preference have a voice without treating it as an instruction to act.",
    "Creative pleasure may find a coherent form through design. You can combine interest with a practical structure. The result should leave room for surprise rather than require every response to fit the pattern.",
    "A planned experience may not match what you actually desire. You could maintain the design because it seems appropriate. Ask what would make the activity genuinely enjoyable and consensual.",
    "A creative project may help you explore a preference through form or technique. You can test an idea without defining the whole interest. Pleasure need not become a strategy for securing a response."
  ],
  "Pallas|Juno": [
    "Commitment may be approached through clear design or a wish to understand how the partnership functions. A workable agreement can help. People still need room to change without being treated as deviations from the plan.",
    "A strategy may seem logical while failing to fit a partner's expectations. Compare the practical terms rather than defending the design. A relationship is not a system whose efficiency automatically establishes fairness.",
    "Planning may support a mutual commitment. You can organise responsibilities in a way both people understand. Revisit the arrangement when needs change instead of assuming the original design remains sufficient.",
    "A fixed theory of partnership may conflict with the lived agreement. You could solve around a problem rather than discuss it. Ask what each person actually wants before improving the system.",
    "A shared planning exercise may clarify a commitment. You can map responsibilities without deciding every future response. The structure should make cooperation easier, not make disagreement harder to express."
  ],
  "Pallas|Industria": [
    "Practical work may be organised through a strong interest in method and design. You can enjoy making a process coherent. Efficiency is useful when it serves the task and the people doing it.",
    "A strategic design may differ from the realities of the task. You could defend the model while the work becomes harder. Observe the actual process before deciding what should be preserved.",
    "A clear method may support steady craft or practical production. You can notice which steps fit together well. Check the result rather than assuming an orderly process is automatically effective.",
    "Overdesign may make work difficult to begin or finish. You could refine the process instead of doing the task. Choose a trial that reveals what the method actually needs.",
    "A targeted adjustment may make a practical routine easier. You can test the improvement and keep what works. Industria's tentative symbolism adds no guarantee beyond the observed result."
  ],
  "Eros|Juno": [
    "Desire may be closely associated with the idea of a committed bond. You can want attraction and reliability together. Chemistry does not establish a promise, and a promise does not create automatic consent.",
    "What excites you may differ from what you expect a partnership to provide. You could split pleasure and commitment into separate roles. Discuss the actual preferences rather than assuming the conflict is inevitable.",
    "A committed agreement may leave comfortable room for pleasure and creative exchange. You can appreciate both continuity and attraction. Each person's desires remain open to change and require ongoing consent.",
    "An attraction may conflict with a promise or an expectation about loyalty. Avoid treating intensity as an exception to honesty. Clarify the agreement before deciding which action fits your values.",
    "A conversation about pleasure may improve the lived terms of a commitment. You can suggest an experience without making it a test of devotion. Refusal should remain possible without threatening the bond."
  ],
  "Eros|Industria": [
    "Creative pleasure may be found in making, practising, or refining something tangible. You can enjoy absorption in a craft. Do not assume that an engaging activity must become an obligation or an income source.",
    "A productive demand may conflict with the pleasure that first attracted you to an activity. You could keep performing after enjoyment fades. Ask which part should remain free from output expectations.",
    "Practical craft may offer a satisfying outlet for creative interest. You can appreciate the process and its sensory detail. Completion need not be the only measure of the experience's value.",
    "Pressure to produce may interfere with spontaneous pleasure. You might try to force inspiration because a result is expected. Give the task realistic limits rather than judging the loss of enjoyment as failure.",
    "A small project may give a creative preference a form you can explore. You can stop or revise it as the interest changes. Enjoyment does not create a duty to keep producing."
  ],
  "Juno|Industria": [
    "Commitment may be expressed through shared work or dependable practical help. You can value a partner who participates. Usefulness should not become the only condition for receiving affection or belonging.",
    "A work obligation may conflict with what a partnership requires. You could feel pulled between being productive and being available. Agree on the actual time and duties rather than assuming one must always take priority.",
    "A shared task may support a committed bond through visible cooperation. You can appreciate dependable contributions. Check that the labour remains fair rather than simply familiar.",
    "Practical work may become a source of resentment within a commitment. One person could carry duties that were never explicitly agreed. Name the imbalance before treating exhaustion as proof of loyalty.",
    "A clear division of work may improve a partnership's everyday terms. You can agree on what each person can reasonably maintain. Help is more meaningful when it is chosen rather than silently owed."
  ]
};
export default pointPairs;