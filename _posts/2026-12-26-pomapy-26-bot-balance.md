---
layout: post
title: 포마피 - < 저격수는 열 판에 세 판만 이기고 있었다 >
subtitle: "맵 크기, 발놀림, 직업 승률을 봇끼리 수천 판 붙여 보며 정하기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/26-balance-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Balance, Game-Design, Data-Analysis, Testing]
---

## 개요

저격수 32%, 환술사 67%. 봇끼리 붙여 보니 저격수는 열 판에 세 판을 겨우 이기고 환술사는 세 판에 두 판을 가져갔다.

저격수를 조금 세게 만들면 끝날 것 같은데, 이 승률은 맵이 얼마나 넓은지와 봇이 어떻게 움직이는지에 따라서도 달라진다. 그래서 맵 크기와 봇의 움직임부터 정하고 직업 승률은 맨 뒤에 맞췄다.

## 맵을 줄이면 동물은 커지고 도망칠 곳은 줄어든다

새 경기장 시안에 그린 동물은 지금 게임에서 보이는 것보다 두 배쯤 컸다. 게임에서도 그렇게 보이려면 맵을 줄여야 한다.

[![12×8m 맵. 동물이 작고 빨간 공격 범위 주변에 피할 공간이 넓다.](/assets/images/pomapy/26-size-12.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-12.jpg)
[![8×5.4m 맵. 동물은 크지만 가장 큰 공격 범위가 싸움터를 거의 덮는다.](/assets/images/pomapy/26-size-8.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-8.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

왼쪽이 원래 쓰던 12×8m, 오른쪽이 8×5.4m다. 오른쪽은 동물이 잘 보이는 대신 가장 큰 공격 범위가 싸움터를 거의 다 덮는다. 이러면 멀리서 싸우는 동물이 도망칠 데가 없지 않을까?

| 맵 크기 | 화면에 보이는 동물 | 근접 직업이 이긴 비율 |
|---|---:|---:|
| 12 × 8m | 1배 | 52.7% |
| 10 × 6.6m | 1.2배 | 53.4% |
| 8 × 5.4m | 1.5배 | 57.7% |

크기마다 1,584경기를 돌렸고, 그중 근접과 원거리가 만난 880경기로 계산했다. 이 정도면 오차가 ±3.3%p라서 52.7%와 53.4%는 차이가 있다고 말하기 어렵다. 8×5.4m까지 줄이면 근접 쪽으로 기운다.

[![10×6.6m 맵. 원래보다 동물이 조금 크고 공격 범위 바깥에 피할 공간이 남아 있다.](/assets/images/pomapy/26-size-10.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-10.jpg)

그래서 동물은 1.2배로 커지고 승률은 거의 그대로인 **10×6.6m**로 정했다. 모든 맵이 이 크기를 같이 쓴다.

## 카메라를 눕히면 위아래로 얼마나 피할지 모른다

[![카메라 30도. 빨간 원이 납작해서 위아래로 피할 거리가 짧아 보인다.](/assets/images/pomapy/26-pitch-30.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-pitch-30.jpg)
[![카메라 47도. 빨간 원의 위아래 거리가 보이고 동물의 옆모습도 남는다.](/assets/images/pomapy/26-pitch-47.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-pitch-47.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

같은 공격을 30도와 47도에서 본 모습이다. 왼쪽은 원이 납작하게 눌려서 위로 피하면 금방 빠져나갈 것 같은데 그만큼 거리가 짧아 보이는 것뿐이다. 회피 버튼을 직접 누르는 게임에서 이러면 곤란하다. 50도까지 세워 봐도 47도와 거의 같고 동물만 조금 더 납작해져서 **47도**에서 멈췄다.

## 싸우는 시간의 68%를 가만히 서 있었다

맵을 정하고 나서 봇이 싸우는 모습을 재 봤다. 이전과 이후를 합쳐 3,456판이다.

[![직업별 봇의 움직임. 발놀림을 넣은 뒤 모든 직업에서 가만히 서 있는 시간이 줄고 옆으로 움직이는 시간이 늘었다.](/assets/images/pomapy/26-footwork.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-footwork.jpg)

아홉 직업을 평균 내면 전체 시간의 68%를 가만히 서 있었고 옆으로 움직인 건 9%였다. 환술사는 1%다. 한 번 때리고 다음 공격을 기다리는 동안에도 그 자리에 서 있었다.

그 틈에 발놀림을 넣었다. 서 있는 시간은 55%로 줄고 옆으로 움직이는 시간은 25%까지 늘었다.

이긴 판은 어떻게 됐을까? 맨 오른쪽을 보면 대부분 3~4%p 안에서 오르내렸다. 제일 많이 바뀐 게 저격수인데, 38%에서 32%로 오히려 더 떨어졌다. 상대도 똑같이 발놀림을 배웠으니 가시 한 발을 맞히기가 전보다 어려워졌을 수도 있다.

## 아홉 직업을 48~52% 안으로 모았다

[![직업 균형 조정 전후의 승률. 저격수 32%에서 52%, 환술사 67%에서 52%로 바뀌어 아홉 직업이 모두 48~52% 안에 들어온다.](/assets/images/pomapy/26-balance.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-balance.jpg)

연한 점이 발놀림까지 넣은 뒤의 승률이고 진한 점이 직업마다 조정을 거친 다음이다. 저격수는 32%에서 52%로 올라왔고, 환술사는 67%에서 52%로 내려왔다. 목표는 45~55%였는데 아홉 직업이 전부 48~52% 안에 들어왔다.

그럼 52%인 저격수가 48%인 드루이드보다 센 걸까?

[![실제 승률이 50%일 때 나올 수 있는 범위. 50판이면 36~64%, 100판이면 40~60%, 384판이면 45~55%, 2,400판이면 48~52%.](/assets/images/pomapy/26-error.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-error.svg)

조정한 뒤에 돌린 건 1,728판이다. 아홉 직업이 서로 같은 횟수로 붙었다고 치면 한 직업이 384판씩 싸웠다. 실제 승률이 50%여도 384판에서는 45%가 나올 수도 있고 55%가 나올 수도 있다( 95% 기준 ). 48%와 52%를 놓고 누가 더 세다고 하기엔 판 수가 모자란다. 대신 처음에 본 32%와 67%는 이 범위 한참 바깥이라 우연이라고 넘길 수 없었다.

이 숫자는 전부 봇끼리 붙은 결과다. 사람이 잡으면 회피를 누르는 타이밍부터 다르니까 직업마다 또 다르게 나올 수 있다.

## 소감

저격수만 보고 먼저 세게 만들었다면 발놀림을 넣은 다음에 또 고쳐야 했을 것 같다. 맵이 바뀌면 도망칠 거리가 달라지고, 봇이 움직이기 시작하면 맞는 횟수가 달라진다. 승률은 그걸 다 정하고 나서 맨 마지막에 맞추는 편이 나았다.
