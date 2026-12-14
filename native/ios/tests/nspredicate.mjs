// A parser for the NSPredicate grammar an NSExtensionActivationRule is written in.
//
// Every earlier check of the share rule looked for substrings: `UTI-CONFORMS-TO
// "public.text"` present, an ` OR ` somewhere, the right number of keys. A rule
// with a misplaced bracket, a SUBQUERY missing its `@count`, or an operator iOS
// does not know would satisfy all of those and be rejected by iOS at load time —
// and a rejected activation rule does not warn: the entry simply never appears.
//
// So the rule is parsed here the way Foundation parses it: tokenised, then built
// into a tree by the grammar. A malformed rule fails to parse, and the failure is
// reported with the position it failed at. The tree is then evaluated against
// payloads, so what is checked is the rule's meaning and not its spelling.
//
// The subset covered is the one an activation rule may use:
//   SUBQUERY(collection, $var, predicate).@count <op> <number>
//   ANY <path> UTI-CONFORMS-TO "<uti>"
//   <path> <op> <value>            (==, !=, >, >=, <, <=)
//   AND, OR, NOT, parentheses, TRUE/FALSE/YES/NO, nil, string and number literals
//
// Anything outside it is a syntax error rather than a silent pass.

const KEYWORDS = new Set([
  'AND', 'OR', 'NOT', 'SUBQUERY', 'ANY', 'ALL', 'NONE',
  'TRUE', 'FALSE', 'YES', 'NO', 'NIL', 'NULL',
  'UTI-CONFORMS-TO', 'UTI-EQUALS',
  'TRUEPREDICATE', 'FALSEPREDICATE',
]);

export function tokenize(source) {
  const tokens = [];
  let i = 0;
  const at = (n) => source.slice(i, i + n);

  while (i < source.length) {
    const c = source[i];

    if (/\s/.test(c)) { i++; continue; }

    if (c === '"') {
      let j = i + 1;
      let value = '';
      while (j < source.length && source[j] !== '"') {
        if (source[j] === '\\') { value += source[j + 1]; j += 2; continue; }
        value += source[j++];
      }
      if (j >= source.length) throw new SyntaxError(`unterminated string at ${i}`);
      tokens.push({ type: 'string', value, at: i });
      i = j + 1;
      continue;
    }

    if (c === '$') {
      const m = /^\$[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i));
      if (!m) throw new SyntaxError(`bad variable at ${i}`);
      tokens.push({ type: 'var', value: m[0].slice(1), at: i });
      i += m[0].length;
      continue;
    }

    if (c === '@') {
      const m = /^@[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i));
      if (!m) throw new SyntaxError(`bad operator at ${i}`);
      tokens.push({ type: 'at', value: m[0].slice(1), at: i });
      i += m[0].length;
      continue;
    }

    if (/[0-9]/.test(c)) {
      const m = /^[0-9]+(\.[0-9]+)?/.exec(source.slice(i));
      tokens.push({ type: 'number', value: Number(m[0]), at: i });
      i += m[0].length;
      continue;
    }

    if (/[A-Za-z_]/.test(c)) {
      // A bare word, or a hyphenated keyword such as UTI-CONFORMS-TO.
      const m = /^[A-Za-z_][A-Za-z0-9_-]*/.exec(source.slice(i));
      const word = m[0];
      const upper = word.toUpperCase();
      if (KEYWORDS.has(upper)) {
        tokens.push({ type: 'keyword', value: upper, at: i });
      } else {
        tokens.push({ type: 'ident', value: word, at: i });
      }
      i += word.length;
      continue;
    }

    if (at(2) === '==' || at(2) === '!=' || at(2) === '>=' || at(2) === '<=') {
      tokens.push({ type: 'op', value: at(2), at: i });
      i += 2;
      continue;
    }
    if (c === '>' || c === '<') {
      tokens.push({ type: 'op', value: c, at: i });
      i += 1;
      continue;
    }
    if ('(),.'.includes(c)) {
      tokens.push({ type: 'punct', value: c, at: i });
      i += 1;
      continue;
    }

    throw new SyntaxError(`unexpected character ${JSON.stringify(c)} at ${i}`);
  }

  tokens.push({ type: 'eof', value: null, at: source.length });
  return tokens;
}

