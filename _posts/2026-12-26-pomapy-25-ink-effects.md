---
layout: post
title: 포마피 - < 불꽃 아홉 개가 고양이를 가렸다 >
subtitle: "한지로 바꾼 경기장과 이틀 동안 다시 그린 먹 이펙트"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/25-ink-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Design, Game-UX, Asset-Generation]
---

## 개요

왼쪽은 동물만 먼저 바꿔 넣은 화면이고 오른쪽은 배경까지 바꾼 화면이다. 둘 다 탱커와 암살자가 싸우고 있다.

[![이전 풀밭과 새 솔마당을 나란히 놓은 게임 화면. 네모난 풀밭이 한지와 소나무로 바뀌었다.](/assets/images/pomapy/25-ground.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-ground.jpg)

동물만 바꾸면 민화에서 나온 고양이가 도트 풀밭을 뛰어다니게 된다. 그래서 바닥도 한지로 바꾸고, 그 위에서 터지는 불꽃과 발톱 자국까지 붓으로 다시 그렸다.

## 싸우는 자리는 비우고 그림은 가장자리에만

[![나무 틀과 한지로 만든 경기 화면 시안. 가운데는 비어 있고 소나무와 바위가 가장자리에 서 있다.](/assets/images/pomapy/25-door.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-door.jpg)

새해가 되면 나쁜 기운을 막으려고 문에 붙이던 그림이 있다( 세화 ). 그 그림 속 짐승이 깨어나 싸운다는 데서 경기장을 만들기 시작했다. 화면을 두른 나무 틀이 문이고, 바닥의 한지가 문에 붙인 종이다.

원래 그림이라면 호랑이가 있을 한가운데를 비워 두고 플레이어의 동물이 들어간다. 소나무와 바위는 싸우는 자리 바깥에만 세웠다.

[![솔마당 시안. 까치호랑이 그림에서 가져온 소나무와 바위.](/assets/images/pomapy/25-map-pine.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-map-pine.jpg)
[![일월오봉 시안. 해와 달, 다섯 봉우리 병풍.](/assets/images/pomapy/25-map-peaks.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-map-peaks.jpg)
[![모란 뜰 시안. 모란과 괴석이 있는 고양이의 뜰.](/assets/images/pomapy/25-map-peony.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-map-peony.jpg)
[![오동 달밤 시안. 오동나무 아래 개가 문을 지키는 밤.](/assets/images/pomapy/25-map-moon.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-map-moon.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

맵 하나에 옛 그림 하나씩을 붙였다. 솔마당은 까치호랑이, 일월오봉은 임금 뒤에 두던 병풍, 모란 뜰은 고양이와 나비, 오동 달밤은 문을 지키는 개 그림이다. 이 중 위에 있는 두 개를 먼저 만들었다.

[![게임에 들어간 일월오봉. 다섯 봉우리 앞에서 환술사와 싸움꾼이 싸운다.](/assets/images/pomapy/25-game-peaks.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-game-peaks.jpg)

마지막 라운드에 나오는 일월오봉이다. 소나무와 바위는 솔마당에 쓴 것을 돌리고 크기만 바꿔 다시 세웠고, 해와 달과 물결만 새로 그렸다.

배경에서는 선명한 빨강과 넓은 남색을 피했다. 이 게임에서 빨간 바닥은 곧 맞을 자리고 남색 획은 회피한 자국이다. 바위도 처음엔 남색이었는데 청록으로 바꿨다.

## 불이 커질수록 맞은 고양이가 안 보인다

마법사의 여우불이 암살자에게 떨어지는 장면이다.

[![이전 여우불. 똑같은 불꽃 아홉 개가 대칭으로 솟아 고양이를 가린다.](/assets/images/pomapy/25-fox-before.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-fox-before.jpg)

똑같이 생긴 불꽃 아홉 개가 대칭으로 솟는다. 두 번째와 세 번째 장면이 가장 크게 타오르는 순간인데 정작 불에 맞은 고양이가 안 보인다.

다른 게임의 불은 어떻게 생겼는지 찾아봤다. 음양사 아레나의 구미호는 여우 머리를 한 불 하나가 바닥에 그려진 원을 따라 돈다. 리그 오브 레전드에서 폭죽이 떨어질 때 큰 불은 0.2초 정도만 보이고 나머지는 흩어지는 불씨가 채운다. 조선 후기에 그린 용 그림에선 여의주의 불꽃이 전부 한쪽으로 누워 있어서, 멈춘 그림인데도 움직이는 것 같다.

[![새 여우불 앞부분. 불덩이가 떨어져 착지한 뒤 여우 머리를 하고 고양이 둘레를 달리기 시작한다.](/assets/images/pomapy/25-fox-fall.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-fox-fall.jpg)

[![새 여우불 뒷부분. 달리던 불이 꼬리부터 타서 사라지고 붓 자국과 연기만 남는다.](/assets/images/pomapy/25-fox-run.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-fox-run.jpg)

그래서 아홉 개를 여우 한 마리로 묶었다. 위에서 떨어진 불이 바닥에 닿으면 여우 머리가 생기고, 고양이 둘레를 달리다가 꼬리부터 타서 없어진다. 불을 고양이 앞과 뒤로 나눠 그려서 고양이는 불 한가운데에 서 있게 된다. 여기까지는 게임에 넣기 전에 임시 바닥에서 확인한 그림이다.

## 테두리 안을 색칠했다가 다음 날 지웠다

다른 직업의 이펙트도 붓으로 그린 것처럼 바꾸려고 암살자의 할퀴기를 세 가지로 그려서 비교했다.

[![할퀴기 붓 표현 세 가지. A 먹선은 마른 붓 자국, B 단청은 먹 테두리 안에 진한 색, C 번짐은 물에 번진 색.](/assets/images/pomapy/25-brush.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-brush.jpg)

처음엔 A의 마른 붓 자국과 B의 먹 테두리를 섞기로 했다. 그렇게 여덟 직업을 다 그린 게 아래 그림의 왼쪽이다.

[![여덟 직업의 이펙트 비교. 왼쪽은 먹 테두리 안에 색을 채운 그림, 오른쪽은 테두리 없이 붓 한 획과 번짐으로 다시 그린 그림.](/assets/images/pomapy/25-ink.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-ink.jpg)

오른쪽은 다음 날 전부 다시 그린 것이다. 테두리를 없애고 붓 한 획이 지나간 자리와 번진 자국만 남겼다. 발톱은 끝으로 갈수록 가늘어지고, 바위와 덩굴은 물이 마르듯 흐려진다.

## 몸 위에 덮은 그림 한 장

먹으로 다시 그린 그림도 아직은 납작했다. 광전사가 무는 장면을 보자.

[![납작한 이빨 이펙트. 상대 위에 커다란 입 그림 한 장이 겹쳐 있다.](/assets/images/pomapy/25-bite-flat.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-bite-flat.jpg)

[![입체로 바꾼 이빨 이펙트. 광전사의 주둥이에서 먹으로 된 짐승 머리가 뻗어 나와 상대를 문다.](/assets/images/pomapy/25-bite-solid.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-bite-solid.jpg)

위에서는 커다란 입 그림 한 장이 상대 몸에 붙어 있어서 누가 물었는지 잘 모르겠다. 아래에서는 광전사의 주둥이에서 먹으로 된 짐승 머리가 뻗어 나와 상대를 문다. 리그 오브 레전드의 워윅을 참고했다.

[![입체로 바꾼 할퀴기. 발톱 세 획이 탱커의 옆면을 휘감고 지나간다.](/assets/images/pomapy/25-claw-solid.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-claw-solid.jpg)

[![도박사의 특수기. 엽전과 부적이 돌면서 튀어 올랐다가 바닥에 떨어진다.](/assets/images/pomapy/25-coin-solid.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-coin-solid.jpg)

다른 직업도 같은 방법으로 바꿨다. 암살자의 발톱은 몸 옆면을 휘감고 지나가고, 도박사의 엽전은 돌면서 튀어 올랐다가 바닥에 떨어진다.

## 카드가 터지는 순간에도 먹이 튄다

[![카드와 상태 이펙트 열두 가지. 이빨, 분신, 벼락, 바람, 엽전과 부적, 고드름, 버섯 포자, 신기전, 흡혈, 버티기, 사라짐, 덩굴 변신.](/assets/images/pomapy/25-cards.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-cards.jpg)

직업 이펙트가 끝난 다음엔 카드와 상태 이펙트도 전부 입체로 바꿨다. 벼락과 고드름 옆에 조선 시대 로켓 화살인 신기전도 있다.

[![필살기를 쓰는 순간. 고양이와 개 뒤로 같은 모습의 커다란 먹 수호신이 솟는다.](/assets/images/pomapy/25-guardian.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/25-guardian.jpg)

필살기를 쓰면 등 뒤로 자기와 똑같이 생긴 커다란 수호신이 솟는다. 몸보다 세 배쯤 큰데 속이 비치고 뒤쪽에만 서 있어서 앞에 있는 두 동물은 그대로 보인다.

## 소감

경기장은 싸우는 자리를 비웠고 여우불은 고양이가 서 있는 자리를 비웠다. 화면에 들어간 그림은 전보다 훨씬 많아졌는데 누가 누구를 때렸는지는 오히려 더 잘 보인다.

## 더 읽어볼 만한 것

- [Riot Games - Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/)
- [V&A 소장품 - Dragon and Clouds](https://collections.vam.ac.uk/item/O34889/-painting-unknown)
