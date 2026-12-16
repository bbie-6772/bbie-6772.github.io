---
layout: post
title: 포마피 - < 게임을 시작하려는데 뭘 적어야 하지? >
subtitle: "첫 판에는 성격만 고르고, 싸우면서 작전을 하나씩 더하기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/00-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Design, Game-UX, UI, LLM]
---

## 개요

지금까지는 어떻게 하면 플레이어가 원하는 작전을 좀 더 자유롭게 적을 수 있을까 고민했다. 캐릭터가 할 수 있는 행동도 늘리고, 한 문장에 여러 조건을 적어도 알아듣게 하려고 작전 해석 방식도 몇 번이나 바꿨다.

1차 MVP도 완성했겠다, 이 정도면 꽤 잘 진행되고 있다고 생각하고 팀원과 중간 점검을 받으러 갔다. 우리가 한 판 하는 모습을 보시던 강사님이 처음 게임을 켠 사람은 채팅창에 뭘 적어야 할지부터 막막할 것 같다고 하셨다.

듣고 보니 이걸 만든 우리도 매번 작전 적기가 귀찮았다.

## 추천 전략 버튼도 있었는데

[![변경 전 작전 입력 화면. 원딜 고양이의 작전을 직접 적고 해석을 요청하면 아래에 결과가 표시된다.](/assets/images/pomapy/dec11-kite.webp){: style="width: 100%; max-width: 475px; height: auto;" }](/assets/images/pomapy/dec11-kite.webp)

*변경 전 작전 입력 화면이다. 오른쪽 위에 추천 전략 버튼이 있다.*

시연할 때 이 버튼도 보여 드렸다. 누르면 내 캐릭터에 맞는 작전이 입력창에 채워진다. 직접 타이핑할 필요는 없는데, 내 캐릭터가 어떻게 싸울지 알려면 결국 그 줄글을 읽어 봐야 한다.

나는 원딜 고양이가 멀리서 가시털을 박아 놨다가 한꺼번에 뽑을 수 있다는 걸 아니까 몇 개쯤 쌓고 들어가면 좋을지 고민하는 게 재밌었다. 그걸 처음 보는 사람은 가시털이 뭔지부터 알아야 하는데, 기획할 때는 그 과정이 잘 안 보였다.

강사님은 초반에 한꺼번에 알아야 하는 정보도 많다고 하셨다. 예로 들어 주신 게 슬롯바운드였다. 몇 가지 행동만으로도 일단 게임을 즐길 수 있고, 익숙해질 즈음부터 신경 쓸 게 하나씩 늘어나니까 계속 몰입할 수 있다는 얘기였다.

그럼 포마피에서 일단 한 판 해 보는 데 필요한 건 어디까지일까?

## 첫 판에는 뭘 고르게 할까?

초반에 보여 줄 정보를 줄이고 나머지는 게임을 하면서 하나씩 열어 주면 어떨까? AI한테 다른 게임들은 몇 가지 조작만으로 어떻게 다양한 상황을 만들어 내는지 조사해 달라고 했다.

| 조사한 게임 | 플레이어가 하는 조작 | 선택에 따라 달라지는 부분 |
|---|---|---|
| 슬롯바운드 | 릴을 돌리고 한 칸 옮긴다 | 심볼 조합에 따라 소환되는 유닛이 달라진다. |
| 백팩 배틀 | 가방에 물건을 옮겨 담는다 | 옆에 뭘 두느냐에 따라 받는 효과가 달라진다. |
| 슈퍼 오토 펫 | 동물을 사고 순서를 바꾼다 | 같은 동물도 앞뒤에 누가 있느냐에 따라 능력 조합이 달라진다. |
| 바바 이즈 유 | 단어 블록을 민다 | 단어를 이어 만든 문장이 게임의 규칙이 된다. |

*12월 11일 Figma 리서치 표에서 조작과 선택에 관한 부분만 추렸다. 강사님이 예로 든 슬롯바운드도 함께 조사했다.*