export function parse(source) {
  if (typeof source !== 'string') throw new TypeError('a predicate must be a string');
  if (!source.trim()) throw new SyntaxError('empty predicate');

  const tokens = tokenize(source);
  let pos = 0;

  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const isPunct = (v) => peek().type === 'punct' && peek().value === v;
  const isKeyword = (v) => peek().type === 'keyword' && peek().value === v;

  function expectPunct(v) {
    if (!isPunct(v)) throw new SyntaxError(`expected "${v}" at ${peek().at}, found ${describe(peek())}`);
    return next();
  }

  function describe(t) {
    return t.type === 'eof' ? 'end of predicate' : JSON.stringify(String(t.value));
  }

  // OR is the loosest binding, then AND, then NOT.
  function parseOr() {
    let left = parseAnd();
    while (isKeyword('OR')) {
      next();
      left = { t: 'or', l: left, r: parseAnd() };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (isKeyword('AND')) {
      next();
      left = { t: 'and', l: left, r: parseNot() };
    }
    return left;
  }

  function parseNot() {
    if (isKeyword('NOT')) {
      next();
      return { t: 'not', e: parseNot() };
    }
    return parseComparison();
  }

  function parseComparison() {
    const left = parseOperand();
    const t = peek();
    if (t.type !== 'op') {
      // `ANY … UTI-CONFORMS-TO "…"` and a bare TRUE/FALSE are complete
      // predicates on their own; the rule chains several of them with OR.
      if (left.t === 'quantified' || left.t === 'bool') return left;
      throw new SyntaxError(`expected a comparison at ${t.at}, found ${describe(t)}`);
    }
    next();
    const right = parseOperand();
    return { t: 'cmp', op: t.value, l: left, r: right };
  }

  function parseOperand() {
    const t = peek();

    if (isKeyword('TRUEPREDICATE')) { next(); return { t: 'bool', v: true }; }
    if (isKeyword('FALSEPREDICATE')) { next(); return { t: 'bool', v: false }; }
    if (isKeyword('TRUE') || isKeyword('YES')) { next(); return { t: 'bool', v: true }; }
    if (isKeyword('FALSE') || isKeyword('NO')) { next(); return { t: 'bool', v: false }; }
    if (isKeyword('NIL') || isKeyword('NULL')) { next(); return { t: 'nil' }; }
    if (t.type === 'number') { next(); return { t: 'num', v: t.value }; }
    if (t.type === 'string') { next(); return { t: 'str', v: t.value }; }

    if (isPunct('(')) {
      next();
      const inner = parseOr();
      expectPunct(')');
      return inner;
    }

    if (isKeyword('SUBQUERY')) return parseSubquery();

    // ANY <path> UTI-CONFORMS-TO "<uti>"
    if (isKeyword('ANY') || isKeyword('ALL') || isKeyword('NONE')) {
      const quantifier = next().value;
      const path = parsePath();
      const k = peek();
      if (k.type !== 'keyword' || !k.value.startsWith('UTI-')) {
        throw new SyntaxError(`expected UTI-CONFORMS-TO or UTI-EQUALS at ${k.at}, found ${describe(k)}`);
      }
      next();
      if (peek().type !== 'string') {
        throw new SyntaxError(`expected a UTI string at ${peek().at}, found ${describe(peek())}`);
      }
      const uti = next().value;
      return { t: 'quantified', quantifier, path, op: k.value, uti };
    }

    return parsePath();
  }

  function parsePath() {
    const segs = [];
    const first = peek();
    if (first.type === 'var') {
      next();
      segs.push({ kind: 'var', name: first.value });
    } else if (first.type === 'ident') {
      next();
      segs.push({ kind: 'key', name: first.value });
    } else {
      throw new SyntaxError(`expected a key path at ${first.at}, found ${describe(first)}`);
    }

    while (true) {
      if (isPunct('.')) {
        next();
        const t = peek();
        if (t.type === 'at') {
          next();
          segs.push({ kind: 'count', name: t.value });
          continue;
        }
        if (t.type === 'ident') {
          next();
          segs.push({ kind: 'key', name: t.value });
          continue;
        }
        throw new SyntaxError(`expected a key or @count after "." at ${t.at}, found ${describe(t)}`);
      }
      break;
    }
    return { t: 'path', segs };
  }

  function parseSubquery() {
    next(); // SUBQUERY
    expectPunct('(');
    const collToken = peek();
    // The collection is a key path, and in an activation rule the inner one is
    // `$item.attachments` — a variable, not a bare key.
    const collection = parsePath();

    expectPunct(',');
    const varToken = peek();
    if (varToken.type !== 'var') {
      throw new SyntaxError(`SUBQUERY needs a $variable at ${varToken.at}, found ${describe(varToken)}`);
    }
    next();
    expectPunct(',');
    const predicate = parseOr();
    expectPunct(')');

    // An activation rule compares the SUBQUERY's count: `).@count > 0`. A
    // SUBQUERY used as a bare value is a different expression in Foundation, and
    // is rejected here because no activation rule can use it.
    if (!isPunct('.')) {
      throw new SyntaxError(`SUBQUERY at ${collToken.at} is not followed by .@count`);
    }
    next();
    const at = peek();
    if (at.type !== 'at' || at.value !== 'count') {
      throw new SyntaxError(`SUBQUERY at ${collToken.at} must be followed by .@count`);
    }
    next();

    return { t: 'subquery', collection, variable: varToken.value, predicate };
  }

  const tree = parseOr();
  if (peek().type !== 'eof') {
    throw new SyntaxError(`unexpected ${describe(peek())} at ${peek().at}`);
  }
  return tree;
}

// ---------------------------------------------------------------- evaluate ----

function resolve(path, scope) {
  // A path starts at the scope: `extensionItems` is a key of it, `$item.…`
  // names a bound variable first. Starting from undefined made every bare key
  // resolve to null, which read as "the rule matches nothing".
  let value = scope;
  for (const seg of path.segs) {
    if (seg.kind === 'var') {
      if (!(seg.name in scope)) throw new Error(`$${seg.name} is not bound`);
      value = scope[seg.name];
    } else if (seg.kind === 'count') {
      if (!Array.isArray(value)) throw new Error(`@count on something that is not a collection`);
      value = value.length;
    } else {
      if (value === null || value === undefined) return null;
      value = value[seg.name];
    }
  }
  return value;
}

function compare(op, a, b) {
  switch (op) {
    case '==': return a === b;
    case '!=': return a !== b;
    case '>': return Number(a) > Number(b);
    case '>=': return Number(a) >= Number(b);
    case '<': return Number(a) < Number(b);
    case '<=': return Number(a) <= Number(b);
    default: throw new Error(`unknown operator ${op}`);
  }
}

// The UTI hierarchy, as far as an activation rule can rely on it.
const PARENTS = {
  'public.item': [],
  'public.data': ['public.item'],
  'public.content': ['public.item'],
  'public.text': ['public.data', 'public.content'],
  'public.plain-text': ['public.text'],
  'public.utf8-plain-text': ['public.plain-text'],
  'public.html': ['public.text'],
  'public.vcard': ['public.text'],
  'public.url': ['public.data'],
  'public.file-url': ['public.url'],
  'public.image': ['public.data', 'public.content'],
  'public.jpeg': ['public.image'],
  'public.png': ['public.image'],
  'public.heic': ['public.image'],
  'public.movie': ['public.data', 'public.content'],
  'public.audiovisual-content': ['public.data', 'public.content'],
  'com.adobe.pdf': ['public.data'],
};

export function conforms(uti, target) {
  if (uti === target) return true;
  if (target === 'public.item') return true;
  return (PARENTS[uti] || []).some((p) => conforms(p, target));
}

export function evaluate(node, scope) {
  switch (node.t) {
    case 'or': return Boolean(evaluate(node.l, scope)) || Boolean(evaluate(node.r, scope));
    case 'and': return Boolean(evaluate(node.l, scope)) && Boolean(evaluate(node.r, scope));
    case 'not': return !evaluate(node.e, scope);
    case 'bool': return node.v;
    case 'nil': return null;
    case 'num': return node.v;
    case 'str': return node.v;
    case 'path': return resolve(node.path || node, scope);
    case 'cmp': {
      const a = evaluate(node.l, scope);
      const b = evaluate(node.r, scope);
      if (node.r.t === 'nil') return node.op === '!=' ? a !== null && a !== undefined : a === null || a === undefined;
      return compare(node.op, a, b);
    }
    case 'quantified': {
      const collection = resolve(node.path, scope) || [];
      const test = (v) => (node.op === 'UTI-CONFORMS-TO' ? conforms(v, node.uti) : v === node.uti);
      if (node.quantifier === 'ANY') return collection.some(test);
      if (node.quantifier === 'ALL') return collection.every(test);
      return !collection.some(test);
    }
    case 'subquery': {
      const collection = resolve(node.collection, scope) || [];
      const hits = collection.filter((v) => evaluate(node.predicate, { ...scope, [node.variable]: v }));
      // The caller's `.@count` is consumed by the parser, so the value is the
      // count itself.
      return hits.length;
    }
    default:
      throw new Error(`cannot evaluate node ${node.t}`);
  }
}

// The scope an NSExtensionActivationRule is evaluated in: the extension items,
// each with its attachments and its own content text.
export function scopeFor(items) {
  return { extensionItems: items };
}