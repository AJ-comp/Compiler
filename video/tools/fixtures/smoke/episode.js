// Smallest episode that exercises every player feature in every language:
// node video/tools/render.cjs video/tools/fixtures/smoke/episode.js --check --lang en
const FILE = 'Parse/RegularGrammar/Symbol.cs';

export default {
  series: '@series',
  badge: '@badge',
  ide: {
    title: '@series',
    cps: 210,
    lineHeight: 42,
    visibleLines: 16,
    visibleLinesWithTerm: 10,
    tree: [{ path: 'Parse' }, { path: 'Parse/RegularGrammar' }, { path: 'Sandbox', note: '@ide.sandbox' }],
    todo: [{ id: 'one', text: '@todo.one' }],
    origin: { commit: 'f534b8f', date: '2019-08-09', message: '@origin.msg' },
  },
  scenes: [
    {
      id: 'board',
      title: '@board.title',
      html: `<div class="quote" data-s="1">{{board.quote}}</div>
             <div class="box nt" style="margin-top:40px" data-s="2">A → α</div>`,
      steps: [{ cap: '@board.1' }, { cap: '@board.2' }],
    },
    {
      id: 'code',
      kind: 'ide',
      steps: [
        {
          cap: '@code.1',
          ops: [
            { newFile: FILE },
            { type: ['namespace Parse.RegularGrammar', '{', { id: 'cls', t: '    public abstract class Symbol' }, '    {', '    }', '}'] },
            { hl: ['cls'] },
            { note: { line: 'cls', text: '@code.note' } },
            { check: 'one' },
          ],
        },
      ],
    },
  ],
};
