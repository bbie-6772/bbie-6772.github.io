---
layout: post
title: 포마피 - < 서로 눈치만 보다가 스킬 쿨이 돌면 싸운다 >
subtitle: "성격을 바꿔도 비슷하게 싸우던 고양이와 게이지가 다 차도 나가지 않던 필살기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/12-ranged-kiting-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, AI, Game-Balance, Testing]
---

## 개요

사나운 냥이는 한 대 때리고 나서도 계속 몰아붙이고, 예민한 냥이는 잠깐 빠졌다가 다시 들어온다. 이렇게 적어 놓고 보면 둘이 싸우는 모습만 봐도 어느 쪽이 사나운 냥이인지 알 수 있을 것 같았다.

밸런스도 확인할 겸 이것저것 골라 가며 플레이해 봤는데, 막상 성격을 바꿔 봐도 생각만큼 차이가 눈에 띄질 않았다. 한 번 붙으면 계속 기본 공격만 주고받고, 물러나기 시작하면 도망만 가는 경우가 많았다.

특히 12월 11일에 근접 캐릭터끼리 붙여 놨을 때는 서로 눈치만 보다가 스킬 쿨이 돌아오면 한 번씩 싸우고 있었다.

## 근접 둘이 왜 이렇게 멀리 떨어져 있지?

