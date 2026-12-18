---
layout: post
title: 포마피 - < 게임을 시작하려는데 뭘 적어야 하지? >
subtitle: "첫 판은 동물과 성격만 고르고, 싸우면서 작전을 하나씩 더하기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/11-command-cards-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Design, Game-UX, UI, LLM]
---

## 개요

지금까지는 어떻게 하면 플레이어가 원하는 작전을 좀 더 자유롭게 적을 수 있을까 고민했다. 캐릭터가 할 수 있는 행동도 늘리고, 한 문장에 여러 조건을 적어도 알아듣게 하려고 작전 해석 방식도 몇 번이나 바꿨다.

1차 MVP도 완성했겠다, 이 정도면 꽤 잘 진행되고 있다고 생각하고 팀원과 중간 점검을 받으러 갔다. 우리가 한 판 하는 모습을 보시던 강사님이 처음 게임을 켠 사람은 채팅창에 뭘 적어야 할지부터 막막할 것 같다고 하셨다.

듣고 보니 이걸 만든 우리도 매번 적기 귀찮았던 것 같았다..

## 추천 전략 버튼도 있었는데

[![성격 카드 도입 전 개 탱커와 여우 드루이드의 빈 작전 입력창과 추천 전략 버튼](/assets/images/pomapy/dec11-before-input.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-before-input.webp)

*12월 10일 개발 화면. 양쪽 모두 작전을 직접 적거나 오른쪽 위의 추천 전략 버튼을 누를 수 있었다.*

시연할 때 이 버튼도 보여 드렸다. 누르면 내 캐릭터에 맞는 작전이 입력창에 채워져 직접 타이핑할 필요는 없는데, 내 캐릭터가 어떻게 싸울지 알려면 결국 그 줄글을 읽어 봐야 한다.

위 화면 오른쪽에 있는 드루이드 여우를 예로 들면, 당시 코드에서 만들어 주던 추천 문장은 이랬다.

> 거대 야수일 때 내려찍기가 준비되고 닿으면 내려찍어. 여우일 때 덩굴이 준비되고 상대가 사거리 안이면 예상 진로로 뻗어. 상대에게 숲의 표식이 있으면 다가가. 그 밖에는 내 기본 공격이 닿는 거리까지만 접근해서 기본 공격해.

여우가 왜 갑자기 야수가 되는지, 숲의 표식이 뭔지 모르면 읽고도 무슨 말인지 알기 어렵다. 고양이도 마찬가지였다.

나는 원딜 고양이가 멀리서 가시털을 박아 놨다가 한꺼번에 뽑을 수 있다는 걸 아니까 몇 개쯤 쌓고 들어가면 좋을지 고민하는 게 재밌을 수 있다 생각했다. 하지만 처음 보는 사람은 가시털이 뭔지부터 알아야 하는데, 기획할 때는 그걸 배제하듯이 진행해버렸다..

강사님은 초반에 한꺼번에 알아야 하는 정보도 많다고 하셨다. 예로 슬롯바운드의 경우 몇 가지 행동만으로도 일단 게임을 즐길 수 있고, 익숙해질 즈음부터 신경 쓸 게 하나씩 늘어나니까 계속 몰입할 수 있다는 얘기였다.

## 첫 판에는 뭘 고르게 할까?

처음부터 이걸 다 알아야 할까? 일단 한 판 해 보고, 그다음에 궁금해지는 것부터 하나씩 열어 주면 될 것 같았다. AI한테 다른 게임들은 간단한 조작으로 어떻게 여러 상황을 만들어 내는지 조사해 달라고 하고 Figma에 정리된 표를 살펴봤다.

| 조사한 게임 | 조작과 선택 | 포마피에 대입해 본 질문 |
|---|---|---|
| 슬롯바운드 | 릴을 돌리고 심볼을 맞춘다. 진행하면서 선택지가 늘어난다. | 첫 판에는 어디까지 열어 둘까? |
| 백팩 배틀 | 가방에 물건을 놓을 때 옆에 둔 물건에 따라 효과가 바뀐다. | 이미 정해 둔 작전에 행동 하나를 더하면 어떨까? |
| 슈퍼 오토 펫 | 동물을 고르고 순서를 정하면 알아서 싸운다. | 전투 전에 싸우는 방향만 골라도 될까? |
| 바바 이즈 유 | 단어 블록을 옮겨 규칙을 바꾼다. | 문장 전체를 쓰지 않고 조건만 바꿀 수 있을까? |

이 중에서 포마피에 어울릴 만한 방식을 비교해 보려고 AI한테 간단한 화면 시안을 몇 개 만들어 달라고 했다. 처음 보는 사람도 익숙하게 조작할 수 있고, 한눈에 뭘 골라야 할지 보였으면 했다.

[![작전 카드 편집 시안. 체력이 40% 아래면 접근하지 않는 금지와 우선순위별 행동을 따로 편집한다.](/assets/images/pomapy/dec11-option-a.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-a.webp)

**A. 작전 카드 편집**　작전을 절대 하지 않을 행동, 조건이 맞으면 반드시 할 행동, 평소 성향으로 나눠서 보여 준다. 체력이 40% 아래면 접근하지 말라는 조건을 추가하거나 먼저 실행할 규칙을 위로 올릴 수 있다. 작전을 세세하게 정할 수 있는 만큼 첫 화면부터 고를 것도 많다.

[![전투 중 세 장 가운데 마무리 일격, 몸 사리기, 카이팅 중 하나를 고르는 시안](/assets/images/pomapy/dec11-option-b.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-b.webp)

**B. 싸우는 도중에 한 장 고르기**　내 캐릭터가 체력이 얼마 남지도 않았는데 계속 달려들고 있다면? 그때는 가운데 있는 몸 사리기 카드가 왜 필요한지 바로 보인다.

[![단어 타일 시안. 언제, 무엇을, 어떻게 세 칸에 들어갈 단어를 골라 문장을 만든다.](/assets/images/pomapy/dec11-option-c.webp){: style="width: 100%; height: auto;" }](/assets/images/pomapy/dec11-option-c.webp)

**C. 단어를 골라 문장 만들기**　상대 체력이 낮으면 스킬을 쓴다는 문장에서 조건만 바꾸고 싶을 수도 있다. 그럴 때는 첫 칸의 '**상대 체력이 낮으면**'을 눌러 '**가까이 오면**'으로 바꾸면 된다.

셋 중 하나만 고르기엔 각각 편해 보이는 순간이 달랐다. A처럼 조건과 행동을 카드 한 장에 묶어 두면 첫 판에 하나만 골라도 된다. 체력이 떨어져서 도망갈지 말지 고민될 때는 B처럼 싸우는 중에 한 장을 더 주고, 나중에 작전을 직접 고치고 싶을 때 C의 단어 타일을 열어 주기로 했다.

[![첫 번째 통합 시안. 마무리형, 카이팅형, 생존형으로 나뉜 추천 작전 문장 세 개와 평소 성향 선택지가 있다.](/assets/images/pomapy/dec11-recommend.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-recommend.webp)

*세 가지를 합친 첫 화면 시안. 위에서부터 마무리형, 카이팅형, 생존형 중 하나를 고르면 된다.*

누르는 건 한 번인데, 뭘 누를지 정하려면 또 세 문장을 읽고 비교해야 한다. 추천 전략을 넣어 뒀을 때랑 비슷한 고민을 하고 있었다.

## 우리 냥이는 어떤 성격이야?

첫 판에는 어떤 식으로 싸울지만 고르면 될 것 같았다. 몰아치기, 치고 빠지기, 버티기를 그림 카드로 줄여 봤고, 아예 고양이가 한 번 보여 주면 어떨까 싶어 동작을 넣은 시안도 나왔다.

[![고양이의 덮치기, 폴짝 물러서기, 털 세우기를 동작으로 보여 주는 본능 카드 시안](/assets/images/pomapy/dec11-motion.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-motion.webp)

*덮치기에 커서를 올리면 고양이가 허수아비를 덮치는 모습을 보여 주자는 시안이다.*

덮칠지 물러날지는 싸우는 도중에도 몇 번이고 바뀐다. 한 판 내내 덮치기만 하라고 시키고 싶은 건 아니니까, 처음에 고르는 건 고양이의 성격 정도면 어떨까 싶었다.

[![행동 이름을 사나운 냥이, 새침한 냥이, 예민한 냥이로 바꾼 성격 카드 시안](/assets/images/pomapy/dec11-traits.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-traits.webp)

고양이한테는 사나운, 새침한, 예민한이 어울릴 것 같았다. 같은 균형형이라도 개라면 촐랑대는 멍이, 여우라면 능청스러운 여우로 적었다. 말풍선이나 몸짓도 신경 쓰고 싶었다. 내가 고른 게 게임 안에서 어떻게 나타나는지 보이지 않으면 몰입하기 어려울 것 같았다.

[![12월 11일 Unity에서 고양이와 개의 성격을 고르는 화면. 동물마다 다른 성격 이름과 말풍선이 붙어 있다.](/assets/images/pomapy/dec11-persona.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-persona.webp)

*12월 11일 실제 게임 화면. 왼쪽은 고양이, 오른쪽은 개를 골랐다. 카드마다 성격에 맞춰 말풍선과 행동을 붙였다.*

## 새침한 냥이를 누르면 작전은 누가 적어 줄까?

[![기존에는 추천 문장을 읽고 사용할지 정했고, 변경 후에는 성격을 고르면 서버가 곧바로 해당 성향의 작전을 만든다.](/assets/images/pomapy/dec11-choice-flow.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-choice-flow.webp)

기존에도 추천 문장을 그대로 확정하면 서버가 LLM에 다시 물어보지 않고 그 문장에 맞는 규칙을 가져왔다. 그렇다면 추천 작전을 만드는 코드는 살리면서 플레이어가 읽어야 하는 문장만 줄일 수 있지 않을까?

첫 판에 고양이를 고르면 기본 직업은 근딜이다. 여기서 새침한 냥이를 누르면 서버가 `persona.style`에 연결된 균형형( `Balanced` )과 근딜 고양이의 스킬, 사거리를 조합해 작전을 만든다.

```csharp
var plan = SkillBuilds.RecommendedPlan(s.animalId, build.skill, persona.style, build.range);
```

예를 들어 체력이 40% 이하일 때는 한 대 때린 직후 잠깐 빠지는 규칙이 들어간다. 이걸 플레이어가 직접 적거나, 무슨 뜻인지 다 읽고 확인할 필요 없이 고양이 한 번, 성격 한 번 고르면 바로 싸우기 시작한다.

## 도망가려고 이속을 올렸는데 왜 다시 들어가?

싸우는 걸 보고 있다가 도망가는 상대를 조금만 더 빨리 쫓아가면 좋겠다는 생각이 들었다고 해 보자. 마침 전투 중에 카드가 세 장 나왔는데 그중 한 장이 질풍이다.

| 질풍 | 효과 |
|---|---|
| 능력치 | 이동 속도 10% 증가 |
| 추가 행동 | 상대와의 거리가 3m를 넘으면 다가간다. |

첫 판에 고른 근딜 고양이한테는 반가운 카드다. 이속도 빨라지고 상대가 멀어지면 알아서 쫓아가기까지 한다.

나중에 원딜 고양이를 열고 같은 카드가 나오면 어떨까? 이속이 빨라지면 카이팅하기 좋겠다 싶어서 골랐는데, 가시털을 쏘려고 기껏 벌려 둔 거리가 3m를 넘자마자 자기가 다시 들어가 버릴 수도 있다.

전투 중에 변수가 생기는 걸 확실히 보여 주고 싶어서 롤의 증강 칼바람을 많이 참고했다. 가볍게 게임을 즐기는 사람도 증강 하나를 고르는 것만으로 여러 상호작용을 만들 수 있다는 점을

포마피에서는 카드를 고르는 것도 하나의 명령이 되면 좋겠다는 생각에 **추가 행동**을 붙였다. 오히려 내 작전이랑 안 맞아서 고양이가 트롤을 하는 상황을 의도했다. 도망가려고 집은 카드 때문에 다시 달려들면 그걸 같이 보고 있던 상대랑 채팅으로 얘기하면서 웃을 수 있게!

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

처음에는 카드마다 15초, 20초씩 효과를 줬다가 나중에는 한 번 고르면 그 판이 끝날 때까지 적용되도록 바꿨다. 그러면 잘못 골랐을 때도 끝까지 그 행동을 달고 싸워야 한다.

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

시간 안에 고르지 않으면 맨 왼쪽 카드가 적용되는데, 이 안내 문구도 이후에는 화면에서 덜어 냈다.

[![고양이 걸음이 발동해 캐릭터 위에 카드 이름과 옆으로 돌아 나가는 행동이 표시된 개발 화면](/assets/images/pomapy/dec11-fire.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-fire.webp)

*고양이 걸음이 발동한 순간. 상대가 가까이 오면 옆으로 돌아 나간다는 행동이 고양이 위에 뜬다.*

카드를 고를 때는 언제 무슨 행동을 할지 읽을 수 있어야 하고, 고른 뒤에는 방금 왜 저렇게 움직였는지가 보여야 유저가 이해하기 쉬울 것 이라 생각했다. 그래서 전투 중에는 카드 이름과 발동 알림을 머리 위에 띄우고, 상대에게는 그 규칙이 처음으로 행동을 결정할 때 카드를 공개하도록 했다!

## 한 판 끝나고 나서야 적고 싶은 작전이 생긴다면?

근딜 고양이가 질풍을 얻고 상대를 잘 쫓아가다가 체력이 얼마 안 남았는데도 계속 달려들어서 졌다고 해 보자. 다음 판에는 체력이 낮을 때만큼은 들어가지 말라고 적고 싶을 수도 있다. 누군가는 아예 멀리서 싸우는 원딜 고양이를 해 보고 싶을 테고.

[![한 판이 끝난 뒤 열쇠로 다른 직업이나 작전 편집 기능 중 무엇을 먼저 열지 고르는 기획안](/assets/images/pomapy/dec11-keys.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-keys.webp)

*한 판을 마친 뒤 직업과 작전 기능 중 하나를 골라 여는 해금 시안이다.*

원래는 몇 판째에 어떤 기능을 열어 줄지 순서까지 정해 봤다. 그런데 사람마다 먼저 해 보고 싶은 게 다를 텐데 굳이 순서를 정해 둘 필요가 있을까 싶어서, 한 판이 끝나고 열쇠를 받으면 직업이든 작전 기능이든 원하는 걸 먼저 열 수 있게 기획했다.

여기까지 오면서 작전을 한 번도 직접 적지 않아도 게임을 할 수 있게 됐다. 그동안 LLM으로 작전을 해석하는 데 꽤 공을 들였지만, 내가 재밌다고 생각한 건 내 캐릭터한테 어떻게 싸울지 지시하고 그걸 지켜보는 과정이었다. 카드로도 그게 된다면 굳이 첫 판부터 LLM을 쓰게 할 필요는 없다고 봤다.

[![직접 쓴 작전을 해석한 결과와 해당 규칙이 발동할 때 보너스를 주는 친필 보너스 시안](/assets/images/pomapy/dec11-writing.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec11-writing.webp)

*직접 적은 작전이 발동할 때 추가 효과를 주는 친필 보너스 기획안. 수치는 예시다.*

직접 문장을 적어서 LLM이 해석한 작전에는 조금 더 이득을 줘도 괜찮겠다고 생각했다. 예를 들어 직접 적어 둔 조건에 맞춰 스킬이 발동하면 위력이 조금 더 세지는 식이다.

이때 게임에는 동물마다 첫 직업만 열어 두고, 다른 직업이나 경기 중 작전 변경은 잠가 뒀다. 테스트할 때는 한꺼번에 풀 수 있었다. 위 그림처럼 계정마다 열쇠를 모아 쓰는 기능과 친필 보너스는 아직 기획 단계였다.

## 소감

우리한테는 매번 적기 귀찮은 작전이었는데, 처음 해 보는 사람한테는 뭘 적어야 할지부터 막막한 작전이었다. 같은 입력창을 두고도 이렇게 다르게 볼 수 있다는 걸 시연하고 나서야 체감하게 되었다.

만든 사람끼리는 익숙해져서 그냥 넘어갔던 걸 옆에서 보시던 강사님은 바로 짚어 주셨던 상황이, 실제 사용자를 상대로 서비스를 운영해 보는 경험이 왜 필요한지 아주 조금은 알 것 같다.

## 더 읽어볼 만한 것

- [기존 추천 전략 버튼](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Client/UI/BattleView.MatchUI.cs#L104-L110) · [추천 문장을 그대로 썼을 때의 처리](https://github.com/ys143112/pomapy/blob/0b8d64585e836f38837291eeb0f8f48a5660abc9/Assets/ArenaMVP/Shared/MatchController.cs) · [성격별 추천 작전](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Skills/SkillBuilds.cs#L104-L165) · [당시 직업 잠금 처리](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Fighters/Unlocks.cs)
- [카드별 능력치와 추가 행동](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Rules/Skills/CombatCard.cs#L72-L90) · [카드 규칙을 적용하는 순서](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Match/MatchCardDraw.cs#L118-L155) · [실행 전 금지 확인](https://github.com/ys143112/pomapy/blob/3f72818eb324550dd973bb0d6f3aae99fb261c8e/Assets/ArenaMVP/Shared/Battle/BattleSimulation.cs#L194-L199)
