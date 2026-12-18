// Visual check of the theory-board kit: grammar, leftmost derivation and the growing parse tree.
import { grammar, derive, derivation, treeFromDerivation, treeSvg, set, kitCss } from '../../../player/kit.js';

const G = { start: 'E', rules: { E: [['E', '+', 'T'], ['T']], T: [['T', '*', 'F'], ['F']], F: [['(', 'E', ')'], ['id']] } };
const D = derive(G, [['E', 0], ['E', 1], ['T', 1], ['F', 1], ['T', 0], ['T', 1], ['F', 1], ['F', 1]]);
const tree = treeFromDerivation(G, D);

export default {
  series: '@series',
  badge: 'kit',
  css: kitCss,
  scenes: [
    {
      id: 'derive',
      title: 'Leftmost derivation',
      html: `<div style="position:absolute;left:0;top:0">${grammar(G, { step: 1 })}</div>
        <div style="position:absolute;left:0;top:250px">${set(G, 'N', ['E', 'T', 'F'], 1)}${set(G, 'T', ['+', '*', '(', ')', 'id'], 1)}</div>
        <div style="position:absolute;left:0;top:420px;width:820px">${derivation(G, D, { firstStep: 2, perStep: 0.5 })}</div>
        <div style="position:absolute;left:900px;top:0">${treeSvg(G, tree, { width: 760, levelH: 82, rootStep: 2, stepOf: (i) => 2 + Math.floor((i + 1) * 0.5) })}</div>`,
      steps: [{ hold: 2 }, { hold: 2 }, { hold: 2 }, { hold: 2 }, { hold: 2 }, { hold: 2 }, { hold: 3 }],
    },
  ],
};
