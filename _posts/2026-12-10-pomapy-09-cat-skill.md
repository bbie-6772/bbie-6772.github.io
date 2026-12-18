---
layout: post
title: 포마피 - < 상자를 깔아야 하는데 왜 무적이 됐지? >
subtitle: "기획과 달라진 환영 고양이의 스킬, 분신에 속아도 본체를 향해 걷던 이유"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/09-cat-skill-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, AI, Game-Design, Testing, Troubleshooting]
---

## 개요

스킬 쿨은 돌고 있는데 상자는 어디 갔지?

게임이 잘 돌아가는지 한 판 해 보다가 환영 고양이의 행동이 좀 이상해서 Figma를 다시 열어 봤다. 분명히 상자를 깔아 두고 상대를 유인하는 스킬로 기획했는데, 스킬을 쓴 고양이는 엉뚱한 행동을 하고 바닥에는 상자가 안 보였다.

[![12월 10일 Figma에 확정해 둔 환영 고양이 기획. 두 번째 액티브인 상자 속 고양이는 설치 1초 후 활성화된다.](/assets/images/pomapy/dec10-illusion.webp){: style="width: 100%; max-width: 510px; height: auto;" }](/assets/images/pomapy/dec10-illusion.webp)

*두 번째 액티브가 상자 속 고양이다. 설치하고 1초가 지나면 그 근처에 들어온 상대가 공포에 걸린다.*

기획서를 확인하고 다시 첫 화면으로 돌아가서 스킬 설명을 읽어 봤다.

**상자 속 고양이 · 1초 동안 받는 피해 0**

상자가 켜지기까지 걸리는 시간이 1초였는데 왜 그동안 내가 무적이 되는 걸까?

## 설명까지 구현에 맞춰 바뀌어 있었다

전투 기능부터 확인하려고 임시 스킬을 넣어 뒀던 건 알고 있었다. 다만 AI랑 기획을 정리하고 그대로 같은 세션에서 구현까지 진행했으니, 직업별로 스킬을 만들 때는 앞에서 정한 내용을 그대로 따라갈 거라고 생각했다.

게임에서 읽은 설명과 기획서에 적힌 내용이 달라서 AI한테도 둘을 다시 비교해 달라고 했다.

[![상자 속 고양이가 기획과 달라진 것 같다고 묻자 AI가 Figma 원문과 구현을 비교하고 다른 직업의 차이까지 보고한 대화](/assets/images/pomapy/dec10-boxreview.webp){: style="width: 100%; max-width: 720px; height: auto;" }](/assets/images/pomapy/dec10-boxreview.webp)

당시 Git 기록을 보면 임시 효과를 넣은 시점과 설명을 바꾼 시점이 다르다. 액티브 두 번째 칸을 처음 추가했을 때부터 임시 효과는 이미 피해 무효였다.

```csharp
second = new SecondSkillSpec { name = "상자 속 고양이", cooldown = 500, durationTicks = 50, range = 2.5f, self = Up(Stat.DamageTaken, -1f) },
```

자기 자신(`self`)이 받는 피해를 50틱 동안 100% 줄인다. 초당 50틱이니 1초 동안 피해를 받지 않는다. 이때만 해도 화면에 나오는 설명은 상자에 숨었다가 튀어나온다고 적혀 있었다. ( 이것도 원래 기획하고는 다르다. )

그다음 고양이 세 직업을 구현한 커밋에서 효과는 그대로 두고 설명을 이렇게 바꿨다.

```diff
- active2 = "상자 속 고양이: 상자에 숨었다가 튀어나옴",
+ active2 = "상자 속 고양이: 1초 동안 받는 피해 0",
```

게임 안에서 설명을 읽고 그대로 동작하는지 확인했다면, 상자가 하나도 안 생겨도 이상할 게 없었다.

## 다른 스킬들은 괜찮을까?

내가 물어본 건 상자 하나였는데 AI가 고양이와 개 여섯 직업을 기획서와 대조해서 다른 부분까지 같이 알려 줬다. 고양이 쪽만 추려 봐도 이 정도였다.

