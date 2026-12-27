---
layout: post
title: 포마피 - < 민화에서 걸어 나온 열 마리 >
subtitle: "세계관 시안 네 장에서 시작해 게임 속 풀밭에 들어가기까지"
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

맨 왼쪽 고양이 셋 중에 저격수는 누구일까?

[![이전 직업 초상화. 상자를 쌓아 만든 고양이 셋, 강아지 셋, 여우 셋.](/assets/images/pomapy/24-portrait-before.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-portrait-before.jpg)

정답은 왼쪽에서 두 번째다. 고양이 셋 다 상자를 쌓아 만든 몸에 얼굴도 거의 똑같아서, 이름을 안 보면 색으로 구별하는 수밖에 없다. 내 캐릭터가 뭔지 눈에 확실히 구별되면 좋겠다는 의견도 있었다.

지금은 이렇게 바뀌었다.

[![새 직업 초상화. 같은 순서로 민화풍 3D 동물 아홉 마리.](/assets/images/pomapy/24-portrait-after.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-portrait-after.jpg)

이번에도 두 번째가 저격수인데, 꼬리 끝에 가시가 돋아 있어서 뭘 쏠지 이름을 안 봐도 짐작이 간다. 그 옆에서 꼬리에 구름을 달고 있는 고양이는 환술사다.

## 같은 싸움, 네 가지 세계

동물부터 새로 그리지 않고 어떤 세계에서 싸울지를 먼저 정했다. 똑같은 1대1 전투를 네 군데에 넣어 본 시안이다.

[![태엽 공방 시안. 목각 인형이 된 동물이 싸운다.](/assets/images/pomapy/24-world-clockwork.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-clockwork.jpg)
[![옥상 리그 시안. 보호 장비를 찬 동물이 코트에서 싸운다.](/assets/images/pomapy/24-world-rooftop.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-rooftop.jpg)
[![한지 결투극 시안. 종이로 접은 동물의 발끝에서 붓 자국이 이어진다.](/assets/images/pomapy/24-world-hanji.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-hanji.jpg)
[![달빛 수호림 시안. 덩굴과 발밑 표식으로 야수가 깨어난다.](/assets/images/pomapy/24-world-moonlight.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-world-moonlight.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

넷 중에서 **한지 결투극**을 골랐다. 카드가 입체로 접혀서 무대가 되고, 동물이 지나간 자리에 붓 자국이 남는 세계다.

## 크게 보면 셋 다 좋은데

한지 위에서 싸울 동물도 세 가지로 그려 봤다.

[![닥종이 인형 시안. 옷을 입고 두 발로 선 고양이, 개, 여우.](/assets/images/pomapy/24-animal-paper.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-paper.jpg)
[![탈춤 무사 시안. 칼, 방패, 부채를 든 고양이, 개, 여우.](/assets/images/pomapy/24-animal-mask.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-mask.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

[![민화 수호수 시안. 네 발로 몸을 낮춘 고양이, 개, 여우.](/assets/images/pomapy/24-animal-minhwa.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-minhwa.jpg)

왼쪽 위가 닥종이 인형, 오른쪽이 탈춤 무사, 아래가 민화 수호수다. 전투 화면에 넣으면 전부 이만하게 줄어든다.

[![기존 종이접기와 새 모델 세 가지를 같은 전투 화면에 넣은 비교. 동물이 작아지면 표정보다 몸의 윤곽이 먼저 보인다.](/assets/images/pomapy/24-animal-battle.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-animal-battle.jpg)

이렇게 작아지면 인형의 큰 눈썹이나 무사의 부채는 찾아봐야 보인다. 수호수는 등을 낮게 깔고 꼬리를 위로 세우고 있어서 몸만 봐도 어느 쪽을 노리는지 알 수 있다. 게임에서는 어차피 이 크기로 보게 되니 네 발로 뛰는 **민화 수호수**로 정했다.

## 까치호랑이 그림으로 화면을 만든다면

민화도 종류가 여럿이라 같은 전투 화면을 세 가지로 다시 그려 봤다.

[![호작도 시안. 따뜻한 한지 위에서 호랑이 줄무늬 고양이가 여우의 붉은 범위를 피한다.](/assets/images/pomapy/24-ui-tiger.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-tiger.jpg)

[![책가도 시안. 책장처럼 나뉜 칸 안에서 전투가 벌어진다.](/assets/images/pomapy/24-ui-books.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-books.jpg)
[![감지금니 시안. 짙은 남색 바탕에 금색 선으로 그린 밤의 경기장.](/assets/images/pomapy/24-ui-gold.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-ui-gold.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

맨 위는 까치와 호랑이를 그린 호작도에서 가져왔다. 아래 왼쪽은 책장을 그린 책가도, 오른쪽은 쪽빛 종이에 금으로 그린 감지금니다. 셋 다 AI로 만든 그림을 게임 화면에 얹어 본 시안이고, 이 중에서 **호작도**로 정했다.

## 그림 네 장으로 고양이 한 마리

[![암살자를 앞, 왼쪽, 뒤, 오른쪽에서 그린 입력 그림 네 장.](/assets/images/pomapy/24-input.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-input.jpg)

[![Tripo가 만든 암살자 3D 모델을 같은 네 방향에서 본 모습.](/assets/images/pomapy/24-model.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-model.jpg)

앞, 왼쪽, 뒤, 오른쪽에서 그린 그림을 Tripo에 넣으면 아래쪽 3D 모델이 나온다. 이마의 소용돌이와 말린 꼬리까지 잘 따라왔는데, 고양이 한 마리에 삼각형이 988,848개나 됐다. 게임에 넣을 때는 14,912개까지 줄였다.

귀나 꼬리 모양을 바꾸고 싶으면 뼈를 심기 전에 바꿔야 한다. 다 움직이게 만들어 놓고 고치면 뼈를 심는 비용이 한 번 더 든다.

## 제자리에서 도는데 자꾸 옆으로

[![위에서 내려다본 암살자, 저격수, 환술사. 이전에는 회전 기준점이 몸 중심에서 9, 11, 15cm 비켜 있었고 이후에는 모두 0cm다.](/assets/images/pomapy/24-pivot.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-pivot.jpg)

방향만 바꿨는데 몸이 작은 원을 그리며 옆으로 밀렸다. 게임이 동물을 돌리는 기준점이 몸 한가운데가 아니라 꼬리 쪽에 치우쳐 있었기 때문이다. 위 그림은 동물을 위에서 내려다보고 90도씩 돌린 모습을 흐리게 겹친 것인데, 키를 1m로 놓으면 환술사는 15cm나 어긋나 있었다. 기준점을 네 발 한가운데로 옮기고 나서는 셋 다 제자리에서 돈다.

걷기도 새로 만들었다. Tripo가 붙여 준 걷기로는 발이 바닥 밑으로 8cm까지 들어가서 땅에 묻힌 채로 걸어 다녔다. 지금은 0.7cm까지 줄었다.

[![발이 땅에 닿아 있는 시간. 고양이 걷기는 1초에 네 발을 하나씩 딛고, 개 속보는 0.6초에 대각선 두 발을 함께 딛는다.](/assets/images/pomapy/24-gait.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-gait.jpg)

똑같이 네 발로 다녀도 개한테 고양이 걸음을 그대로 입히진 않았다. 고양이는 네 발을 하나씩 차례로 옮기는데, 개는 대각선으로 마주 보는 두 발을 같이 옮긴다. 칠해진 부분이 발이 땅에 닿아 있는 시간이다.

## 맞아도 꿈쩍 않는 귀

[![암살자가 맞는 동작. 이전에는 꼬리와 귀가 거의 그대로고, 이후에는 등을 말고 귀를 눕히며 밀려난다.](/assets/images/pomapy/24-hurt.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-hurt.jpg)

윗줄을 보면 분명히 맞는 중인데 앞발만 조금 움직이고 귀와 꼬리는 가만히 있다. 고친 뒤에는 맞자마자 뒤로 밀려나면서 귀를 확 눕힌다. 가만히 기다릴 때도 꼬리 끝이 전보다 여섯 배는 더 움직인다.

달리기는 애니메이터가 만든 여우와 허스키의 동작을 옮겨 왔는데, 이번에는 꼬리가 뻣뻣했다.

[![광전사, 환술사, 드루이드가 달리는 동작. 이전에는 꼬리가 한 덩어리로 돌고, 이후에는 뼈 여러 개로 나뉘어 휘면서 따라온다.](/assets/images/pomapy/24-tail.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-tail.jpg)

'이전'이라고 적힌 줄을 보면 꼬리가 막대기처럼 통째로 돈다. 꼬리를 뼈 5~9개로 다시 나눴더니 몸이 먼저 나가고 꼬리는 조금 늦게 휘면서 따라온다.

## 풀밭에 먼저 들어간 열 마리

[![게임에 들어간 새 동물 열 마리. 암살자, 환술사, 저격수, 싸움꾼, 탱커, 광전사, 도박사, 드루이드, 마법사, 거대 야수.](/assets/images/pomapy/24-game-animals.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-game-animals.jpg)

직업 아홉에 드루이드가 변신한 야수까지, 열 마리가 게임에 들어갔다.

[![게임에서 찍은 동작. 달리기, 기본 공격, 특수기 준비와 적중, 회피, 피격, 빈틈, 쓰러짐과 승리.](/assets/images/pomapy/24-game-moves.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/24-game-moves.jpg)

암살자는 옆으로 할퀴고 저격수는 꼬리 가시를 쏘고 탱커는 머리로 들이받는다. 때리는 모양은 이렇게 달라도 공격이 상대에게 닿는 순간은 전부 0.2초로 맞췄다.

동물은 다 바뀌었는데 바닥은 아직 네모난 풀밭이고 머리 위에 도는 별도 도트 그대로다.

## 소감

여러분은 대수면론을 아시나요? LLM으로 이미지 + Tripo 로 에셋 제작 및 로우폴리 리깅 작업을 하는데 학기 중반에 진행했던 블렌더 파이프라인보다(Minor On Air) 너무 좋게 나와서 말이 안나옵니다.. 취미로 돈만 있으면 게임 개발 뚝딱이 되는 시대 어찌보면 재능을 돈으로 간단하게 살 수 있는 시대가 와버렸네요 ㅎㅎ;

## 더 읽어볼 만한 것

- [국립중앙박물관 소장품 - 호랑이](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=4203&schM=view&searchId=search)
