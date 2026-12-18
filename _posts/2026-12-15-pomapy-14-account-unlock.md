---
layout: post
title: 포마피 - < 해금할 때마다 전적을 다 읽어야 할까? >
subtitle: "테스트용 스위치 하나로 열던 직업을 계정마다 따로 저장하기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/14-account-unlock-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Server, Database, SQL, Deployment]
---

## 개요

새로 만든 직업 하나 테스트해 보겠다고 매번 한 판씩 게임을 해서 열쇠를 얻고 있을 수는 없으니, 에디터에 모든 직업과 기능을 한꺼번에 열어 주는 스위치를 만들어 뒀다.

테스트할 때는 편했는데 이걸 켜면 나랑 같이 플레이하는 상대방도 다 열리고, 끄면 둘 다 기본 직업밖에 고를 수 없다.

[![기본 근딜은 둘 다 고를 수 있지만 A는 원딜, B는 환영을 추가로 해금한 예시.](/assets/images/pomapy/dec15-jobs.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-jobs.webp)

*둘 다 고양이를 골랐더라도 열쇠를 어디에 썼느냐에 따라 출전할 수 있는 직업이 달라져야 한다.*

기본적인 전투도 어느 정도 돌아가겠다, 이제 각자 게임을 하면서 원하는 직업을 하나씩 열 수 있게 계정을 연동하기로 했다.

## Unity 서버에서 DB에 바로 접근하면 안 될까?

SSAFY 관통 프로젝트에서 Django와 Vue를 써야 해서 팀원이 포마피 웹사이트를 만들고 있었다. 이왕 계정을 연결하는 김에 전적이나 랭킹, 직업별 숙련도와 통계도 웹에서 보여 주면 어떨까 했는데 팀원이 이러다 프로젝트가 너무 커질 것 같다고 했다.

일단 기본 기능을 마치고 여유가 생기면 더 해 보기로 했다. 내가 기존 Django 프로젝트에 추가한 건 게임 서버가 쓸 API와 경기 결과, 해금 정보를 저장할 테이블이었다.

[![검토한 구조에서는 게임 서버와 Django가 각각 PostgreSQL에 접근한다. 채택한 구조에서는 게임 서버도 Django를 거쳐 계정을 확인한다.](/assets/images/pomapy/dec15-account-path.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-account-path.webp)

Unity 서버에서 바로 PostgreSQL에 붙는 방법도 생각해 봤다. 그런데 나중에 Steam으로 접속한 사람이 기존 웹사이트의 어느 계정에 해당하는지 확인해야 한다면? 웹과 게임 양쪽에 계정을 찾고 데이터를 읽어 오는 경로가 따로 생기는 게 마음에 걸렸다.

웹에서는 이미 회원가입과 로그인이 되니까 계정 확인은 Django에 맡겼다. 게임 서버 쪽에서는 어떤 방법으로 로그인하든 같은 사용자 번호와 해금 목록을 받으면 된다.

## 직업을 고를 때마다 DB까지 갔다 와야 하나?

플레이어 A가 처음 접속해서 봇을 한 번 이겼다고 해 보자. 열쇠 하나가 생겼고, 이걸로 원딜 고양이를 열었다.

처음에 내가 궁금했던 건 이다음이었다. 원딜이 열렸는지 확인할 때마다 DB에 요청을 보낸다면, 접속한 사람들이 각자 직업을 바꿔 보고 기능을 쓸 때마다 전부 같은 DB를 찾게 되는 거 아닌가?

그래서 AI한테 게임 서버가 언제 DB까지 조회하는지 다시 확인해 달라고 했다.

[![로그인, 경기 결과 보고, 열쇠 사용 때 Django에 요청하고, 전투 도중 직업 선택 가능 여부는 메모리에서 확인한다.](/assets/images/pomapy/43-account.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/43-account.webp)

A가 접속하면 게임 서버는 Django에서 A의 계정 번호와 해금 목록을 받아 둔다. 그다음 봇전에서 이기면 경기 결과를 보낸다. Django는 열쇠를 지급한 기록을 남기고 잔액을 포함한 해금 정보를 돌려준다. 이어서 원딜 고양이를 열면 이번에는 해금 목록에 `cat.ranged`가 추가되고 남은 열쇠가 0개인 상태로 돌아온다.

경기 결과를 보냈을 때도, 직업을 열었을 때도 응답이 오면 게임 서버의 `Refresh`가 실행된다.

```csharp
void Refresh(long account, Unlocks unlocks)
{
    if (unlocks == null) return;
    for (int p = 0; p < 2; p++)
        if (seated[p]?.account == account)
        {
            seated[p].unlocks = unlocks;
            match.SetAccess(p, unlocks);
            dirty = true;
        }
}
```

응답을 기다리는 동안 A가 나가고 다른 사람이 그 자리에 들어올 수도 있다. 그래서 지금 그 자리에 있는 계정이 요청한 계정과 같은지 확인한 다음, 그 플레이어가 사용할 목록을 바꿔 준다. A가 원딜을 고르려고 로그인을 다시 할 필요도, 고를 때마다 DB에 물어볼 필요도 없다.

### 같은 방에 있는 상대에게도 원딜이 열릴까?

이전에는 스위치 하나로 둘 다 열렸다. 계정을 붙인 뒤에는 아래 코드의 `jobs`에 각자 열어 둔 직업만 들어간다.

```csharp
public bool Job(string id)
{
    var job = Jobs.Find(id);
    return job != null && (All || Jobs.For(job.animalId)[0] == job || Array.IndexOf(jobs, id) >= 0);
}
```

맨 앞의 `All`이 기존 테스트용 스위치다. 이걸 꺼 두면 동물별 첫 직업이거나 자기 목록에 있는 직업만 고를 수 있다. 원딜을 따로 열지 않은 B는 여전히 잠긴 원딜 고양이를 보게 된다.

Unity 쪽에는 가짜 계정 서버로 한 플레이어의 해금 전후를 확인하는 테스트가 있다. 테스트에 쓴 직업은 개의 두 번째 직업인 탱커다.

```csharp
string job = Jobs.For("dog")[1].id;
Assert.IsFalse(a.Room.State.seats[a.Seat].unlocks.Job(job));
host.Receive(a, UnityEngine.JsonUtility.ToJson(new Command { kind = "unlock", playerId = a.Seat, text = job }));
a.Room.Update(0);
Assert.IsTrue(a.Room.State.seats[a.Seat].unlocks.Job(job));
Assert.AreEqual(0, a.Account.unlocks.keys);
```

게임 서버에 해금 명령을 보내기 전에는 `Job(job)`이 거짓이었다가 처리 후에는 참이 된다. 마지막에는 요청한 계정의 열쇠도 0개로 바뀌었는지 확인한다.

## 결국 하나씩 찾고 있었다

`Array.IndexOf(jobs, id)`를 보면 직업 목록을 하나씩 훑는 건 맞다. 그러면 A가 수천 판을 하고 돌아와도 괜찮을까?

고양이, 개, 여우에게 직업이 세 개씩 있고 첫 직업은 기록 없이도 쓸 수 있다. 남은 두 개씩을 전부 열어도 **A의 직업 배열에는 최대 여섯 개**만 들어간다. 기능 네 개까지 합쳐도 12월 15일 기준으로 한 사람이 열쇠를 써서 열 수 있는 건 열 개다.

물론 DB에는 다른 사람의 기록도 같이 쌓인다. A가 원딜을 열고 B가 환영을 열었다면 Django의 `GameUnlock`에는 이렇게 두 줄이 생긴다.

| 사용자 | 종류 | 대상 |
|---|---|---|
| A | job | cat.ranged |
| B | job | cat.illusion |

```python
constraints = [models.UniqueConstraint(fields=["user", "kind", "target"], name="unlock_once")]
```

같은 사람이 같은 직업을 두 번 여는 걸 막으려고 사용자, 종류, 대상을 묶어 뒀다. 이때 만들어진 인덱스는 사용자로 시작하니까 A가 접속할 때 A의 목록만 찾는 데도 쓸 수 있다.

여기까지는 다른 사람이 늘어도 A의 배열이 길어지진 않는다. 그런데 A가 몇 판을 했느냐에 따라 확인할 게 계속 늘어나는 곳이 따로 있었다.

## 남은 열쇠는 어디에 저장했을까?

```csharp
public string[] jobs = Array.Empty<string>(), features = Array.Empty<string>();
public int keys;
```

Unity에는 분명히 `keys`가 있다. 그런데 Django에서 이 숫자를 어떻게 채워 주는지 보면 DB에서 열쇠 잔액을 읽어 오는 부분이 없다.

[![A가 봇전에서 이겨 원딜을 열고, PvP 두 판을 끝내고 드루이드를 열면 획득 3개에서 사용 2개를 빼고 1개가 남는다.](/assets/images/pomapy/dec15-keys.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-keys.webp)

*원딜 고양이를 연 A가 사람과 두 판을 끝까지 치르고 드루이드 여우도 열었다고 해 보자. 한 판에 열쇠 하나씩을 받는 규칙으로 계산한 예시다.*

```python
def unlocks(user):
    rows = list(GameUnlock.objects.filter(user=user).values_list("kind", "target"))
    earned = GameMatchPlayer.objects.filter(user=user, key_awarded=True).count()
    return {"jobs": [t for k, t in rows if k == "job"], "features": [t for k, t in rows if k == "feature"],
            "keys": earned - len(rows)}
```

`rows`에는 A가 열어 둔 원딜과 드루이드 두 개가 들어간다. `earned`는 A의 경기 기록 중 열쇠가 지급된 건수다. 여기서는 세 판이니까 `3 - 2`, 열쇠 하나가 남는다.

이때 Django가 받아 오는 값에는 차이가 있다.

| 코드 | DB가 Django에 돌려주는 값 |
|---|---|
| `values_list("kind", "target")` | A가 해금한 항목 두 줄 |
| `filter(user=user, key_awarded=True).count()` | DB가 지급 기록을 센 결과인 숫자 3 |

5만 판을 했어도 Django에 전적 5만 줄을 가져와서 반복문을 돌리지는 않는다. 다만 **DB가 숫자 하나를 돌려주기까지 몇 건을 세느냐**는 달라진다.

그리고 해금에 성공하면 이 계산을 두 번 한다. 열쇠가 남았는지 확인할 때 한 번, 열고 나서 바뀐 목록과 잔액을 돌려줄 때 한 번이다.

| | 잔액을 계정에 따로 저장한다면 | 지금처럼 기록에서 계산하면 |
|---|---|---|
| 조회할 때 | 잔액 한 칸을 읽는다. | 지급 기록을 세고 해금 건수를 뺀다. |
| 직업을 열 때 | 해금 기록을 넣으면서 잔액도 차감한다. | 해금 기록을 추가하면 다음 계산에 반영된다. |
| 과거 전적을 지우면 | 잔액을 그대로 둘 수 있다. | 그 경기에서 받은 열쇠까지 계산에서 빠진다. |

지금은 해금 기록 한 줄이 곧 열쇠 한 개를 썼다는 기록이기도 하다. 직업만 열어 주고 열쇠 차감을 빠뜨릴 일이 없다. 대신 예전 전적을 지울 때는 잔액까지 생각해야 한다. 나중에 한 판에 열쇠 두 개를 주거나 직업마다 가격을 다르게 정하면 건수만 빼는 방식도 바꿔야 한다.

## 5만 판을 플레이하면 얼마나 걸릴까?

AI가 로컬 SQLite에 한 계정의 경기 기록을 100판부터 5만 판까지 늘려 가며 조회 시간을 측정했다.

[![최적화 전 같은 시간 축에서 비교한 조회 시간. 해금 목록 약 0.1ms, 열쇠 계산 11ms, 오늘 같은 상대 확인 205ms.](/assets/images/pomapy/dec15-cost.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-cost.webp)

*Figma 101번 보드에 남긴 5만 판 기준 측정값이다. 각 조회를 일곱 번씩 실행한 중앙값이다.*

해금 목록은 0.1ms 정도였고 남은 열쇠를 계산하는 데는 11ms가 걸렸다. 그런데 205ms나 걸리는 조회가 하나 더 있었다.

## 열쇠를 주는데 같은 사람이랑 몇 판 했는지는 왜 확인하지?

이게 왜 필요한지 물어보니 둘이 짧은 경기를 계속 반복해서 열쇠만 모으는 걸 막으려고 AI가 구현하면서 추가한 규칙이었다. 경기 시간이 너무 짧으면 열쇠를 주지 않고, 오늘 같은 상대와 경기해서 이미 몇 번 받았다면 더 주지 않는 방식이었다.

```python
today = GameMatchPlayer.objects.filter(user=user, key_awarded=True, match__created_at__date=timezone.localdate(),
                                       match__players__user=opponent).count()
return today < settings.GAME_KEYS_PER_OPPONENT_DAY
```

A가 오늘 B랑 싸워서 열쇠를 몇 번 받았는지 알아보려면 A의 지급 기록에서 날짜와 상대를 확인해야 한다. 위 코드에서 `match__created_at__date`는 경기 테이블에 들어 있는 날짜다. 당시 실행 계획에서는 인덱스로 A의 기록을 찾은 뒤 과거 경기까지 연결해 날짜를 확인하고 있었다.

[![경기 번호가 시간순일 때 오늘 첫 경기 번호 107번을 먼저 구하면 101~106번은 상대 확인 대상에서 제외된다.](/assets/images/pomapy/dec15-range.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-range.webp)

*예를 들어 오늘 첫 경기 번호가 107이라면 106번까지는 상대가 누구였는지 확인할 필요가 없다.*

```python
first = GameMatch.objects.filter(created_at__gte=midnight).order_by("id").values_list("id", flat=True).first()
today = GameMatchPlayer.objects.filter(user=user, key_awarded=True, match_id__gte=first or match.pk,
                                       match__players__user=opponent).count()
```

경기 번호가 시간순으로 커지는 걸 이용했다. 오늘 자정 이후의 첫 경기 번호를 한 번 구하고, A의 기록 중 그 번호부터만 찾아봤다. 테스트용 5만 판을 전부 오늘 날짜로 만들어 버리면 이 방식도 범위를 줄일 수 없어서, 과거 경기와 오늘 경기를 나눠서 측정했다.

열쇠를 받은 전체 횟수를 셀 때는 오늘 경기만 볼 수가 없다. 이쪽은 사용자와 지급 여부, 경기 번호를 묶은 인덱스를 추가했다.

```python
indexes = [models.Index(fields=["user", "key_awarded", "match"], name="player_keys")]
```

글을 정리하면서 당시 Django 코드로 A의 세 판을 로컬 SQLite에서 재현했다. 원딜 고양이와 드루이드 여우를 열고 나니 해금 목록은 두 줄, 남은 열쇠는 한 개였다. 이때 나간 두 쿼리의 실행 계획은 다음과 같았다.

```text
SEARCH lab_gameunlock USING COVERING INDEX sqlite_autoindex_lab_gameunlock_1 (user_id=?)
SEARCH lab_gamematchplayer USING COVERING INDEX player_keys (user_id=?)
```

첫 줄은 해금 목록을 찾을 때, 두 번째 줄은 열쇠 지급 건수를 셀 때다. 둘 다 사용자 ID로 검색했고 두 번째 줄에 방금 추가한 `player_keys`가 보인다. 지급 건수를 세는 데 필요한 값이 인덱스에 다 있어서 경기별 상세 행까지 읽으러 가지 않아도 됐다.

| 5만 판에서 측정한 조회 | 변경 전 | 변경 후 | 달라진 점 |
|---|---:|---:|---|
| 오늘 같은 상대와의 경기에서 열쇠를 받은 횟수 | 205ms | 1ms | 비교할 경기 범위를 오늘로 좁혔다. |
| 남은 열쇠 계산 | 11ms | 3ms | 지급 기록은 계속 세되 인덱스만 읽었다. |

처음에 걱정했던 건 여러 사람이 한꺼번에 요청하는 상황이었다. 직업을 고를 때마다 DB에 요청하지 않는 건 확인했고, 위 숫자는 한 사람의 기록이 쌓였을 때의 결과다. 운영 DB인 PostgreSQL에서 동시 접속을 얼마나 감당할 수 있는지까지 잰 건 아니다.

## 1ms까지 줄여 놓고 결국 뺐다

같은 상대끼리 열쇠를 모으는 건 충분히 고려할 만한 문제였다. 그런데 포마피에서는 처음 온 사람이 튜토리얼처럼 봇이랑 한 판씩 싸워 보면서 원하는 직업을 열 수 있게 하려고 했다.

봇을 이기면 횟수 제한 없이 열쇠를 받을 수 있는데, 굳이 다른 사람까지 데려와서 열쇠를 모을 필요가 있을까?

같은 상대를 확인하던 쿼리와 최소 경기 시간 제한을 같이 뺐다. 열쇠를 지급하는 조건은 이렇게 줄었다.

```python
if match.end_reason == "leave":
    return False
return result == "win" if match.vs_bot else True
```

중도 이탈로 끝난 경기는 제외한다. 봇전은 이겼을 때, 사람과는 승패에 관계없이 끝까지 치렀을 때 하나씩 받는다. 앞에서 3ms로 줄인 남은 열쇠 계산은 그대로 쓴다.

## 남은 열쇠 하나로 두 가지를 열면?

A는 지금 원딜 고양이와 드루이드 여우를 열고 열쇠가 하나 남았다. 이 상태에서 작전 직접 쓰기와 환영 고양이를 여는 요청이 거의 동시에 들어왔다고 해 보자.

두 요청이 모두 잔액을 먼저 확인하면 둘 다 하나가 남았다고 읽을 수 있다. 아까 같은 직업을 두 번 해금하지 못하게 막아 뒀지만, 이번에는 해금 대상이 다르니까 두 줄이 들어가도 중복이 아니다.

[![같은 계정에서 직접 쓰기 해금이 먼저 계정 행을 잠근 경우, 환영 고양이 해금은 기다렸다가 잔액 0을 확인하고 거절된다.](/assets/images/pomapy/dec15-lock.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-lock.webp)

*작전 직접 쓰기 요청이 먼저 계정 행을 잠갔다고 가정한 예시다.*

```python
with transaction.atomic():
    # Locking the account row makes two quick presses spend one key, not two.
    user = User.objects.select_for_update().filter(pk=account).first()
    if user is None:
        raise Refused(404, "unknown account")
    have = unlocks(user)
    if target in have[kind + "s"] or have["keys"] < 1:
        raise Refused(409, "no key or already open")
    GameUnlock.objects.create(user=user, kind=kind, target=target)
return {"unlocks": unlocks(user)}
```

나중에 코드를 확인해 보니 `select_for_update()`로 두 요청이 공유하는 계정 행을 먼저 잠그고 있었다. 첫 요청이 직접 쓰기를 열고 트랜잭션을 마치면, 기다리던 요청은 그제야 `unlocks(user)`를 호출한다. 이제 A가 받은 열쇠는 세 개, 해금 기록도 세 줄이라 환영 고양이를 열 때는 잔액이 0이다.

이건 PostgreSQL을 기준으로 한 처리 순서다. 앞에서 조회 시간을 측정한 SQLite에서는 Django의 `select_for_update()`가 행을 잠그지 않는다.

지급할 때도 한 가지 더 확인한다. 예를 들어 A가 봇을 이긴 첫 경기 결과를 게임 서버가 두 번 보낸다면? 경기마다 고유한 `match_key`를 붙여서, 이미 처리한 경기라면 기존 결과를 돌려준다. 같은 한 판으로 열쇠를 두 개 받는 걸 막기 위해서다.

## 소감

에디터에서는 체크박스 하나만 누르면 다 열리던 직업이었다. 그걸 각자 열 수 있게 하려니 게임 서버가 웹에 경기 결과를 알려 줘야 하고, 웹에서는 누구한테 열쇠를 몇 개 줬는지 기억하고 있어야 했다.

게임할 때는 열쇠 하나 모아서 원하는 직업을 고르면 그만이었는데.. 나중에 코드를 살펴보니 같은 경기에서 열쇠를 두 번 받거나 한 개를 두 번 쓰는 경우까지 생각할 게 꽤 많았다.

## 더 읽어볼 만한 것

- [해금 목록 확인](https://github.com/ys143112/pomapy/blob/a35ed5f2b90b57530f8d7369cc9c879942096bda/Assets/ArenaMVP/Shared/Rules/Fighters/Unlocks.cs) · [경기 결과와 해금 상태 갱신](https://github.com/ys143112/pomapy/blob/a35ed5f2b90b57530f8d7369cc9c879942096bda/Assets/ArenaMVP/Server/ServerRoot.cs#L223-L259) · [계정별 직업 해금 테스트](https://github.com/ys143112/pomapy/blob/a35ed5f2b90b57530f8d7369cc9c879942096bda/Assets/ArenaMVP/Tests/EditMode/RoomHostTests.cs#L350-L360)
- [Django의 행 잠금과 DB별 차이](https://docs.djangoproject.com/en/5.2/ref/models/querysets/#select-for-update) · [PostgreSQL의 집계 함수](https://www.postgresql.org/docs/current/functions-aggregate.html)
