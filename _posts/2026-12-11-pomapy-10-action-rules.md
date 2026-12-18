---
layout: post
title: 포마피 - < 작전을 어디까지 정해 줘야 할까? >
subtitle: "원딜 고양이에게 카이팅을 시켜 보고, 작전에 적지 않은 순간의 행동을 정하기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/10-action-rules-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, AI, LLM, Game-Design, Testing]
---

## 개요

원딜 고양이는 멀리서 가시털을 하나씩 박아 뒀다가 상대에게 뛰어들어 한꺼번에 뽑을 수 있다. 그러면 굳이 처음부터 가까이 갈 필요가 있나? 가시털을 뽑아서 한 번에 잡을 수 있을 때만 들어가면 될 것 같았다.

스킬도 다 만들어 놨겠다, 이 정도는 말로만 적어 줘도 LLM이 알아서 잘 조합해 주겠지 싶었다. 그런데 고양이가 언제 뛰어드는지 보기도 전에 작전 입력창에서 막혔다.

## 원거리에서 때리라는 말을 카이팅으로 바꿔 봤다

[![원딜 고양이에게 마무리할 때만 접근하고 그전에는 카이팅하라고 입력하자 행동 종류를 하나만 선택하라는 오류가 나온 화면](/assets/images/pomapy/dec11-kite.webp){: style="width: 100%; max-width: 510px; height: auto;" }](/assets/images/pomapy/dec11-kite.webp)

처음엔 마무리할 수 있을 때까지 원거리 공격만 하라고 적었다. 행동을 하나만 고르라길래 이번엔 거리를 벌리면서 때리라는 뜻으로 카이팅이라고 적어 봤다. 같은 오류처럼 보이는데 두 메시지를 나란히 놓고 보면 막힌 곳이 조금 다르다.

작전을 입력하면 LLM이 문장을 읽고 조건에 따라 할 행동을 채운다. 아래는 상대가 가까이 오면 물러나고 그 외에는 공격하라는 간단한 예시다. 오른쪽에 고양이 작전 두 개가 각각 어느 칸에서 막혔는지 표시했다.

| 기존 작전 형식 | 이 예시에서 들어갈 내용 | 고양이 작전이 거절된 위치 |
|---|---|---|
| 조건에 맞으면 ( `cases[0].choose` ) | 상대가 가까우면 후퇴 | 두 번째 입력에서 실패 |
| 그 외에는 ( `otherwise` ) | 기본 공격 | 첫 번째 입력에서 실패 |

두 번 다 서버의 `StrategyIntent`에서 같은 검사에 걸렸다.

```csharp
var primary = primaryChoices.Where(key => choice[key] != null).ToArray();
if (primary.Length != 1) throw Invalid(token, "행동 종류를 하나만 선택하세요.");
```

조건을 여러 개 적는 건 괜찮다. 다만 한 칸을 채울 때는 이동, 공격, 스킬 사용처럼 행동의 종류를 하나만 골라야 한다. 비워 두거나 이동과 공격을 한 칸에 같이 넣으면 똑같은 메시지가 나온다. 당시 기록엔 LLM이 돌려준 원문이 없어 둘 중 어느 쪽이었는지는 알 수 없다.

평타가 준비되면 때리고, 다음 평타를 기다리는 동안 상대가 따라붙으면 물러난다고 풀어 쓸 수도 있다. 그런데 **평타가 준비된 순간에 상대가 따라붙으면 뭘 먼저 해야 하지?**

## 상자를 피하라는 작전은 왜 안 될까?

[![상대가 설치한 상자 위치를 기억하고 피하라는 여우의 작전이 기억과 감지 기능 부족으로 거절된 화면](/assets/images/pomapy/dec11-box.webp){: style="width: 100%; max-width: 510px; height: auto;" }](/assets/images/pomapy/dec11-box.webp)

환영 고양이가 상자를 깔고 사라지면 쫓아오던 상대가 함정에 걸리게 해 뒀다. 그러면 반대편 여우한테 상자를 까는 걸 봤으면 그쪽으로 가지 말라고 할 수도 있지 않을까?

이쪽은 거절된 이유가 화면에 그대로 나와 있었다. 여우한테는 상자를 어디서 봤는지 기억하는 기능이 없었다.

