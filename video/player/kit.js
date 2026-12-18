// Building blocks for theory boards: grammars, derivations, sets and parse trees.
//
// Derivations and trees are computed here from the grammar, not written by hand, so every
// step a board shows is a valid rewrite. Each helper returns an HTML (or SVG) string whose
// elements carry the player's data-s/data-hl attributes.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const EPS = 'ε';

// A grammar: { start: 'E', rules: { E: [['E', '+', 'T'], ['T']], T: [...], ... } }.
// A symbol is a nonterminal exactly when it has productions (it is a key of rules); every other
// symbol is a terminal. An empty body [] is an ε-production.
export const isNonterminal = (g, x) => Object.prototype.hasOwnProperty.call(g.rules, x);

export function sym(g, x, extra = '') {
  if (x === EPS) return `<span class="g-eps" ${extra}>ε</span>`;
  const cls = isNonterminal(g, x) ? 'g-nt' : 'g-t';
  return `<span class="${cls}" ${extra}>${esc(x)}</span>`;
}

export function body(g, b, sep = ' ') {
  if (!b.length) return sym(g, EPS);
  return b.map((x) => sym(g, x)).join(sep);
}

// One production per line: E → E + T | T. Options: step (appear at), lines (only these heads),
// split (one line per alternative).
export function grammar(g, { step = 1, heads = Object.keys(g.rules), split = false, d = 0.12 } = {}) {
  let i = 0;
  const rows = [];
  for (const head of heads) {
    const bodies = g.rules[head];
    if (split) {
      for (const b of bodies) {
        rows.push(`<div class="g-row" data-s="${step}" data-d="${(i++ * d).toFixed(2)}">${sym(g, head)}<span class="g-arrow">→</span>${body(g, b)}</div>`);
      }
    } else {
      const alts = bodies.map((b) => body(g, b)).join('<span class="g-bar">|</span>');
      rows.push(`<div class="g-row" data-s="${step}" data-d="${(i++ * d).toFixed(2)}">${sym(g, head)}<span class="g-arrow">→</span>${alts}</div>`);
    }
  }
  return `<div class="g-grammar">${rows.join('')}</div>`;
}

export function set(g, name, items, step = 1) {
  const inner = items.map((x) => sym(g, x)).join('<span class="g-comma">, </span>');
  return `<div class="g-set" data-s="${step}"><span class="g-setname">${esc(name)}</span> = { ${inner} }</div>`;
}

// Applies a sequence of choices to the start symbol. Each choice is [head, alternativeIndex]
// or { head, alt, at }; without `at` the leftmost (or rightmost, with mode) occurrence of head
// is rewritten. Returns the sentential forms and, per step, which position was replaced.
export function derive(g, choices, { mode = 'leftmost', start = g.start } = {}) {
  const forms = [[start]];
  const steps = [];
  for (const c of choices) {
    const { head, alt, at } = Array.isArray(c) ? { head: c[0], alt: c[1] } : c;
    const cur = forms[forms.length - 1];
    let pos = at;
    if (pos == null) {
      const idx = cur.map((x, i) => (x === head ? i : -1)).filter((i) => i >= 0);
      const nts = cur.map((x, i) => (isNonterminal(g, x) ? i : -1)).filter((i) => i >= 0);
      const target = mode === 'rightmost' ? nts[nts.length - 1] : nts[0];
      if (!idx.includes(target)) {
        throw new Error(`${mode} derivation must rewrite ${cur[target]} at ${target}, not ${head}: ${cur.join(' ')}`);
      }
      pos = target;
    }
    if (cur[pos] !== head) throw new Error(`position ${pos} holds ${cur[pos]}, not ${head}`);
    const rhs = g.rules[head][alt];
    if (!rhs) throw new Error(`${head} has no alternative ${alt}`);
    forms.push([...cur.slice(0, pos), ...rhs, ...cur.slice(pos + 1)]);
    steps.push({ pos, head, alt, rhs });
  }
  return { forms, steps };
}

// A derivation written one ⇒ per line, the replaced nonterminal highlighted on the line before
// and the production used shown on the right. firstStep is the subtitle step of the first line.
export function derivation(g, der, { firstStep = 1, perStep = 1, showRule = true, start = '' } = {}) {
  const rows = der.forms.map((form, i) => {
    const s = firstStep + Math.floor(i * perStep);
    const next = der.steps[i];
    const cells = form.length
      ? form.map((x, k) => {
        const mark = next && k === next.pos ? `data-hl="${firstStep + Math.floor((i + 1) * perStep)}"` : '';
        return sym(g, x, `${mark} style="border-radius:8px;padding:0 4px"`);
      }).join(' ')
      : sym(g, EPS);
    const prev = der.steps[i - 1];
    const rule = showRule && prev
      ? `<span class="d-rule">${sym(g, prev.head)} → ${body(g, prev.rhs)}</span>` : '';
    const arrow = i === 0 ? `<span class="d-arrow d-first">${esc(start)}</span>` : '<span class="d-arrow">⇒</span>';
    return `<div class="d-row" data-s="${s}">${arrow}<span class="d-form">${cells}</span>${rule}</div>`;
  });
  return `<div class="d-derivation">${rows.join('')}</div>`;
}

