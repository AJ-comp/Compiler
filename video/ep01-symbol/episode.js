// 1편 · Symbol — 문법 기호의 뿌리를 추상 클래스로
//
// The code typed in the IDE scenes is the real Janglim code
// (src/FrontEnd/Parse.FrontEnd/RegularGrammar/Symbol.cs), rebuilt in the order the manual's
// deep course explains it. Terminal.cs and NonTerminal.cs are empty shells in this episode;
// Sandbox/Program.cs is a scratch file that is not part of the repository. The build output
// is real output from `dotnet build` of these exact files (paths shortened).

const SYM = 'Parse.FrontEnd/RegularGrammar/Symbol.cs';
const TER = 'Parse.FrontEnd/RegularGrammar/Terminal.cs';
const NT = 'Parse.FrontEnd/RegularGrammar/NonTerminal.cs';
const PRG = 'Sandbox/Program.cs';

const BUILD_LIB = { t: '  Parse.FrontEnd -> Parse.FrontEnd/bin/Debug/netstandard2.1/Parse.FrontEnd.dll' };
const BUILD_FAIL = [
  BUILD_LIB,
  { t: "Sandbox/Program.cs(3,9): error CS0144: Cannot create an instance of the abstract type or interface 'Symbol'", c: 'err' },
  { t: 'Build FAILED.', c: 'err' },
  { t: '    0 Warning(s)' },
  { t: '    1 Error(s)', c: 'err' },
];
const BUILD_OK = [
  BUILD_LIB,
  { t: '  Sandbox -> Sandbox/bin/Debug/net10.0/Sandbox.dll' },
  { t: 'Build succeeded.', c: 'ok' },
  { t: '    0 Warning(s)' },
  { t: '    0 Error(s)' },
];