표를 보다 보니 가방에 물건을 넣거나 동물의 순서를 바꾸는 건 굳이 설명을 듣지 않아도 해 볼 만했다. 포마피도 익숙한 조작 몇 번으로 시작할 수 있게 AI한테 간단한 시안을 여러 개 만들어 달라고 했다.

[![작전 카드 편집 시안. 체력이 40% 아래면 접근하지 않는 금지와 우선순위별 행동을 따로 편집한다.](/assets/images/pomapy/dec11-option-a.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-a.webp)

**A. 작전 카드 편집**　앞에서 나눠 둔 절대, 반드시, 평소를 그대로 화면에 꺼냈다. 체력이 40% 아래면 접근하지 말라는 조건을 추가하거나 먼저 실행할 규칙을 위로 올릴 수 있다. 작전을 세세하게 정할 수 있는 만큼 첫 화면부터 고를 것도 많다.

[![전투 중 세 장 가운데 마무리 일격, 몸 사리기, 카이팅 중 하나를 고르는 시안](/assets/images/pomapy/dec11-option-b.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-b.webp)

**B. 싸우는 도중에 한 장 고르기**　내 캐릭터가 체력이 얼마 남지도 않았는데 계속 달려들고 있다면? 그때는 가운데 있는 몸 사리기 카드가 왜 필요한지 바로 보인다.

[![단어 타일 시안. 언제, 무엇을, 어떻게 세 칸에 들어갈 단어를 골라 문장을 만든다.](/assets/images/pomapy/dec11-option-c.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-c.webp)

**C. 단어를 골라 문장 만들기**　상대 체력이 낮으면 스킬을 쓴다는 문장에서 조건만 바꾸고 싶을 수도 있다. 그럴 때는 첫 칸의 **상대 체력이 낮으면**을 눌러 **가까이 오면**으로 바꾸면 된다.

각각 괜찮아 보이는 부분을 가져와서 첫 판은 완성된 작전 하나만 고르고, 전투 중에는 카드를 뽑고, 나중에 직접 작전을 손볼 때는 단어를 바꿀 수 있게 섞어 봤다.

[![첫 번째 통합 시안. 마무리형, 카이팅형, 생존형으로 나뉜 추천 작전 문장 세 개와 평소 성향 선택지가 있다.](/assets/images/pomapy/dec11-recommend.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-recommend.webp)

*세 가지를 합친 첫 화면 시안. 위에서부터 마무리형, 카이팅형, 생존형 중 하나를 고르면 된다.*

누르는 건 한 번인데, 뭘 누를지 정하려면 또 세 문장을 읽고 비교해야 한다. 추천 전략을 넣어 뒀을 때랑 비슷한 고민을 하고 있었다.

## 우리 냥이는 어떤 성격이야?

첫 판에는 대충 어떤 식으로 싸울지만 고르면 될 것 같았다. 몰아치기, 치고 빠지기, 버티기를 그림 카드로 줄여 봤고, 아예 고양이가 한 번 보여 주면 어떨까 싶어 동작을 넣은 시안도 나왔다.

[![고양이의 덮치기, 폴짝 물러서기, 털 세우기를 동작으로 보여 주는 본능 카드 시안](/assets/images/pomapy/dec11-motion.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-motion.webp)

*덮치기에 커서를 올리면 고양이가 허수아비를 덮치는 모습을 보여 주자는 시안이다.*

[![행동 이름을 사나운 냥이, 새침한 냥이, 예민한 냥이로 바꾼 성격 카드 시안](/assets/images/pomapy/dec11-traits.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-traits.webp)

*같은 세 자리에 행동 대신 성격을 적어 본 시안이다.*

고양이한테는 사나운, 새침한, 예민한이 어울릴 것 같았다. 같은 균형형이라도 개라면 촐랑대는 멍이, 여우라면 능청스러운 여우로 적었다. 말풍선이나 몸짓도 신경 쓰고 싶었다. 내가 고른 게 게임 안에서 어떻게 나타나는지 보이지 않으면 몰입하기 어려울 것 같았다.

[![12월 11일 Unity에서 고양이와 개의 성격을 고르는 화면. 동물마다 다른 성격 이름과 말풍선이 붙어 있다.](/assets/images/pomapy/dec11-persona.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-persona.webp)

*12월 11일 실제 게임 화면. 왼쪽은 고양이, 오른쪽은 개를 골랐다. 카드마다 성격에 맞춰 말풍선과 행동을 붙였다.*

## 새침한 냥이는 어떻게 싸울까?

기존 추천 전략 버튼은 입력창에 문장을 채워 줬다. 성격 카드를 누르면 서버가 그 자리에서 전투에 쓸 규칙을 만든다. 고양이를 고르고 새침한 냥이를 누르는 두 번의 선택으로 작전이 정해진다.

```csharp
var plan = SkillBuilds.RecommendedPlan(s.animalId, build.skill, persona.style, build.range);
```

새침한 냥이에 연결된 `persona.style`은 `Balanced`다. 근딜 고양이가 한 대 때린 직후를 예로 들면, 성격에 따라 다음 행동이 이렇게 달라지게 했다.

| 성격 | 체력 70%일 때 | 체력 30%일 때 |
|---|---|---|
| 사나운 냥이 | 계속 몰아붙인다 | 계속 몰아붙인다 |
| 새침한 냥이 | 붙어서 싸운다 | 잠깐 물러난다 |
| 예민한 냥이 | 잠깐 물러난다 | 잠깐 물러난다 |

*덮치기처럼 먼저 쓸 스킬이 없고 성격에 따라 행동을 고르는 경우다.*

새침한 냥이의 추천 작전에는 아래 규칙이 들어간다.

```csharp
Add("체력이 40% 이하면 때린 직후 잠깐 빠져.", "Retreat", When("recentHit"), new JArray("hpRatio", "<=", .4));
```

글로 풀어 쓰면 차이가 분명해 보이는데, 막상 플레이할 때는 성격을 바꿔도 생각만큼 차이가 크게 보이지 않았다.

## 작전을 직접 적는 재미는 어디로 갔을까?

여기까지는 LLM을 한 번도 호출하지 않고도 게임이 된다. 그동안 작전 해석을 몇 번이나 뜯어고쳤는데 이렇게 해도 괜찮을까?

내가 포마피에서 재밌다고 생각한 건 내 캐릭터한테 어떻게 싸울지 지시하고 그걸 지켜보는 과정이었다. 성격을 고르는 것만으로도 그게 된다면 굳이 첫 판부터 LLM을 쓰게 할 필요는 없다고 봤다.

[![한 판이 끝난 뒤 열쇠로 다른 직업이나 작전 편집 기능 중 무엇을 먼저 열지 고르는 기획안](/assets/images/pomapy/dec11-keys.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-keys.webp)

*한 판을 마친 뒤 직업과 작전 기능 중 하나를 골라 여는 해금 시안이다.*

몇 판째에 어떤 기능을 열어 줄지도 정해 봤는데, 누군가는 작전을 더 자세히 적어 보고 싶고 누군가는 그냥 다른 고양이부터 해 보고 싶을 것 같았다. 그래서 열쇠를 하나 받으면 뭘 먼저 열지는 각자 고르게 하기로 했다.

[![직접 쓴 작전을 해석한 결과와 해당 규칙이 발동할 때 보너스를 주는 친필 보너스 시안](/assets/images/pomapy/dec11-writing.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-writing.webp)

*직접 적은 작전이 발동할 때 추가 효과를 주는 친필 보너스 기획안. 수치는 예시다.*

직접 문장을 적어서 LLM이 해석한 작전에는 조금 더 이득을 줘도 괜찮겠다고 생각했다. 예를 들어 직접 적어 둔 조건에 맞춰 스킬이 발동하면 위력이 조금 더 세지는 식이다.

이때 게임에는 동물마다 첫 직업만 열어 두고, 다른 직업이나 경기 중 작전 변경은 잠가 뒀다. 테스트할 때는 한꺼번에 풀 수 있었다. 위 그림처럼 계정마다 열쇠를 모아 쓰는 기능과 친필 보너스는 아직 기획 단계였다.

## 도망가려고 이속을 올렸는데 왜 다시 들어가?

원딜 고양이로 싸우고 있다고 해 보자. 상대에게서 간신히 빠져나왔는데, 전투 중에 나온 카드 세 장 중에 이동 속도를 10% 올려 주는 카드가 있다. 카이팅을 하려면 이걸 집으면 되지 않을까?

| 질풍 | 효과 |
|---|---|
| 능력치 | 이동 속도 10% 증가 |
| 추가 행동 | 상대와의 거리가 3m를 넘으면 다가간다. |

도망가는 상대를 쫓아야 하는 근딜이라면 반가운 카드다. 그런데 가시털을 멀리서 쌓고 싶은 원딜은 기껏 벌려 놓은 거리가 3m를 넘는 순간 자기가 다시 들어가 버릴 수도 있다.

전투 중에 변수가 생기는 걸 확실히 보여 주고 싶어서 롤의 증강 칼바람을 많이 참고했다. 가볍게 게임을 즐기는 사람도 증강 하나를 고르는 것만으로 여러 상호작용을 만들 수 있다는 점이 좋았다.

포마피에서는 카드를 고르는 것도 하나의 명령이 되면 좋겠다는 생각에 **추가 행동**을 붙였다. 오히려 내 작전이랑 안 맞아서 고양이가 트롤을 하는 상황도 의도했다. 도망가려고 집은 카드 때문에 다시 달려들면 그걸 같이 보고 있던 상대랑 채팅으로 얘기하면서 웃을 수 있을 것 같았다.

```csharp
public static readonly CombatCard Gust = new CombatCard("gust", "질풍", CardRarity.Common,
    new[] { S(Stat.MoveSpeed, .10f) }, R("[\"distance\",\">\",3]", "Approach"),
    words: new[] { "멀어지면", "거리를", "좁힌다" });
```

`MoveSpeed` 옆에 있는 `Approach`가 상대에게 다가가라는 추가 행동이다. 카드를 고르면 서버가 기존 작전의 맨 앞에 이 조건을 끼워 넣는다.

```csharp
rules.Insert(0, JObject.Parse(card.RuleJson));
```

그러면 작전에 절대로 다가가지 말라고 적어 뒀을 때도 들어갈까? 카드가 맨 앞에 오는 건 행동을 고르는 순서다. 실제로 움직이기 전에는 접근이 금지돼 있는지 다시 확인한다. 그때 접근할 수 없다면 평소 성향으로 다른 행동을 고르거나 기다린다.

카드 효과는 처음에 15초, 20초씩만 유지했는데 이후에는 한 번 선택하면 그 판이 끝날 때까지 적용하도록 바꿨다.

## 5초 안에 읽을 수 있을까?

12월 11일 버전에서는 전투가 45초 지나면 양쪽에 한 번씩, 체력이 절반 아래로 떨어지면 해당 플레이어에게 위기 카드가 한 번 나왔다. 세 장 중 한 장을 고를 때 전투는 0.25배속으로 느려지지만, 선택 시간은 5초다.

[![초기 위기 카드 화면. 세 장의 카드 아래에 조건과 행동이 작은 단어 타일로 나뉘어 있다.](/assets/images/pomapy/dec11-early.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-early.webp)

*처음 만든 위기 카드 화면이다. 왼쪽 단단한 털의 맨 아래에 추가 행동이 적혀 있다.*

처음에는 화면 전체가 답답해 보였고, 규칙이 어떻게 적용되는지도 읽기 어려웠다. 능력치가 마음에 들어도 추가 행동 때문에 선택을 망설일 수 있는데, 정작 그 부분은 카드 맨 밑에 작은 단어 세 개로 쪼개 놨다.

<div style="display:flex;gap:4%;max-width:620px;margin:0 auto">
<div style="flex:1;min-width:0;text-align:center"><strong>변경 전</strong><div style="position:relative;overflow:hidden;aspect-ratio:1/1.12;margin-top:8px"><a href="/assets/images/pomapy/dec11-early.webp"><img alt="변경 전 단단한 털 카드 확대" src="/assets/images/pomapy/dec11-early.webp" style="position:absolute;max-width:none;width:435.48%;height:auto;left:-63.71%;top:-74.16%;margin:0"></a></div></div>
<div style="flex:1;min-width:0;text-align:center"><strong>변경 후</strong><div style="position:relative;overflow:hidden;aspect-ratio:1/1.12;margin-top:8px"><a href="/assets/images/pomapy/dec11-read.webp"><img alt="변경 후 단단한 털 카드 확대" src="/assets/images/pomapy/dec11-read.webp" style="position:absolute;max-width:none;width:439.02%;height:auto;left:-169.92%;top:-76.22%;margin:0"></a></div></div>
</div>

*두 개발 화면에서 단단한 털만 확대했다. 변경 후에는 방패 아이콘으로 유형을 표시하고 발동 조건과 행동을 두 줄로 나눴다.*

[![유형 아이콘을 붙이고 조건과 행동을 두 줄로 나눈 화면. 가운데 단단한 털은 체력이 절반 아래로 떨어지면 뒤로 물러난다.](/assets/images/pomapy/dec11-read.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-read.webp)

*가운데가 단단한 털이다. 두 화면은 아직 효과에 지속 시간이 있던 버전이다.*

이후에는 시간이 지나면 왼쪽 카드가 선택된다는 안내도 화면에서 덜어 냈다. 선택 시간이 지나면 맨 왼쪽 카드가 적용되는 동작은 그대로 뒀다.

[![고양이 걸음이 발동해 캐릭터 위에 카드 이름과 옆으로 돌아 나가는 행동이 표시된 개발 화면](/assets/images/pomapy/dec11-fire.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-fire.webp)

*고양이 걸음이 발동한 순간. 상대가 가까이 오면 옆으로 돌아 나간다는 행동이 고양이 위에 뜬다.*

카드를 고를 때는 언제 무슨 행동을 할지 읽을 수 있어야 하고, 고른 뒤에는 방금 왜 저렇게 움직였는지가 보여야 했다. 그래서 전투 중에는 카드 이름과 발동 알림을 머리 위에 띄웠다. 상대에게는 그 규칙이 처음으로 행동을 결정할 때 카드를 공개한다.

## 소감

우리도 작전 쓰기 귀찮을 때가 있었는데, 왜 그걸 게임을 시작하기 어렵게 만드는 문제라고는 생각을 못 했을까?

만든 사람끼리는 익숙해져서 그냥 넘어갔던 걸 옆에서 보시던 강사님은 바로 짚어 주셨다. 실제 사용자를 상대로 서비스를 운영해 봐야 한다는 얘기를 왜 하는지 이번에 아주 조금은 알 것 같았다.

## 더 읽어볼 만한 것

- [기존 추천 전략 버튼](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Client/UI/BattleView.MatchUI.cs#L104-L110) · [성격별 추천 작전](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Skills/SkillBuilds.cs#L104-L165) · [당시 직업 잠금 처리](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Fighters/Unlocks.cs)
- [카드별 능력치와 추가 행동](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Skills/CombatCard.cs#L72-L90) · [카드 규칙을 적용하는 순서](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Match/MatchCardDraw.cs#L118-L155) · [실행 전 금지 확인](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Battle/BattleSimulation.cs#L194-L199)