| 스킬 | Figma에 적어 둔 기획 | 당시 구현 |
|---|---|---|
| 근딜 · 목덜미 물기 | 한 번에 공격력의 2.5배로 물기 | 2초 동안 공격력이 2.5배로 증가 |
| 원딜 · 가시털 | 상대에게 박히고 4초간 더 맞히지 않으면 빠짐 | 내 고양이에게 쌓이고 시간 제한이 없음 |
| 원딜 · 할퀴고 튀기 | 상대에게 뛰어들어 가시털을 뽑고 이탈 | 바로 뒤로 뛰고 이동 속도 증가 |
| 환영 · 상자 속 고양이 | 상자에 접근한 상대에게 공포와 지속 피해 | 내가 1초간 받는 피해가 0 |
| 환영 · 고양이 분신술 | 분신을 소환해 상대가 분신을 공격하도록 유인 | 내 최대 체력의 절반만큼 보호막 생성 |

## 고양이가 떠난 자리에 상자가 남아야 한다

상자 속 고양이를 수정한 기록을 보면 설치 위치가 한 번 더 바뀐다. Figma에 적어 둔 설치 사거리는 4m였다. 함정으로 고친 첫 버전에서는 고양이와 상대의 중간 지점에 놓되 멀어도 4m까지만 설치했다. 이후에는 고양이 발밑에 상자를 두게 했다. 이제 상자를 깔고 은신하면 상대가 고양이를 마지막으로 본 자리에 상자가 남는다.

