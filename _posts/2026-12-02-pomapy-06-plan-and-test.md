---
layout: post
title: 포마피 - < 기획은 다시 맞추고, 테스트는 빌드 없이 >
subtitle: "빠져 있던 Utility 단계, Steam 배포에 서버가 필요한 이유, 에디터 하나로 두 화면 테스트하기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/06-plan-and-test-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, LLM, Game-Design, Deployment, Multiplayer, Testing, Collaboration]
---

## 개요

팀원이 작전을 항목별 선택지로 고르게 바꿔 보는 PR을 설명해 줬는데, 들을수록 전투 AI가 기획과 다르게 돌아가는 것 같았다. 기획에서는 전투 중에 Utility AI가 매 틱 체력과 거리, 선호를 점수로 매겨 행동을 고르기로 했었다. 코드를 같이 보니 점수를 매기는 단계는 첫 커밋부터 없었고, 팀원도 Utility 기획을 잊고 있었다고 했다. 같은 날 Steam 배포 이야기가 나와서 배포 구조도 같이 맞췄고, 서버를 매번 빌드하지 않고 혼자 두 화면으로 테스트하는 방법도 붙였다.

## 기획엔 다섯 단계, 코드엔 네 단계

![Figma 보드 AI-1, 기획한 전투 AI와 지금 코드. 기획은 자연어 작전, StrategyCompiler, Rule Gate, Utility Scoring, ActionExecutor의 다섯 단계로 명시 지시는 규칙으로, 모호한 선호는 매 틱 점수로 다룬다. 지금 main은 자연어 작전, LLM 1회 해석, v2 규칙 JSON 다음에 Utility가 없어 첫 일치 규칙으로 바로 건너뛴다. 아래 숫자는 행동 4에서 20개 이상, 관측값 3에서 약 40, 단계 1에서 최대 8로 늘었지만 점수 판단 코드는 0줄이다.](/assets/images/pomapy/23-figma-ai-plan-vs-code.webp){: style="width: 100%; max-width: 960px; height: auto;" }

지금은 "적극적으로 공격해" 같은 모호한 문장도 확정할 때 LLM이 구체 규칙 몇 줄로 바꾸고 끝난다. 전투 중에 상황이 바뀌어도 선호를 다시 따지지 않는다. 기획에서는 실시간 판단을 Utility에 맡기기로 했는데, 그걸 LLM의 한 번 판단으로 줄여 버린 느낌이었다. 이 구조로 표현할 행동을 늘리려면 문장마다 매핑할 규칙도 같이 늘어난다.

팀원이 지금 프로젝트에는 Utility AI가 아예 안 쓰이고 있느냐고 물어서, 체력과 이동 거리, 선호도 같은 값을 점수로 만들어 지금 어떤 행동을 할지 고르는 AI라고 설명했다. LLM이 나오기 전부터 게임 회사들이 써 오던 방식이다. 팀원은 실시간 판단 AI와 작전 해석 AI가 다른 것 같다고 했고, 지금 코드에는 실시간 판단 AI가 없다는 데까지 같이 맞췄다.

## 선택지 방식은 형식 오류를 없애는 대신 표현력을 잃는다

팀원이 #23에서 작전을 항목별 선택지로 나눈 건, 해석 거절이 대부분 모델이 쓴 JSON 형식 오류였기 때문이다. 모델은 선택지 키만 고르고 서버가 실행 JSON을 조립하니 형식 오류는 구조상 생기지 않는다. 팀원도 단점을 유저가 자유롭게 전략을 짤 가능성을 접는 것이라고 봤다.