// The parse tree a derivation builds. Leaves are laid out left to right in the order of the
// final sentence, inner nodes are centred above their children. Nodes and edges appear at the
// step that created them (stepOf(i) for derivation step i; the root appears at rootStep).
export function treeFromDerivation(g, der) {
  let id = 0;
  const root = { id: id++, s: der.forms[0][0], kids: [], step: -1 };
  let frontier = [root];
  der.steps.forEach((st, i) => {
    const node = frontier[st.pos];
    node.kids = st.rhs.length ? st.rhs.map((s) => ({ id: id++, s, kids: [], step: i })) : [{ id: id++, s: EPS, kids: [], step: i }];
    const expanded = st.rhs.length ? node.kids : [];
    frontier = [...frontier.slice(0, st.pos), ...expanded, ...frontier.slice(st.pos + 1)];
  });
  return root;
}

export function treeSvg(g, root, {
  width = 900, levelH = 110, nodeW = 120, rootStep = 1, stepOf = (i) => i + 2, leafText = {}, x0 = 0, y0 = 40,
} = {}) {
  const leaves = [];
  const walk = (n, depth) => {
    n.depth = depth;
    if (!n.kids.length) leaves.push(n);
    n.kids.forEach((k) => walk(k, depth + 1));
  };
  walk(root, 0);
  const gap = leaves.length > 1 ? Math.min(nodeW + 40, (width - nodeW) / (leaves.length - 1)) : 0;
  const span = gap * (leaves.length - 1);
  leaves.forEach((n, i) => { n.x = x0 + (width - span) / 2 + i * gap; });
  const place = (n) => {
    if (n.kids.length) {
      n.kids.forEach(place);
      n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2;
    }
    n.y = y0 + n.depth * levelH;
  };
  place(root);
  const nodes = [];
  const edges = [];
  const visit = (n) => {
    const s = n.step < 0 ? rootStep : stepOf(n.step);
    const kind = n.s === EPS ? 'eps' : isNonterminal(g, n.s) ? 'nt' : 't';
    const color = kind === 'nt' ? 'var(--nt)' : kind === 'eps' ? 'var(--muted)' : 'var(--t)';
    const w = Math.max(70, [...n.s].length * 22 + 44);
    nodes.push(`<g data-s="${s}" data-a="pop" style="transform-box: fill-box; transform-origin: center;">
      <rect x="${n.x - w / 2}" y="${n.y - 28}" width="${w}" height="56" rx="13" fill="#151a30" stroke="${color}" stroke-width="3"/>
      <text x="${n.x}" y="${n.y + 10}" text-anchor="middle" font-family="JetBrains Mono" font-size="28" font-weight="700" fill="${color}">${esc(n.s)}</text></g>`);
    if (!n.kids.length && leafText[n.id] != null) {
      nodes.push(`<text data-s="${s}" data-a="fade" x="${n.x}" y="${n.y + 62}" text-anchor="middle" font-family="JetBrains Mono" font-size="26" fill="#98a2c3">${esc(leafText[n.id])}</text>`);
    }
    n.kids.forEach((k) => {
      edges.push(`<line data-s="${stepOf(k.step)}" data-a="draw" pathLength="1" x1="${n.x}" y1="${n.y + 28}" x2="${k.x}" y2="${k.y - 28}" stroke="#59617d" stroke-width="3"/>`);
      visit(k);
    });
  };
  visit(root);
  const height = y0 + (maxDepth(root) + 1) * levelH;
  return `<svg width="${width + x0 * 2}" height="${height}" viewBox="0 0 ${width + x0 * 2} ${height}" style="overflow:visible">${edges.join('')}${nodes.join('')}</svg>`;
}

function maxDepth(n) {
  return n.kids.length ? 1 + Math.max(...n.kids.map(maxDepth)) : 0;
}

// Leaves of a tree in order (the yield): the sentence the tree derives.
export function yieldOf(root) {
  if (!root.kids.length) return root.s === EPS ? [] : [root.s];
  return root.kids.flatMap(yieldOf);
}

export const kitCss = `
.g-nt { color: var(--nt); font-weight: 700; }
.g-t { color: var(--t); font-weight: 700; }
.g-eps { color: var(--muted); font-style: italic; }
.g-grammar { font-family: 'JetBrains Mono', 'Noto Sans Mono CJK KR', monospace; font-size: 44px; line-height: 1.75; }
.g-row { white-space: pre; }
.g-arrow { margin: 0 18px; color: var(--text); }
.g-bar { margin: 0 16px; color: var(--muted); }
.g-set { font-family: 'JetBrains Mono', 'Noto Sans Mono CJK KR', monospace; font-size: 40px; line-height: 1.6; }
.g-setname { color: var(--sym); font-weight: 800; }
.g-comma { color: var(--muted); }
.d-derivation { font-family: 'JetBrains Mono', 'Noto Sans Mono CJK KR', monospace; font-size: 40px; line-height: 1.6; }
.d-row { display: flex; align-items: baseline; gap: 22px; white-space: pre; }
.d-arrow { width: 70px; text-align: right; color: var(--sym); font-weight: 700; flex: none; }
.d-first { color: var(--muted); }
.d-form { min-width: 520px; }
.d-rule { margin-left: auto; font-size: 30px; color: var(--muted); padding: 2px 16px; border-radius: 10px; background: rgba(255,255,255,.04); }
`;