상자를 밟았는지 판정하는 서버는 모든 상자의 좌표를 안다. 그걸 여우한테 그대로 넘겨주면 한 번도 못 본 상자까지 피해 다닌다. 그래서 한 판 안에서 자기가 직접 본 것만 잠깐 기억해 뒀다가 쓰는 방법을 생각했다.

| 12월 11일 테스트 | 캐릭터가 이미 할 수 있던 일 | 더 필요했던 것 |
|---|---|---|
| 고양이에게 카이팅시키기 | 공격하고, 물러나고, 거리를 잰다. | 상황에 따라 어느 행동을 먼저 할지 정할 방법 |
| 여우에게 함정 피하게 하기 | 지정한 위치로 이동한다. | 상자를 본 위치를 기억하고 이동 경로와 비교할 방법 |

상자 위치를 기억하는 기능은 아이디어로 남겨 두고, 이미 할 수 있는 행동을 어떻게 조합할지부터 손봤다.

## 작전을 어디까지 정해 줘야 할까?

직업마다 스킬을 다르게 줘도 상대가 쓰러질 때까지 공격만 반복하면 싸우는 모습은 얼마나 달라질까? 그렇다고 조건을 세세하게 정해 주기도 애매했다. 작전을 무사히 넣고도 가끔 둘이 마주 보고 아무것도 안 하는 판이 있었는데, 보고 있자니 꽤 답답했다.

전투 구조를 손보면서 AI한테 기능을 어떻게 나눌지, 전투 방식은 어디를 개선하면 좋을지 분석을 부탁했다. 고양이한테 작전을 적어 준 뒤 실제로 한 발 움직이기까지 코드를 따라가 보면, 작전을 한 번 해석하는 쪽과 그 작전으로 매 순간 행동을 고르는 쪽이 따로 있다.

| 언제 | 코드 | 고양이한테 카이팅을 시킨다면 |
|---|---|---|
| 작전을 확정할 때 | `StrategyCompiler` · `StrategyIntent` | 문장을 해석해 서버에서 실행할 규칙으로 바꾼다. |
| 전투 중 매 틱 | `TacticalPlan` | 지금 조건에 맞는 규칙을 찾는다. |
| 여러 후보 중 골라야 할 때 | `MovementUtility` | 공격, 거리 유지 등에 점수를 매긴다. |
| 행동을 실행할 때 | `BattleSimulation` | 고른 행동을 실제 이동과 공격에 반영한다. |

여기서 평타가 준비된 순간에 상대가 따라붙는 경우로 돌아가 보자. 가까워지면 물러나라는 규칙을 앞에 놓으면 후퇴하고, 평타가 준비되면 때리라는 규칙을 앞에 놓으면 공격한다. 어느 쪽을 먼저 적어도 내 체력이 얼마나 남았는지는 따지지 않는다. 그럼 체력이 적을 때, 방금 맞았을 때까지 조건을 계속 붙여 줘야 할까?

## 절대, 반드시, 평소

AI가 제안한 방법은 꼭 지킬 규칙과 평소 성향을 따로 받는 것이었다. 고양이한테 적었던 문장을 다시 나눠 봤다.

