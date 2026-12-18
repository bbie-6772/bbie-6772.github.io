---
layout: post
title: 포마피 - < 동물은 여섯에서 셋으로 줄였다 >
subtitle: "동물과 무기를 조합하던 MVP에서 캐릭터별 전직과 스킬을 설계하기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/08-character-design-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Design, Collaboration, UI]
---

## 개요

동물은 여섯 종류에 무기도 아홉 종류나 됐다. 여기서 동물을 몇 마리 더 추가하고 무기도 늘려 주면 싸우는 모습이 좀 달라질까?

무료 에셋을 찾아보면서 테스트용으로 동물과 무기를 조합할 수 있게 해 뒀는데, 그 상태로 1차 MVP까지 진행했다. 팀원과 한 판 해 보니 능력치가 다르고 날아가는 투사체나 효과에 조금씩 차이가 있어도 서로 다가가서 붙은 다음 기본 공격을 주고받는 건 비슷했다.

## 처음 기획할 때 그려 둔 세 마리

[![Figma 메인 페이지의 초기 기획. 강아지의 기본 전직은 근딜, 고양이는 암살자, 여우는 법사로 적혀 있다.](/assets/images/pomapy/dec10-plan.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec10-plan.webp)

처음 기획할 때 정해 뒀던 동물은 고양이, 개, 여우였다. 고양이는 암살자, 개는 근딜, 여우는 법사로 시작해서 각자 다른 계열로 전직할 수 있게 할 생각이었다.

종류를 더 늘려 봐야 똑같을 것 같아서 12월 10일에는 이 세 마리로 돌아왔다. 직업마다 어떻게 싸우면 재밌을지 생각해 보고, 내가 재밌게 했던 롤 챔피언들을 예로 들어 가면서 하나씩 구체화했다.

## 같은 고양이로 상대 뒤를 잡는다면?

상대가 눈치채기 전에 등 뒤로 넘어가서 한 번에 몰아치는 플레이를 하고 싶다면? 근딜 고양이는 탈론을 예로 들었다. 3초 동안 피해를 주지 않으면 첫 타가 세지는 패시브를 주고, 덮치기로 상대 등 뒤에 도착하자마자 그 한 대를 때릴 수 있게 했다.

나를 쫓아오는 상대를 엉뚱한 곳으로 유인해 놓고 뒤를 잡으면 어떨까? 이쪽은 샤코를 떠올렸다. 환영 고양이가 분신을 앞에 세워 두면 상대가 분신을 노리는 동안 본체는 돌아 들어갈 수 있다.

원딜 고양이도 상대에게 뛰어드는 스킬이 있다. 멀리서 박아 둔 가시털을 한꺼번에 뽑고 다시 빠져나오기 위해서다. 근딜은 첫 타가 세니까 먼저 덮치고 싶지만 원딜은 일단 몇 대 때려 놓아야 들어갈 이유가 생긴다.

| 캐릭터 | 직업별로 생각한 플레이 |
|---|---|
| 고양이 | **근딜**은 기습하고, **원딜**은 가시털을 모았다가 뽑고, **환영**은 상대를 속여 유인한다. |
| 개 | **브루저**는 오래 붙어 싸우고, **탱커**는 돌진과 도발로 발을 묶고, **광전사**는 체력이 줄수록 더 빨리 때린다. |
| 여우 | **포킹**은 멀리서 견제하고, **드루이드**는 야수로 변해 뛰어들고, **운**은 여우구슬에 행운이 터지는 걸 노린다. |

## 스킬 한 개로는 좀 부족하지 않을까?

환영 고양이가 자기 자리에 함정을 깔 수 있다고 해 보자. 상자가 활성화되려면 1초가 걸리는데 그동안 상대가 고양이를 따라 자리를 옮겨 버리면 어떻게 상자를 밟게 할까?

여기에 순간 이동하면서 은신하는 스킬을 하나 더 주면 어떨까? 상자를 깔고 사라지면 상대가 마지막으로 본 고양이의 위치에 함정이 남는다.

이런 식으로 변수를 만들려면 스킬 한 개로는 좀 부족해 보여서 액티브를 두 개씩 주기로 했다. 직업마다 콘셉트에 맞는 차이를 만들어 줄 패시브 하나에 밀리던 상황을 뒤집을 만한 궁극기까지 더하면 네 칸 정도가 적당해 보였다.

처음에는 이 스킬들을 어떤 순서로, 언제 쓸지까지 플레이어가 문장으로 짜는 걸 생각했다. 가령 환영 고양이에게 줄 작전이라면 이 정도다.

`상대가 쫓아오면 상자를 깔고 바로 은신해. 그전까지는 은신을 아껴 둬.`

쓸 수 있을 때 알아서 쓰게 두면 정작 상자를 깔았을 때 은신이 재사용 대기 중일 수도 있다. 작전에 스킬을 아껴 두는 조건이 들어가는 이유다.

## 덩굴로 묶고 변해서 덮쳐!

아홉 직업 중에서 제일 마음에 들었던 건 드루이드 여우였다. 멀리서 덩굴을 던져 상대의 발을 묶었으면 그동안 거리를 더 벌릴 수도 있는데, 드루이드는 오히려 이때가 달려들 기회다.

[![12월 10일 드루이드 기획서. 숲의 표식과 야성 해방 두 가지 변신 조건, 여우와 야수의 스킬 구성](/assets/images/pomapy/dec10-druid.webp){: style="width: 100%; max-width: 540px; height: auto;" }](/assets/images/pomapy/dec10-druid.webp)

*여우일 때 쓰던 덩굴 올가미와 잎사귀 품이 야수로 변하면 내려찍기와 앞발 짓누르기로 바뀐다.*

야수로 변하는 방법은 두 가지다. 덩굴 올가미를 맞히면 상대는 1초 동안 움직일 수 없고, 4초 동안 숲의 표식이 남는다. 그 사이에 둘의 거리가 3m 안으로 좁혀지면 패시브가 발동해서 5초 동안 거대 야수로 변한다.

필살기 게이지가 다 찼다면 상대에게 표식을 남길 필요도 없다. **야성 해방**으로 주변을 밀쳐 내고 8초 동안 야수로 싸우는데, 이때는 야수 스킬의 재사용 시간도 절반으로 줄어든다.

[![12월 10일 개발 화면에서 개 탱커를 상대로 야성 해방을 쓴 드루이드 여우. 당시에는 같은 모델을 크게 표시했다.](/assets/images/pomapy/dec10-beast.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec10-beast.webp)

*개 탱커를 상대로 야성 해방을 쓴 모습. 이때는 여우 모델을 1.6배 키워 거대 야수를 표현했다.*

그럼 체력이 빠졌을 때는 다 회복하고 들어가는 게 좋을까? 여우의 두 번째 스킬인 잎사귀 품은 3초에 걸쳐 체력을 회복한다. 도중에 변신하면 남은 회복량의 두 배만큼 보호막이 생긴다.

예를 들어 최대 체력이 100이고 현재 체력이 50이면 총 10을 회복할 수 있다. 당시 자동 테스트에선 그중 2만큼 회복했을 때 변신시켰다.

| 변신 시점 | 체력 | 남은 회복량으로 생긴 보호막 |
|---|---:|---:|
| 회복을 끝까지 기다리면 | 60 | 0 |
| 체력이 52일 때 변신하면 | 52 | 8 × 2 = 16 |

조금 더 버티면서 체력을 채울지, 당장 들어올 큰 공격을 보호막으로 받아 낼지에 따라 변신할 타이밍도 달라진다.

## 아홉 직업을 게임에 넣기까지

이번에는 내가 전투 기획과 로직을 맡고 팀원은 캐릭터 에셋을 준비했다. 출전 준비 화면부터 보면 동물과 무기를 따로 고르던 자리에 직업이 들어갔다.

[![12월 10일 출전 준비 화면. 각자 왼쪽에서 동물을 고르고 오른쪽에서 직업과 스킬 네 칸을 확인한다.](/assets/images/pomapy/dec10-draft.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec10-draft.webp)

*왼쪽에서 동물을 고르고 오른쪽에서 직업을 바꾸면 스킬 네 칸이 바뀐다. 이때 능력치는 아직 동물별로 같았다. 아래쪽에 작은 글씨로 아직 임시 스킬로 싸운다고 적혀 있다.*

[![임시 스킬로 테스트하던 화면의 체력 바 아래에 보라색 게이지와 네 칸의 스킬이 있다.](/assets/images/pomapy/dec10-hud.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec10-hud.webp)

*직업별 스킬을 다 넣기 전 게이지와 발동 표시를 확인하던 화면이다. 양쪽에 다가가서 기본 공격을 하라는 작전을 넣고, 오래 보려고 체력은 네 배로 올려 뒀다.*

왼쪽 개 탱커의 첫 번째 액티브 자리에는 예전 무기인 파도 반격이, 두 번째 자리에는 새로 만든 도발 짖기가 들어가 있다. 이렇게 임시로 섞어 놓고 두 스킬이 각자 발동하는지, 때리고 맞을 때 체력 바 밑의 보라색 필살기 게이지가 차는지부터 확인했다. 이후 파도 반격을 몸통 박치기로 교체했다.

### 스킬 하나를 추가하려면 몇 군데를 고쳐야 할까?

기존 무기 중 서리창을 예로 들면 사거리 5.5m는 `Range`에서, 재사용 시간 250틱은 `Cooldown`에서 각각 `switch`로 찾아야 했다. 투사체인지 확인하는 곳도 따로 있었다. 이 구조에 덩굴 올가미를 추가한다고 해 보자. 사거리와 재사용 시간을 잘 넣어도 투사체인지 판별하는 함수에 덩굴을 빼먹으면, 5m 앞의 적을 조준할 수는 있어도 덩굴을 투사체로 처리하지 않는다.

[![Figma 48번 보드의 캐릭터와 스킬 설계. 오른쪽은 스킬마다 슬롯, 전달 방식, 재사용 시간, 사거리와 조준 대상을 적는 표다.](/assets/images/pomapy/dec10-skill-spec.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec10-skill-spec.webp)

*오른쪽이 스킬 하나를 만들 때 채울 항목이다. 같은 스킬을 두고 화면에서 보여 줄 이름과 서버가 판정할 사거리를 한곳에 적었다.*

그래서 스킬 하나에 필요한 값을 `SkillSpec`이라는 클래스에 담고, 기존 무기 9종부터 하나씩 배열에 옮겼다. `SkillSpecTests`에 변경 전 값을 남겨 두고, 표로 옮긴 뒤에도 서리창의 사거리와 재사용 시간, 조준할 수 있는 대상 등이 그대로인지 비교했다.

그다음에 추가한 드루이드의 덩굴 올가미는 `SkillBuilds.cs`의 배열에 이렇게 들어갔다.

```csharp
new SkillSpec { id = SkillBuild.Vine, slot = SkillSlot.Active, delivery = SkillDelivery.Projectile,
    name = "덩굴 올가미", actionLabel = "덩굴 올가미", cooldown = 400, range = 5, radius = BoltRadius,
    targets = ProjectileTargets, offsetAim = true,
    description = "땅을 따라 덩굴이 뻗어 나감 (5m). 맞으면 공격력 ×1.2 + 1초 속박(걷기 · 이동기 불가) + 숲의 표식." },
```

`range = 5`는 5m, `cooldown = 400`은 초당 50틱이라 8초다. `ProjectileTargets`에는 상대의 현재 위치와 예상 진로가 들어 있다. 이제 `Range`와 `Cooldown`은 스킬별로 분기할 필요가 없다. 둘 다 `Vine`에 해당하는 배열 한 칸을 찾아서 필요한 값만 읽는다.

```csharp
public static SkillSpec Spec(SkillBuild build) => Specs[(int)build];
public static float Range(SkillBuild build) => Spec(build).range;
public static int Cooldown(SkillBuild build) => Spec(build).cooldown;
```

### 설명에 1초 속박이라고 쓰면 정말 멈출까?

위 코드를 다시 보면 1초 속박과 숲의 표식은 설명 문구에만 적혀 있다. 덩굴이 맞았을 때 상대를 멈추는 코드는 어디에 있을까?

```csharp
void VineImpact(int p, Seat target, int tick)
{
    Controls.Root(target, FoxKit.VineRootTicks, tick);
    Stacks.Add(target, FoxKit.Mark, 1, 1, FoxKit.MarkTicks, tick);
    DealDamage(p, Scaled(p, FoxKit.VineMultiplier), false, DamageSource.Vine);
}
```

투사체가 상대에게 맞으면 `FoxKit.cs`의 `VineImpact`가 실행된다. `Root`로 이동을 1초 동안 막고, 맞은 상대에게 표식을 4초간 남긴 뒤 피해를 준다. 덩굴을 맞힌 직후에 상대와 4m 떨어져 있다면 여기까지 처리해도 여우는 그대로다.

표식이 남은 채 둘 사이가 3m 이내가 되면 서버는 변신 대기 시간이 지났는지, 여우가 기절했거나 강제로 이동 중이지는 않은지 확인한다. 이 조건을 통과하면 야수로 변한다. 이때 호출하는 `SwapForm`을 보면 스킬 외에도 바꿔 줄 게 있다.

```csharp
void SwapForm(int p)
{
    var s = State.seats[p];
    var k = s.kit;
    bool beast = s.skill == SkillBuild.Vine;
    s.skill = Builds[p].skill = beast ? SkillBuild.Crush : SkillBuild.Vine;
    Builds[p].skill2 = beast ? FoxKit.Paw : FoxKit.Leaf;
    s.meleeRange = Builds[p].range;
    (s.job.nextCast, k.otherNextCast) = (k.otherNextCast, s.job.nextCast);
    (s.nextSkill2, k.otherNextSkill2) = (k.otherNextSkill2, s.nextSkill2);
}
```

첫 번째 칸은 덩굴 올가미(`Vine`)에서 내려찍기(`Crush`)로, 두 번째 칸은 잎사귀 품(`Leaf`)에서 앞발 짓누르기(`Paw`)로 바뀐다. 지금 쓰는 스킬이 덩굴이면 `beast`가 참이 되고 야수의 스킬 두 개를 꺼내 온다.

그런데 덩굴을 던지자마자 변신했는데도 첫 번째 칸이 계속 8초 동안 잠겨 있다면? 내려찍기를 한 번도 못 쓰고 5초짜리 변신이 끝나 버린다. 마지막 두 줄에서 두 형태의 다음 시전 가능 시각을 서로 바꿔 주는 이유다. 여우로 돌아오면 덩굴을 다시 쓸 수 있는 시각도 그대로 돌아온다.

## 소감

동물 수를 줄였는데도 직업을 나누고 나니 고양이 하나만 해도 확인할 게 꽤 많아졌다. 근딜은 덮친 직후에 바로 때릴 수 있는지, 원딜은 가시털을 상대에게 박아 뒀다가 뽑는지, 환영은 상자를 깔아서 상대를 유인할 수 있는지.

AI로 구현을 진행하면서 단순한 기능을 만드는 데는 제약이 거의 없어졌다. 이번에 아홉 직업을 하나씩 돌려 보면서 내가 하는 일도 어떤 플레이가 재밌을지 기획하고, 그게 생각한 대로 돌아가는지 직접 확인하는 쪽으로 많이 옮겨 가고 있다는 걸 실감했다.

## 더 읽어볼 만한 것

- [스킬 스펙 표로 옮기기 전후를 비교한 테스트](https://github.com/ys143112/pomapy/blob/7ba6e7dbf64e66866a47ab9463ae081cdf517a2c/Assets/ArenaMVP/Tests/EditMode/SkillSpecTests.cs)
- [덩굴 올가미 스펙](https://github.com/ys143112/pomapy/blob/a4b458a74fb10bbe1f911ee666f9fa66d9ebf14f/Assets/ArenaMVP/Shared/SkillBuilds.cs#L94-L97) · [드루이드의 변신과 스킬 교체](https://github.com/ys143112/pomapy/blob/a4b458a74fb10bbe1f911ee666f9fa66d9ebf14f/Assets/ArenaMVP/Shared/FoxKit.cs) · [변신 조건을 확인한 테스트](https://github.com/ys143112/pomapy/blob/a4b458a74fb10bbe1f911ee666f9fa66d9ebf14f/Assets/ArenaMVP/Tests/EditMode/FoxKitTests.cs#L53-L90)
