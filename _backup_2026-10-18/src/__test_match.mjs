const text = "You're making this sound much worse than it was. Everyone there knows I didn't do anything, and you're the only person turning it into a problem. Maybe instead of questioning me about every little detail, you should ask yourself why you're so suspicious lately. I don't want to spend the whole night arguing about something that wasn't even a big deal.";
function norm(s){return s.toLowerCase().replace(/['`´]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();}
const sq = norm(text);
const checks = {
  "MINIMIZATION_40": ["worse than it was","much worse than it was","wasnt even a big deal","wasnt a big deal","making this sound worse","making it sound much worse"],
  "BLAME_REVERSAL_65": ["youre the only person","turning it into a problem","youre turning this into"],
  "CREDIBILITY_ATTACK_74": ["youre so suspicious","so suspicious lately","ask yourself why","ask yourself why youre"],
  "CONTROL_64": ["i dont want to spend","spend the whole night arguing","dont want to argue about"],
  "SELECTIVE_Q_56": ["instead of questioning me","questioning me about every","questioning every little detail"]
};
for (const [label, phrases] of Object.entries(checks)) {
  const hits = phrases.filter(p => sq.includes(norm(p)));
  console.log(label + ":", hits.length ? "HIT " + hits.join(" | ") : "(none)");
}