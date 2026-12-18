---
layout: post
title: 포마피 - < 피할 수 있다고 무조건 피하는 게 좋을까? >
subtitle: "공격 모션에 반응하는 시간부터 평타 한 대를 치고 빠질 거리까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/13-dodge-and-kite-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, AI, Game-Balance, Testing]
---

## 개요

스킬 쿨이 돌아올 때까지 서로 눈치만 보던 애들이 이제는 제법 평타를 주고받기 시작했다. 그런데 한 대 때리고 나서 상대가 때릴 수 있는 거리 안에 그대로 서 있는 경우가 있었다.

어차피 당장은 한 대 더 때리지도 못하는데 잠깐 빠졌다가 다시 들어오면 되지 않을까?

상대가 스킬을 쓰려고 할 때도 마찬가지다. 기왕 물러날 거면 거기에 맞춰서 피하고 들어오면 좋을 것 같았다. 그런데 피하러 갔다 오는 사이에 내가 때릴 기회까지 놓친다면?

## 보고 피하려는데 이미 맞았다

개 브루저의 두 번째 스킬인 으르렁은 2m 안에 있는 상대의 공격력을 깎는다. 그러면 개가 으르렁거리는 걸 보고 2m 밖으로 빠지게 하면 되지 않을까?

기존 전투 코드에서 으르렁을 사용하는 부분을 보면, 사거리 안에 들어왔는지와 다른 사용 조건을 확인한 다음 바로 이 줄이 실행됐다.

```csharp
if (!SecondSkills.Fire(s, enemy, spec, tick)) return;
```

서버가 전투를 한 번 계산하는 동안( 1틱 ) 스킬을 쓸지 정하고 효과까지 적용해 버렸다. 상대가 스킬을 쓰는 걸 보고 움직일 차례가 왔을 때는 이미 공격력이 깎인 뒤였다.