![Figma 보드 AI-2, 지금 구조에서 고칠 점. 1 실시간 판단이 확정 1회로 줄었다. 2 LLM 해석이 약하다, 해석 요청 35건 중 거절 14건, 그중 JSON 형식 오류 9건. 3 PR #23은 안정성을 얻고 표현력을 잃는다, 형식 오류 0 대신 최대 2단계·조건 1개. 4 작전이 비운 칸을 판단할 주체가 없다. 오른쪽 표는 v2 형식과 #23 선택지를 비교해 단계 수 8 대 2, 조건 묶기 AND 6 대 1, 선회 각도와 최우선 전환은 #23에서 표현할 수 없다.](/assets/images/pomapy/24-figma-ai-limits.webp){: style="width: 100%; max-width: 960px; height: auto;" }

## 해석을 점수로 넘기고, 매 틱 판단은 Utility에게

이 문제를 보다가 LLM 해석이 약한 것과 Utility가 빠진 게 연결돼 있다고 생각했다. 해석 자체를 점수화해서 같이 넘겨주면, Utility AI로 매 틱 더 나은 방향을 고를 수 있지 않을까 했다.

![Figma 보드 AI-3, 개선 방향. 확정 때 한 번은 서버 해석기가 원문을 명시 규칙(Hard)과 선호 점수(Soft)로 나누고, 전투 매 틱에는 관측, Rule Gate, 허용 후보, Utility 점수, 실행 순서로 간다. Hard는 점수로 뒤집지 않고, 선호 점수는 매 틱 상황과 곱해진다. 아래 예시는 체력 70%, 거리 1.3m에서 BasicAttack 0.90, Approach 0.62, StrafeLeft 0.35이고 Retreat는 Hard 조건이 아니라 후보에서 빠진다.](/assets/images/pomapy/25-figma-ai-utility.webp){: style="width: 100%; max-width: 960px; height: auto;" }

팀원이 보드에 올려 달라고 해서, #23의 선택지 구조는 그대로 두고 선호 질문을 더하는 제안과 같이 정할 것까지 올려 뒀다.

![Figma 보드 AI-4, PR #23의 선택지 구조를 Utility로 이어 쓴다. #23 선택지 질문에 선호 질문을 더하고, 서버가 Hard는 v2 규칙으로, Soft는 Utility 가중치로 조립하며, 선택지로 표현 못 하는 문장만 모델이 v2 JSON 전체를 쓴다. 병합 방향 비교표에서 권장안은 (가) 표현 못 하면 JSON 전체로 병합한 뒤 (다) Utility 선호 점수로 잇는 것이다.](/assets/images/pomapy/26-figma-ai-next.webp){: style="width: 100%; max-width: 960px; height: auto;" }

같은 날 팀원이 Utility 판단을 넣은 #28과, 작전 의도 조립과 검증을 다듬은 #29를 올렸다.

## #28은 코멘트할 게 없었고, #29는 반영을 요청했다

두 PR 모두 AI가 구현 내용과 문제점을 읽어 정리한 것을 보고 판단만 했다. #28은 #29에서 고친 부분도 있었고 지금 진행에 큰 문제가 없어 보여서 코멘트 없이 넘겼다.

#29는 실제 Gemini로 돌리는 해석 테스트 네 건 중 세 건이 실패했다. 하나는 무료 할당량( HTTP 429 )에 걸려 시간을 넘긴 것이고, 나머지 둘은 아래와 같았다.

```text
스키마  "distance": { "type": "object" }
응답    "distance": {}
검증    필요한 필드 min, max 없음 → 교정 재요청에도 같은 {}
```

응답 스키마가 중첩 객체를 `type`만으로 두면 모델이 빈 객체를 채운다. 중첩 객체마다 `properties`와 `required`를 적어야 막힌다.

다른 하나는 해석 계약을 새로 쓰면서 예시가 빠진 자리에서 나왔다. "도망가면서 때려"는 치고 빠지는 대신 계속 후퇴하며 치는 규칙이 됐고, "사거리 안이면 때려"는 근접 사거리가 아니라 스킬 사거리 조건으로 해석돼 한 번도 때리지 않았다. 가짜 모델 테스트는 흐름만 지나가서 둘 다 실제 모델로 돌린 뒤에야 보였다. 오류와 한계가 너무 분명해서 반영해 달라고 변경 요청을 남겼다.

## API 키를 맡길 곳이 서버밖에 없다

같은 날 팀원은 Steam까지 내고 싶다면서, 클라우드 서버를 빌리느니 작전 해석을 Jev로 돌리면 돈을 덜 쓸 수 있다고 했다. 불가능하지는 않지만, 서버 없이 가려면 통신 구조를 NGO로 다시 바꿔야 하고 Jev 키 관리도 더 까다로워진다. 멀티플레이인데 키를 맡아 관리할 주체가 없으니, 지금이야 우리끼리 하는 프로젝트라 괜찮아도 배포하면 키가 어떻게 털릴지 모른다.

![Figma 보드 ST-1, Steam 배포 추천 구조. 플레이어 PC의 Client A·B는 키와 판정 없이 Steam 인증 티켓과 명령만 보낸다. 클라우드 소형 VM 1대의 Linux Dedicated Server가 접속 게이트, 방 N개, 해석 게이트, StrategyCompiler를 돌리고 TYPESAFE_API_KEY와 Steam Web API 키는 서버 환경 변수에만 둔다. 바깥은 Steam Web API, Jev API, 선택 사항인 Steam Datagram Relay다. 아래에 비용은 VM 1대, 보안은 키와 판정이 서버에만, 남는 위험은 VM 1대 장애가 전체 중단이라고 적혀 있다.](/assets/images/pomapy/31-figma-steam-structure.webp){: style="width: 100%; max-width: 960px; height: auto;" }

배포까지 갈 거면 지금 구조를 더 정해 둬야 나중에 되돌리는 비용이 줄어든다고 봤다. 그래서 배치 안을 비교해 표로 보드에 올려 두기로 했다.

## 친선전이면 호스트 P2P, 공정하게 겨루려면 VM 한 대

![Figma 보드 ST-2, 배치 안 다섯 가지. ① 상시 VM 1대에 다중 방, ② 해석만 서버리스로 두고 호스트 P2P, ③ 해석 서비스와 양쪽 동시 계산, ④ 경기 때만 서버 기동, ⑤ 일반전은 ③·랭크전은 ①이나 ④를 섞는 안이다. 비교표에서 ②와 ③은 상시 서버 비용이 거의 0이지만 호스트가 판정을 조작할 수 있거나 양쪽이 상대 작전을 받는다. ①과 ④는 서버가 판정하고 원문을 서버만 가진다. 추천은 출시 초기 ①, 동시 접속이 늘면 ④이고 ②·③은 친구전·연습용이다.](/assets/images/pomapy/29-figma-steam-options.webp){: style="width: 100%; max-width: 960px; height: auto;" }

비교해 보니 선택지는 둘로 좁혀졌다.

| | 우리가 내는 비용 | 게임 |
|---|---|---|
| 친선전 위주 | API 키 비용만 | 호스트가 판정을 바꿔도 막을 수 없다 |
| 공정한 게임 | 서버 비용을 더 낸다 | 모르는 사람과도 공정하게 겨룰 수 있다 |

팀원은 친선전 쪽이 Minor On Air 때처럼 클라이언트에서 제멋대로 할 수 있다는 뜻이냐고 물었고, 맞다고 했다.

## 랭킹이 필요하다는 데서 서버 비용을 내기로 했다

팀원은 랭킹이나 경쟁이 있어야 하고, 점수가 쌓여야 오래 할 이유가 생긴다고 했다. 그걸 원하면 서버비를 내는 게 맞다. 점수를 쌓으려면 DB도 있어야 하는데, 서버에 같이 깔아 쓰면 비용이 거의 들지 않는다.

![Figma 보드 ST-1 아래, 월 비용 추정 · 출시 초기 · 12.02 조사. 게임 서버 VM은 서울 리전 소형 VPS 1 vCPU·1GB 약 5~6달러, 2GB 약 10~12달러. Jev 해석은 1달러 미만에서 수 달러. 트래픽은 VPS 기본 제공량 안. 합계 약 6~15달러다. 오른쪽에 0원 후보로 Oracle Always Free와, 동시 접속이 늘면 다시 계산할 시점이 적혀 있다.](/assets/images/pomapy/30-figma-steam-cost.webp){: style="width: 100%; max-width: 960px; height: auto;" }

비용은 2차 자료로 모은 추정이고 업체의 공식 가격표로 확인한 값은 아니다. Steam은 로비 서버는 대 주지만 거기에 판정을 검증하는 로직을 달 수는 없다. 무료로 시작하려면 Oracle 가입을 통과하거나 AWS 프리 티어 6개월을 쓰는 방법이 남는다. 나중에 다른 서버로 옮겨도 코드는 그대로고 배포 도구만 바뀐다.

그래서 게임을 완성한 다음 AWS에 가입하고 인증까지 마친 뒤, 사용자 관리에 팀원 계정을 초대하기로 했다.

## 빌드 세 단계를 Play 한 번으로

Node.js로 게임 서버를 만들 때는 실행 명령어 한 줄이면 서버가 떴다. Unity로 만든 포마피 서버는 테스트할 때마다 Server와 Client를 빌드하고, 서버 PC로 옮겨 실행한 뒤 PC 두 대에서 접속해야 했다. 정말 매번 빌드해야만 하는지, 더 쉬운 방법은 없는지 찾다가 에디터 하나에서 서버와 플레이어 둘을 같이 띄우는 Multiplayer Play Mode( MPPM )를 붙였다.

![Figma 보드 PR #27, 빌드 없이 혼자 두 화면 테스트. 전에는 Server·Client 빌드, 서버 PC에 복사·실행, PC 두 대에서 접속의 세 단계였다. 후에는 메뉴에서 두 화면 모드를 켜고 Play를 누르면 메인 에디터가 TCP 7777 서버와 관전 화면을 맡고, 추가 에디터 두 개가 127.0.0.1:7777로 플레이어 A와 B가 되어 접속한다. 처음 한 번만 Multiplayer Play Mode 창에서 Player 2·3을 켜 두면 된다.](/assets/images/pomapy/27-figma-pr27-two-screen.webp){: style="width: 100%; max-width: 960px; height: auto;" }

추가 에디터는 프로젝트를 `Library/VP/mppm<id>/` 아래에 복제해서 따로 뜨는 Unity 에디터다. 처음 켤 때는 복제와 컴파일 때문에 몇 분이 걸리고, 그다음부터는 Play를 누를 때마다 세 창이 같이 뜬다.

## 창은 세 개가 떴는데 플레이어 화면에는 "연결 종료"

처음 Play를 눌렀을 때 두 플레이어 창이 서버에 붙지 못했다. 원인을 찾다 보니 고칠 곳이 네 군데 나왔다.

![Figma 보드 PR #30, 두 화면 테스트 후속 수정. 왼쪽은 main에서 일어나던 일로, 경로로는 복제 에디터를 구분하지 못해 Player 2도 서버로 시작했고, 메인과 Player 2가 둘 다 7777을 열어 SocketException이 났고, 재로드 뒤에는 소켓만 남아 에디터를 재시작할 때까지 포트가 잠겼고, 두 화면 모드에서는 명령줄 테스트가 서버 모드로 시작해 실패했다. 오른쪽은 각각 CurrentPlayer.IsMainEditor로 판별, 메인만 서버, 재로드 직전 리스너 닫기, 명령줄 테스트는 항상 한 화면으로 고친 내용이다.](/assets/images/pomapy/28-figma-pr30-followup.webp){: style="width: 100%; max-width: 960px; height: auto;" }

처음에는 복제 에디터를 경로로 가렸다. 그런데 복제 에디터 안에서 `Application.dataPath`를 읽으면 메인 프로젝트의 `Assets` 경로가 나와서, Player 2도 자기를 메인으로 판단하고 7777에 서버를 하나 더 열려다 `SocketException`이 났다. MPPM 2.0은 Unity 6.3부터 엔진 모듈에 들어가 있어서, 판별은 거기 있는 API로 바꿨다.

```csharp
static bool AdditionalEditor => !Unity.Multiplayer.PlayMode.CurrentPlayer.IsMainEditor;
```

다른 하나는 Play 도중 스크립트가 다시 불러와질 때였다. 리스너를 가리키던 필드는 사라지는데 `TcpListener` 소켓은 닫히지 않아서, `netstat`으로 보면 에디터가 7777을 LISTENING으로 잡고 있는데 아무 연결도 처리하지 않았다. 클라이언트는 그 소켓에 붙었다가 "연결 종료"를 보고, 에디터를 껐다 켜기 전까지 풀리지 않았다. 재로드 직전에 리스너를 닫게 하고, 포트가 막혀 있으면 응답 없는 서버를 띄우는 대신 콘솔에 원인을 남기게 했다.

```csharp
void OnEnable() => UnityEditor.AssemblyReloadEvents.beforeAssemblyReload += ReleasePort;
void ReleasePort() { listener?.Dispose(); listener = null; }
```

두 화면 모드 스위치는 `EditorPrefs`에 뒀는데, Windows에서는 이 값이 레지스트리에 저장돼서 복제 에디터도 같은 값을 읽는다. 추가 에디터에 모드를 전달할 수 있는 대신 같은 PC에서 도는 명령줄 PlayMode 테스트도 이 값을 읽고 서버 모드로 시작해서, 입력 패널을 찾다가 `NullReferenceException`으로 실패했다. 명령줄 테스트( `Application.isBatchMode` )에서는 이 스위치를 무시하게 했다.

이 수정 두 건은 원래 #27에 올렸는데, #27이 병합된 뒤에 같은 브랜치로 올린 것이라 main에 들어가지 않았다. 나중에 빠진 걸 알고 새 브랜치에서 #30으로 다시 올렸다.

## 소감

기획 단계에서 같이 정한 전투 AI를 둘이 다르게 기억하고 있었다는 걸, 구조를 보드 한 장에 그려 놓고 이야기하면서 맞춰 갔던 게 기억에 남는다. 그 자리에서 팀원에게 이런 구조는 자주 확인하고 시각화해 달라고 하면 서로 공유하고 확인하기 편하다고 했다. 배포도 상상만 하고 끝낼 거면 지금 구조대로 구현해도 문제가 없지만, Steam에 내서 점수가 쌓이는 게임으로 가려면 서버는 빠질 수 없다. 테스트는 명령어 한 줄로 서버를 띄우던 때만큼은 아니어도, 빌드하고 옮기고 PC 두 대를 켜던 과정이 메뉴 하나와 Play 버튼으로 줄었다.

## 더 읽어볼 만한 것

- 포마피 PR: [선택지 방식 #23](https://github.com/ys143112/pomapy/pull/23) · [Utility 판단 #28](https://github.com/ys143112/pomapy/pull/28) · [작전 의도 조립 #29](https://github.com/ys143112/pomapy/pull/29) · [두 화면 테스트 #27](https://github.com/ys143112/pomapy/pull/27) · [후속 수정 #30](https://github.com/ys143112/pomapy/pull/30)
