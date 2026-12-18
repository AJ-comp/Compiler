# 장림 엔진, 처음부터 다시 쌓기 — 영상 시리즈

장림(Janglim) 엔진의 핵심 구조를 처음부터 다시 쌓아 보이는 한국어 영상 시리즈의 원본입니다.
엔진의 핵심 구조는 저자가 2019년부터 직접 설계하고 작성했습니다. 이 영상들은 저자의 실제 코드를
설계 순서대로 다시 타이핑해 보이면서, 왜 그렇게 만들었는지와 필요한 컴파일러 이론을 함께 설명합니다.
해설 정리와 화면 구성은 AI 보조로 만들었으며, 영상 끝의 크레딧에도 같은 구분을 밝힙니다.

## 화면 구성

- **칠판 장면**: 이론과 설계 의도를 그림으로 설명합니다.
- **편집기 장면**: 탐색기, 탭, 코드 창, 터미널, '이번 편에서 할 일' 목록이 있는 개발 화면입니다.
  저자의 실제 코드를 아주 빠르게 타이핑하고, 빌드 결과도 보여 줍니다.
- 자막은 화면 아래 띠에 나오고, 코드를 가리지 않습니다.

## 만드는 규칙

- 타이핑은 빠르게 합니다. 기본 속도는 초당 210자이고, 긴 블록은 초당 280자입니다.
  느린 타이핑을 지켜보게 하지 않는 것이 원칙입니다.
- 설명은 천천히 합니다. 자막마다 읽을 시간을 충분히 줍니다(`readingTime`, `player.js`).
- 편집기에 치는 코드는 저장소의 실제 코드와 한 줄 한 줄 같아야 합니다. 아직 채우지 않은 클래스는
  빈 껍데기로 두고, 다음 편에서 채웁니다. 연습용 `Sandbox/Program.cs`는 저장소에 없는 파일이라고 표시합니다.
- 빌드 결과는 같은 코드를 실제로 `dotnet build` 한 출력을 씁니다. 경로만 짧게 줄입니다.
- 설계 의도는 매뉴얼(`docs/ko/deep-*.md`)이 밝힌 만큼만, 그보다 세지 않게 말합니다.
  설계 결정을 말하는 문장에서는 '저자'를 주어로 둡니다(`AGENTS.md`).
- 용어: **'트리'라고 씁니다. '나무'라고 쓰지 않습니다.** 단말(Terminal)·비단말(NonTerminal)처럼
  처음 나올 때 한국어와 영어를 함께 씁니다.
- 색: 단말은 청록, 비단말은 보라, Symbol은 금색입니다(`docs/ko/grammar-reading.md`의 약속과 같음).
- 자막은 해요체로 씁니다. 두 줄까지 쓰고, 줄바꿈은 `<br>`로 직접 넣습니다.
  `render.cjs --check`가 저절로 줄이 바뀌는 자막을 찾아 줍니다.

## 파일

| 경로 | 내용 |
| --- | --- |
| `player/player.html`, `player/player.js` | 장면, 자막, 시간표를 만드는 재생기 |
| `player/ide.js` | 편집기 화면: 파일 만들기, 타이핑, 줄 바꾸기, 빌드, 강조, 메모, 할 일 체크 |
| `player/player.css` | 공통 화면 스타일 |
| `ep01-symbol/episode.js` | 1편의 장면, 자막, 편집기 작업 |
| `ep01-symbol/notes.md` | 1편의 근거와 저자 확인이 필요한 항목 |
| `tools/render.cjs` | MP4, 자막(.srt), 대본(.script.md)을 만드는 렌더러 |

## 렌더링

Playwright(Chromium)와 ffmpeg, 글꼴 Noto Sans CJK KR과 JetBrains Mono가 필요합니다.

```bash
node video/tools/render.cjs video/ep01-symbol/episode.js --text
```

```bash
node video/tools/render.cjs video/ep01-symbol/episode.js --check
```

```bash
node video/tools/render.cjs video/ep01-symbol/episode.js --frames 12,95.5
```

```bash
node video/tools/render.cjs video/ep01-symbol/episode.js
```

결과는 `video/<편>/out/`에 생기며 저장소에는 올리지 않습니다. 브라우저에서
`player/player.html?ep=../ep01-symbol/episode.js&play`를 열면 실시간으로 미리 볼 수 있습니다
(로컬 HTTP 서버로 열어야 합니다).

## 시리즈 순서 (초안)

매뉴얼 심화 과정의 순서를 따릅니다. 매뉴얼은 이 순서가 엔진을 만든 순서라고 설명합니다.
편 나누기는 저자와 확인하면서 조정합니다.

1. 문법을 코드로: Symbol, Terminal, 특별한 단말(ε, 끝 표시), NonTerminal, Concat, Single, Alter,
   `+`와 `|` 연산자, 수량자 `?` `*` `+`, KeyManager, Grammar와 정리 단계
2. 렉서: 토큰과 경계 정보
3. FIRST와 FOLLOW: 정의, 계산 규칙, 구현
4. LR 파서의 재료: LR 아이템, 상태, 클로저, GOTO, 정준 집합
5. 파싱 테이블: 만드는 법, 충돌, SLR, lookahead, CLR, LALR, 올 수 있는 토큰
6. 실제 파싱과 오류 처리