const css = `
.title-card { position: absolute; left: 0; right: 0; top: -40px; height: 760px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.title-card .orchid { width: 150px; height: 150px; margin-bottom: 10px; border-radius: 30px; }
.title-card .tc-series { font-size: 32px; color: var(--muted); letter-spacing: 0.02em; }
.title-card .tc-ep { margin-top: 18px; padding: 6px 26px; border-radius: 999px; background: rgba(246,195,68,.15); color: var(--sym); font-size: 30px; font-weight: 800; }
.title-card .tc-main { font-family: 'JetBrains Mono', monospace; font-size: 128px; font-weight: 800; color: var(--sym); line-height: 1.1; }
.title-card .tc-sub { font-size: 46px; font-weight: 700; }
.title-card .tc-credit { margin-top: 34px; font-size: 28px; color: var(--muted); }
.title-card .tc-credit b { color: var(--text); }

.pipe-box { position: absolute; top: 40px; height: 250px; border-radius: 20px; background: var(--panel); border: 2px solid var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.pipe-box .lbl { font-size: 28px; color: var(--muted); font-weight: 700; }
.pipe-box .src { font-family: 'JetBrains Mono', monospace; font-size: 54px; font-weight: 700; }
.pipe-box .toks { display: flex; gap: 12px; }
.pipe-box .toks span { font-family: 'JetBrains Mono', monospace; font-size: 40px; font-weight: 700; color: var(--t); border: 2px solid var(--t); background: rgba(79,209,197,.08); border-radius: 10px; padding: 2px 16px; }
.pipe-arrow { position: absolute; top: 120px; width: 170px; text-align: center; }
.pipe-arrow b { display: block; font-size: 32px; margin-bottom: 4px; }
.gram-card { position: absolute; left: 880px; top: 360px; width: 560px; padding: 20px 26px; border-radius: 18px; border: 2px solid var(--nt); background: rgba(183,148,246,.08); }
.gram-card .gh { font-size: 32px; font-weight: 800; color: var(--nt); margin-bottom: 8px; }
.gram-card .gb { font-family: 'JetBrains Mono', monospace; font-size: 24px; color: var(--muted); line-height: 1.5; white-space: pre; }
.formula { position: absolute; left: 0; right: 0; top: 585px; display: flex; align-items: center; justify-content: center; gap: 26px; font-size: 40px; font-weight: 800; }
.formula .fb { padding: 14px 34px; border-radius: 16px; border: 3px solid var(--line); background: var(--panel); }
.formula .fb.jl { border-color: var(--sym); color: var(--sym); background: rgba(246,195,68,.08); }
.formula .fa { color: var(--muted); font-weight: 400; }

.ko-words { position: absolute; left: 0; right: 0; top: 30px; display: flex; justify-content: center; gap: 120px; }
.ko-word { width: 300px; text-align: center; font-size: 68px; font-weight: 800; color: var(--text); }
.ko-labels { position: absolute; left: 0; right: 0; top: 250px; display: flex; justify-content: center; gap: 120px; }
.ko-label { width: 300px; display: flex; justify-content: center; }
.ko-label span { font-size: 44px; font-weight: 800; color: var(--nt); border: 3px solid var(--nt); border-radius: 14px; padding: 6px 30px; background: rgba(183,148,246,.08); }
.ko-rule { position: absolute; left: 0; right: 0; top: 430px; display: flex; justify-content: center; }
.ko-rule div { font-size: 52px; font-weight: 800; padding: 18px 46px; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); }
.legend { position: absolute; left: 0; right: 0; top: 600px; display: flex; justify-content: center; gap: 60px; font-size: 32px; font-weight: 700; }
.legend .sw { display: inline-block; width: 26px; height: 26px; border-radius: 6px; margin-right: 12px; vertical-align: -3px; }

.gram { position: absolute; left: 0; top: 30px; width: 1080px; padding: 34px 44px; border-radius: 20px; background: var(--code-bg); border: 1px solid var(--line); font-family: 'JetBrains Mono', monospace; font-size: 44px; line-height: 1.9; white-space: pre; color: #e8ebf5; }
.gram .p { color: var(--muted); }
.gram-notes { position: absolute; left: 0; top: 430px; display: flex; gap: 30px; }
.gram-notes div { font-size: 34px; font-weight: 700; padding: 16px 30px; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); }
.gram-notes code { font-family: 'JetBrains Mono', monospace; color: var(--sym); font-size: 40px; margin-right: 14px; }
.kind-card { position: absolute; left: 1150px; width: 550px; padding: 24px 30px; border-radius: 18px; border: 3px solid; background: rgba(255,255,255,.03); }
.kind-card h3 { margin: 0 0 8px; font-size: 38px; }
.kind-card p { margin: 0; font-size: 28px; line-height: 1.5; color: var(--text); word-break: keep-all; }
.kind-card.t { border-color: var(--t); } .kind-card.t h3 { color: var(--t); }
.kind-card.nt { border-color: var(--nt); } .kind-card.nt h3 { color: var(--nt); }
.kind-card code { font-family: 'JetBrains Mono', monospace; }

.tree-legend { position: absolute; left: 1130px; top: 120px; width: 560px; display: flex; flex-direction: column; gap: 30px; }

.design-box { position: absolute; width: 380px; text-align: center; }
.design-quote { position: absolute; left: 60px; right: 60px; top: 0; }
.group-outline { position: absolute; left: 330px; top: 488px; width: 1040px; height: 226px; border: 3px dashed #59617d; border-radius: 26px; }
.group-outline span { position: absolute; left: 50%; bottom: -22px; transform: translateX(-50%); padding: 0 18px; background: #11152a; font-size: 30px; font-weight: 700; color: var(--muted); white-space: nowrap; }
.abstract-tag { display: inline-block; margin-left: 12px; font-size: 22px; padding: 2px 12px; border-radius: 999px; background: rgba(246,195,68,.18); color: var(--sym); vertical-align: middle; }

.id-left { position: absolute; left: 0; top: 30px; width: 860px; }
.id-q { font-size: 44px; font-weight: 800; margin-bottom: 30px; }
.id-q .mono { color: var(--sym); }
.rename { display: flex; align-items: center; gap: 28px; margin-top: 20px; }
.rename .chip { font-family: 'JetBrains Mono', monospace; font-size: 50px; }
.rename .arr { font-size: 30px; color: var(--muted); }
.id-warn { margin-top: 26px; font-size: 32px; font-weight: 700; color: var(--bad); }
.student { position: absolute; left: 980px; top: 40px; width: 700px; padding: 30px 40px; border-radius: 22px; background: var(--panel); border: 2px solid var(--line); }
.student h4 { margin: 0 0 18px; font-size: 32px; color: var(--muted); }
.student .row { display: flex; justify-content: space-between; align-items: center; font-size: 38px; font-weight: 700; padding: 12px 0; border-top: 1px solid var(--line); }
.student .row s { color: var(--muted); font-weight: 500; }
.student .row .ok { color: var(--good); font-size: 30px; }
.id-split { position: absolute; left: 0; right: 0; top: 470px; display: flex; justify-content: center; align-items: center; gap: 40px; }
.id-split .box { font-size: 38px; }
.id-split .ne { font-size: 60px; color: var(--muted); font-weight: 300; }

.recap { position: absolute; left: 0; top: 20px; width: 900px; display: flex; flex-direction: column; gap: 26px; }
.recap .pt { display: flex; gap: 22px; align-items: flex-start; font-size: 36px; font-weight: 700; line-height: 1.45; word-break: keep-all; }
.recap .pt .no { flex: none; width: 54px; height: 54px; border-radius: 50%; background: var(--sym); color: #1a1405; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 900; }
.roadmap { position: absolute; left: 990px; top: 10px; width: 710px; padding: 26px 30px; border-radius: 20px; background: var(--code-bg); border: 1px solid var(--line); }
.roadmap h4 { margin: 0 0 14px; font-family: 'JetBrains Mono', monospace; font-size: 34px; color: var(--sym); }
.roadmap .rg { display: flex; justify-content: space-between; align-items: center; padding: 14px 6px; border-top: 1px solid var(--line); font-size: 31px; font-weight: 700; }
.roadmap .rg small { font-size: 24px; color: var(--muted); font-weight: 500; }
.roadmap .rg .st { font-size: 24px; padding: 4px 14px; border-radius: 999px; }
.roadmap .rg .st.on { background: rgba(126,226,168,.16); color: var(--good); }
.roadmap .rg .st.off { background: rgba(152,162,195,.12); color: var(--muted); }
.roadmap .rg.later { color: #6f7894; }

.timeline { position: absolute; left: 40px; right: 40px; top: 60px; height: 190px; }
.timeline .bar { position: absolute; left: 0; right: 0; top: 60px; height: 6px; border-radius: 3px; background: linear-gradient(90deg, var(--nt), var(--sym)); transform-origin: left center; }
.timeline .mk { position: absolute; top: 40px; width: 460px; margin-left: -230px; text-align: center; }
.timeline .mk .dot { width: 44px; height: 44px; margin: 0 auto 16px; border-radius: 50%; background: var(--bg); border: 6px solid var(--sym); }
.timeline .mk .d { font-size: 34px; font-weight: 800; }
.timeline .mk .w { font-size: 27px; color: var(--muted); margin-top: 6px; word-break: keep-all; }
.compare { position: absolute; left: 0; right: 0; top: 330px; display: flex; flex-direction: column; gap: 22px; }
.compare .cmp { display: flex; align-items: center; gap: 26px; }
.compare .cmp .who { flex: none; width: 210px; font-size: 30px; font-weight: 800; color: var(--muted); text-align: right; }
.compare .code { font-size: 28px; padding: 18px 0; flex: 1; }
.next-ep { position: absolute; left: 0; right: 0; top: 610px; text-align: center; font-size: 38px; font-weight: 800; }
.next-ep .tag { font-size: 28px; margin-right: 18px; vertical-align: 4px; }

.credits { position: absolute; left: 0; right: 0; top: 40px; display: flex; flex-direction: column; align-items: center; gap: 26px; }
.credits .orchid { width: 110px; height: 110px; border-radius: 22px; }
.credits .cr { display: grid; grid-template-columns: 340px 760px; gap: 18px 40px; font-size: 33px; }
.credits .cr .k { color: var(--muted); text-align: right; font-weight: 700; }
.credits .cr .v { font-weight: 700; }
.credits .cr .v.mono { font-size: 31px; }
.credits .ai-note { margin-top: 26px; max-width: 1300px; text-align: center; font-size: 28px; line-height: 1.6; color: var(--muted); word-break: keep-all; }
`;