[![근딜 고양이의 평타는 1.3m까지 닿지만 목표 거리는 3.5m다. 원딜 고양이도 평타 사거리보다 1m 멀리 선다.](/assets/images/pomapy/dec11-distance.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-distance.webp)

*12월 11일 직업 수치에 수정 전의 거리 계산식을 적용한 예시다. 초록색 끝이 평타가 닿는 거리다.*

근딜 고양이는 4m 앞에 있는 상대의 등 뒤로 뛰어드는 덮치기를 쓴다. 그러니 3.5m 떨어져 있어도 덮칠 수는 있는데, 덮치기를 쓰고 나서도 굳이 그 거리까지 물러날 이유가 있을까?

당시에는 전투 AI가 고를 수 있는 행동 중에 거리 유지가 있었다. 작전에 따로 거리를 지정하지 않으면 다음 식으로 얼마나 떨어져 있을지 정했다.

```csharp
float ranged = view.activeSkillsAllowed ? SkillBuilds.Range(build.skill) : 0;
float target = preferredDistance ?? Mathf.Max(build.range, ranged - RangedMargin);
```

`build.range`는 평타 사거리, `ranged`는 쓸 수 있게 해 둔 스킬의 사거리다. 스킬 사거리에서 0.5m를 뺀 값과 평타 사거리 중 더 큰 쪽을 고른다. 근딜 고양이는 평타가 1.3m, 덮치기가 4m라서 목표가 3.5m로 잡혔다.

**문제는 덮치기를 방금 썼어도 계산 결과가 똑같다는 점이었다.** 그럼 스킬이 돌아오기 전까지만이라도 평타를 치러 들어가면 되지 않을까?

```csharp
// A ranged build with a valid position does not close to melee on every cooldown.
if (rangedPosition && distance <= far) continue;
```

접근할지 판단하는 부분에 이런 조건이 있었다. 거리 유지가 후보에 있고 목표 거리가 평타 사거리보다 멀면 `rangedPosition`이 참이 된다. 이 경우 목표에서 앞뒤로 0.25m까지는 거리를 잘 유지하고 있다고 본다. 그중 먼 쪽 경계가 `far`다. 상대와 이미 3.5m 떨어져 있다면 어떻게 될까?

| 행동 | 덮치기가 아직 준비되지 않은 3.5m 지점에서 |
|---|---|
| 기본 공격 | 1.3m 안에 들어와야 때릴 수 있다. |
| 덮치기 | 거리는 닿지만 재사용 대기 중이다. |
| 접근 | 3.75m 안에 있으니 위의 `continue`에 걸려 후보에서 빠진다. |
| 거리 유지 | 3.25~3.75m 안에 있으니 그 자리에서 기다린다. |

평타를 치려면 2.2m를 더 들어가야 하는데 거리 유지 쪽에서는 이미 적당한 자리에 서 있었다.

## 때리기 전부터 빠지고 있었다

그렇다고 무조건 붙게 해 두면 이번엔 계속 때리기만 한다. 위험하면 물러날 수도 있게 해 두고 근접끼리 붙여 봤더니, 시뮬레이션 중에 둘 다 피해가 0인 판이 나왔다. 한 대 때리기도 전에 서로 사거리 경계만 왔다 갔다 하고 있었다.

내가 생각한 치고 빠지기는 일단 때릴 수 있을 때 한 대 때리고, 다음 공격을 기다리는 동안에 움직이는 쪽이었다. 근접은 평소 행동 후보에서 거리 유지와 위험도에 따른 후퇴를 빼고, 물러날 거라면 **한 대 맞힌 직후**에 물러나게 했다.

```csharp
Add("때린 직후에는 잠깐 빠졌다가 다시 들어가.", "Retreat", When("recentHit"));
```

신중형에 들어간 규칙이다. `recentHit`은 내 공격이 적중했을 때 켜진다. 균형형에는 여기에 내 체력 조건을 하나 더 붙였다.

| 근접 캐릭터가 한 대 때린 직후 | 다음 행동 |
|---|---|
| 공격형 | 계속 붙어서 몰아붙인다. |
| 균형형 | 체력이 40% 이하일 때만 잠깐 빠진다. |
| 신중형 | 체력에 관계없이 한 대 맞히면 잠깐 빠졌다가 다시 들어간다. |

## 가시털이 돌아오기 전까지는 평타라도 치자

원딜 고양이도 여우를 앞에 두고 평타가 닿는 거리까지 들어가질 않았다. 가시털 날리기는 사거리가 6m라 목표 거리가 5.5m다. 여기서 1m만 더 들어가면 평타가 닿는데 다음 가시털이 준비될 때까지 6초 내내 그 자리에 있었다.

언제 들어갈지 정하는 과정에서 상대 사거리를 기준으로 삼는 안도 나왔다. 그런데 상대 사거리는 어떻게 알고 움직이는 거지? 일단 내 스킬이 언제 돌아오는지만 보고도 평타를 치러 들어갈 수 있을 것 같았다.

[![수정 전 목표는 6초 내내 5.5m다. 수정 후에는 재사용 시간이 1초 넘게 남아 있으면 4.5m, 마지막 1초에는 5.5m다.](/assets/images/pomapy/dec11-cooldown.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-cooldown.webp)

*선호 거리를 따로 지정하지 않고 가시털 사용을 허용했을 때의 목표 거리다. 실제 경기에서 이동한 거리를 그린 건 아니다.*

```csharp
bool skillSoon = view.skillCooldownSeconds <= SkillSoonSeconds; // NaN (no active skill) is false
float ranged = view.activeSkillsAllowed && skillSoon ? SkillBuilds.Range(build.skill) : 0;
float target = preferredDistance ?? Mathf.Max(build.range, ranged - RangedMargin);
```

바뀐 건 `ranged`를 구할 때 `skillSoon`을 한 번 더 확인하는 부분이다. 재사용 시간이 1초 넘게 남았으면 스킬 사거리를 계산에서 빼서 평타 사거리인 4.5m까지 들어갈 수 있다. 다시 가시털을 쏠 때가 다 돼서야 5.5m를 유지할 이유가 생긴다.

## 후퇴를 골랐는데 한 발도 못 움직였다

그러면 이제 성격에 따라 치고 빠지는 모습이 얼마나 달라졌을까? 한 대 때리고 빠지든 계속 붙어서 때리든 둘 다 이길 수 있으니, 승패만 봐서는 구분하기 어렵다. 당시 시뮬레이션 결과에서 후퇴한 시간만 따로 보면 이렇다.

[![개 브루저 상대 근딜 고양이의 후퇴 비율은 공격형 0%, 균형형 27%, 신중형 65%다. 같은 상대를 만난 포킹 여우는 0%, 0%, 68%다.](/assets/images/pomapy/dec11-retreat-share.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-retreat-share.webp)

*각 줄에서 상대 성격은 균형형으로 고정했다. AI가 당시 대전 기록에서 집계한 값이다.*

개 브루저를 상대한 근딜 고양이는 공격형일 때 후퇴가 0%였고, 균형형은 27%, 신중형은 65%였다. 그런데 마지막 줄의 포킹 여우는 공격형도 균형형도 0%다. 균형형도 애초에 후퇴할 생각이 없었을까?

개 브루저한테는 아프게 깨물기라는 스킬이 있다. 다음 평타로 상대를 물면 1초 동안 발을 묶는다. 이때 여우가 후퇴를 고르면 전투 코드에서 한 번 더 걸러진다.

```csharp
if (Controls.Rooted(s, tick) && d.actual is not (Move.Wait or Move.BasicAttack or Move.UseSkill))
    d.actual = Move.Wait;
```

속박 중에는 대기, 기본 공격, 스킬 사용 외의 행동이 대기로 바뀐다. AI가 분석한 로그에서 이 판의 속박 시간은 총 3.6초 정도였다. 그사이 여우가 고른 행동(`selected`)에는 분명 후퇴가 있었는데, 실행한 행동(`actualMove`)에는 대기가 찍혀 있었다.

## 게이지가 다 찼는데 가시털 폭발은 왜 안 쓰지?

플레이하다가 원딜 고양이의 필살기 게이지가 꽉 찬 걸 봤다. 그런데 몇십 초가 지나도 게이지가 그대로였다. 필살기는 게이지가 차면 알아서 쓰게 해 뒀는데 이 정도면 뭔가 문제가 있겠다 싶어서 AI한테 원인을 찾아 달라고 했다.

원딜 고양이는 멀리서 상대에게 가시털을 박아 두다가 할퀴고 튀기를 쓰면 상대 곁으로 뛰어들어 1.5초 동안 근접 모드로 싸운다. 필살기인 가시털 폭발도 이때 상대가 2m 안에 있어야 나가게 해 뒀다.

[![할퀴고 튀기로 1초에 시작한 근접 모드가 2.5초에 끝났다. 게이지는 약 3.6초에 가득 찼고 고양이는 다음 근접 모드 전에 죽었다.](/assets/images/pomapy/dec11-ultimate-window.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-ultimate-window.webp)

*원인을 찾으면서 따로 돌린 시뮬레이션 한 판이다. 내가 몇십 초 동안 게이지를 지켜봤던 경기와는 다른 기록이다.*

근접 모드가 끝났을 때 게이지는 78이었다. 100이 됐을 때는 이미 근접 모드가 끝난 지 1초가 넘었다. 경기 시작 1초 만에 쓴 할퀴고 튀기의 재사용 시간은 10초다. 다시 근접 모드가 되려면 빨라도 11초까지 기다려야 하는데, 고양이는 그 전에 죽었다.

죽을 때 상대와의 거리는 1.5m였다. **바로 코앞에 상대가 있고 게이지도 다 찼는데, 근접 모드가 끝났다는 이유로 못 쓰고 있었다.**

```diff
- if (u.range > 0 && distance > u.range + .00001f) return false;
- return s.jobId != CatKit.Ranged || s.kit.clawUntil > State.combatTick;
+ return u.range <= 0 || distance <= u.range + .00001f;
```

`clawUntil`은 근접 모드가 끝나는 시각이다. 가시털 폭발의 발동 조건에서 이 부분을 뺐다. 이제 게이지가 가득 차 있고 기절이나 작전으로 필살기 사용이 막혀 있지 않다면, 누가 먼저 다가갔든 2m 안에서 쓸 수 있다.

## 고쳤는데도 발동 횟수가 0회?

수정 후 AI가 시뮬레이션을 돌려 발동 횟수를 셌는데 또 0회가 나왔다. 이번에는 게이지가 가득 찼다가 비워지는 순간을 세는 방식에 문제가 있었다.

[![게이지가 한 틱 안에서 98에서 100으로 찼다가 필살기를 쓰면서 0이 되면 틱이 끝날 때는 98과 0만 관측한다.](/assets/images/pomapy/dec11-ultimate-event.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-ultimate-event.webp)

12월 11일 버전에서는 전투를 한 번 계산하는 동안( 1틱 ) 공격이 적중하면 때린 쪽과 맞은 쪽의 게이지를 채우고, 이어서 필살기를 쓸 수 있는지 확인했다. 그림처럼 게이지가 다 차자마자 필살기가 나가 버리면 매 틱이 끝날 때만 게이지를 읽어서는 100을 한 번도 볼 수 없다.

```csharp
Ultimates.Fire(s, u, State.combatTick);
Record("Ultimate", p, new { u.name, s.ultimateUntil });
KitUltimate(p);
```

필살기를 쓰면 바로 다음 줄에서 서버가 `Ultimate` 이벤트를 남긴다. 게이지 대신 이 이벤트를 세어 보니 대진에 따라 0회가 나온 이유가 달랐다.

| 원딜 고양이의 상대 | 발동 이벤트 | 게이지를 보고 0회로 셌던 이유 |
|---|---|---|
| 근접 캐릭터 | 한 판에 1~3회 | 게이지가 다 찬 틱에 바로 써 버려서 집계할 때 놓쳤다. |
| 멀리서 견제하는 포킹 여우 | 0회 | 실제로 발동하지 않았다. 근접 모드 조건을 빼도 2m 안에는 들어와야 한다. |

앞에서 균형형 여우의 후퇴 시간이 0%였을 때는 고른 행동까지 거슬러 올라가야 속박 때문에 못 움직인 걸 알 수 있었다. 이번엔 반대로 게이지가 찼는지 보느라 이미 필살기를 쓴 걸 놓치고 있었다.

## 소감

내가 보고 싶었던 건 한 대 때리고 나서 한 번 더 들어갈지, 슬쩍 빠져서 상대 공격을 흘릴지 서로 눈치를 보는 모습이었다.

그렇다고 스킬 쿨이 다 돌 때까지 눈치만 보고 있을 줄은 몰랐다.

## 더 읽어볼 만한 것

- 거리 유지 계산 · [수정 전](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Shared/MovementUtility.cs#L86-L128) · [수정 후](https://github.com/ys143112/pomapy/blob/fb9d317ac52f0496dfd6422c555e916bb0fbb697/Assets/ArenaMVP/Shared/MovementUtility.cs#L87-L130)
- [성격에 따라 달라지는 후퇴 조건](https://github.com/ys143112/pomapy/blob/fb9d317ac52f0496dfd6422c555e916bb0fbb697/Assets/ArenaMVP/Shared/SkillBuilds.cs#L137-L160) · [속박 중 행동 처리](https://github.com/ys143112/pomapy/blob/fb9d317ac52f0496dfd6422c555e916bb0fbb697/Assets/ArenaMVP/Shared/BattleSimulation.cs#L306-L308)
- [가시털 폭발 조건 수정](https://github.com/ys143112/pomapy/commit/529d1c5433f184970bf5bb4aac47d6a53cb68ef0) · [필살기 발동 이벤트](https://github.com/ys143112/pomapy/blob/529d1c5433f184970bf5bb4aac47d6a53cb68ef0/Assets/ArenaMVP/Shared/BattleSimulation.cs#L312-L323)
