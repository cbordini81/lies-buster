// Original angle-specific readings. Background references: CHANI's MC/IC/DC
// introduction, Cafe Astrology's Ascendant and Midheaven articles, Astrology
// King's Uranus/Midheaven article, CPA London's public Uranus seminar synopsis.
// Opposite angles describe one axis, not two unrelated events.
// Array order: conjunction, opposition, trine, square, sextile.
const angles = {
  "Sun|Ascendant": [
    "Being seen may feel central to being yourself. You can make a strong first impression through confidence or a clear personal presence. The difficulty is allowing an encounter to be about something other than demonstrating your identity.",
    "This also places the Sun near the Descendant. You may discover your priorities through close relationships, or look to a partner to supply direction. Cooperation is more balanced when you state your own aims rather than letting the partnership define them entirely.",
    "Your outward manner may express your sense of purpose without much strain. People can find your intentions easy to read. A consistent presentation remains useful when it permits vulnerability as well as confidence.",
    "How you present yourself may not immediately convey what matters to you. You could perform a role that wins attention while feeling personally unseen. Describe your intention directly instead of expecting the first impression to carry it.",
    "A conversation or new setting may help you express yourself more clearly. You can experiment with a presentation that fits your actual priorities. The aim is recognisability, not a more impressive mask."
  ],
  "Sun|Descendant": [
    "Partnership can become a major setting for exploring identity. A confident person may attract you because they express a quality you want to develop. Admiration becomes limiting when their purpose replaces your own.",
    "The Sun is also near the Ascendant here. A strong personal direction may need accommodation within relationships. Invite another person's perspective without assuming that compromise means losing the right to be yourself.",
    "You may bring a relatively clear sense of yourself into cooperation. Being with another person can affirm rather than erase your identity. Leave room for their aims when your own seem obvious.",
    "A relationship role may conflict with the person you want to become. You could feel responsible for representing the couple while privately wanting a different direction. Discuss the actual expectation instead of making independence a silent protest.",
    "Working with a partner or collaborator may help clarify a personal aim. You can learn about yourself through specific shared decisions. Cooperation is useful when both people retain a voice in the result."
  ],
  "Sun|Midheaven": [
    "A public role may become closely tied to self-respect. You can want your work to represent who you are, not simply provide an income. When recognition is scarce, distinguish the quality of the work from a verdict on your whole identity.",
    "This places the Sun near the IC: private belonging or family identity may be more central than public achievement. A visible role can still matter, but it needs to fit the life you return to when nobody is watching.",
    "You may find a reasonably direct route from personal priorities to a public role. Work can feel like an expression rather than a disguise. Recognition is more satisfying when the role remains consistent with your changing values.",
    "Public expectations may demand a version of you that does not fit your sense of self. You might overperform to be recognised or reject the role altogether. Identify which responsibility conflicts with your values before making a decision about the entire path.",
    "A project, mentor, or public contribution may help you give a personal aim a visible form. You can test a vocation through work rather than waiting for a complete identity statement. The response provides information, not a final judgement of your worth."
  ],
  "Sun|IC": [
    "Home and private belonging may be closely connected to your sense of identity. Family traditions can offer continuity, but you may need to decide which actually express your values. A private foundation can support a life that does not simply repeat an inherited role.",
    "The Sun is also near the Midheaven, emphasising visibility and public purpose. Work or reputation may take substantial attention away from private life. Ask what kind of home base would let achievement remain nourishing rather than become your only identity.",
    "A familiar environment may support confidence and a coherent sense of self. You can draw strength from private routines or chosen family. Belonging is more flexible when it leaves room for a new direction.",
    "The person you want to become may not match an inherited family expectation. This contact does not prove family conflict, but it can frame questions about loyalty and self-definition. Name the specific role you want to revise rather than rejecting your roots wholesale.",
    "Creating a home arrangement that fits your preferences may make your identity feel more settled. A domestic project or conversation about family roles can be practical rather than dramatic. Choose what you want to carry forward."
  ],
  "Moon|Ascendant": [
    "Your mood may be visible before you explain it, and surroundings can influence how readily you approach people. Others may experience warmth or reserve as a first impression. You can choose what to share even when your feelings are close to the surface.",
    "The Moon is also near the Descendant. Emotional reassurance may be sought through close relationships, making a partner's availability especially noticeable. State the need for contact rather than assuming that they should read your mood.",
    "Your outward manner may convey emotional responsiveness without requiring a major disclosure. Familiarity can help you meet new people comfortably. Sensitivity to an atmosphere is still an impression to check, not proof of what others feel.",
    "The way you appear can differ from how safe or settled you actually feel. You might look composed while needing reassurance, or react visibly before understanding the feeling. Give yourself time to name the need beneath the presentation.",
    "Small changes to your surroundings or the pace of an encounter may make social contact more comfortable. You can ask for a gentler introduction or a little time. Emotional ease does not require pretending you have no needs."
  ],
  "Moon|Descendant": [
    "Close relationships may be a primary source of comfort and familiarity. You can be attentive to a partner's moods while expecting similar responsiveness. Care becomes less ambiguous when both people say what reassurance means to them.",
    "This is also a Moon–Ascendant conjunction. Your feelings may be apparent and your own emotional rhythm important. Relationships work better when you communicate that rhythm instead of expecting another person to organise around it automatically.",
    "You may find emotional consideration relatively easy within cooperation. Listening and everyday care can make partnership feel natural. Avoid assuming that a familiar bond removes the need to ask about changing preferences.",
    "An emotional need may conflict with the role you believe a partner expects. You could suppress it, then feel disappointed that it was not recognised. Bring the need into the agreement rather than judging the relationship by an unspoken test.",
    "A simple shared routine may improve the sense of emotional availability in a relationship. Check-ins, a meal, or a practical gesture can communicate care. Ask which actions actually help rather than relying on customary displays."
  ],
  "Moon|Midheaven": [
    "A public role may involve care, responsiveness, or sensitivity to people's reactions. Approval can affect you personally because work touches emotional needs. Separate useful feedback from the expectation that professional life should provide constant reassurance.",
    "The Moon is also near the IC, emphasising private emotional security. A demanding public role may be difficult if it leaves no time for restoration. Include the conditions you need at home when assessing a career choice.",
    "You may bring emotional awareness into work without finding it incompatible with responsibility. People-facing roles can feel personally meaningful. Recognising others' needs does not make all of them yours to meet.",
    "Public demands may clash with your emotional rhythms or need for privacy. You could feel exposed by feedback that another person treats as routine. Identify the working condition that needs adjustment rather than interpreting every discomfort as lack of ability.",
    "Listening, care, or awareness of an audience may help you make a useful public contribution. You can develop this through a specific role with defined responsibilities. Emotional engagement is more sustainable when you also know when the work ends."
  ],
  "Moon|IC": [
    "Home may be a particularly important place for emotional restoration. Memories and domestic rhythms can feel vivid and personally significant. Your present need for security is not necessarily identical to the household pattern you remember; choose the conditions that actually settle you now.",
    "This places the Moon near the Midheaven as well. Emotional responsiveness may be visible in a public role, while private needs risk being overlooked. Being available to an audience does not remove your need for a protected place to recover.",
    "Private routines or familiar relationships may provide dependable emotional support. You can find comfort in continuity without needing every detail unchanged. A supportive home allows different moods rather than requiring constant harmony.",
    "Family expectations or domestic arrangements may not meet your actual emotional needs. This does not establish an unhappy childhood. It invites a present-tense question: what must change for home to feel safe, restful, or genuinely your own?", 
    "A domestic adjustment can have a noticeable effect on wellbeing: a quieter space, clearer chores, or a dependable family check-in. You may understand a feeling by looking at the daily conditions around it. Comfort can be deliberately arranged."
  ],
  "Mercury|Ascendant": [
    "Words, questions, and mental activity may be prominent in how you meet people. You can introduce yourself by explaining or learning. Filling every silence can conceal uncertainty; an encounter also permits listening before you know what to say.",
    "Mercury is also near the Descendant, making dialogue and intellectual exchange central to relationships. You may develop an idea by hearing another person's argument. Their fluency does not make their account more valid than your quieter response.",
    "You may find it easy to put an impression or intention into words. Curiosity can make your presentation approachable. A clear explanation should remain open to what the listener has actually understood.",
    "Your explanation may not match the impression your manner creates. You could sound more certain, detached, or argumentative than you intend. Ask how the message landed rather than adding more words to the same misunderstanding.",
    "Preparing a question or a concise introduction may make a new encounter easier. You can use language to clarify rather than perform an identity. Leave room for the other person's response to change the direction."
  ],
  "Mercury|Descendant": [
    "Conversation may be essential to attraction and cooperation. You can look for someone who helps you think, question, or articulate an issue. A relationship still needs emotional and practical care when the discussion is stimulating.",
    "Mercury is also close to the Ascendant. Your own ideas may strongly shape an encounter, while partnership asks you to hear another account. Understanding a different position is not an obligation to endorse it.",
    "You may negotiate a shared decision through straightforward discussion. Intellectual exchange can make disagreement less threatening. Check that a well-reasoned agreement also reflects what both people actually want.",
    "A relationship may contain recurring confusion between what was said and what was understood. Debate can become a substitute for addressing the actual need. State the practical question in plain terms before arguing over its interpretation.",
    "A specific conversation can improve cooperation: clarify a responsibility, ask an overlooked question, or compare assumptions. You can use curiosity to keep disagreement from becoming personal. Written terms may help when the issue repeats."
  ],
  "Mercury|Midheaven": [
    "Communication, analysis, or connecting information may be important to your public role. Your reputation can become linked to what you say or explain. Being visible as knowledgeable makes it particularly valuable to acknowledge what you do not yet know.",
    "Mercury is also near the IC. Private thinking, family stories, or working from home may provide the foundation for public communication. Decide which personal material belongs in a professional setting and which deserves privacy.",
    "Your reasoning or communication style may suit the responsibilities you pursue. Explaining, organising, or learning can help you establish credibility. An effective message is one that the actual audience can use.",
    "The way an institution expects you to speak may conflict with your own thinking. You could feel misunderstood or pressured to endorse an account you doubt. Separate the demand for professional clarity from a demand to say something you do not believe.",
    "Writing, study, or a well-placed conversation may open a practical career direction. You can demonstrate a skill through a useful piece of work. A public claim is more credible when its evidence is accessible."
  ],
  "Mercury|IC": [
    "Private life may be organised around conversation, reading, learning, or the need to think undisturbed. Family narratives can shape how you explain yourself. Reconsider a familiar story when it no longer matches the facts of your present life.",
    "Mercury is also near the Midheaven. Public communication may take precedence over quiet reflection. Reserve some thinking time that does not have to produce an explanation for an audience.",
    "You may be comfortable discussing domestic questions and making sense of family experiences. Thought can help organise a private environment. Understanding a story intellectually does not settle every feeling it contains.",
    "Communication at home may be difficult when a familiar account leaves your perspective out. You could overexplain to secure recognition. Focus on the specific arrangement or fact under discussion instead of needing the whole family story resolved first.",
    "A clear conversation about household needs may remove a persistent source of unease. Reading, writing, or study at home can also offer a useful private anchor. Arrange the space so that thought can occur without constant interruption."
  ],
  "Venus|Ascendant": [
    "Style, warmth, or consideration may be visible in your first approach to people. You might enjoy making an encounter pleasant. The wish to be liked can narrow your presentation if it prevents you from expressing an inconvenient preference.",
    "Venus is also near the Descendant, placing emphasis on partnership and mutual appreciation. You may notice what others find attractive more readily than your own independent taste. Let compatibility include what you actually value, not only whether you are wanted.",
    "Your manner may communicate friendliness and an appreciation of beauty without much effort. You can make social contact feel welcoming. A pleasant impression does not require agreement with every request.",
    "How you look or behave may not communicate the values you want recognised. You might attract attention that leaves you feeling misunderstood. Make the preference or limit explicit instead of relying on style to express it.",
    "A thoughtful introduction or a setting you genuinely enjoy may help you feel more at ease socially. You can choose a presentation that reflects your taste. Acceptance need not depend on making yourself universally appealing."
  ],
  "Venus|Descendant": [
    "Partnership may be closely associated with pleasure, fairness, and feeling appreciated. You can value companionship strongly. Keeping the peace becomes costly if it requires accepting an arrangement that is pleasant on the surface but unequal in practice.",
    "Venus is also near the Ascendant. Your own tastes and social preferences may be prominent, while relationships invite negotiation. Being considerate does not mean withholding a preference so that nobody can disagree.",
    "You may enjoy cooperation and recognise what makes a relationship agreeable. Courtesy can help differences remain discussable. Mutual appreciation needs substance as well as good manners.",
    "Wanting harmony can interfere with identifying an actual disagreement in values. You might choose the attractive arrangement before asking whether it is fair. Discuss money, affection, and expectations plainly rather than hoping goodwill will settle them.",
    "A shared pleasure or considerate gesture may improve a partnership's everyday atmosphere. You can also use diplomacy to negotiate a concrete difference. The result should be fair, not merely free of visible conflict."
  ],
  "Venus|Midheaven": [
    "A public role may draw on taste, social judgement, diplomacy, or the wish to make something appealing. Reputation can become linked to being agreeable. Notice when managing approval begins to replace the work or value you actually want to represent.",
    "Venus is also near the IC. Domestic pleasure or private relationships may carry more personal value than public status. A career choice should leave room for the life you enjoy outside recognition.",
    "Your values or aesthetic judgement may fit a public contribution naturally. You can establish trust through consideration rather than force. Being well received is helpful, but it is not the only measure of whether the work is worthwhile.",
    "Professional expectations may conflict with your tastes, relationships, or ethical preferences. You could feel required to charm your way through a role you do not respect. Identify the actual value at stake before choosing approval over satisfaction.",
    "A collaboration, design skill, or tactful negotiation may help shape a public path. You can make a contribution attractive without concealing its limitations. Choose work whose appeal is consistent with what you value."
  ],
  "Venus|IC": [
    "You may want home to offer pleasure, affection, and a sense of beauty. Domestic harmony can matter deeply. It becomes fragile when unpleasant subjects are excluded; a comfortable space also needs room for honest disagreement.",
    "Venus is also near the Midheaven, emphasising social visibility or aesthetic work. The public wish to be appreciated can compete with private enjoyment. Decide which relationships and comforts you do not want professional approval to displace.",
    "A pleasing private environment may help you feel settled. Affection can be expressed through hospitality or attention to everyday comfort. Make sure the arrangement is also fair to the people maintaining it.",
    "An ideal of a beautiful or harmonious home may conceal a disagreement about money, care, or taste. You could maintain appearances while feeling privately dissatisfied. Name the preference that the current arrangement leaves out.",
    "A manageable change in a room, routine, or family interaction may make private life more enjoyable. You can express affection through something concrete. Shared pleasure is more genuine when everyone has a say in how it is arranged."
  ],
  "Mars|Ascendant": [
    "You may meet situations through action, directness, or a readiness to defend your position. Others can read your initiative as confidence or confrontation. Decide what the encounter needs before letting resistance become the default way of establishing yourself.",
    "Mars is also near the Descendant. Assertiveness may be particularly noticeable in partners or opponents. Your own wishes need a direct voice so that disagreement does not become the only way they appear.",
    "Taking a clear first step may fit your outward manner. You can make a request or face a practical challenge without lengthy preparation. Check the impact of your pace when another person needs more time.",
    "Your approach may provoke resistance even when your aim is practical. Impatience can make an ordinary encounter sound like a challenge. State the desired result before defending yourself against an opposition that may not yet exist.",
    "A deliberate action can help you establish a boundary or become more confident in a new setting. You can be direct without escalating. Specific requests make your initiative easier for others to respond to."
  ],
  "Mars|Descendant": [
    "Relationships may bring assertiveness, competition, or physical energy into focus. You may be drawn to someone decisive or experience disagreement as energising. A lively bond is not permission for coercion; desire and boundaries must remain mutual.",
    "Mars is also near the Ascendant. Your initiative may be strong, with partnership requiring space for another person's will. Cooperation is easier when you ask rather than assume that your momentum represents both of you.",
    "You may engage disagreements directly without treating them as a threat to the bond. Shared activity can be satisfying. Directness works best when neither person has to compete for permission to want something.",
    "A relationship can become a setting for frustration about blocked desires. You might blame a partner for restrictions you have not clearly discussed. Name the practical disagreement and separate it from a verdict on their character.",
    "Working on a shared task may give a partnership useful momentum. You can practise stating a preference and hearing a different one. Cooperation need not mean that either person has less agency."
  ],
  "Mars|Midheaven": [
    "Public work may require initiative, competition, or visible decisiveness. You can want to affect the outcome rather than wait for permission. Conflict becomes costly when every professional obstacle feels like a challenge to defeat rather than a problem to solve.",
    "Mars is also near the IC. Energy may be strongly invested in home, family, or defending private space. Public demands need negotiation when they intrude on the domestic priorities you feel responsible for protecting.",
    "Practical initiative may support a public role. You can direct effort toward a result and respond to a challenge without losing the larger objective. Leadership is clearer when responsibility accompanies the right to act.",
    "Ambition may clash with professional expectations or an authority's timetable. You might push for progress in a way that makes cooperation harder. Identify which obstacle needs action and which requires negotiation rather than greater force.",
    "A concrete project can demonstrate your initiative more effectively than a declaration of ambition. You can establish credibility by doing the difficult next task. Keep the scope clear enough that effort has a visible result."
  ],
  "Mars|IC": [
    "You may invest substantial energy in creating, defending, or changing a private base. Household disagreements can feel personal when home is where you expect agency. Divide responsibilities clearly; defending your space need not make every domestic difference a battle.",
    "Mars is also near the Midheaven, emphasising public initiative. Professional effort may compete with the attention private life requires. Decide which tasks can wait rather than relying on constant urgency in both spheres.",
    "Practical activity at home may help you feel settled and capable. Repairs, movement, or an active family role can give energy a useful direction. Everyone involved still needs a say in how the space is used.",
    "A domestic expectation may obstruct the way you want to act. Frustration can accumulate when responsibilities are assumed rather than agreed. State the boundary and redistribute the task instead of letting anger speak for an unnamed need.",
    "A manageable home project may reduce a source of irritation and restore a sense of agency. You can also make a direct request about privacy or household work. A practical agreement is more useful than waiting for resentment to be noticed."
  ],
  "Jupiter|Ascendant": [
    "You may approach people with enthusiasm, humour, or a readiness to include them. The initial impression can be generous and confident. Leave space for a realistic account of your limits so that warmth does not become a promise you cannot keep.",
    "Jupiter is also near the Descendant. Teachers, mentors, or expansive partners may strongly shape your perspective. Appreciate what they offer without granting their confidence automatic authority over your own judgement.",
    "A broad, welcoming manner may make new encounters feel manageable. You can give people the sense that a conversation has room for possibility. Optimism remains useful when it does not minimise their actual concern.",
    "Your outward confidence may exceed what you have assessed or can deliver. A wish to make a good impression can encourage exaggeration. State the boundary early; a credible smaller promise is often more reassuring.",
    "Curiosity about a new setting may help you become more socially confident. Learning from an unfamiliar person can be enjoyable without requiring agreement. An open question can do more than an impressive answer."
  ],
  "Jupiter|Descendant": [
    "You may value a partner who widens your world through learning, generosity, or a different background. A relationship can feel like a source of possibility. Do not confuse being inspired by someone with knowing that they can meet your everyday needs.",
    "Jupiter is also near the Ascendant. Your own enthusiasm may lead an encounter, while cooperation asks you to consider another person's scale and pace. A shared plan needs more than your confidence in it.",
    "Goodwill and a willingness to consider another perspective may support cooperation. You can appreciate a partner without requiring sameness. Fairness still needs clear terms when the two of you have different resources or expectations.",
    "Expectations of a relationship may become larger than either person can reasonably meet. You might overgive or look for a partner to supply a complete sense of meaning. Agree on the actual exchange rather than measuring the bond against an expansive ideal.",
    "A shared course, journey, or meaningful discussion may broaden a partnership. You can support each other's development without directing it. Check that the proposed opportunity is wanted by both people."
  ],
  "Jupiter|Midheaven": [
    "You may seek a public role that offers scope, influence, or a meaningful contribution. Teaching or an institution may appeal. Recognition is not guaranteed; examine the competence and ethical responsibility needed to support a large ambition.",
    "Jupiter is also near the IC. A sense of abundance or possibility may be rooted in private life, family, or a spacious home base. Public success is more satisfying when it does not consume what makes that base meaningful.",
    "Learning and a broad perspective may support your public work. You can help others locate a task within a larger purpose. The larger story should remain accountable to the particular people affected by it.",
    "A career expectation may outrun the available training, resources, or opportunity. You might resent a smaller role as beneath your potential. A realistic first position can still serve a larger direction when its purpose is explicit.",
    "Study, mentoring, or an institutional opportunity may help you clarify a vocational direction. Compare the practical terms with the promise of advancement. A useful opportunity increases real options rather than only sounding prestigious."
  ],
  "Jupiter|IC": [
    "Home may symbolise room to grow, hospitality, or a connection to a wider cultural or family story. You may want private life to feel generous rather than confined. A welcoming household still needs limits that make its generosity sustainable.",
    "Jupiter is also near the Midheaven. Public ambitions may be extensive, with private life expected to support them. Check that the costs at home are discussed rather than justified by the scale of the promised future.",
    "A supportive private setting may help you retain perspective during difficulty. Family, chosen community, or domestic space can encourage learning. Its value need not depend on claiming that your own background is superior.",
    "An expansive idea of home can conflict with space, money, or family expectations. You may promise more hospitality or support than you can sustain. Define what enough looks like before trying to solve discomfort through enlargement.",
    "Learning about family history or improving a domestic arrangement may broaden your sense of belonging. You can choose which traditions to continue and which to reinterpret. A richer private life need not mean a larger property or more obligations."
  ],
  "Saturn|Ascendant": [
    "You may meet unfamiliar situations cautiously and prefer to appear prepared. Reserve can protect privacy, but others may assume you want distance when you actually want welcome. A modest sign of openness can make composure less isolating.",
    "Saturn is also near the Descendant. Dependability and commitment may be particularly important in partnership, sometimes alongside fear of rejection. Examine what the person actually offers rather than assuming that closeness must be earned through endurance.",
    "A measured approach may help you appear reliable without constant display. You can take a new situation seriously while keeping your footing. Preparation should support participation, not become a permanent reason to delay it.",
    "Presenting yourself can feel like a test you might fail. You may become guarded or overly formal even when the setting is forgiving. Identify the actual standard involved instead of assuming every encounter requires flawless performance.",
    "Preparation and a clear role may make a new encounter easier. You can establish trust through a small commitment kept. Allow the introduction to remain human rather than treating it as proof of complete competence."
  ],
  "Saturn|Descendant": [
    "You may approach commitment seriously and look for demonstrated reliability. Partnership can also evoke caution about rejection or obligation. Longevity alone does not establish a good bond; evaluate the warmth and fairness that accompany the promise.",
    "Saturn is also near the Ascendant. Your own reserve or standards may strongly shape the relationship. Invite contact explicitly when you want it, rather than expecting another person to see a need beneath self-sufficiency.",
    "You may value agreements that become dependable through repeated action. Responsibility can support cooperation rather than diminish affection. Revisit the terms when life changes so that stability remains chosen rather than merely habitual.",
    "A relationship may activate fear of not being good enough or of carrying too much duty. You could mistake austerity for seriousness. Ask whether the arrangement includes care for you as well as obligations you fulfil.",
    "A clear conversation about commitments can make partnership more secure. You can build trust through specific, realistic promises. An honest limit is often more dependable than an impressive declaration."
  ],
  "Saturn|Midheaven": [
    "A public role may involve substantial responsibility or a strong need to be credible. You may judge success by competence established over time. Do not let a professional setback become a global verdict on your adequacy; standards need proportion as well as seriousness.",
    "Saturn is also near the IC. Private obligations or the need for a dependable home base may shape vocational decisions. A public plan needs room for those responsibilities without assuming that you must carry them alone.",
    "Patient preparation may support a durable public contribution. You can accept the slow parts of learning a role. Professional reliability does not require unlimited availability or refusing all change.",
    "Career expectations may feel obstructive or unusually demanding. You might overwork to earn permission to advance, or avoid the role for fear of failure. Make the standards concrete enough to assess rather than responding to an undefined demand to be better.",
    "Training, mentoring, or a carefully scoped responsibility may help you establish professional confidence. You can build a record through completed work. The next commitment should match your capacity, not merely your fear of disappointing someone."
  ],
  "Saturn|IC": [
    "Home may be associated with responsibility, order, or a strong need for dependable foundations. You may prefer to solve domestic problems practically. This does not establish a cold childhood; it raises the question of whether your private life allows rest as well as duty.",
    "Saturn is also near the Midheaven. Public responsibilities may dominate the timetable. Protect enough private space that work does not become the only place where your life feels structured or legitimate.",
    "You may create security through dependable domestic routines and realistic commitments. Continuity can feel reassuring. A stable home also needs flexibility for changing needs, not just preservation of the established order.",
    "Private life may feel burdened by an expectation you have not consciously chosen. You could judge ordinary needs as inconvenient or disloyal. Clarify which household obligation is actually yours and what support can reasonably be shared.",
    "A practical domestic agreement may relieve uncertainty: a budget, repair plan, or division of care. You can establish security through manageable commitments. Include comfort and recovery among the things the arrangement is meant to protect."
  ],
  "Uranus|Ascendant": [
    "An unconventional presentation or strong need for autonomy may be visible immediately. You can resist being classified by other people's expectations. Independence is clearer when you communicate an actual preference rather than relying on surprise to keep everyone at a distance.",
    "Uranus is also near the Descendant. Freedom may appear through unconventional or unpredictable partners. Decide which kind of independence you want to share rather than leaving its terms entirely to someone else's changes of direction.",
    "You may be comfortable presenting a difference without turning it into a confrontation. New settings can offer room to experiment. Originality still permits continuity; you do not have to overturn an identity each time it becomes familiar.",
    "An expectation about how you should behave may trigger an urge to break away. The outward reaction can obscure the specific limit you reject. Name that limit before making unpredictability your main way of protecting autonomy.",
    "A different introduction, setting, or social group may let you express something a familiar role conceals. You can try an alternative without announcing a permanent break. Notice whether the experiment makes contact more authentic or merely more distant."
  ],
  "Uranus|Descendant": [
    "Partnership may need unusual amounts of freedom or a form that does not follow convention. You may be attracted to originality and sudden connections. Lasting independence requires honest agreements, not uncertainty about whether someone will be available.",
    "Uranus is also near the Ascendant. Your own autonomy may be prominent, while partnership asks how another person fits around it. Explain the space you need rather than expecting surprise or withdrawal to communicate it.",
    "You may accommodate difference in a relationship without feeling that it threatens the bond. Separate interests or flexible arrangements can suit you. Respecting independence still includes discussing changes that affect both people.",
    "Commitment can feel restrictive when its expectations remain unspoken. You might provoke a break or choose an unavailable person to avoid naming your own limits. Negotiate the actual need for contact and freedom rather than treating inconsistency as inevitable.",
    "A partnership may benefit from revising an inherited rule about how couples should live. Try an arrangement that both people can evaluate. Freedom is more credible when neither person has to guess the other's commitments."
  ],
  "Uranus|Midheaven": [
    "You may want a public role with independence, invention, or room to challenge established methods. A conventional career ladder can feel too restrictive. Build a practical route for the work you want; sudden departure is not the only way to preserve originality.",
    "This is also Uranus near the IC. A need for an independent or unconventional home base may shape public choices. Career plans must fit the kind of private freedom that helps you feel grounded, rather than assuming stability has only one form.",
    "An innovative method may fit your public contribution without requiring constant conflict with authority. You can make change useful by showing its function. Being unconventional is most persuasive when the result can be evaluated.",
    "Professional expectations may clash with your need to choose your own methods. Restlessness can build when a role leaves no room for revision. Identify the specific autonomy you need before abandoning the entire direction.",
    "A new tool, independent project, or less conventional work arrangement may open a vocational option. Test its practical viability rather than relying on the appeal of escape. The experiment can be limited and reversible."
  ],
  "Uranus|IC": [
    "Belonging may need room for difference rather than obedience to a fixed family role. You might prefer an unconventional household or feel restless when domestic routines become compulsory. This aspect does not prove an unstable childhood: it asks how you can create a dependable home that still allows autonomy.",
    "Uranus is also near the Midheaven, emphasising independent public work. Changes in vocation may affect the household. Discuss their domestic cost rather than assuming that your need for freedom automatically determines everyone's plans.",
    "You may find it possible to reinterpret family traditions or adapt home life without losing your sense of belonging. Flexibility can itself be reassuring. Ask which routines provide care and which merely enforce sameness.",
    "Private expectations may feel confining even when you also want a secure base. You could move between clinging to home and wanting to leave it. Identify the domestic rule that needs revision; a different agreement may answer the restlessness better than a complete rupture.",
    "Changing a household routine or making space for an unusual interest may make home feel more genuinely yours. You can negotiate autonomy in practical terms. A flexible base can still include commitments others can rely on."
  ],
  "Neptune|Ascendant": [
    "People may respond to an image or atmosphere around you that is not the same as your actual intention. You may also adapt readily to their expectations. Clarifying what you want prevents sensitivity from becoming a role you inhabit mainly for someone else's imagination.",
    "Neptune is also near the Descendant. A partner may seem to embody an ideal or a need for rescue. Keep the actual person distinguishable from the story; observable behaviour is more reliable than the impression of a special connection.",
    "Your manner may communicate gentleness, imagination, or responsiveness to atmosphere. That can make contact feel subtle rather than forceful. You can remain receptive while making a clear request or correction.",
    "Others may misunderstand your intention, particularly when you rely on implication. You could adapt to their impression instead of correcting it. Plain language protects your identity better than trying to become whatever the encounter seems to require.",
    "Creative expression or a quieter setting may help you present yourself more comfortably. You can show sensitivity without leaving your preferences undefined. A clear boundary does not make the impression less warm."
  ],
  "Neptune|Descendant": [
    "Partnership may carry an ideal of perfect understanding, inspiration, or rescue. You can be moved by another person's vulnerability or imagined potential. Assess the relationship by actual availability and consent; longing alone cannot establish compatibility.",
    "Neptune is also near the Ascendant. Your presentation may be receptive or difficult to define, leaving others to supply an image. In partnership, state who you are and what you need rather than relying on their interpretation.",
    "Imagination and compassion may enrich close relationships. You can accept complexity without requiring a partner to be flawless. Empathy remains more accurate when you ask rather than assume you know what they feel.",
    "A hoped-for bond may obscure a mismatch in promises, boundaries, or availability. You could keep explaining away what repeatedly disappoints you. Write down the actual agreement and compare it with behaviour, not only with the meaning you give the relationship.",
    "Sharing art, reflection, or a specific act of care may bring sensitivity into a partnership. Keep the help bounded and the requests clear. Affection need not depend on either person becoming a rescuer."
  ],
  "Neptune|Midheaven": [
    "A public calling may involve imagination, care, or a symbolic ideal that is difficult to define as a job title. You can be inspired by what the work means. Give the role clear tasks and boundaries so that purpose does not become an endless demand for sacrifice.",
    "Neptune is also near the IC. Private imagination or an indistinct sense of belonging may shape vocational choices. Establish practical domestic conditions before asking a career to resolve uncertainty about home.",
    "Creative sensitivity may find a place in your public contribution. You can convey an atmosphere or respond to needs that a purely technical approach misses. Professional accountability still matters when the work is intuitive or compassionate.",
    "An idealised vocation may not match the conditions of the actual role. You could feel disillusioned when the work requires ordinary limits and compromise. Separate the meaningful aim from a fantasy of what employment should provide.",
    "A creative project or clearly bounded caring role may help you explore a vocational interest. You can make an inspiration visible enough to receive useful feedback. Avoid promises whose practical meaning neither party can specify."
  ],
  "Neptune|IC": [
    "Home may carry a powerful atmosphere of longing, imagination, or idealised belonging. You might absorb household moods and struggle to separate your needs from them. This is not proof of family dysfunction; explicit boundaries and routines can help make private life less ambiguous.",
    "Neptune is also near the Midheaven. A public ideal or caring role may take priority over private grounding. Reserve a home life that does not require you to maintain the inspiring image others see.",
    "A quiet, creative private setting may feel restorative. You can appreciate family complexity without needing every relationship explained neatly. Receptivity should not require absorbing every mood in the household.",
    "An imagined version of home may conflict with its actual conditions. You could minimise a practical problem to preserve a feeling of belonging. Name what the space needs now rather than expecting loyalty or hope to make it comfortable.",
    "Music, reflection, or a carefully chosen private ritual may make home more restorative. You can also clarify a household expectation that was previously implied. Sensitivity has more room when the practical boundaries are dependable."
  ],
  "Pluto|Ascendant": [
    "An encounter may feel consequential, with strong awareness of control, exposure, or trust. You might protect yourself through an intense or guarded presentation. Decide what actually needs protection before making every first meeting a test of power.",
    "Pluto is also near the Descendant. Strong personalities or intense bonds may bring questions of trust and agency into focus. Attraction does not require surrendering consent, privacy, or the right to leave.",
    "You may tolerate showing a more complex or serious side of yourself. Honesty about a difficult subject can make your presence credible. Depth is most useful when others remain free to choose how much they disclose.",
    "The impression you make may carry more intensity than you intend. You could become guarded when you feel assessed, making mutual trust harder. State the actual concern rather than testing another person's reaction through silence or pressure.",
    "A deliberate change in how you approach people may reduce a defensive pattern. You can be candid about a boundary without revealing everything. A clear limit often makes contact less tense than an effort to control the entire impression."
  ],
  "Pluto|Descendant": [
    "Close relationships may bring trust, dependence, and influence into sharp focus. You might be drawn to an intense partner or seek unusually complete intimacy. Evaluate power in practical terms; a consuming bond is not automatically a caring or safe one.",
    "Pluto is also near the Ascendant. Your own intensity may shape a relationship more than you realise. Make room for another person's private choices without treating autonomy as a threat to the connection.",
    "You may be willing to discuss difficult relationship subjects rather than keeping the bond superficial. Honest negotiation can deepen trust. Neither depth nor loyalty removes the need for boundaries and mutual consent.",
    "A relationship can become a struggle over reassurance, access, or who determines the terms. Strong feelings may conceal an unequal arrangement. Check whether both people can refuse, disagree, and maintain other connections without punishment.",
    "A frank discussion about boundaries or shared resources may change a partnership's balance. You can examine a recurring pattern without assigning all the blame to one person. Accountability is more useful than a dramatic promise of total change."
  ],
  "Pluto|Midheaven": [
    "A public role may bring power, secrecy, or institutional influence into view. You can want work that changes something fundamental. Be clear about how authority is accountable; effectiveness alone does not justify every method used to achieve it.",
    "Pluto is also near the IC. Questions about private control or family loyalty may shape public choices. Distinguish what your work genuinely requires from the burden of resolving an entire inherited story through achievement.",
    "You may be willing to investigate a professional problem deeply and change an unworkable system. Serious work can suit a public role. A useful reform leaves people clearer about responsibility, not merely dependent on your influence.",
    "Professional pressure may feel like a threat to autonomy rather than an ordinary disagreement. You could respond by tightening control or confronting authority. Assess the actual leverage and consequences before making the dispute a test of survival.",
    "Research or a targeted institutional change may help you make a consequential public contribution. You can choose a problem small enough to remain accountable. Influence is more credible when the evidence and terms are visible."
  ],
  "Pluto|IC": [
    "Private belonging may raise strong questions about loyalty, secrecy, or who controls the household. You might want a home where nothing important remains unspoken. This aspect does not establish trauma; choose boundaries that make honesty possible without requiring total disclosure.",
    "Pluto is also near the Midheaven. Public influence or professional pressure may affect private security. Protect a domestic space where worth is not measured solely by success or control.",
    "You may be willing to revise an inherited domestic pattern that no longer serves you. A private base can support serious self-examination. You do not need to condemn every part of your background to make a different choice.",
    "A family expectation or household imbalance may feel difficult to challenge without losing belonging. Control can appear safer than an honest disagreement. Identify the present arrangement you want changed rather than treating the whole lineage as a single problem.",
    "A careful conversation about privacy, property, or family responsibility may improve your sense of agency at home. You can change a specific pattern without demanding a complete reckoning from everyone involved. Begin with the terms that affect daily life."
  ]
};
export default angles;