[![상자 테스트의 위치 변화. 고양이는 3m 지점에 상자를 놓고 6m로 이동하고 상대는 2m에 놓인다.](/assets/images/pomapy/dec10-box-test.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec10-box-test.webp)

*당시 자동 테스트의 좌표를 그림으로 옮겼다. 상대와 고양이는 4m 떨어져 있지만 상자까지는 1m밖에 안 된다.*

이렇게 떨어뜨려 놓으면 고양이를 기준으로 거리를 쟀을 때와 상자를 기준으로 쟀을 때 결과가 다르게 나온다. 상자를 밟았는지 확인하는 코드를 보면 고양이의 현재 위치는 아예 들어가지 않는다.

```csharp
k.boxes.RemoveAll(b => tick >= b.until);
var foe = new Vector2(enemy.x, enemy.z);
var sprung = k.boxes.Find(b => tick >= b.armAt && Vector2.Distance(foe, new Vector2(b.x, b.z)) <= CatKit.BoxTrigger);
```

`foe`는 상대의 위치고 `b.x`, `b.z`는 상자를 설치해 둔 위치다. 1초가 지나 활성화된 상자 중에서 상대가 반경 1.5m 안으로 들어온 걸 찾는다. 화면에서는 설치 직후 납작하게 깔려 있던 상자가 1초 뒤에 일어서도록 했다.

그림처럼 상대를 미리 상자 옆에 놓고 테스트를 돌리면 1초가 되기 직전까지는 아무 일도 없다. 활성화되는 순간 상자가 사라지고 상대는 0.8초 동안 공포에 걸려 도망간다. 이후 3초 동안 0.5초마다 피해를 받는다. 아무도 밟지 않은 상자는 12초가 지나면 사라진다.

## 분신을 보고 때리면서 본체를 따라간다

분신이 대신 맞아 주면 본체가 그만큼 덜 맞긴 한다. 그런데 보호막을 두른 고양이를 상대가 계속 쫓아오는 상황과, 분신을 쫓아간 사이에 본체가 다른 곳으로 빠져나가는 상황은 전혀 다르다.

분신을 소환하도록 고친 뒤에도 플레이하면서 움직임이 어색해 보이는 부분들을 하나씩 짚었다. 수정 기록을 따라가 보면 공격 방향과 이동 방향이 따로 놀던 과정이 보인다. 분신이 맞으면 그 위에 피해 숫자가 뜨고 상대도 분신 쪽을 보면서 공격하게 됐는데, 걸어갈 때는 여전히 본체를 향했다.

[![분신 이동 테스트 배치. 본체는 오른쪽 5m, 분신은 위쪽 3m에 두고 이동 방향을 비교했다.](/assets/images/pomapy/dec10-clone.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec10-clone.webp)

*본체와 분신을 같은 방향에 놓으면 어느 쪽을 쫓아가는지 구분하기 어려워서 테스트에서는 둘을 직각으로 배치했다.*

그림에서 상대가 보는 분신까지는 3m, 본체까지는 5m다. 행동을 고를 때는 가까운 분신을 보고 다가가기로 결정했다. 막상 한 걸음을 옮길 때는 두 본체의 실제 위치로 방향을 다시 구하고 있어서 오른쪽으로 걸어갔다.

수정한 전투 코드에서는 이동하기 직전에도 양쪽이 각각 어디에 적이 있다고 생각하는지 `SeenEnemy`로 확인한다.

```csharp
var seenA = SeenEnemy(0, startA, ref seenDistanceA);
var seenB = SeenEnemy(1, startB, ref seenDistanceB);
```

고양이가 은신했다면 사라지기 직전의 자리, 분신이 더 가깝다면 분신의 위치가 나온다. 한쪽이라도 본체와 다른 곳을 보고 있으면 각자 보고 있는 곳을 `Steer`의 `target`으로 넘긴다.

```csharp
void Steer(int p, ref Decision d, Move other, Vector2 start, Vector2 target, float distance, bool fooled)
{
    var delta = target - start;
    var toward = delta.sqrMagnitude > 0 ? delta.normalized : (p == 0 ? Vector2.right : Vector2.left);
    ApplyMotion(p, ref d, fooled ? Move.Wait : other, toward, target, distance, 1f);
}
```

이제 이동 방향도 그 위치에서 내 위치를 뺀 `target - start`로 구한다. 그림대로라면 위로 걸어가야 하니까, 30틱 뒤에 위쪽으로 0.5m 넘게 이동했고 오른쪽으로는 거의 움직이지 않았는지 확인하도록 테스트를 추가했다.

## 분신이 한 마리도 안 나와도 통과하는 테스트

그럼 처음에 보호막으로 구현했을 때는 어떤 걸 테스트했을까? 수정 전 `CatKitTests.cs`의 분신술 테스트는 이 한 줄로 결과를 확인했다.

```csharp
Assert.AreEqual(50, Controls.Shield(m.State.seats[1], m.State.combatTick), .01f);
```

최대 체력이 100인 고양이가 분신술을 쓰면 보호막이 50 생기는지 확인하고 있었다. 보호막만 생기면 분신이 없어도 통과할 수 있었다. 고친 뒤에는 상대가 가까운 분신을 때리는 동안 본체의 체력이 그대로인지, 두 대를 맞은 분신이 사라지는지까지 확인한다.

## 소감

게임이 잘 돌아가게 만드는 것과 내가 기획한 대로 돌아가게 만드는 건 달랐다. 같은 세션에서 기획부터 같이 한 AI도 그 차이를 제대로 판단하지 못할 수 있다는 걸 이번에 체감했다.

그나마 Figma에 직업마다 스킬과 효과를 한눈에 볼 수 있게 정리해 둔 게 도움이 됐다. AI가 처음에 뭘 보고 만들었어야 했는지, 언제부터 달라졌는지 거슬러 올라가기가 훨씬 편했다.

그 뒤로는 AI한테 작업 내용을 정리할 때 바뀐 부분이 제일 잘 보이는 인게임 스크린샷을 찍고 그림으로도 남겨 달라고 했다. 분신이라면 소환된 모습만 봐서는 상대가 어느 쪽으로 걸어갈지까지는 알 수 없으니까.

## 더 읽어볼 만한 것

- [상자 속 고양이의 설명이 바뀐 커밋](https://github.com/ys143112/pomapy/commit/cd13489bd6c66f2deafebed512169d6cdaadfcbc)
- [수정 전 고양이 테스트](https://github.com/ys143112/pomapy/blob/cd13489bd6c66f2deafebed512169d6cdaadfcbc/Assets/ArenaMVP/Tests/EditMode/CatKitTests.cs) · [수정 후 상자와 분신 테스트](https://github.com/ys143112/pomapy/blob/807bf4ad891931ab9bc26fee51c0940bdf2886e8/Assets/ArenaMVP/Tests/EditMode/CatKitTests.cs#L98-L130)
- [상대가 보는 위치 계산](https://github.com/ys143112/pomapy/blob/807bf4ad891931ab9bc26fee51c0940bdf2886e8/Assets/ArenaMVP/Shared/JobKit.cs#L44-L57) · [이동 방향 수정](https://github.com/ys143112/pomapy/blob/807bf4ad891931ab9bc26fee51c0940bdf2886e8/Assets/ArenaMVP/Shared/BattleSimulation.cs#L505-L517)
