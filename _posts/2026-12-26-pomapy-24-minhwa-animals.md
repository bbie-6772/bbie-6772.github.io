---
layout: post
title: 포마피 - < 네모난 고양이에게 호랑이 줄무늬가 생겼다 >
subtitle: "세계관 시안 네 장에서 풀밭을 뛰어다니는 동물 열 마리까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/24-minhwa-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, 3D-Modeling, Animation, Asset-Generation, Blender]
---

## 개요

직업을 고르는 화면에 나오는 얼굴이다. 위가 원래 쓰던 것, 아래가 새로 바꾼 것이다.

[![이전 직업 초상화. 상자를 쌓아 만든 고양이 셋, 강아지 셋, 여우 셋.](/assets/images/pomapy/24-portrait-before.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-portrait-before.jpg)

[![새 직업 초상화. 같은 순서로 민화풍 3D 동물 아홉 마리.](/assets/images/pomapy/24-portrait-after.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-portrait-after.jpg)

왼쪽부터 암살자, 저격수, 환술사, 싸움꾼, 탱커, 광전사, 마법사, 드루이드, 도박사. 맨 앞에 있던 까만 네모 고양이가 줄무늬를 두른 암살자가 됐다.

## 같은 싸움을 네 가지 세계에 넣어 봤다

동물부터 새로 그리지 않고 어떤 세계에서 싸울지를 먼저 골랐다. 같은 1대1 전투를 네 군데에 넣은 시안이다.

[![태엽 공방 시안. 목각 인형이 된 동물이 싸운다.](/assets/images/pomapy/24-world-clockwork.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-clockwork.jpg)
[![옥상 리그 시안. 보호 장비를 찬 동물이 코트에서 싸운다.](/assets/images/pomapy/24-world-rooftop.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-rooftop.jpg)
[![한지 결투극 시안. 종이로 접은 동물의 발끝에서 붓 자국이 이어진다.](/assets/images/pomapy/24-world-hanji.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-hanji.jpg)
[![달빛 수호림 시안. 덩굴과 발밑 표식으로 야수가 깨어난다.](/assets/images/pomapy/24-world-moonlight.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-moonlight.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

넷 중에서 **한지 결투극**을 골랐다. 카드가 입체로 접혀 무대가 되고, 동물이 지나간 자리에 붓 자국이 남는 세계다.

## 크게 보면 셋 다 좋은데 게임에서는 이만하다

한지 위에 세울 동물도 세 가지로 나눴다.

[![닥종이 인형 시안. 옷을 입고 두 발로 선 고양이, 개, 여우.](/assets/images/pomapy/24-animal-paper.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-paper.jpg)
[![탈춤 무사 시안. 칼, 방패, 부채를 든 고양이, 개, 여우.](/assets/images/pomapy/24-animal-mask.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-mask.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

[![민화 수호수 시안. 네 발로 몸을 낮춘 고양이, 개, 여우.](/assets/images/pomapy/24-animal-minhwa.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-minhwa.jpg)

왼쪽 위가 닥종이 인형, 오른쪽이 탈춤 무사, 아래가 민화 수호수다. 전투 화면에 넣으면 전부 이만하게 줄어든다.

[![기존 종이접기와 새 모델 세 가지를 같은 전투 화면에 넣은 비교. 동물이 작아지면 표정보다 몸의 윤곽이 먼저 보인다.](/assets/images/pomapy/24-animal-battle.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-battle.jpg)

인형의 큰 눈썹이나 무사의 부채는 이 크기에선 찾아봐야 보인다. 반면에 수호수는 등을 낮게 깔고 꼬리를 위로 세우고 있어서 어느 쪽을 노리는지 몸만 봐도 알 수 있다. 네 발로 뛰는 **민화 수호수**로 정했다.

## 까치호랑이 그림으로 화면을 만든다면

민화도 종류가 여럿이라 같은 전투 화면을 세 가지로 다시 그려 봤다.

[![호작도 시안. 따뜻한 한지 위에서 호랑이 줄무늬 고양이가 여우의 붉은 범위를 피한다.](/assets/images/pomapy/24-ui-tiger.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-tiger.jpg)

[![책가도 시안. 책장처럼 나뉜 칸 안에서 전투가 벌어진다.](/assets/images/pomapy/24-ui-books.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-books.jpg)
[![감지금니 시안. 짙은 남색 바탕에 금색 선으로 그린 밤의 경기장.](/assets/images/pomapy/24-ui-gold.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-gold.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

맨 위가 까치와 호랑이를 그린 호작도, 아래 왼쪽이 책장을 그린 책가도, 오른쪽이 쪽빛 종이에 금으로 그린 감지금니다. 이번에도 게임 화면이 아니라 AI로 만든 원화를 얹은 시안이고, 여기서 **호작도**로 정했다.

## 그림 네 장을 넣으면 고양이 한 마리가 나온다

[![암살자를 앞, 왼쪽, 뒤, 오른쪽에서 그린 입력 그림 네 장.](/assets/images/pomapy/24-input.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-input.jpg)

[![Tripo가 만든 암살자 3D 모델을 같은 네 방향에서 본 모습.](/assets/images/pomapy/24-model.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-model.jpg)

위쪽 그림 네 장을 Tripo에 넣어서 받은 게 아래쪽 3D 모델이다. 이마의 소용돌이와 말린 꼬리까지 잘 따라왔는데 삼각형이 988,848개나 됐다. 게임에 넣을 때는 14,912개까지 줄였다.

모양은 뼈를 심기 전에 확정한다. 움직일 수 있게 다 만들어 놓고 귀 모양을 바꾸면 뼈를 심는 비용이 한 번 더 들기 때문이다.

## 제자리에서 돌렸는데 몸이 원을 그린다

[![위에서 내려다본 암살자, 저격수, 환술사. 이전에는 회전 기준점이 몸 중심에서 9, 11, 15cm 비켜 있었고 이후에는 모두 0cm다.](/assets/images/pomapy/24-pivot.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-pivot.jpg)

위에서 내려다본 모습이고 흐린 그림은 90도씩 돌렸을 때다. 게임이 동물을 돌리는 기준점이 몸 한가운데가 아니라서, 방향만 바꿔도 몸이 작은 원을 그리며 옆으로 밀렸다. 키를 1m로 놓으면 환술사는 15cm나 어긋나 있었다. 기준점을 네 발 한가운데로 옮기고 나서는 셋 다 제자리에서 돈다.

걷는 것도 새로 만들었다. Tripo가 붙여 준 걷기는 발이 바닥에 묻혔는데, 바닥 아래로 8cm까지 내려가던 발을 0.7cm까지 올렸다.

[![발이 땅에 닿아 있는 시간. 고양이 걷기는 1초에 네 발을 하나씩 딛고, 개 속보는 0.6초에 대각선 두 발을 함께 딛는다.](/assets/images/pomapy/24-gait.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-gait.jpg)

칠해진 부분이 발이 땅에 닿아 있는 시간이다. 고양이는 네 발을 하나씩 차례로 옮기고, 개는 대각선으로 마주 보는 두 발을 같이 옮긴다. 똑같이 네 발로 다녀도 개한테 고양이 걸음을 그대로 입히진 않았다.

## 맞았는데 귀가 그대로 서 있었다

[![암살자가 맞는 동작. 이전에는 꼬리와 귀가 거의 그대로고, 이후에는 등을 말고 귀를 눕히며 밀려난다.](/assets/images/pomapy/24-hurt.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-hurt.jpg)

윗줄을 보면 분명히 맞는 중인데 앞발만 조금 움직이고 귀와 꼬리는 가만히 있다. 고친 뒤에는 첫 장면부터 뒤로 밀려나고 귀도 76도까지 눕는다. 가만히 기다릴 때 꼬리 끝이 움직이는 거리도 여섯 배로 늘렸다.

달리기는 애니메이터가 만든 여우와 허스키의 동작을 옮겨 왔다. 그다음으로 고친 게 달릴 때의 꼬리다.

[![광전사, 환술사, 드루이드가 달리는 동작. 이전에는 꼬리가 한 덩어리로 돌고, 이후에는 뼈 여러 개로 나뉘어 휘면서 따라온다.](/assets/images/pomapy/24-tail.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-tail.jpg)

'이전'이라고 적힌 줄에서는 꼬리가 막대기처럼 통째로 돈다. 꼬리를 뼈 5~9개로 다시 나눴더니 몸이 먼저 나가고 꼬리는 조금 늦게 휘면서 따라온다.

## 풀밭에 먼저 들어간 열 마리

[![게임에 들어간 새 동물 열 마리. 암살자, 환술사, 저격수, 싸움꾼, 탱커, 광전사, 도박사, 드루이드, 마법사, 거대 야수.](/assets/images/pomapy/24-game-animals.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-game-animals.jpg)

여기부터는 게임에서 찍은 화면이다. 직업 아홉에 드루이드가 변신한 야수까지 열 마리를 넣었다.

[![게임에서 찍은 동작. 달리기, 기본 공격, 특수기 준비와 적중, 회피, 피격, 빈틈, 쓰러짐과 승리.](/assets/images/pomapy/24-game-moves.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-game-moves.jpg)

암살자는 옆으로 할퀴고 저격수는 꼬리 가시를 쏘고 탱커는 머리로 들이받는다. 공격하는 모양은 직업마다 달라도 상대에게 닿는 순간은 전부 0.2초로 맞췄다.

동물은 다 바뀌었는데 바닥은 아직 네모난 풀밭이고 머리 위에 도는 별도 도트 그대로다.

## 소감

맨 위 초상화로 돌아가 보면 원래는 얼굴이 거의 같은 고양이 셋을 색으로 구분했다. 지금은 등에 가시가 솟아 있으면 저격수고 꼬리 끝에 구름이 맺혀 있으면 환술사다. 작아져도 누군지 알아볼 수 있는 쪽으로 바뀌었다.

## 더 읽어볼 만한 것

- [국립중앙박물관 소장품 - 호랑이](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=4203&schM=view&searchId=search)
