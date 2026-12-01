---
layout: post
title: 포마피 - < 씬은 그대로 두고 서버 안쪽만 나누기 >
subtitle: "팀원이 어디부터 고칠지 알 수 있도록 경기·전투·해석·통신의 경계를 다시 긋기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/00-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, C#, Architecture, Refactoring]
---

## 개요

1편에서는 체력이 0이 됐을 때 전투는 승패만 계산하고 경기 진행이 종료를 확정하기로 정했는데, 코드는 여전히 `MatchController.Step()` 한 곳에서 둘을 같이 하고 있었다. 2편에서는 서버와 클라이언트를 어셈블리로 나누면서, 연결을 받는 `MatchRoot`는 둘이 함께 쓰는 파일로 남겨 두고 다음 단계로 미뤘다. 미뤄 둔 이 두 가지를 한 번에 정리하게 된 건, 팀원이 서버 파일을 열어 보고 뭐부터 해야 할지 모르겠다고 하면서였다.

## 어디까지가 내 일인지 파일로 보이지 않았다

서버 쪽 작업은 지금 대부분 내가 맡고 있고, 팀원은 전투 연출과 동기화를 맡고 있다. 그런데 전투를 손보려고 해도 경기 진행, 전투 계산, 작전 해석, TCP 통신이 몇 개 파일에 섞여 있어서, 고치려는 줄이 다른 기능까지 건드리는지 매번 따라 읽어야 했다. 그래서 팀원 작업을 재개하기 전에 나누는 일부터 하기로 했다.

![Figma 보드 S-9, 리팩토링 전 서버 구조. MatchRoot와 ArenaWire가 통신·접속·루프·전송·기록·로컬 클라를 겸하고, MatchController 한 클래스가 경기 진행과 전투를 함께 덮는다. PlayerState와 공간 포트 칸은 비어 있다.](/assets/images/pomapy/14-figma-before.webp){: style="width: 100%; max-width: 860px; height: auto;" }

기준은 기획 단계에서 정해 둔 목표 구조였고, 지금 코드를 같은 격자에 올려 어긋난 곳을 짚었다.

![Figma 보드 S-10, 기획 목표 구조. 가운데 Match 모듈과 Battle Core·Strategy는 Unity와 네트워크를 모르고, 바깥의 통신·기록·LLM·공간 어댑터만 포트로 이어진다. 각 칸에 R1~R5 단계가 표시돼 있다.](/assets/images/pomapy/15-figma-target.webp){: style="width: 100%; max-width: 860px; height: auto;" }

어긋난 곳을 지금 파일 → 목표 모듈로 짝지어 PR 다섯 개로 나눠 맡겼다.

![Figma 보드 S-11, 리팩토링 순서. 왼쪽은 지금 파일과 목표 모듈, 담당의 대응표이고, 오른쪽은 R1 Strategy 포트, R2 통신·세션, R3 Battle Core, R4 상태 모델과 BattleEvent, R5 기록 포트, R6 통신 라이브러리 결정 순서다.](/assets/images/pomapy/16-figma-order.webp){: style="width: 100%; max-width: 860px; height: auto;" }

## 결정은 소통창구 한 곳에 모았다

처음에는 정할 게 생기면 각자의 Figma 페이지에 댓글로 남겼다. 그런데 기존 결정이 필요할 때마다 상대가 다른 페이지를 돌아다니며 확인하고 거기에 또 댓글을 다는 게 불편해서, 메인 페이지에 소통창구를 따로 만들었다. 질문 카드를 올려 둘이 답을 달고, 정해지면 결론과 반영한 PR을 한 줄로 옮긴다. `MatchRoot`처럼 같이 쓰는 파일을 고치기 전의 예약도 여기에 올린다.

![Figma 소통창구의 정해짐 칸. 검수 방식, 통신 유지, 상대 작전 비공개, 예고 공격 처리, 승패와 종료 분리, 행동 ID, 해석 취소 수정 승인 같은 결정이 한 줄씩 쌓이고, 각 줄에 반영한 PR이나 보드가 적혀 있다. 아래는 새 안건 템플릿으로, 질문 하나에 나와 팀원의 답, 결론 칸이 있다. 이름은 블로그용으로 가렸다.](/assets/images/pomapy/22-figma-channel.webp){: style="width: 100%; max-width: 560px; height: auto;" }

## 종료는 경기 진행이 한 번만 확정한다

![Figma 보드 A-6, Step → Outcome. 지금은 Step() 한 함수가 전투와 종료를 함께 하고, 제안은 Tick()이 Fighting일 때만 Step을 부르고, Step은 Outcome만 돌려주고, Finish가 결과 문구와 종료 기록을 한 번만 남긴다. 오른쪽은 Outcome 다섯 값과 화면 문구다.](/assets/images/pomapy/17-figma-outcome.webp){: style="width: 100%; max-width: 960px; height: auto;" }

전투 계산은 `BattleSimulation`으로 옮겨서, 팀원이 전투를 고칠 때 열 파일도 이 하나가 됐다.

## 씬이 보는 겉은 그대로 두고 안만 나눴다