[![Figma의 원딜 고양이 작전 설계안. 마무리 스킬 사용 조건과 금지 규칙, 평소 거리와 안전 성향을 나눴다.](/assets/images/pomapy/dec11-intent.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-intent.webp)

*Figma에 그려 둔 설계안이다. 위의 두 줄은 언제 스킬을 쓰고 언제 막을지, 마지막 줄은 평소 어느 정도 거리를 두고 얼마나 안전하게 싸울지를 나타낸다.*

마무리할 수 있을 때만 스킬을 쓰라는 말에는 두 가지가 들어 있다. 잡을 수 있으면 스킬을 쓰고, 그전에는 쓸 수 있어도 아껴 둬야 한다. 카이팅은 조건 하나를 더 붙이는 대신 평소에 유지할 거리와 안전하게 움직이려는 정도로 넘기기로 했다.

### 스킬로 잡을 수 있는지 물었는데 평타만 계산한다

위 설계안에는 `killable(skill)`이라고 적혀 있다. 그런데 12월 11일 당시 `BattleSimulation`에서 이 값을 채우는 부분을 보면 스킬이 빠져 있다.

```csharp
killable = enemy.hp <= b.damage,
```

상대 체력과 보정 전 기본 공격력만 비교한다. 가령 상대 체력이 30이고 내 공격력이 15라면 가시털을 전부 뽑아서 45의 피해를 줄 수 있다고 해도 `killable`은 거짓이다. 가시털이 몇 개 박혔는지는 아예 보지 않는다.

그럼 이때 구현한 범위에서 **평타 한 대로 끝낼 수 있을 때만 때리고, 평소엔 조심스럽게 싸워**라는 작전을 주면 어떻게 달라질까?

[![기존에는 조건별 행동과 그 외의 행동을 채웠다. 개선 후에는 공격 금지 조건, 공격할 조건, 평소 성향을 구분한다.](/assets/images/pomapy/dec11-rule-compare.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-rule-compare.webp)

*같은 주문을 두 버전의 작전 형식으로 풀어 본 예시다. 왼쪽의 20%는 비교를 위해 임의로 정한 값이다.*

기존에도 상대 체력 비율은 알 수 있었다. 그런데 남은 체력이 똑같이 20%여도 최대 체력이 50이면 10, 100이면 20이다. 내 공격력이 15라면 앞의 상대만 한 번에 잡을 수 있다.

기존에도 행동에 점수를 매겨 고르는 기능은 있었다. 다만 조건에 맞는 규칙이 없을 때 쓸 `otherwise`에 그 방식을 직접 지정해야 했다. 이제는 이 칸을 비워 두면 서버가 평소 성향에 따라 점수를 매기는 규칙을 맨 끝에 붙인다.

```csharp
rules.Add(Rule(stage["otherwise"] ?? new JObject { ["utility"] = new JObject() }, new JArray(), mode, utilityMoves, style, build));
```

## 공격할 수 없다면 물러날까, 기다릴까?

아무 조건도 맞지 않으면 마지막 규칙까지 내려가면 된다. 그럼 공격하라는 조건과 공격을 금지하는 조건이 동시에 맞으면 어떻게 될까? 여기서부터는 두 규칙을 일부러 겹쳐 놓은 테스트를 따라가 봤다.

[![상태 이상과 금지 조건을 확인한 뒤 행동 규칙, 성향에 따른 점수 계산, 자동 발동으로 이어지는 기획 흐름](/assets/images/pomapy/dec11-flow.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-flow.webp)

*Figma에 정리한 전투 한 틱의 판단 순서. 여기서는 ③에서 고른 행동이 막혀 ④로 넘어가는 경우를 보자.*

이때 `BattleSimulation`이 부르는 함수가 `StyleInstead`다.

```csharp
internal Move StyleInstead(Intent blockedRule, FighterBuild build, Observation o, Memory m,
    out MovementDecision? flexible, out float approachRange)
{
    flexible = null;
    approachRange = build.range;
    var rules = stages[m.stage].rules;
    var style = rules[rules.Length - 1].intent;
    if (style.utility == null || style == blockedRule) return Move.Wait;
    var selected = style.SelectMove(build, o, m, out flexible);
    var actual = ResolveMove(style, selected, build, o, out approachRange, out _, flexible);
    return Blocks(o.blocked, actual) ? Move.Wait : actual;
}
```

`rules.Length - 1`로 꺼내는 게 아까 맨 끝에 붙여 둔 규칙이다. 이 규칙이 점수로 행동을 고르는 방식이 아니거나 방금 막힌 규칙과 같으면 대기한다. 다른 행동을 골랐더라도 마지막 줄에서 금지 조건을 한 번 더 확인한다.

평소 행동 후보가 기본 공격, 후퇴, 대기 셋이라면 공격을 빼고 두 개가 남는다. 여기서는 거리를 얼마나 벌릴지보다 **지금 굳이 물러날 필요가 있는지**를 먼저 따진다.

```csharp
case MovementCandidate.Retreat:
    // 안전 가중치가 없으면 후보에 있어도 고르지 않는다(가중치 도입 전 동작 유지).
    if (weights.safety <= 0) continue;
    move = Move.Retreat;
    score = 20 + 70 * weights.safety * Threat(view);
    break;
default:
    move = Move.Wait;
    score = 26;
    break;
```

안전 가중치가 0이면 후퇴를 아예 건너뛴다. 가중치를 1로 주면 후퇴는 20점에서 시작하고, 대기는 26점이다. 그러면 상대가 얼마나 가까이 와야 뒤로 빠질까?

```csharp
static float Threat(Observation view) =>
    Mathf.Clamp01(.5f * (float)(1 - view.hpRatio) + (view.recentDamage ? .25f : 0) + (view.enemyInMeleeRange ? .25f : 0));
```

체력을 절반 잃으면 위험도가 0.25 올라간다. 방금 피해를 받았거나 상대의 평타 사거리 안에 있을 때도 각각 0.25씩 더한다.

[![내 체력이 가득 찬 상태에서 후퇴 점수는 상대 사거리 밖 20점, 안 37.5점, 사거리 안에 있고 최근 피격 기록도 있으면 55점이다. 대기는 26점이다.](/assets/images/pomapy/dec11-retreat.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-retreat.webp)

*조건별로 비교하려고 내 체력은 100%로 고정하고, 직전 행동을 유지하면 붙는 2점은 뺐다.*

가만히 있어도 상대가 때릴 수 없는 거리에서는 후퇴가 20점이라 그냥 기다린다. 상대 평타가 닿는 순간에는 후퇴가 20 + 70 × 0.25 = 37.5점이 돼서 뒤로 빠진다. 공격을 아껴 두라는 지시는 그대로인데 상대가 한 걸음 다가오면 내 행동이 바뀐다.

## 공격을 안 한 걸까, 그냥 멈춘 걸까?

[![테스트 시작 시 내 캐릭터는 x 0, 상대는 오른쪽 1.5m에 있다. 한 틱 뒤 상대 체력은 40이고 내 위치는 0보다 작아야 한다.](/assets/images/pomapy/dec11-one-tick.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-one-tick.webp)

*자동 테스트의 시작 위치와 통과 조건을 그렸다. 화살표는 이동 방향만 나타낸다.*

테스트에서는 두 캐릭터를 서로의 평타가 닿는 1.5m 거리에 세웠다. 평타가 준비되면 때리라는 규칙을 넣고, 일부러 기본 공격은 계속 금지했다. 평소에는 앞에서 계산한 것처럼 안전 가중치를 1로 줬다.

```csharp
var m = Start(plan, Wait);
m.Step();
Assert.AreEqual(40, m.State.seats[1].hp);
Assert.Less(m.State.seats[0].x, 0, "the style layer retreats instead of standing still");
```

상대 체력이 40 그대로인지만 보면 가만히 서 있어도 통과한다. 그래서 한 틱이 지난 뒤 내 위치가 시작점인 0보다 왼쪽으로 옮겨 갔는지까지 본다.

여기서는 미리 만든 규칙을 넣어 전투 판단만 확인했다. 처음에 적었던 카이팅 문장을 실제 LLM에 다시 넣어 검증까지 통과했는지는 당시 기록에서 확인하지 못했다.

## 소감

카이팅하라고 하면 알아서 거리를 벌려 가며 때려 줄 거라고 생각했다. 때릴 수도 있고, 상대와 거리도 잴 수 있고, 뒤로 빠질 수도 있으니까.

나는 언제 들어가서 마무리할지만 구체적으로 적어 놓고, 그때까지 고양이가 해야 할 일은 전부 카이팅 한마디로 퉁쳤다. LLM이 내가 쓴 말을 얼마나 잘 알아들을지만 생각하고 있었는데, 정작 작전에 일일이 적지 않은 순간에 뭘 할지는 게임 쪽에서 먼저 준비해 뒀어야 했던 것 같다.

## 더 읽어볼 만한 것

- 작전 형식 비교 · [변경 전](https://github.com/ys143112/pomapy/blob/ef5d531641b2d2e741e430791325b74adcf04f70/Assets/ArenaMVP/Server/Strategy/StrategyIntent.cs) · [변경 후](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Server/Strategy/StrategyIntent.cs) · [LLM에 넘긴 예시](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Server/Strategy/StrategyCompiler.cs#L31-L32)
- [금지된 행동을 다시 고르는 코드](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Shared/TacticalPlan.cs#L405-L416) · [위험도와 행동 점수](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Shared/MovementUtility.cs#L71-L146)
- [기본 공격 금지와 후퇴 테스트](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Tests/EditMode/TacticalPlanTests.cs#L251-L269)
