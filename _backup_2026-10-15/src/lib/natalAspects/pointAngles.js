// Tentative point/angle interpretations; no promises of fate or factual biography.
// The angles concern approach, partnership, public role, and private belonging.
// Array order: conjunction, opposition, trine, square, sextile.
const pointAngles = {
  "NorthNode|Ascendant": [
    "A developmental question may concern how you approach life in your own name. You might need to make a preference more visible. The node does not define the identity you are destined to adopt.",
    "The North Node is also near the Descendant. Cooperation may ask you to consider a perspective outside your familiar self-presentation. Partnership can be a setting for learning without becoming a prescribed life mission.",
    "A more intentional outward approach may support a new direction. You can present a changing preference without denying who you have been. Confidence can be gradual rather than dramatic.",
    "A familiar way of presenting yourself may conflict with a direction you want to explore. You could fear appearing inconsistent. Let the actual choice matter more than maintaining an unchanged image.",
    "A different introduction or social setting may help you try a new approach. You can evaluate it through experience. The useful question is whether it gives you more honest choices."
  ],
  "NorthNode|Descendant": [
    "Cooperation may be a developmental theme, especially if familiar habits make it difficult to hear another perspective. This does not imply that a particular partner is destined. Focus on the skills the actual relationship requires.",
    "The North Node is also near the Ascendant. Choosing your own approach may become important within partnership. Independence can be discussed without making the other person an obstacle to your future.",
    "A fair relationship may support a new direction. You can learn through shared decisions while retaining individual choice. The node cannot establish that the partnership must continue.",
    "A partnership expectation may conflict with a direction you are considering. Clarify the agreement that needs revision. Growth is not an exemption from honesty about how a change affects another person.",
    "A conversation with a collaborator may help you see a new option. You can use the perspective without surrendering the decision. Development can involve ordinary negotiation rather than a fated encounter."
  ],
  "NorthNode|Midheaven": [
    "A public role may become a setting for exploring responsibility and direction. You might need to make a contribution more visible. The node cannot identify a guaranteed vocation, status, or future success.",
    "The North Node is also near the IC. Private belonging may deserve more attention than a familiar public role. Consider what kind of home base would support a choice you actually want.",
    "A public contribution may support a direction you are developing. You can learn through a role with concrete responsibilities. Recognition is feedback, not confirmation of a predetermined calling.",
    "An established professional identity may not fit a new priority. You could preserve the role to avoid uncertainty. Compare the actual duties with the life direction you want to explore.",
    "A limited public project may help you test an unfamiliar direction. Choose work whose conditions you can assess. The experiment can inform a choice without becoming a declaration of destiny."
  ],
  "NorthNode|IC": [
    "Home and private belonging may be a focus of development. You can examine which foundations you want to create rather than simply inherit. The node does not establish an ancestral mission or specific family history.",
    "The North Node is also near the Midheaven. A public contribution may ask you to move beyond a familiar private role. Arrange the support needed rather than treating belonging as something to overcome.",
    "A supportive private base may make a new direction easier to explore. You can carry useful traditions into a different life. Familiarity need not determine every future choice.",
    "A family or household expectation may conflict with the direction you want. Clarify the specific loyalty at issue. You can revise a role without claiming that your entire background was wrong.",
    "A domestic adjustment may support a developmental choice. You can create practical room for study, rest, or independence. The value is in the conditions it provides, not a story of destined roots."
  ],
  "Vertex|Ascendant": [
    "An encounter may feel important to how you see or present yourself. Ask what it actually made visible. The Vertex cannot establish that someone entered your life for a predetermined reason.",
    "The Vertex is also near the Descendant. Close encounters may become memorable through cooperation or contrast. Their significance does not determine compatibility or require a continuing bond.",
    "A meeting may make a new presentation feel comfortable. You can appreciate the encouragement without giving the person authority over your identity. Test the idea in other settings as well.",
    "An encounter may unsettle the image you usually present. Separate the actual feedback from the larger story you build around it. One person's impression cannot define you.",
    "An introduction may suggest a different approach to meeting people. You can try it if it fits. A useful social experiment does not need to be a life-changing event."
  ],
  "Vertex|Descendant": [
    "A close meeting may feel unusually significant. Evaluate the actual relationship through time, behaviour, and mutual consent. The point does not certify a soulmate, marriage, or special obligation.",
    "The Vertex is also near the Ascendant. An encounter may direct attention toward your own approach rather than a partnership story. Notice what you learn without requiring the person to remain central.",
    "A cooperative encounter may feel readily engaging. You can enjoy the fit while allowing uncertainty about its future. Compatibility still needs practical knowledge of the person.",
    "A striking meeting may complicate an existing relationship expectation. Do not let the sense of significance replace an honest discussion. Actual agreements matter more than a symbolic narrative.",
    "A contact may open a useful conversation about cooperation. Follow up because the exchange is relevant, not because the chart requires it. Neither person owes a larger bond."
  ],
  "Vertex|Midheaven": [
    "A public or work-related encounter may become memorable because it introduces a direction. Assess the actual opportunity and its terms. A meeting cannot by itself reveal a guaranteed vocation.",
    "The Vertex is also near the IC. A private encounter may change how you describe belonging or home. Its emotional significance does not establish why it occurred or what you must do next.",
    "A professional contact may help you articulate an existing interest. You can use the information while retaining ownership of the decision. The role still needs a realistic assessment.",
    "An encounter may create pressure to pursue a public role you have not fully examined. Check responsibilities and conditions before investing. A dramatic introduction does not make an unsuitable opportunity appropriate.",
    "A contact may provide a practical opening for a project. You can explore it on a limited scale. Its usefulness is enough; no claim of destiny is necessary."
  ],
  "Vertex|IC": [
    "An encounter may feel connected to a private sense of belonging. It can prompt reflection on what home means to you. That feeling cannot establish a shared past life, ancestral message, or mutual attachment.",
    "The Vertex is also near the Midheaven. A public encounter may influence private plans. Consider the practical effect rather than assuming that its significance justifies a major domestic change.",
    "A person or setting may make private reflection feel comfortable. You can appreciate the ease without treating it as proof of permanent belonging. Time remains part of learning what the connection offers.",
    "A meeting may unsettle a familiar idea of home. Separate the need it reveals from the story you attach to the person. They may not be able or willing to provide the belonging you imagine.",
    "A contact may help you recognise a domestic preference. You can act on the insight through a practical adjustment. The meeting need not become the organising story of your private life."
  ],
  "Pallas|Ascendant": [
    "You may approach situations by looking for a pattern or plan. Others can first notice a strategic quality. Leave room to learn from the actual encounter rather than organising everyone into a model immediately.",
    "Pallas is also near the Descendant. Strategy may emerge through a partner's perspective. A useful plan should be evaluated for fairness as well as coherence.",
    "Pattern recognition may help you navigate a new setting. You can organise impressions without losing flexibility. An initial model should remain revisable.",
    "A planned presentation may not fit the actual encounter. You could manage the impression too tightly. Respond to what is happening instead of requiring the interaction to follow the design.",
    "Preparing a modest approach may make a new situation easier. You can use a plan as support rather than a script. Leave enough room for the other person's unexpected response."
  ],
  "Pallas|Descendant": [
    "Partnership may be approached through strategy or a wish to understand its structure. Explicit planning can help cooperation. Neither person should become a role in a system they did not choose.",
    "Pallas is also near the Ascendant. Your own plan may strongly shape cooperation. Invite another person's practical judgement instead of assuming the design already represents both of you.",
    "You may see a workable pattern for sharing decisions or duties. Check that it matches the people's actual needs. An orderly bond is not automatically a fair one.",
    "A theory of how a partnership should function may conflict with the relationship itself. Ask what each person wants before improving the arrangement. The design is meant to serve the bond.",
    "A shared plan may clarify an issue that has become repetitive. You can organise the discussion around a concrete decision. Cooperation still needs consent to the method."
  ],
  "Pallas|Midheaven": [
    "A public role may draw on design, strategy, or the ability to organise a complex problem. You can want your method recognised. Credibility depends on its function, not merely its elegance.",
    "Pallas is also near the IC. Private planning or family patterns may inform public work. Distinguish a useful model from a familiar strategy that no longer fits the professional task.",
    "A strategic approach may fit the public responsibilities you pursue. You can make a complicated process more intelligible. Show the evidence and limitations as well as the pattern.",
    "An institution's expectations may conflict with the strategy you prefer. You could defend the design without addressing implementation. Demonstrate which practical problem the alternative actually solves.",
    "A defined project may let you test a strategic skill publicly. You can receive feedback on the method. A small accountable result is more useful than an untested claim to vision."
  ],
  "Pallas|IC": [
    "Private life may be organised through a strong eye for recurring patterns. You can want home to function coherently. A household still needs room for feelings that do not arrive on schedule.",
    "Pallas is also near the Midheaven. A public strategy may influence how home is arranged. Check whether the private design supports wellbeing or mainly makes professional demands easier to absorb.",
    "You may find practical patterns that help domestic life feel manageable. A clear arrangement can reduce confusion. Reconsider it when the people or needs change.",
    "A family pattern may be difficult to fit into your preferred explanation. You could overanalyse instead of discussing a present need. Focus on the arrangement that can actually be changed.",
    "A targeted domestic plan may solve a recurring practical issue. You can test it with everyone involved. The goal is a more workable home, not a complete theory of the family."
  ],
  "Eros|Ascendant": [
    "Desire or creative engagement may be visible in how you approach an encounter. You can seem especially alive when interested. The chart point cannot establish sexual attractiveness or another person's response.",
    "Eros is also near the Descendant. Attraction may become particularly noticeable through another person. Mutual interest must be communicated; a strong personal response is not evidence of theirs.",
    "Creative interest may fit comfortably with your outward expression. You can show enjoyment without needing a larger declaration. An encounter remains free to develop differently for each person.",
    "Your presentation may not convey a preference in the way you intend. You could be read as more or less inviting than you feel. Clear words are safer than relying on an impression.",
    "A creative activity may help you feel more engaged in a new setting. You can express interest without pressure. Leave the other person genuine room to respond differently."
  ],
  "Eros|Descendant": [
    "Attraction may be prominent in how you imagine partnership. You can want an engaged and pleasurable bond. Chemistry is not a complete measure of compatibility, safety, or willingness to commit.",
    "Eros is also near the Ascendant. Your own desire may be apparent, while cooperation asks you to consider another preference. An invitation should remain distinguishable from an expectation.",
    "Pleasure may feel compatible with close cooperation. You can enjoy expressing attraction within a bond. Consent and preferences still need checking as circumstances change.",
    "A desired experience may conflict with the partnership actually available. You could make attraction a test of the bond. Discuss the preference without treating a different response as rejection of your whole self.",
    "A shared creative or pleasurable activity may help you explore compatibility. You can suggest it without assigning the result a permanent meaning. Enjoyment and commitment remain separate decisions."
  ],
  "Eros|Midheaven": [
    "A public role may be energised by creative desire or an absorbing interest. You can want the work to feel alive. This point does not predict visibility, sex appeal, or a particular profession.",
    "Eros is also near the IC. Private pleasure or creative interests may be more personally significant than public recognition. Preserve some activity that does not need an audience or professional result.",
    "An engaging creative interest may fit a public contribution. You can enjoy making something visible. The role should still be assessed by its practical conditions and boundaries.",
    "A public expectation may conflict with a private desire or the pleasure in your work. You could perform enthusiasm after it has faded. Ask what part of the activity actually interests you now.",
    "A limited project may give a creative preference a public form. You can test whether sharing it is enjoyable. Recognition need not determine the value of the interest."
  ],
  "Eros|IC": [
    "Private life may need room for pleasure, intimacy, or creative absorption. You can want home to support what feels alive to you. Household boundaries and mutual consent remain necessary.",
    "Eros is also near the Midheaven. A visible creative role may compete with private enjoyment. Keep some interest free from the demand to be publicly impressive.",
    "A private setting may make creative or intimate expression more comfortable. You can enjoy a familiar atmosphere. Ask what each person wants rather than assuming that home guarantees shared preferences.",
    "A domestic expectation may conflict with a desire you find difficult to express. You could pursue privacy through secrecy rather than a clear boundary. Discuss what space is needed without pressuring anyone to participate.",
    "A modest change in private space may make room for a creative interest. You can choose a pleasurable activity without turning it into a duty. Home should allow refusal as well as invitation."
  ],
  "Juno|Ascendant": [
    "A commitment role may be visible in how you present yourself. You can want to appear dependable or clearly partnered. Leave room for an identity that is not entirely defined by the promise.",
    "Juno is also near the Descendant. Partnership terms may be particularly important to you. A chart point cannot predict marriage or certify that a particular bond is the right one.",
    "A chosen commitment may fit your outward approach comfortably. You can be dependable without concealing individuality. Recheck that the role still reflects your actual consent.",
    "The image you present may conflict with the commitment you live. You could appear available or settled while feeling differently. Clarify the actual agreement rather than manage the impression alone.",
    "A clear statement of commitment may make an encounter less ambiguous. You can express reliability and a boundary together. Neither requires promising more than you can maintain."
  ],
  "Juno|Descendant": [
    "You may place importance on explicit partnership and mutual obligations. The useful question is what makes a promise fair and livable. Juno cannot guarantee marriage, fidelity, or a predestined spouse.",
    "Juno is also near the Ascendant. A partnership role may be central to your self-presentation. Make sure the bond allows a personal preference that does not have to represent both people.",
    "Clear terms may support close cooperation. You can value a commitment that remains mutual in practice. Stability should be reviewed through care and consent, not duration alone.",
    "An idea of partnership may not fit the agreement available. You could maintain the role while disliking its terms. Discuss the concrete mismatch rather than expecting the label to resolve it.",
    "A practical negotiation may help define a bond on chosen terms. You can state what you are willing to promise. Compatibility includes how safely either person can request a change."
  ],
  "Juno|Midheaven": [
    "Commitment may be visible in your public identity or linked to a shared professional role. You can care about appearing reliable. Public status should not override the actual fairness of the private agreement.",
    "Juno is also near the IC. A private partnership or family commitment may shape public choices. Discuss its practical needs rather than assuming everyone shares the same priority.",
    "A dependable collaboration may support a public contribution. You can share responsibility without losing individual judgement. Be clear about which promises belong to the work and which belong to the relationship.",
    "A public role may conflict with a commitment's expectations. You could maintain appearances while private terms become strained. Negotiate time, responsibility, and recognition explicitly.",
    "A shared project may help you test how a commitment works in public. You can agree on responsibilities before investing more. A visible collaboration is not proof of private compatibility."
  ],
  "Juno|IC": [
    "Commitment may be closely associated with home or private belonging. You can want the bond to provide a dependable base. A shared household still needs explicit consent about care, privacy, and labour.",
    "Juno is also near the Midheaven. A public partnership role may influence domestic life. Protect a private agreement that remains fair even when nobody can see how it functions.",
    "A mutual promise may support a comfortable private base. You can appreciate continuity through everyday care. Revisit the terms when the household's needs change.",
    "An inherited idea of commitment may conflict with the home you actually want. You could equate belonging with fulfilling an old role. Clarify which domestic promise is genuinely chosen now.",
    "A household agreement may give commitment a useful practical form. You can define responsibilities that both people can sustain. Dependability includes the right to discuss a limit."
  ],
  "Industria|Ascendant": [
    "Using Industria tentatively as a work symbol, usefulness may be prominent in your presentation. You can introduce yourself through what you do. Your identity does not need continuous output to remain legitimate.",
    "Industria is also near the Descendant. Practical work may become noticeable through collaboration. Check the actual division of labour rather than assuming usefulness establishes compatibility.",
    "A practical task may let you show competence comfortably. You can participate without an elaborate self-description. Skill is one part of your presentation, not the condition for being welcome.",
    "A productive image may conflict with how much effort you can actually sustain. You could hide tiredness to appear capable. State the limit before the role becomes an obligation to perform endlessly.",
    "A manageable practical contribution may help you enter a new setting. Choose a task you genuinely want to do. Belonging should not depend on taking every job nobody else wants."
  ],
  "Industria|Descendant": [
    "Shared work may be one way you imagine cooperation. You can appreciate a person who contributes practically. A relationship also needs care and pleasure beyond how efficiently tasks are completed.",
    "Industria is also near the Ascendant. Your own productive role may shape the bond. Make room for receiving help rather than presenting competence as proof you need nothing.",
    "A practical activity may support cooperation through visible participation. You can recognise each person's contribution. Familiar division of labour should still be checked for fairness.",
    "Work may compete with the relationship or become an unspoken measure of loyalty. You could resent tasks that were never agreed. Discuss the actual responsibility rather than demanding that effort be noticed indirectly.",
    "A clear shared task may make cooperation easier. You can agree on scope and completion. The usefulness of the activity does not replace the need for a fair relationship."
  ],
  "Industria|Midheaven": [
    "Craft or practical work may be a useful lens for considering your public role. You can want recognition for what you produce. Industria has no well-established authority for predicting vocation or professional success.",
    "Industria is also near the IC. Domestic work or a private craft may support public choices. Assess its actual value rather than assuming only visible labour deserves recognition.",
    "A practical skill may fit a public contribution comfortably. You can demonstrate competence through a completed task. The professional conditions still need evaluating independently of the symbolic contact.",
    "A productivity demand may conflict with the public role you want. You could work harder without gaining clarity about the direction. Examine what the output serves before increasing the effort.",
    "A limited work project may help you explore a vocational interest. You can judge the task through experience and feedback. The asteroid's tentative meaning does not guarantee that the role is right for you."
  ],
  "Industria|IC": [
    "Practical work may be closely associated with private security or a functioning household. You can enjoy making home usable. Domestic usefulness should not become the condition for receiving care or rest.",
    "Industria is also near the Midheaven. Visible work may take attention from private maintenance. Include household effort in the plan rather than assuming it happens outside the limits of your capacity.",
    "A manageable domestic routine may support a dependable private base. You can take satisfaction in practical care. Check that the work is shared fairly and not mistaken for your whole identity.",
    "Household work may conflict with your need for privacy or recovery. You could maintain the space while feeling unsupported in it. Name the actual imbalance instead of judging exhaustion as insufficient dedication.",
    "A small repair or clearer division of chores may improve home life. You can choose a task with a defined finish. Private comfort deserves attention even when no public result is produced."
  ]
};
export default pointAngles;