// SVG parse tree for a + b with the manual's Expr/Term/Factor grammar.
const node = (x, y, label, kind, step, extra = '') => {
  const w = Math.max(120, label.length * 26 + 50);
  const color = kind === 't' ? 'var(--t)' : 'var(--nt)';
  return `<g data-s="${step}" data-a="pop" ${extra} style="transform-box: fill-box; transform-origin: center;">
    <rect x="${x - w / 2}" y="${y - 30}" width="${w}" height="60" rx="14" fill="#151a30" stroke="${color}" stroke-width="3"/>
    <text x="${x}" y="${y + 11}" text-anchor="middle" font-family="JetBrains Mono" font-size="30" font-weight="700" fill="${color}">${label}</text></g>`;
};
const halo = (x, y, label, kind, step) => {
  const w = Math.max(120, label.length * 26 + 50) + 26;
  const color = kind === 't' ? 'rgba(79,209,197,.28)' : 'rgba(183,148,246,.28)';
  return `<rect data-s="${step}" data-a="fade" x="${x - w / 2}" y="-43" width="${w}" height="86" rx="20" fill="${color}" transform="translate(0 ${y})"/>`;
};
const edge = (x1, y1, x2, y2, d) =>
  `<line data-s="1" data-a="draw" data-d="${d}" pathLength="1" x1="${x1}" y1="${y1 + 30}" x2="${x2}" y2="${y2 - 30}" stroke="#59617d" stroke-width="3"/>`;

const TREE = [
  // x, y, label, kind, appear-delay
  [500, 50, 'Expr', 'nt', 0],
  [250, 170, 'Expr', 'nt', 0.3], [500, 170, "'+'", 't', 0.3], [750, 170, 'Term', 'nt', 0.3],
  [250, 290, 'Term', 'nt', 0.6], [750, 290, 'Factor', 'nt', 0.6],
  [250, 410, 'Factor', 'nt', 0.9], [750, 410, 'id', 't', 0.9],
  [250, 530, 'id', 't', 1.2],
];
const EDGES = [[0, 1], [0, 2], [0, 3], [1, 4], [3, 5], [4, 6], [5, 7], [6, 8]];
const treeSvg = `
<svg width="1000" height="660" viewBox="0 0 1000 660" style="position:absolute;left:40px;top:10px;overflow:visible">
  ${TREE.filter((n) => n[3] === 't').map((n) => halo(n[0], n[1], n[2], 't', 2)).join('')}
  ${TREE.filter((n) => n[3] === 'nt').map((n) => halo(n[0], n[1], n[2], 'nt', 3)).join('')}
  ${EDGES.map(([a, b], i) => edge(TREE[a][0], TREE[a][1], TREE[b][0], TREE[b][1], 0.15 + i * 0.12)).join('')}
  ${TREE.map((n) => node(n[0], n[1], n[2], n[3], 1, `data-d="${n[4]}"`)).join('')}
  <text data-s="1" data-d="1.4" data-a="fade" x="750" y="482" text-anchor="middle" font-family="JetBrains Mono" font-size="30" fill="#98a2c3">b</text>
  <text data-s="1" data-d="1.5" data-a="fade" x="250" y="602" text-anchor="middle" font-family="JetBrains Mono" font-size="30" fill="#98a2c3">a</text>
</svg>`;

const G = (s) => `<span data-ntc="5">${s}</span>`;   // nonterminal in the grammar card
const T = (s) => `<span data-tc="3">${s}</span>`;    // terminal in the grammar card
const P = (s) => `<span class="p">${s}</span>`;

