# 1편 · Symbol — 근거와 확인할 것

## 근거

| 영상에서 말하는 것 | 근거 |
| --- | --- |
| 저자의 설계 습관 "서로 다른 구체적인 것들이 보이면, 그들을 하나로 묶는 추상 클래스부터 잡는다" | `docs/ko/deep-symbols.md` 18-25행 |
| Symbol을 Terminal·NonTerminal보다 먼저 잡았다 | `docs/ko/deep-symbols.md` 27-39행(매뉴얼의 서술). 실제 커밋 순서로는 확인할 수 없음: 2019년 8월 9일 초기 커밋에 세 클래스가 함께 들어 있음 |
| 보이는 이름과 정체성 번호를 나눈 이유(`+`를 `plus`로 보이게 바꾸는 예) | `docs/ko/deep-symbols.md` 67-76행 |
| `abstract class Symbol`, `UniqueKey`, `protected Symbol()`, `Equals`, `GetHashCode`, `==`, `!=` | `src/FrontEnd/Parse.FrontEnd/RegularGrammar/Symbol.cs` 5-26, 94-112행. 편집기에 치는 줄은 이 파일의 줄과 글자까지 같고 순서도 같음. 예외는 클래스 선언 줄 하나로, 인터페이스 목록(`: IShowable, IQuantifiable, IConvertableEbnfString`)은 그 기능을 만드는 뒤 편에서 붙임 |
| Terminal·NonTerminal이 Symbol을 물려받음 | `Terminal.cs` 5행, `NonTerminal.cs` 8행. 영상에서는 아직 빈 껍데기 |
| 하위 클래스가 같음 비교를 바꾸지 않음(그래서 "같음은 모두 UniqueKey") | `Terminal.cs`, `NonTerminal.cs`에 `Equals`/`GetHashCode` 재정의 없음. `NonTerminalSingle`의 재정의는 Symbol 계열이 아님(`NonTerminalConcat`을 물려받음) |
| 오류 `CS0144`와 빌드 성공 출력 | 영상과 같은 파일로 `dotnet build`(SDK 10.0.116)를 실행한 출력. 경로만 줄임 |
| 예제 문법 `Expr`/`Term`/`Factor`와 색 약속 | `docs/ko/grammar-reading.md` |
| 2019년 8월 9일 초기 커밋에 Symbol이 이미 있음, `internal UInt32 uniqueKey = 0xffffffff;` | 커밋 `f534b8f`의 `Parse/RegularGrammar/Symbol.cs` 7, 23행 |
| 2026년 6월 27일 이름공간 Parse → Janglim | 커밋 `ec6e7cd`(2026-06-27 02:27 +0900) |

## 저자 확인이 필요한 것

1. **개발 순서**: 영상은 매뉴얼 심화 과정의 순서(Symbol 뼈대 → Terminal·NonTerminal 껍데기 →
   정체성 → 같음 비교)대로 다시 쌓습니다. 실제로 이 순서로 만드셨는지, 다르게 만드셨다면 어떤
   순서였는지 알려 주시면 그대로 반영하겠습니다.
2. **설계 이유의 표현**: 매뉴얼은 "보이는 이름과 정체성을 나눈 이유"를 저자의 생각을 추정하는
   말투("~했을 거예요")로 적고 있습니다. 영상은 이것을 설명으로 씁니다. 실제 이유가 다르면 고치겠습니다.
3. **크레딧 이름**: 지금은 "장림 저자 (AJ-comp)"로 적었습니다. 원하시는 표기가 있으면 알려 주세요.
4. **`UInt32.MaxValue` 초기값의 뜻**: 영상은 "처음 값은 UInt32에서 가장 큰 수"라고만 말하고 의미는
   설명하지 않습니다. "아직 번호를 받지 않음"이라는 뜻이 맞으면 다음 편에서 그렇게 설명하겠습니다.
5. **Lucidchart 설계 다이어그램**: `Symbol.cs` 주석에 링크된 저자의 다이어그램을 영상 화면에
   직접 보여 줘도 되는지 알려 주세요.