[![개와 고양이가 1.8m 떨어진 예시. 기존에는 으르렁의 효과가 즉시 적용됐고, 변경 후에는 시전 중 0.4m 물러나면 2.2m가 돼서 피할 수 있다.](/assets/images/pomapy/dec14-cast-before-after.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-cast-before-after.webp)

12월 14일에는 으르렁과 홀림 구슬, 가시털 폭발을 포함한 스킬과 필살기 여섯 개에 준비 동작을 넣었다.( 평타는 그대로 )

```csharp
if (spec.windupTicks > 0) StartWindup(p, SecondSkills.Source, spec.name, spec.windupTicks, spec.range);
else FireSkill2(p);
```

시전 시간이 있으면 `StartWindup`으로 동작부터 시작한다. 그동안 스킬을 쓰는 쪽은 제자리에 멈추고 상대는 움직일 수 있다. 동작이 끝날 때 거리를 다시 재서 상대가 범위 밖에 있으면 빗나간다. 피하는 데 성공하면 개의 으르렁은 쿨이 돌고 고양이는 공격력을 그대로 유지할 수 있다.

## 고양이가 먼저 알아채고 개가 한 발 늦게 움직인다

이제 피할 시간은 생겼다. 그런데 서버는 상대가 스킬을 쓰기로 한 순간부터 그 사실을 알고 있다. 개가 으르렁거릴 준비를 하는 순간 고양이가 한 치의 오차도 없이 매번 동시에 물러난다면 어떨까?

어떤 공격은 피하고 어떤 공격은 그대로 맞는지 기준을 잡으려고 롤의 봇을 비롯해 다른 게임의 AI 사례를 조사해 봤다. 포마피에서는 좀 더 사람처럼 반응했으면 해서 공격이 시작된 뒤에야 알아차리게 하고, 그 시간도 동물마다 다르게 줬다.

[![시전 시간이 16틱인 예시. 고양이는 6틱, 여우는 9틱, 개는 11틱 뒤에 반응해 판정까지 각각 0.20초, 0.14초, 0.10초가 남는다.](/assets/images/pomapy/dec14-react-window.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-react-window.webp)

*한 틱은 0.02초다. 같은 공격을 보고 움직일 수 있는 시간을 비교한 예시다.*

반응 시간만 비교하려고 셋 다 초당 3m씩 움직인다고 해 보자. 그림의 초록색 구간만큼 달리면 고양이는 0.6m, 여우는 0.42m, 개는 0.3m를 갈 수 있다. 0.4m를 물러나야 피할 수 있다면 개만 늦는다.

개는 처음에 13틱 뒤에 반응하게 했었다. 위 상황이라면 움직일 시간이 0.06초밖에 없다. 뒤늦게 알아차리고 헛걸음만 할 수 있어서 11틱으로 앞당겼다. 당시 동물별 반응 시간을 조정한 전후로 균형형 개가 상대의 시전 공격을 피한 비율은 3%에서 12%로 올랐다.

## 지금부터 뛰면 늦지 않을까?

[![근딜 고양이와 개 브루저가 1m까지 붙은 상태. 으르렁 판정까지 3틱이 남아 고양이는 대기한다.](/assets/images/pomapy/dec14-late.webp){: style="width: 100%; max-width: 698px; height: auto;" }](/assets/images/pomapy/dec14-late.webp)

*개의 으르렁이 발동하기 3틱 전. 왼쪽 아래를 보면 고양이가 고른 행동은 대기다.*

이번엔 반응이 제일 빠른 고양이가 왜 안 피하고 있을까? 둘 사이 거리는 1m다. 으르렁을 피하려면 남은 0.06초 동안 1m 넘게 물러나야 한다. 지금부터 뛰어 봐야 공격력은 깎이고, 다시 평타를 치려면 걸어 나간 만큼 돌아와야 한다.

그래서 균형형과 신중형이 모션을 보면 일단 물러나던 규칙에 조건을 하나 붙였다. **지금부터 끝까지 달리면 범위를 벗어날 수 있을 때만** 피하기로 했다.

`CanEscape`는 남은 틱 수만큼 캐릭터를 미리 움직여 본다. 뒤에 벽이 있으면 벽 너머로 갈 수 없으니 경기장 안으로 위치를 제한하고 벽을 따라 움직일 거리도 계산한다.

## 피했는데 다시 걸어 들어간다

AI가 회피 동작을 점검하다가 이번에는 범위 밖으로 잘 나가 놓고 다시 들어가는 경우를 발견했다. 한 발 물러나서 사거리 밖에 서면 회피 조건이 풀린다. 그러면 원래 작전대로 상대에게 다시 접근하는데, 아직 상대의 시전 동작이 끝나지 않은 상태였다.

| 내 위치 | 탈출 가능 여부만 볼 때 | 다시 들어가지 않도록 고친 뒤 |
|---|---|---|
| 공격 범위 안 | 남은 시간에 빠져나갈 수 있으면 후퇴 | 같은 조건으로 후퇴 |
| 공격 범위 밖 | 회피를 끝내고 원래 작전으로 복귀 | 판정 전에 다시 범위 안으로 걸어 들어갈 수 있으면 회피 유지 |

```csharp
int left = enemy.windupUntil - tick + 1;
bool seen = enemy.windup != "" && tick >= enemy.windupStart + b.reactionTicks && !o.rooted && !o.stunned;
o.canDodge = seen && (o.enemyWindup ? CanEscape(p, position, enemyAt, left, enemy.windupReach)
    : distance <= enemy.windupReach + MovementStep(p) * left);
```

`seen`은 반응 시간이 지났고 속박이나 기절에 걸려 있지 않은 상태다. 범위 안이라면 `CanEscape`를 호출하고, 이미 벗어났다면 마지막 줄에서 남은 시간 동안 걸을 수 있는 거리만큼 여유가 있는지 확인한다. `left`에 1을 더한 건 판정이 나는 틱에도 먼저 한 걸음 움직일 수 있기 때문이다.

<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:start">
<div style="flex:1 1 270px;min-width:0"><a href="/assets/images/pomapy/dec14-motion.webp"><img src="/assets/images/pomapy/dec14-motion.webp" alt="494틱 · 홀림 구슬 시전 중 후퇴" style="width:100%;height:auto;margin:0"></a><div style="text-align:center;font-size:0.9em">494틱 · 홀림 구슬 시전 중 후퇴</div></div>
<div style="flex:1 1 270px;min-width:0"><a href="/assets/images/pomapy/dec14-exit.webp"><img src="/assets/images/pomapy/dec14-exit.webp" alt="503틱 · 판정 직전까지 후퇴 유지" style="width:100%;height:auto;margin:0"></a><div style="text-align:center;font-size:0.9em">503틱 · 판정 직전까지 후퇴 유지</div></div>
</div>

*포킹 여우가 홀림 구슬을 준비하는 동안 왼쪽의 원딜 고양이가 계속 물러나는 장면이다. 두 화면 모두 공격 판정 전이다.*

## 내 평타 한 대를 포기할 만한 공격일까?

여기까지는 피할 수 있는지만 따졌다. 그런데 피하러 나갔다가 돌아오는 동안 내 공격도 늦어진다면 그냥 맞으면서 한 대 더 때리는 게 나을 수도 있다.

[![회피에 0.4초가 걸려도 평타가 0.6초 뒤에 준비되면 지연이 없다. 0.1초 뒤에 준비되면 공격이 0.3초 늦어진다.](/assets/images/pomapy/dec14-dodge-cost.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-dodge-cost.webp)

첫 번째는 피하고 돌아와도 평타가 준비되려면 0.2초를 더 기다려야 한다. 두 번째는 떠난 지 0.1초 만에 평타가 준비된다. 이때부터 돌아오기까지 0.3초가 손해다.

시전 동작을 보고 물러나는 경우에는 판정까지 남은 시간의 두 배를 왕복 시간(`busy`)으로 잡았다. 위 그림은 판정까지 0.2초가 남았다고 가정한 예시다.

```csharp
if (busy >= 0)
    o.dodgeWorth = (o.enemySkillDamage - o.damage * Math.Max(0, busy - o.attackCooldownSeconds) / Math.Max(.02, o.attackIntervalSeconds))
        / Math.Max(1, o.enemyDamage);
```

두 번째 상황에서 내 평타는 0.6초마다 피해를 20씩 주고, 상대 평타의 피해도 20이라고 해 보자.

| 계산 순서 | 결과 |
|---|---:|
| 평타가 늦어지는 시간 | 0.4 − 0.1 = 0.3초 |
| 그동안 놓치는 공격을 피해로 환산 | 20 × (0.3 ÷ 0.6) = 10 |
| 상대 스킬로 15만큼 맞을 예정이라면 | 15 − 10 = 5 |
| 상대 평타 몇 대를 아꼈을까? | 5 ÷ 20 = 0.25대 |

여기서 가장 애매한 건 상대 스킬에 맞으면 얼마나 아플지다. 당시에는 상대가 스킬로 준 피해를 시전 횟수로 나눠서 추정했다. 아직 한 번도 쓰지 않았다면 상대 평타 두 대만큼으로 잡았다.

균형형은 원래 상대 평타 반 대 이상을 아낄 수 있을 때만 피해서 두 번째 상황에서는 그대로 맞는다. 기준을 0.25대로 낮춘 뒤에는 같은 상황에서도 피한다. 신중형은 손해만 없으면 피하고, 공격형에는 이 회피 규칙을 넣지 않았다.

## 고양이가 한 대 때리고 0.4초를 벌었다

그럼 처음에 궁금했던 것처럼 상대가 스킬을 쓰지 않아도, 내 평타가 돌아올 때까지 잠깐 빠졌다 들어오면 어떨까?

[![균형형 근딜 고양이가 개 브루저에게 기본 공격을 맞히고 뒤로 물러나는 경기 화면. 고양이는 후퇴, 개는 접근을 선택했다.](/assets/images/pomapy/dec14-exchange.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-exchange.webp)

*균형형 근딜 고양이와 개 브루저를 카드 없이 붙인 경기다. 169틱에 검은 고양이는 후퇴, 개는 접근을 고르고 있다.*

고양이의 평타 사거리는 1.3m, 개는 1.5m다. 고양이가 한 대 때린 순간 둘 사이의 거리는 1.18m였다. 개의 평타가 먼저 돌아오니 그대로 서 있으면 다음 한 대는 개가 때린다.

[![실제 161~197틱 거리 기록. 173틱부터 고양이가 재접근하는 193틱까지 거리는 개의 평타 사거리 1.5m보다 멀었다. 197틱에 개가 평타를 맞혔다.](/assets/images/pomapy/dec14-gap-trace.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-gap-trace.webp)

*같은 경기에서 161~197틱의 거리 변화를 그렸다. 선이 빨간 줄 위에 있는 동안에는 개의 평타가 닿지 않는다.*

개의 평타가 준비된 173틱에 고양이는 이미 1.58m까지 빠져 있었다. 그때 고양이의 평타는 아직 19틱이나 더 기다려야 했다. 개가 쫓아오는 동안 거리는 1.73m까지 벌어졌고, 192틱에 고양이의 평타도 준비됐다.

193틱에 고양이가 다시 들어갔고 197틱에는 결국 개한테 한 대 맞았다. 그러면 왜 굳이 빠졌을까? **개가 때릴 준비를 마치고 고양이가 다시 들어가기까지 20틱, 그러니까 0.4초를 사거리 밖에서 버는 동안 고양이의 평타도 돌아왔다.**

## 사거리가 0.3m만 길어도

고양이는 자기 평타를 치려면 다시 개의 사거리 안으로 들어가야 했다. 반대로 내 사거리가 더 길다면 상대는 못 때리고 나만 때릴 수 있는 자리가 있다. 이 틈을 이용해서 한 대 때린 뒤 내 사거리 끝까지 물러나는 카이팅을 넣었다.

[![야수 드루이드는 1.8m까지 때릴 수 있고 목표 위치는 1.68m다. 상대 평타가 닿는 1.5m와의 차이 0.18m가 기존 여유 거리 0.30m보다 작고, 새 기준 0.06m보다 크다.](/assets/images/pomapy/dec14-kite-margin.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-kite-margin.webp)

*야수로 변한 드루이드의 평타는 1.8m, 상대 평타는 1.5m까지 닿는다. 상대 스킬보다 내 평타가 먼저 준비되는 예시다.*

```csharp
float hold = build.range - 2 * EdgeStep;
```

`EdgeStep`은 0.06m로 정해 둔 상수다. 초당 3m로 걷는 캐릭터가 한 틱에 움직이는 거리다. 사거리 끝에서 그 두 배인 0.12m만큼 안쪽에 서게 했으니 드루이드의 목표 거리는 1.68m다.

상대의 평타가 닿는 곳보다 0.18m나 더 멀다. 그런데 기존에는 0.3m 이상 여유가 있어야 카이팅을 시도했다. 사거리 차이가 0.3m인데 내 사거리 끝에서 조금이라도 안쪽에 서면 저 조건을 만족할 수가 없었다.

```diff
- bool kite = threat + SpacingMargin <= hold;
+ bool kite = hold - threat >= EdgeStep && distance < hold - .00001f;
```

상대의 위협 범위(`threat`) 밖에 한 걸음 정도인 0.06m만 여유가 있어도 되게 바꾸니 1.68m에서도 조건이 맞는다. 이미 목표 거리까지 나왔다면 이 규칙으로는 더 물러나지 않는다.

스킬 모션에 반응할 때와 달리 평타 사이에 거리를 조절하는 `Spacing`은 상대가 공격을 준비하기 전에도 움직인다. 균형형과 신중형은 다음 평타를 놓치지 않고 내 사거리 끝으로 빠질 수 있으면 미리 움직이고, 돌아오느라 공격이 늦어질 때는 여기서도 손익을 따진다.

## 가만히 있던 시간이 전부 위험했을까?

카이팅을 넣고도 상대 평타가 닿는 거리에서 가만히 서 있는 경우가 꽤 많았다. 왜 안 빠지는지 AI한테 로그를 확인해 달라고 했는데, 정작 상대보다 내 평타가 먼저 돌아오는 경우도 많았다.

[![둘 다 평타 사거리 안에서 기다릴 때 내 평타가 0.2초 뒤에 준비되는 경우와 상대 평타가 0.2초 뒤에 준비되는 경우 비교](/assets/images/pomapy/dec14-who-first.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-who-first.webp)

내 평타는 0.2초 뒤에 돌아오고 상대는 0.6초를 더 기다려야 한다면? 지금 물러나는 것보다 먼저 한 대 때리고 빠지는 게 나을 수도 있다. 반대로 상대 평타가 0.4초 먼저 돌아온다면 가만히 있는 동안 내가 한 대 맞을 수 있다.

기존에는 둘 다 똑같이 대기로 집계했다. 그럼 그중에서 **상대가 먼저 때릴 수 있는데도 가만히 있던 시간**은 얼마나 될까?

[![균형형 드루이드의 변경 전 100틱은 다른 행동 16틱, 내 평타가 먼저 또는 동시에 준비되는 대기 33틱, 상대 평타가 먼저 준비되는 대기 51틱이다. 변경 후에는 각각 36틱, 27틱, 37틱이다.](/assets/images/pomapy/dec14-wait-100.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-wait-100.webp)

드루이드가 **상대 평타 사거리 안에서 내 평타가 돌아오길 기다리던 시간**만 모아 100틱으로 환산해 봤다. 이 중 16틱은 이동하거나 다른 행동을 했고, 나머지 84틱은 제자리에 있었다.

그 84틱을 다시 나눠 보니 33틱은 내 평타가 먼저 돌아오거나 둘이 동시에 준비됐다. 상대가 먼저 때릴 기회를 얻은 건 빨간색으로 표시한 51틱이었다.

측정 코드인 `StalemateProbe`에서도 이 순서대로 센다. `s`가 내 캐릭터, `e`가 상대다.

```csharp
if (tick < s.nextAttack && dist <= e.meleeRange + .01f)
{
    a.cdInReach++;
    if (s.actualMove == Move.Wait)
    {
        a.cdInReachStill++;
        if (e.nextAttack < s.nextAttack) a.cdInReachExposed++;
    }
}
```

마지막 줄의 `e.nextAttack < s.nextAttack`이 두 평타의 준비 시각을 비교하는 부분이다. 상대가 실제로 공격했는지와 상관없이, 먼저 때릴 기회가 있던 시간만 집계했다.

카이팅을 조정한 뒤에도 같은 기준으로 100틱을 놓고 보면 드루이드가 제자리에 있던 시간은 84틱에서 64틱으로, 그중 빨간색 구간은 51틱에서 37틱으로 줄었다. 다른 직업도 그만큼 줄었을까?

[![대기 비율은 드루이드 84→64%, 포킹 82→78%, 운 87→82%. 상대 공격이 먼저 준비되는 대기 비율은 각각 51→37%, 44→43%, 33→36%다.](/assets/images/pomapy/dec14-wait-change.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec14-wait-change.webp)

*12월 14일 시뮬레이션에서 균형형 여우 세 직업을 비교했다. 직업마다 위와 같은 조건으로 100틱씩 환산했다.*

세 직업 모두 가만히 있는 시간은 줄었다. 그런데 운 여우는 오히려 상대 평타가 먼저 돌아오는데도 기다린 시간이 100틱 중 33틱에서 36틱으로 늘었다. 가만히 있는 시간이 줄었다는 것만 보고는 정작 빠져야 할 때 더 잘 빠졌는지 알 수 없었다.

## 12월 17일 추가 — 그런데 상대가 언제 때릴지 어떻게 알지?

위 그림에서 빨간색 구간을 찾으려면 내 평타와 상대 평타가 언제 돌아오는지 둘 다 알아야 한다. 그런데 글을 정리하다가 이동 코드를 다시 보니, 전투 기록을 집계할 때 쓴 정보를 캐릭터가 싸우는 도중에도 그대로 보고 있었다.

```csharp
bool basic = view.enemyRange > 0 && view.enemyAttackSeconds < cooldown;
bool skill = view.enemySkillReach > 0 && view.enemySkillSeconds < cooldown;
```

`cooldown`은 내 다음 평타까지 남은 시간이다. 여기에 비교하는 상대의 남은 평타 대기 시간과 스킬 재사용 시간은 어디서 가져올까?

```csharp
enemyAttackSeconds = Math.Max(0, enemy.nextAttack - tick) / (double)Hz,
enemySkillSeconds = SkillBuilds.Active(enemy.skill) ? Math.Max(0, enemy.job.nextCast - tick) / (double)Hz : double.PositiveInfinity,
enemyRange = Builds[1-p].range, enemySkillReach = SkillBuilds.Active(enemy.skill) ? SkillBuilds.Range(enemy.skill) : 0,
```

서버가 가지고 있는 상대의 다음 평타 시각과 스킬 사용 가능 시각을 그대로 읽는다. 상대 평타와 스킬 사거리도 마찬가지다.

원딜 고양이가 언제 들어갈지 정할 때는 상대 사거리를 어떻게 알고 움직이나 싶어서 내 스킬 쿨을 기준으로 삼았다. 그러고는 공격 모션을 봐도 바로 피하지 못하게 반응 시간까지 줬는데, 정작 평타를 치고 빠질 때는 상대의 다음 공격이 언제 준비될지 미리 알고 있었다.

빨리 구현해서 플레이해 보고 어색한 부분을 고치는 데 집중하다 보니 캐릭터가 어디까지 알고 움직여도 되는지 미리 정해 두지 않았고, 실제 코드에서 어떤 정보를 읽는지도 제대로 확인하지 못했다. 이 부분은 Figma에 수정할 항목으로 남겨 뒀다.

다음에는 AI한테 어떻게 움직였으면 좋겠는지 설명할 때 판단에 써도 되는 정보부터 정해 두려고 한다. 코드 리뷰 기능도 써서 그 규칙을 지켰는지 확인해 보고 싶다.

## 소감

플레이할 때는 그냥 한 대 때렸으면 잠깐 빠졌다가 다시 들어오면 좋겠다는 생각이었다. 어색해 보이는 부분을 하나씩 고쳐 가다 보니 전투 흐름은 나름 만족스러웠다.

이번에 글을 정리하면서 보니 한 발짝 물러나려고 상대와의 거리, 이동 속도, 다음 공격까지 남은 시간에다 피하고 돌아오는 동안 놓칠 공격까지 따지고 있었다. 내가 게임할 때는 별생각 없이 하던 행동인데 알고리즘으로 옮겨 놓고 보니 생각보다 필요한 정보가 많았다.

## 더 읽어볼 만한 것

- 으르렁 발동 방식 · [수정 전](https://github.com/ys143112/pomapy/blob/faeb880ff2e959dbd8a02e379ea66cfab207fff8/Assets/ArenaMVP/Shared/Battle/BattleSimulation.cs) · [시전 동작 추가](https://github.com/ys143112/pomapy/commit/b9ab49e1c684e1fe5192a0e0955ec0346c01e7a8)
- [공격 모션과 회피 손익](https://github.com/ys143112/pomapy/blob/cf5a3c074b94b83ec1324197b90b3a1ca906357a/Assets/ArenaMVP/Shared/Battle/BattleSimulation.cs#L228-L241) · [남은 시간 안에 빠져나갈 수 있는지 계산하는 코드](https://github.com/ys143112/pomapy/blob/cf5a3c074b94b83ec1324197b90b3a1ca906357a/Assets/ArenaMVP/Shared/Battle/Movement/BattleMovement.cs#L11-L28)
- [평타 사이에 거리를 조절하는 코드](https://github.com/ys143112/pomapy/blob/cf5a3c074b94b83ec1324197b90b3a1ca906357a/Assets/ArenaMVP/Shared/Strategy/MovementUtility.cs#L179-L226) · [대기 시간을 집계한 코드](https://github.com/ys143112/pomapy/blob/cf5a3c074b94b83ec1324197b90b3a1ca906357a/Assets/ArenaMVP/Tests/EditMode/StalemateProbe.cs)