export default {
  series: '장림 엔진, 처음부터 다시 쌓기',
  badge: '1편 · Symbol',
  css,
  ide: {
    title: '장림 엔진, 처음부터 다시 쌓기',
    cps: 210,
    lineHeight: 42,
    visibleLines: 16,
    visibleLinesWithTerm: 10,
    tree: [
      { path: 'Parse.FrontEnd' },
      { path: 'Parse.FrontEnd/RegularGrammar' },
      { path: 'Sandbox', note: '연습용' },
    ],
    todo: [
      { id: 'symbol', text: '추상 클래스 Symbol 만들기' },
      { id: 'kids', text: 'Terminal · NonTerminal 껍데기' },
      { id: 'check', text: 'Symbol을 직접 못 만드는지 확인' },
      { id: 'key', text: '정체성 번호 UniqueKey' },
      { id: 'eq', text: '같음 비교를 UniqueKey로' },
    ],
  },
  scenes: [
    {
      id: 'title',
      noHeader: true,
      html: `
        <div class="title-card">
          <img class="orchid" src="../../docs/images/orchid.png" alt="" data-s="1" data-a="pop">
          <div class="tc-series" data-s="1" data-d="0.15">장림(Janglim) 엔진, 처음부터 다시 쌓기</div>
          <div class="tc-ep" data-s="1" data-d="0.3">1편</div>
          <div class="tc-main" data-s="1" data-d="0.4">Symbol</div>
          <div class="tc-sub" data-s="1" data-d="0.55">문법 기호의 뿌리를 추상 클래스로</div>
          <div class="tc-credit" data-s="2">엔진 설계·구현 <b>장림 저자 (AJ-comp)</b></div>
        </div>`,
      steps: [
        { cap: '장림 엔진의 핵심을 처음부터 다시 쌓아 보는 시리즈, 그 첫 편이에요.' },
        { cap: '화면의 타이핑은 저자가 직접 쓴 코드를 순서대로 다시 쌓아 보이는 재연이에요.' },
        { cap: '코드 한 줄마다 왜 그렇게 썼는지, 필요한 컴파일러 이론과 함께 천천히 볼게요.' },
      ],
    },
    {
      id: 'pipeline',
      title: '우리가 만들 것',
      html: `
        <div class="pipe-box" style="left:0;width:390px" data-s="1">
          <div class="lbl">소스 코드</div><div class="src">a + b * c</div></div>
        <div class="pipe-arrow" style="left:405px" data-s="2" data-a="left"><b>렉서</b>
          <svg width="170" height="40"><line x1="4" y1="20" x2="146" y2="20" stroke="#98a2c3" stroke-width="5"/><polygon points="146,8 168,20 146,32" fill="#98a2c3"/></svg></div>
        <div class="pipe-box" style="left:590px;width:470px" data-s="2" data-d="0.25">
          <div class="lbl">토큰</div>
          <div class="toks"><span>a</span><span>+</span><span>b</span><span>*</span><span>c</span></div></div>
        <div class="pipe-arrow" style="left:1075px" data-s="3" data-a="left"><b>파서</b>
          <svg width="170" height="40"><line x1="4" y1="20" x2="146" y2="20" stroke="#98a2c3" stroke-width="5"/><polygon points="146,8 168,20 146,32" fill="#98a2c3"/></svg></div>
        <div class="pipe-box" style="left:1260px;width:440px" data-s="3" data-d="0.25">
          <div class="lbl">구조 (트리)</div>
          <svg width="360" height="170" viewBox="0 0 360 170">
            <g stroke="#59617d" stroke-width="3"><line x1="180" y1="28" x2="90" y2="84"/><line x1="180" y1="28" x2="270" y2="84"/><line x1="270" y1="90" x2="220" y2="142"/><line x1="270" y1="90" x2="320" y2="142"/></g>
            <g font-family="JetBrains Mono" font-size="28" font-weight="700" text-anchor="middle">
              <circle cx="180" cy="26" r="23" fill="#151a30" stroke="#b794f6" stroke-width="3"/><text x="180" y="36" fill="#b794f6">+</text>
              <circle cx="90" cy="88" r="23" fill="#151a30" stroke="#4fd1c5" stroke-width="3"/><text x="90" y="98" fill="#4fd1c5">a</text>
              <circle cx="270" cy="88" r="23" fill="#151a30" stroke="#b794f6" stroke-width="3"/><text x="270" y="98" fill="#b794f6">*</text>
              <circle cx="220" cy="144" r="23" fill="#151a30" stroke="#4fd1c5" stroke-width="3"/><text x="220" y="154" fill="#4fd1c5">b</text>
              <circle cx="320" cy="144" r="23" fill="#151a30" stroke="#4fd1c5" stroke-width="3"/><text x="320" y="154" fill="#4fd1c5">c</text>
            </g></svg></div>
        <svg data-s="4" data-a="fade" width="40" height="120" style="position:absolute;left:1140px;top:225px"><line x1="20" y1="116" x2="20" y2="22" stroke="#b794f6" stroke-width="5"/><polygon points="8,24 20,2 32,24" fill="#b794f6"/></svg>
        <div class="gram-card" data-s="4"><div class="gh">문법</div>
          <div class="gb">Expr : Expr '+' Term | Term ;<br>Term : Term '*' Factor | Factor ;<br>…</div></div>
        <div class="formula" data-s="5"><div class="fb">문법</div><div class="fa">넣으면</div><div class="fb jl">장림</div><div class="fa">만들어 줌</div><div class="fb">파서</div></div>`,
      steps: [
        { cap: '컴퓨터가 코드를 읽을 때는 크게 두 단계를 거쳐요.' },
        { cap: '먼저 <b>렉서</b>가 글자들을 낱말 단위로 잘라요. 이 낱말을 <b>토큰</b>이라고 불러요.' },
        { cap: '다음으로 <b>파서</b>가 토큰들이 어떤 구조로 짜여 있는지 찾아내요.' },
        { cap: '파서가 구조를 찾으려면 기준이 있어야 해요. 그 기준이 <b>문법</b>이에요.' },
        { cap: '장림은 문법을 넣으면, 그 문법대로 읽는 파서를 만들어 주는 엔진이에요.' },
      ],
    },
    {
      id: 'korean',
      title: '문법이란?',
      html: `
        <div class="ko-words">
          <div class="ko-word" data-s="1" data-tc="2">철수가</div>
          <div class="ko-word" data-s="1" data-d="0.15" data-tc="2">밥을</div>
          <div class="ko-word" data-s="1" data-d="0.3" data-tc="2">먹는다</div>
        </div>
        <svg width="1700" height="140" style="position:absolute;left:0;top:120px">
          <g stroke="#59617d" stroke-width="3">
            <line data-s="3" data-a="draw" pathLength="1" x1="430" y1="20" x2="430" y2="120"/>
            <line data-s="3" data-a="draw" data-d="0.12" pathLength="1" x1="850" y1="20" x2="850" y2="120"/>
            <line data-s="3" data-a="draw" data-d="0.24" pathLength="1" x1="1270" y1="20" x2="1270" y2="120"/></g></svg>
        <div class="ko-labels">
          <div class="ko-label" data-s="3" data-d="0.3"><span>주어</span></div>
          <div class="ko-label" data-s="3" data-d="0.42"><span>목적어</span></div>
          <div class="ko-label" data-s="3" data-d="0.54"><span>서술어</span></div>
        </div>
        <div class="ko-rule" data-s="4"><div><span class="nt">문장</span> <span class="muted">→</span> <span class="nt">주어</span> <span class="nt">목적어</span> <span class="nt">서술어</span></div></div>
        <div class="legend" data-s="5">
          <div><span class="sw" style="background:var(--t)"></span>실제로 쓰인 낱말</div>
          <div><span class="sw" style="background:var(--nt)"></span>낱말을 묶어 부르는 이름</div>
        </div>`,
      steps: [
        { cap: '문법이 무엇인지 우리말 문장으로 먼저 볼게요.' },
        { cap: '"철수가 밥을 먹는다"에는 실제로 쓰인 낱말이 세 개 있어요.' },
        { cap: '이 낱말들을 <span class="nt">주어, 목적어, 서술어</span>라는 이름으로 묶어 부르죠.' },
        { cap: '"문장은 주어, 목적어, 서술어 순서로 온다" 같은 약속이 바로 문법 규칙이에요.' },
        { cap: '규칙에는 두 종류가 섞여 있어요. <span class="t">실제 낱말</span>과, 낱말을 <span class="nt">묶어 부르는 이름</span>이에요.' },
      ],
    },
    {
      id: 'grammar',
      title: '프로그래밍 언어의 문법',
      html: `
        <div class="gram" data-s="1">${G('Expr')}   ${P(':')} ${G('Expr')} ${T("'+'")} ${G('Term')}     ${P('|')} ${G('Term')}   ${P(';')}
${G('Term')}   ${P(':')} ${G('Term')} ${T("'*'")} ${G('Factor')}   ${P('|')} ${G('Factor')} ${P(';')}
${G('Factor')} ${P(':')} ${T("'('")} ${G('Expr')} ${T("')'")}      ${P('|')} ${T('id')}     ${P(';')}</div>
        <div class="gram-notes" data-s="2">
          <div><code>:</code>왼쪽은 오른쪽처럼 생겼다</div>
          <div><code>|</code>또는</div>
        </div>
        <div class="kind-card t" style="top:30px" data-s="3" data-a="right"><h3>단말 · Terminal</h3>
          <p>코드에 실제로 나오는 낱말<br><code>'+'  '*'  '('  ')'  id</code></p></div>
        <div class="kind-card t" style="top:250px" data-s="4" data-a="right"><h3><code>id</code></h3>
          <p><code>a</code>, <code>b</code>처럼 이름 하나에 맞는 단말</p></div>
        <div class="kind-card nt" style="top:440px" data-s="5" data-a="right"><h3>비단말 · NonTerminal</h3>
          <p>낱말을 묶어 부르는 이름<br><code>Expr  Term  Factor</code></p></div>`,
      steps: [
        { cap: '프로그래밍 언어의 문법도 생김새가 같아요. 덧셈과 곱셈 식을 읽는 작은 문법을 볼게요.' },
        { cap: '<code>:</code>는 "왼쪽은 오른쪽처럼 생겼다", <code>|</code>는 "또는"이라는 뜻이에요.' },
        { cap: '<code>\'+\'</code>, <code>\'*\'</code>, 괄호, <code>id</code>처럼 코드에 실제로 나오는 낱말을 <span class="t">단말(Terminal)</span>이라고 해요.' },
        { cap: '<code>id</code>는 <code>a</code>나 <code>b</code>처럼 이름 하나에 맞는 단말이에요.' },
        { cap: '<code>Expr</code>, <code>Term</code>, <code>Factor</code>처럼 낱말을 묶어 부르는 이름은 <span class="nt">비단말(NonTerminal)</span>이라고 해요.' },
      ],
    },
    {
      id: 'tree',
      title: '잎과 가지',
      html: `${treeSvg}
        <div class="tree-legend">
          <div class="kind-card t" style="position:relative;left:0" data-s="2" data-a="right"><h3>잎 = 단말</h3><p>더 쪼개지지 않는 낱말</p></div>
          <div class="kind-card nt" style="position:relative;left:0" data-s="3" data-a="right"><h3>가지 = 비단말</h3><p>아래로 더 펼쳐지는 이름</p></div>
          <div class="quote" style="font-size:38px;padding:26px 30px" data-s="4">문법의 기호는<br>딱 두 종류</div>
        </div>`,
      steps: [
        { cap: '<code>a + b</code>를 이 문법으로 읽으면 이런 트리가 나와요.' },
        { cap: '끝에 달린 잎은 <span class="t">단말</span>이에요. 더 쪼개지지 않는 낱말이죠.' },
        { cap: '중간의 가지는 <span class="nt">비단말</span>이에요. 아래로 더 펼쳐지는 이름이죠.' },
        { cap: '문법에 나오는 기호는 이렇게 단말과 비단말, 딱 두 종류예요.' },
      ],
    },
    {
      id: 'design',
      title: '저자의 설계 출발점',
      html: `
        <div class="design-quote quote" style="font-size:44px" data-s="2">서로 다른 구체적인 것들이 보이면,<br>그들을 하나로 묶는 추상 클래스부터 잡는다.
          <small>매뉴얼 심화 과정 'Symbol' 장에 적힌 저자의 설계 습관</small></div>
        <div class="group-outline" data-s="3" data-a="fade"><span>둘 다 "문법에 나오는 기호"</span></div>
        <svg width="1700" height="200" style="position:absolute;left:0;top:345px;overflow:visible">
          <line data-s="4" data-a="draw" data-d="0.3" pathLength="1" x1="850" y1="104" x2="580" y2="170" stroke="#f6c344" stroke-width="4"/>
          <line data-s="4" data-a="draw" data-d="0.3" pathLength="1" x1="850" y1="104" x2="1120" y2="170" stroke="#f6c344" stroke-width="4"/></svg>
        <div class="design-box" style="left:660px;top:290px" data-s="4" data-a="pop"><div class="box sym" style="border-style:dashed">Symbol<span class="abstract-tag">추상</span><small>공통 부모</small></div></div>
        <div class="design-box" style="left:390px;top:515px" data-s="1"><div class="box t">Terminal<small>단말 · 잎</small></div></div>
        <div class="design-box" style="left:930px;top:515px" data-s="1" data-d="0.15"><div class="box nt">NonTerminal<small>비단말 · 가지</small></div></div>`,
      steps: [
        { cap: '이제 두 기호를 코드로 옮길 차례예요. 그런데 저자는 두 클래스부터 만들지 않았어요.' },
        { cap: '매뉴얼에는 저자의 설계 습관이 이렇게 적혀 있어요.' },
        { cap: '단말과 비단말은 하는 일이 다르지만, 둘 다 "문법에 나오는 기호"라는 점은 같아요.' },
        { cap: '그래서 두 기호의 공통 부모인 <b>Symbol</b>을 먼저 잡았어요.<br>둘이 함께 쓰는 부분을 한곳에 모으기 위해서예요.' },
      ],
    },
    {
      id: 'code-skeleton',
      kind: 'ide',
      steps: [
        {
          cap: '편집기로 가요. 먼저 <code>RegularGrammar</code> 폴더에 <code>Symbol.cs</code>를 만들어요.',
          ops: [
            { newFile: SYM },
            { type: [
              'using System;',
              '',
              'namespace Janglim.FrontEnd.RegularGrammar',
              { id: 'ns-open', t: '{' },
              { id: 'cls', t: '    public abstract class Symbol' },
              { id: 'cls-open', t: '    {' },
              { id: 'cls-close', t: '    }' },
              { id: 'ns-close', t: '}' },
            ] },
          ],
        },
        {
          cap: '<code>abstract</code>는 "공통 설계도일 뿐, 혼자서는 만들 수 없다"는 표시예요.',
          ops: [{ hl: ['cls'] }, { note: { line: 'cls', text: '추상 클래스' } }, { check: 'symbol' }],
        },
        {
          cap: '이제 두 구체 클래스를 만들어요.<br>클래스 이름 뒤에 <code>: Symbol</code>을 붙여서 Symbol을 물려받게 해요.',
          ops: [
            { newFile: TER },
            { type: ['using System;', '', 'namespace Janglim.FrontEnd.RegularGrammar', '{', { id: 't-cls', t: '    public class Terminal : Symbol' }, '    {', '    }', '}'] },
            { newFile: NT },
            { type: ['using System;', '', 'namespace Janglim.FrontEnd.RegularGrammar', '{', { id: 'nt-cls', t: '    public class NonTerminal : Symbol' }, '    {', '    }', '}'] },
            { hl: ['nt-cls'] },
          ],
        },
        {
          cap: '지금은 속이 빈 껍데기예요. 안은 다음 편부터 하나씩 채워요.',
          ops: [{ check: 'kids' }],
        },
        {
          cap: '정말 Symbol을 직접 만들 수 없는지, 연습용 <code>Program.cs</code>에서 확인해 볼게요.',
          ops: [
            { newFile: PRG },
            { type: ['using Janglim.FrontEnd.RegularGrammar;', '', { id: 'mk', t: 'var s = new Symbol();' }] },
          ],
        },
        {
          cap: '빌드하면 컴파일러가 바로 막아요. 추상 클래스는 직접 만들 수 없다는 오류 <code>CS0144</code>예요.',
          ops: [
            { build: { cmd: 'dotnet build Sandbox', out: BUILD_FAIL } },
            { hl: ['mk'] },
            { note: { line: 'mk', text: '추상 클래스는 직접 못 만들어요' } },
          ],
        },
        {
          cap: '<code>Terminal</code>로 만들면 통과해요.<br>Terminal도 Symbol의 한 종류라서 Symbol 변수에 담을 수 있어요.',
          ops: [
            { replace: { line: 'mk', t: 'Symbol s = new Terminal();' } },
            { build: { cmd: 'dotnet build Sandbox', out: BUILD_OK } },
            { check: 'check' },
          ],
        },
      ],
    },
    {
      id: 'identity',
      title: '첫 번째 공통 부분: 정체성',
      html: `
        <div class="id-left">
          <div class="id-q" data-s="2">파서가 계속 묻는 것:<br><span class="sym">이 기호 <span class="mono">==</span> 저 기호 ?</span></div>
          <div class="rename" data-s="3"><span class="chip t">'+'</span><span class="arr">보이는 이름을 바꾸면</span><span class="chip t">plus</span></div>
          <div class="id-warn" data-s="3" data-d="0.4">이름으로 비교했다면, 다른 기호처럼 보여요</div>
        </div>
        <div class="student" data-s="5" data-a="right"><h4>비유: 학생 카드</h4>
          <div class="row"><span>이름</span><span><s>김철수</s> → 김민수</span></div>
          <div class="row"><span>학번</span><span>20190042 <span class="ok">그대로</span></span></div></div>
        <div class="id-split" data-s="4"><div class="box t" style="font-size:36px">보이는 이름<small>바뀔 수 있음</small></div><div class="ne">≠</div><div class="box sym" style="font-size:36px">정체성 번호<small>UniqueKey · 바뀌지 않음</small></div></div>`,
      steps: [
        { cap: '부모를 만들었으니, 이제 두 기호가 함께 쓸 것을 Symbol에 채워요. 첫째는 정체성이에요.' },
        { cap: '파서는 일하는 내내 "이 기호와 저 기호가 같은가?"를 물어요.' },
        { cap: '이름으로 비교하면 쉽지만, 이름은 바뀔 수 있어요.<br>화면에 <code>+</code> 대신 <code>plus</code>라고 보여 주고 싶을 수도 있죠.' },
        { cap: '그래서 화면에 보이는 이름과 진짜 정체성을 나눠요. 정체성은 번호 하나로 정해요.' },
        { cap: '학생 이름은 바뀌어도 학번은 그대로인 것과 같아요.' },
      ],
    },
    {
      id: 'code-identity',
      kind: 'ide',
      steps: [
        {
          cap: 'Symbol에 정체성 번호 <code>UniqueKey</code>를 넣어요.',
          ops: [
            { closeTerm: true },
            { open: SYM },
            { type: [{ id: 'key', t: '        public UInt32 UniqueKey { get; internal set; } = UInt32.MaxValue;' }], after: 'cls-open' },
            { hl: ['key'] },
          ],
        },
        {
          cap: '<code>internal set</code>이라서 번호는 엔진 안에서만 정할 수 있어요.<br>번호를 나눠 주는 쪽은 뒤 편에서 만들어요.',
          ops: [{ hl: ['key'] }, { note: { line: 'key', text: '번호는 엔진 안에서만 정해요', below: true } }, { check: 'key' }],
        },
        {
          cap: '생성자는 <code>protected</code>로 둬요. Symbol을 물려받은 클래스만 부를 수 있어요.',
          ops: [
            { type: ['', { id: 'ctor', t: '        protected Symbol()' }, '        {', { id: 'ctor-close', t: '        }' }], after: 'key' },
            { hl: ['ctor'] },
          ],
        },
        {
          cap: '이제 같음 비교를 만들어요. 기준은 딱 하나, UniqueKey예요.',
          ops: [
            { type: [
              '',
              { id: 'eq1', t: '        public bool Equals(Symbol other)' },
              '        {',
              '            if (object.ReferenceEquals(other, null)) return false;',
              '',
              { id: 'eq1-cmp', t: '            return this.GetHashCode() == other.GetHashCode();' },
              '        }',
              '',
              { id: 'hash', t: '        public override int GetHashCode() => (int)this.UniqueKey;' },
              '',
              { id: 'eq2', t: '        public override bool Equals(object obj)' },
              '        {',
              '            bool result = false;',
              '',
              '            if (obj is Symbol)',
              '            {',
              '                Symbol right = obj as Symbol;',
              '',
              { id: 'eq2-cmp', t: '                result = this.GetHashCode() == right.GetHashCode();' },
              '            }',
              '',
              '            return result;',
              { id: 'eq2-close', t: '        }' },
            ], after: 'ctor-close', cps: 280 },
          ],
        },
        {
          cap: '해시 값이 곧 UniqueKey라서, 두 Equals는 결국 번호끼리 비교하는 셈이에요.',
          ops: [
            { scroll: 'eq1-cmp' },
            { hl: ['hash', 'eq1-cmp', 'eq2-cmp'], keep: false },
            { note: { line: 'hash', text: '해시 = UniqueKey', below: true } },
          ],
        },
        {
          cap: '<code>==</code>와 <code>!=</code>도 같은 기준을 따르게 해요. 한쪽이 null이어도 안전하게 비교해요.',
          ops: [
            { type: [
              '',
              { id: 'op-eq', t: '        public static bool operator ==(Symbol left, Symbol right)' },
              '        {',
              '            if (object.ReferenceEquals(left, null))',
              '            {',
              '                return object.ReferenceEquals(right, null);',
              '            }',
              '',
              '            return left.Equals(right);',
              '        }',
              '',
              { id: 'op-ne', t: '        public static bool operator !=(Symbol left, Symbol right)' },
              '        {',
              '            if (object.ReferenceEquals(left, null))',
              '            {',
              '                return !object.ReferenceEquals(right, null);',
              '            }',
              '',
              '            return !left.Equals(right);',
              '        }',
            ], after: 'eq2-close', cps: 280 },
          ],
        },
        {
          cap: '같은지 판단하는 길은 모두 UniqueKey로 모여요.<br>보이는 이름이 바뀌어도 같은 기호는 계속 같은 기호예요.',
          ops: [
            { scroll: 'key' },
            { hl: ['key', 'hash'], keep: false },
            { note: { line: 'key', text: '정체성 번호', below: true } },
          ],
        },
        {
          cap: '빌드해서 확인해요. 오류 없이 통과해요.',
          ops: [{ build: { cmd: 'dotnet build Sandbox', out: BUILD_OK } }, { check: 'eq' }],
        },
      ],
    },
    {
      id: 'recap',
      title: '오늘 만든 것',
      html: `
        <div class="recap">
          <div class="pt" data-s="2"><span class="no">1</span><span>문법의 기호는 <span class="t">단말</span>과 <span class="nt">비단말</span> 두 종류</span></div>
          <div class="pt" data-s="3"><span class="no">2</span><span>저자는 두 기호의 공통 부모 <span class="sym">Symbol</span>을 추상 클래스로 먼저 잡았다</span></div>
          <div class="pt" data-s="4"><span class="no">3</span><span>같은 기호인지는 이름이 아니라 <span class="sym">UniqueKey</span> 번호로 판단한다</span></div>
        </div>
        <div class="roadmap" data-s="5" data-a="right"><h4>class Symbol</h4>
          <div class="rg"><span>정체성 <small>UniqueKey</small></span><span class="st on">1편</span></div>
          <div class="rg"><span>같음 <small>Equals · == · !=</small></span><span class="st on">1편</span></div>
          <div class="rg later"><span>표현 <small>글자로 보여 주기</small></span><span class="st off">다음 편부터</span></div>
          <div class="rg later"><span>잇기 · 고르기 <small>+ |</small></span><span class="st off">NonTerminal 다음</span></div>
          <div class="rg later"><span>수량자 <small>? * +</small></span><span class="st off">NonTerminal 다음</span></div>
        </div>`,
      steps: [
        { cap: '오늘 만든 것을 정리해 볼게요.' },
        { cap: '하나, 문법의 기호는 단말과 비단말 두 종류예요.' },
        { cap: '둘, 저자는 두 기호의 공통 부모인 Symbol을 추상 클래스로 먼저 잡았어요.' },
        { cap: '셋, 두 기호가 같은지는 이름이 아니라 UniqueKey 번호로 판단해요.' },
        { cap: 'Symbol은 모두 다섯 묶음으로 완성돼요. 오늘은 그중 두 묶음을 채웠어요.' },
      ],
    },
    {
      id: 'history',
      title: '실제 기록',
      html: `
        <div class="timeline">
          <div class="bar" data-s="1" data-a="grow" data-dur="1.2"></div>
          <div class="mk" style="left:16%" data-s="2"><div class="dot"></div><div class="d">2019. 8. 9.</div><div class="w">저장소 초기 커밋<br>Symbol 설계가 이미 들어 있음</div></div>
          <div class="mk" style="left:58%" data-s="3" data-d="0.2"><div class="dot"></div><div class="d">2026. 6. 27.</div><div class="w">이름공간 Parse → Janglim</div></div>
          <div class="mk" style="left:88%" data-s="3" data-d="0.4"><div class="dot" style="border-color:var(--good)"></div><div class="d">지금</div><div class="w">같은 구조 그대로</div></div>
        </div>
        <div class="compare">
          <div class="cmp" data-s="3"><div class="who">2019</div><div class="code"><div class="ln"><span class="k">internal</span> <span class="ty">UInt32</span> uniqueKey = <span class="n">0xffffffff</span>;</div><div class="ln"><span class="k">public override int</span> GetHashCode() =&gt; (<span class="k">int</span>)<span class="k">this</span>.uniqueKey;</div></div></div>
          <div class="cmp" data-s="3" data-d="0.3"><div class="who">지금</div><div class="code"><div class="ln"><span class="k">public</span> <span class="ty">UInt32</span> UniqueKey { <span class="k">get</span>; <span class="k">internal set</span>; } = <span class="ty">UInt32</span>.MaxValue;</div><div class="ln"><span class="k">public override int</span> GetHashCode() =&gt; (<span class="k">int</span>)<span class="k">this</span>.UniqueKey;</div></div></div>
        </div>
        <div class="next-ep" data-s="4"><span class="tag">다음 편</span>2편 · <span class="t">Terminal</span> — 더 쪼개지지 않는 잎</div>`,
      steps: [
        { cap: '이 설계는 언제부터 있었을까요? GitHub 기록을 따라가 볼게요.' },
        { cap: '2019년 8월 9일, 저장소의 초기 커밋에 Symbol이 이미 들어 있어요.' },
        { cap: '그때는 필드 <code>uniqueKey</code>, 지금은 속성 <code>UniqueKey</code>예요. 번호로 비교한다는 생각은 그대로예요.' },
        { cap: '다음 편에서는 두 기호 중 더 단순한 <span class="t">Terminal</span>부터 채워 볼게요.' },
      ],
    },
    {
      id: 'credits',
      noHeader: true,
      html: `
        <div class="credits">
          <img class="orchid" src="../../docs/images/orchid.png" alt="" data-s="1" data-a="pop">
          <div class="cr" data-s="1" data-d="0.2">
            <div class="k">엔진 설계 · 코드</div><div class="v">장림 저자 (AJ-comp), 2019년부터</div>
            <div class="k">코드</div><div class="v mono">github.com/AJ-comp/Compiler</div>
            <div class="k">매뉴얼</div><div class="v mono">aj-comp.github.io/Compiler</div>
            <div class="k">해설 정리 · 화면</div><div class="v">AI 보조 (Claude)</div>
          </div>
          <div class="ai-note" data-s="1" data-d="0.4">화면의 타이핑은 저자의 실제 코드를 순서대로 다시 쌓아 보인 재연입니다.<br>빌드 결과는 같은 코드를 실제로 빌드한 출력입니다.</div>
        </div>`,
      steps: [
        { cap: '장림 엔진의 설계와 코드는 저자가 직접 작성했어요.<br>이 영상의 해설 정리와 화면 구성은 AI의 도움을 받았어요.', extra: 1.5 },
      ],
    },
  ],
};
