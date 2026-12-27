---
layout: post
title: 포마피 - < 기울어진 운동장의 저격수 >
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

봇끼리 붙여 보면 저격수는 열 판에 세 판을 겨우 이기고, 환술사는 세 판에 두 판을 가져간다. 그럼 저격수는 좀 세게, 환술사는 좀 약하게 만들면 되지 않을까?

그런데 저격수를 지금 잘 맞춰 놔도 맵이 좁아지면 도망칠 자리가 줄어서 또 달라진다. 가만히 서서 때리던 봇이 움직이기 시작하면 가시 한 발 맞히기도 어려워진다. 그래서 맵 크기를 먼저 정하고, 봇이 움직이는 방법을 고치고, 승률은 맨 마지막에 맞췄다.

## 커진 동물, 좁아진 도망칠 곳

새 경기장 시안을 그려 놓고 보니 동물이 지금 게임에서 보이는 것보다 두 배쯤 컸다. 게임에서도 그만큼 크게 보이려면 맵을 줄여야 한다.

[![12×8m 맵. 동물이 작고 빨간 공격 범위 주변에 피할 공간이 넓다.](/assets/images/pomapy/26-size-12.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-12.jpg)
[![8×5.4m 맵. 동물은 크지만 가장 큰 공격 범위가 싸움터를 거의 덮는다.](/assets/images/pomapy/26-size-8.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-8.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

왼쪽이 원래 쓰던 12×8m, 오른쪽이 8×5.4m다. 맵을 줄이면 동물은 잘 보이는데 가장 큰 공격 범위 하나가 싸움터를 거의 다 덮어 버린다. 이러면 멀리서 싸우는 동물은 도망칠 데가 없지 않을까?

| 맵 크기 | 화면에 보이는 동물 | 근접 직업이 이긴 비율 |
|---|---:|---:|
| 12 × 8m | 1배 | 52.7% |
| 10 × 6.6m | 1.2배 | 53.4% |
| 8 × 5.4m | 1.5배 | 57.7% |

크기마다 봇끼리 1,584경기를 돌리고, 그중 근접과 원거리가 만난 880경기만 골라서 계산했다. 10×6.6m까지는 줄여도 거의 그대로인데( 이 정도 판 수면 ±3.3%p까지는 오차다 ), 8×5.4m로 줄이면 근접 쪽으로 기운다.

[![10×6.6m 맵. 원래보다 동물이 조금 크고 공격 범위 바깥에 피할 공간이 남아 있다.](/assets/images/pomapy/26-size-10.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-size-10.jpg)

그래서 동물은 1.2배로 커지고 승률은 거의 그대로인 **10×6.6m**로 정했다. 모든 맵이 이 크기를 같이 쓴다.

## 눕힌 카메라의 납작한 원

[![카메라 30도. 빨간 원이 납작해서 위아래로 피할 거리가 짧아 보인다.](/assets/images/pomapy/26-pitch-30.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-pitch-30.jpg)
[![카메라 47도. 빨간 원의 위아래 거리가 보이고 동물의 옆모습도 남는다.](/assets/images/pomapy/26-pitch-47.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-pitch-47.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

둘 다 같은 공격이다. 카메라를 30도로 눕힌 왼쪽은 원이 납작하게 눌려서 위로 조금만 피하면 될 것 같은데, 그렇게 보일 뿐이고 실제로 피해야 할 거리는 오른쪽과 똑같다. 언제 피할지 직접 눌러야 하는 게임에서 거리가 이렇게 짧아 보이면 곤란하다. 50도까지 더 세워 봐도 47도와 거의 비슷하고 동물만 조금 더 납작해져서 **47도**로 정했다.

## 가만히 서 있던 68%

맵을 정하고 나서 봇이 싸우는 동안 뭘 하고 있는지 재 봤다.

[![직업별 봇의 움직임. 발놀림을 넣은 뒤 모든 직업에서 가만히 서 있는 시간이 줄고 옆으로 움직이는 시간이 늘었다.](/assets/images/pomapy/26-footwork.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-footwork.jpg)

한 번 때리고 나면 다음 공격이 준비될 때까지 그 자리에 서서 기다리고 있었다. 아홉 직업 평균으로 옆으로 움직인 시간은 9%뿐이고, 환술사는 1%밖에 안 된다.

그래서 기다리는 동안 옆으로 움직이게 발놀림을 넣었다. 넣기 전과 후를 합쳐 3,456판을 돌려 보니 서 있는 시간은 55%로 줄고, 옆으로 움직이는 시간은 25%까지 늘었다.

승률은 대부분 3~4%p 안에서 오르내렸는데, 안 그래도 약하던 저격수가 38%에서 32%로 더 떨어졌다. 상대도 똑같이 옆으로 움직이기 시작했으니 가시 한 발 맞히기가 더 어려워졌을 수도 있다.

## 48%와 52% 사이의 아홉 직업

[![직업 균형 조정 전후의 승률. 저격수 32%에서 52%, 환술사 67%에서 52%로 바뀌어 아홉 직업이 모두 48~52% 안에 들어온다.](/assets/images/pomapy/26-balance.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-balance.jpg)

맵도 정했고 봇도 움직이기 시작했으니, 이제 직업마다 공격 위력을 고쳤다. 연한 점이 고치기 전이고 진한 점이 고친 다음이다. 저격수는 32%에서 52%로 올라왔고, 환술사는 67%에서 52%로 내려왔다. 45~55%를 목표로 잡았는데 아홉 직업이 전부 48~52% 안에 들어왔다.

그럼 52%인 저격수가 48%인 드루이드보다 센 걸까?

[![실제 승률이 50%일 때 나올 수 있는 범위. 50판이면 36~64%, 100판이면 40~60%, 384판이면 45~55%, 2,400판이면 48~52%.](/assets/images/pomapy/26-error.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/26-error.svg)

그렇게 말하기엔 판 수가 모자란다. 고친 뒤에 돌린 게 1,728판이니까, 아홉 직업이 골고루 붙었다면 한 직업이 384판씩 싸운 셈이다. 실제 승률이 딱 50%여도 384판에서는 45%가 나올 때도 있고 55%가 나올 때도 있다( 95% 기준 ). 48%와 52%는 그 안에 들어가지만, 처음에 본 32%와 67%는 한참 바깥이다.

게다가 전부 봇끼리 붙은 결과다. 사람이 잡으면 회피를 누르는 타이밍부터 다르니까 직업마다 또 다르게 나올 수 있다.

## 소감

승률을 다 맞춰 놓고도 사람이 잡으면 또 다를 것 같아서 좀 찜찜했다. 그래도 고르자마자 질 것 같은 직업은 없어져서 마음이 놓였다.
