---
layout: post
title: 포마피 - < 생각대로 안 움직여서 웃겼던 첫 대전 >
subtitle: "직접 빌드한 서버와 PC 두 대로 처음 붙어 본 경기 기록 읽기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/00-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, LLM, Playtesting, Multiplayer]
---

## 개요

닭으로 나간 판에서 스킬을 쓰고 빠졌다가 다시 치고 들어가라는 작전을 세 번 고쳐 적었는데, 세 번 다 해석이 거절됐다. 네 번째로 `카이팅` 세 글자만 적었더니 그건 한 번에 통과했다. 직접 빌드한 서버를 띄우고 팀원과 PC 두 대로 처음 붙어 본 날이었고, 동물이 생각대로 안 움직이거나 경기가 뻘쭘해질 때가 오히려 제일 재밌었다.

## 서버 하나에 PC 두 대

![Figma 보드 E4, 두 PC에서 같은 경기에 접속하기. 서버 PC에서 Windows Dedicated Server를 빌드해 실행하고, 서버를 켠 사람은 127.0.0.1로, 상대 PC는 서버 주소로 각자 Unity 에디터에서 접속한다.](/assets/images/pomapy/21-figma-two-pc.webp){: style="width: 100%; max-width: 960px; height: auto;" }

이렇게 붙은 네 판 중 두 판은 승부가 났고, 두 판은 90초를 다 채우고 무승부로 끝났다.

## 스킬을 넣은 문장이 자꾸 거절됐다

![Figma 보드 L-2, 서버 대전 2 · 닭 vs 코끼리. 오른쪽 해석 요청 목록에서 A(닭)의 스킬을 넣은 긴 문장 세 개는 JSON 이스케이프 오류로 거절되고 카이팅은 통과, 작전 변경 뒤 "공격과 스킬을 끊임없이 사용"은 거절되고 맞다이는 통과했다. 닭은 23.4초 만에 탈락했다.](/assets/images/pomapy/19-figma-chicken-elephant.webp){: style="width: 100%; max-width: 960px; height: auto;" }

길게 설명할수록 거절되고 두 글자를 적으면 통과하니, 하는 동안 꽤 웃겼다. 네 판을 합쳐 보면 거절은 대부분 같은 오류였다.

![Figma 보드 L-0, 플레이 기록 요약. 실제 경기 4판, 승 2 · 무 2, 작전 해석 요청 35건 중 거절 14건. 거절 이유는 JSON 이스케이프 오류 9건, 조건 6개 초과 2건, 기본 행동 위치·참거짓 비교·검토 단계 반려 각 1건이다.](/assets/images/pomapy/18-figma-playlog-summary.webp){: style="width: 100%; max-width: 960px; height: auto;" }

```text
작전 검증 실패 · Invalid property identifier character: \. Path 'stages[0].rules[0].all'
```

오류 위치가 매번 조건 배열( `all` )이라서, 모델이 조건 안의 따옴표를 `\"`로 이스케이프한 채 보낸 것으로 추정한다( 모델 응답 원문은 보지 못했다 ). 이 오류는 "스킬 쿨타임마다 사용"처럼 스킬 조건이 붙은 문장에 몰렸고, 수정 요청을 한 번 더 보내도 같은 실수를 반복했다.

## 둘 다 도망가면 경기가 끝나지 않는다

![Figma 보드 L-3, 서버 대전 3 · 소 vs 고양이. 27.1초에 고양이가 후퇴하면서 스킬만 사용으로 바꾼 뒤 95%를 후퇴했고, 소는 도망치다가 가까이 오면 공격 → 끝까지 쫓아가서 계속 공격 → 맞다이로 바꿨지만 스킬을 한 번도 쓰지 못하고 90초 무승부가 났다.](/assets/images/pomapy/20-figma-cow-cat.webp){: style="width: 100%; max-width: 960px; height: auto;" }

40초쯤부터는 소가 쫓아가는 쪽이었지만, 고양이가 1초에 1m 가까이 더 빠르니 거리를 좁히기 어려웠다. 이 판에서 소는 스킬을 한 번도 못 썼다. 다른 무승부 판도 고양이가 절반 넘게 뒤로 빠진 판이었다.

## 해석과 전투는 팀원에게 로그로 넘겼다

거절과 무승부 모두 해석 품질과 전투 쪽 문제인데, 이 둘은 팀원이 맡은 영역이다. 그래서 내가 손대지 않고, 이날 남은 서버 로그를 팀원에게 공유하는 데서 마무리했다.

## 소감

기록으로 세어 보면 거절도 무승부도 적지 않았는데, 플레이하는 동안에는 그런 순간들이 오히려 재밌었다. 긴 작전을 몇 번 고쳐 쓰다가 `맞다이`로 돌아서는 순간이나, 둘이 서로 도망만 다니다 시간이 끝나는 장면이 그랬다. 1편에서 미완이어도 기획한 걸 끝까지 만들어 보자고 했는데, 두 사람이 각자 PC에서 작전을 적고 붙어 보는 데까지는 왔다.

## 더 읽어볼 만한 것

- [포마피 · 두 사람이 끝까지 만들 수 있는 분담]({% post_url 2026-11-30-pomapy-01-collaboration %})
- [포마피 · 서버에 둔 키와 클라이언트에서 뺀 코드]({% post_url 2026-11-30-pomapy-02-server-build %})
- [포마피 · 씬은 그대로 두고 서버 안쪽만 나누기]({% post_url 2026-12-01-pomapy-04-server-refactor %})
- [포마피 저장소](https://github.com/ys143112/pomapy)