`MatchRoot`는 씬과 프리팹이 참조하는 컴포넌트라, 공개 멤버 이름이 바뀌면 둘이 같이 쓰는 씬까지 고쳐야 한다. 그래서 겉은 그대로 두고 안에서 하던 일만 옮겼다.

![전에는 MatchRoot 하나가 298줄로 TCP 접속, 경기 루프와 전송, 기록, 화면 갱신을 모두 했다. 후에는 MatchRoot가 씬이 보는 공개 멤버만 유지한 채 약 120줄이 되고, 경기 루프와 좌석별 전송은 ServerRoot, TCP 접속은 TcpSeatListener, 수신과 화면 갱신은 ClientRoot가 맡는다.](/assets/images/pomapy/05-root-split.svg){: style="width: 100%; max-width: 720px; height: auto;" }

좌석 상태를 담는 `Seat`도 같은 이유로 클래스를 쪼개지 않고 `partial`로 파일만 나눴다.

![고른 방법은 partial class로, Seat 하나를 PlayerState.cs(변경 기회, 초안, 해석 상태)와 FighterState.cs(HP, 위치, 쿨다운, 행동) 두 파일에 나눠 seat.hp와 JSON 필드가 그대로다. 클래스를 Player와 Fighter로 쪼개면 seat.fighter.hp처럼 경로가 바뀌어 화면 코드와 통신 형식을 모두 고쳐야 한다.](/assets/images/pomapy/07-seat-partial.svg){: style="width: 100%; max-width: 720px; height: auto;" }

## 포트는 바뀔 수 있는 곳에만 뒀다

위 목표 구조에서 바깥 칸( 통신, 기록, LLM )만 인터페이스 뒤에 뒀다. LLM 포트를 떼어 내니 키 없이 가짜 모델로 해석 단계를 바로 돌릴 수 있게 됐고, 정상 통과부터 수정, 실패, 모델 오류, 취소까지 여섯 경우를 테스트로 고정했다. 통신은 처음에 러프하게 TCP로 정했던 거라 이번에 NGO로 갈지 다시 봤는데, 실질적인 필요성도 의존성을 늘릴 만한 메리트도 없어서 보류했다.

## 나눈 뒤에도 같은 게임인지 확인했다

원래부터 실패하던 벽 이동 테스트가 있었는데, 전투 코드를 옮긴 뒤에도 기대값 4.0, 실제 3.99999738로 똑같이 실패했다. 이동 계산은 소수점 끝자리까지 그대로였다.

서버와 클라이언트가 나뉘면서 둘을 한 테스트 안에 따로 띄울 수 있게 됐다.

![PlayMode 테스트 하나 안에서 ServerRoot와 TcpSeatListener가 빈 포트로 뜨고, ClientRoot A와 B가 붙는다. 서버는 ViewFor로 좌석마다 상대 원문·해석·단계를 비운 복사본을 보내고, 테스트는 상대 작전이 비어 있는지, 두 화면의 체력이 같은지, Hit 이벤트를 받는지 확인한다.](/assets/images/pomapy/09-loopback.svg){: style="width: 100%; max-width: 720px; height: auto;" }

상대 작전은 경기가 끝난 뒤에만 보여 주기로 정해 뒀었다. 싸우는 도중에 알려 주면 심리전은 걸 수 있겠지만 불쾌감이 더 클 것 같았다. 그런데 코드 검토에서 서버가 상태 전체를 양쪽에 그대로 보내고 있어서, 화면에만 안 보일 뿐 받은 데이터에는 상대 작전이 들어 있다는 게 나왔다. 클라이언트는 고칠 수 있는 쪽이니, 보내기 직전에 서버가 좌석마다 복사본을 만들어 상대 칸을 비우도록 했다( `ViewFor` ).

## 소감

팀원이 막힌 곳을 풀어 주려고 시작한 정리였는데, 나누고 보니 1편과 2편에서 다음으로 미뤄 둔 것들까지 같이 끝나 있었다. 씬은 한 줄도 건드리지 않았고, 팀원이 전투를 고칠 때 열 파일은 `BattleSimulation` 하나가 됐다.

## 더 읽어볼 만한 것

- [포마피 · 두 사람이 끝까지 만들 수 있는 분담]({% post_url 2026-11-30-pomapy-01-collaboration %})
- [포마피 · 서버에 둔 키와 클라이언트에서 뺀 코드]({% post_url 2026-11-30-pomapy-02-server-build %})
- [포마피 · 생각대로 안 움직여서 웃겼던 첫 대전]({% post_url 2026-12-01-pomapy-05-first-match %})
- 포마피 PR: [종료 확정 #9](https://github.com/ys143112/pomapy/pull/9) · [상대 작전 가리기 #12](https://github.com/ys143112/pomapy/pull/12) · [LLM 포트 #13](https://github.com/ys143112/pomapy/pull/13) · [서버·클라이언트 루트 #14](https://github.com/ys143112/pomapy/pull/14) · [전투 분리 #15](https://github.com/ys143112/pomapy/pull/15) · [상태 모델 #16](https://github.com/ys143112/pomapy/pull/16)
