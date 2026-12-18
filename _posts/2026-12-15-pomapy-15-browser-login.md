---
layout: post
title: 포마피 - < 게임에 로그인하려는데 브라우저가 열린다 >
subtitle: "웹에서 쓰던 계정으로 Unity에 접속하기까지, 브라우저 승인과 일회용 티켓"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/15-browser-login-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, Game-Server, Authentication, Deployment, Troubleshooting]
---

## 개요

어제 원딜 고양이를 열어 둔 계정으로 오늘도 게임을 하고 싶다. 웹사이트에는 이미 로그인이 돼 있는데, 게임을 켜면 내가 누구인지 어떻게 알려 줄까?

팀원이 만든 기능으로는 웹사이트에서 게임 연결 코드를 발급받을 수 있었다. 웹에서 로그인하고 내 계정에 들어가 코드를 만든 다음, 그걸 게임에 따로 전달하는 방식이었다.

평소에 쓰던 AI 앱들은 로그인 버튼을 누르면 브라우저가 열렸고, 구글 계정을 고르고 앱으로 돌아오면 로그인이 끝나 있어서 편했다. 포마피도 웹에 이미 로그인돼 있다면 게임 접속만 승인해 주면 될 것 같았다.

[![12월 15일 Unity 타이틀 화면. 브라우저로 로그인 버튼과 이 PC에 자동 로그인 선택지가 있다.](/assets/images/pomapy/dec15-title.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-title.webp)

## 로그인 버튼을 게임으로 옮겼다

[![기존에는 웹에서 연결 코드를 발급받아 게임 실행 인자로 넘겼다. 변경 후에는 게임이 브라우저를 열고 승인 결과를 직접 받는다.](/assets/images/pomapy/dec15-login-compare.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-login-compare.webp)

연결 코드를 실행 인자( `-login code:연결코드` )로 넘기던 방식 대신, 이제는 타이틀에서 브라우저로 로그인을 누르면 포마피 웹사이트의 게임 로그인 화면이 열린다. 웹에 이미 로그인해 있다면 이 계정으로 게임에 접속할지 확인하고 승인 버튼만 누른다.

[![기본 브라우저에 열린 로그인 페이지. Google로 계속하거나 포마피 계정으로 로그인할 수 있다.](/assets/images/pomapy/dec15-browser.webp){: style="width: 100%; max-width: 520px; height: auto;" }](/assets/images/pomapy/dec15-browser.webp)

여기까지는 브라우저 안의 일이고, 승인 버튼을 눌렀다는 걸 내 PC에서 실행 중인 게임은 어떻게 알까?

[![플레이어 PC의 Unity와 브라우저, EC2의 Django와 게임 서버가 승인 코드와 접속 티켓을 주고받는 순서](/assets/images/pomapy/dec15-login-sequence.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-login-sequence.webp)

④에서 화살표가 반대로 돌아온다. 평소엔 게임 서버에 접속하는 쪽이던 Unity 클라이언트가 이번엔 브라우저의 접속을 기다린다.

## Unity 클라이언트가 잠깐 서버가 된다

로그인 버튼을 누르면 Unity는 브라우저를 띄우기 전에 포트를 하나 잠깐 연다.

```csharp
readonly TcpListener listener = new TcpListener(IPAddress.Loopback, 0);
readonly CancellationTokenSource cancel = new CancellationTokenSource(TimeSpan.FromMinutes(3));
```

`IPAddress.Loopback`은 내 PC 안에서만 연결할 수 있는 주소다. 포트 번호를 0으로 주면 운영체제가 비어 있는 포트를 골라 주고, 로그인 시도는 3분이 지나면 취소되게 했다.

```csharp
public string Start()
{
    listener.Start(4);
    redirect = "http://127.0.0.1:" + ((IPEndPoint)listener.LocalEndpoint).Port + "/callback";
    return Origin + "/oauth/authorize?response_type=code&client_id=" + Client +
        "&redirect_uri=" + Uri.EscapeDataString(redirect) + "&state=" + state +
        "&code_challenge_method=S256&code_challenge=" + Challenge(verifier);
}
```

예를 들어 배정받은 포트가 52341이라면 Unity는 `http://127.0.0.1:52341/callback`을 `redirect_uri`에 담아 로그인 페이지 주소를 만든다. `Start()`가 돌려준 이 주소를 `Application.OpenURL()`에 넘기면 기본 브라우저가 열린다.

[![Django가 브라우저에 이동할 주소를 알려 주면 브라우저가 같은 PC의 Unity 리스너에 승인 코드와 state를 보낸다.](/assets/images/pomapy/dec15-loopback.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-loopback.webp)

승인이 끝나면 Django가 브라우저에 다음 주소를 알려 주고, 브라우저가 그 주소를 따라가면서 내 PC에서 기다리던 Unity에 연결된다.

만약 EC2에 있는 Django가 직접 `127.0.0.1`에 접속한다면 EC2 자기 자신을 가리키게 된다. 여기선 주소를 따라가는 쪽이 내 PC의 브라우저라서, 게임 서버를 배포할 때와 달리 AWS 보안 그룹에 포트를 하나 더 열 필요가 없었다.

## 지금 돌아온 응답이 내가 요청한 로그인일까?

게임이 기다리던 주소로 요청이 들어와도, 주소가 맞는다는 이유만으로 지금 진행 중인 로그인에 대한 응답이라고 볼 수는 없다.

Unity는 로그인을 시도할 때마다 임의의 값 `state`와 `verifier`를 새로 만들고, 그중 `state`를 로그인 페이지 주소에 넣어 보낸다. Django가 승인 결과를 돌려줄 때 그 값을 그대로 붙여 주니까, 브라우저의 요청이 들어오면 Unity는 주소와 경로를 본 뒤 다음 코드로 `state`까지 대조한다.

```csharp
if (!query.TryGetValue("state",out var received) || received != state) continue;
bool denied = query.ContainsKey("error");
if (!query.TryGetValue("code",out var code) && !denied) continue;
```

`state`가 다르면 그 요청은 건너뛰고 다시 기다린다. 값이 맞더라도 사용자가 취소했다면 승인 코드는 받지 못한다.

## 승인 코드만 있으면 누구나 게임에 접속할 수 있을까?

브라우저가 넘겨준 승인 코드는 60초 동안 유효하다. 그사이 다른 프로그램이 이 코드만 가져가더라도 접속 티켓까지 받아 가지 못하게 막는 게, 아까 만든 나머지 값인 `verifier`다.

[![PKCE 검증 과정. Unity가 처음엔 verifier를 변환한 challenge를 전달하고, 승인 뒤에는 코드와 verifier 원본을 보낸다. Django가 같은 방법으로 계산해 저장한 값과 비교한다.](/assets/images/pomapy/dec15-pkce.webp){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/dec15-pkce.webp)

### 브라우저를 열기 전

Unity는 `verifier` 원본은 가지고 있고, SHA-256으로 해시한 뒤 URL에 넣을 수 있게 변환한 값만 브라우저로 보낸다. 위의 `Start()` 마지막 줄에 있던 `code_challenge`가 이 값이다.

```csharp
public static string Challenge(string key)
{
    using var sha = SHA256.Create();
    return Encode(sha.ComputeHash(Encoding.ASCII.GetBytes(key)));
}
```

웹에서 게임 접속을 승인하면 Django는 로그인한 사용자와 승인 코드의 해시, 돌아갈 주소, 그리고 이 `challenge`를 함께 저장한다.

```python
DesktopSession.objects.create(user=request.user, grant=digest(args["code"]),
    redirect=q["redirect_uri"], challenge=q["code_challenge"],
    expires=now() + timedelta(seconds=60), password_stamp=request.user.get_session_auth_hash())
```

### 승인 코드가 돌아온 뒤

이번엔 Unity가 브라우저를 거치지 않고 Django의 `/oauth/token`에 직접 요청을 보내면서, 브라우저에서 받은 승인 코드와 처음에 보관한 `verifier` 원본을 함께 넣는다.

```csharp
form["grant_type"] = "authorization_code";
form["redirect_uri"] = redirect;
form["code_verifier"] = verifier;
form["code"] = await Task.Run(() => Callback(token), token).ConfigureAwait(false);
```

Django는 승인 코드로 아까 저장한 기록을 찾아 유효 시간과 복귀 주소를 확인한 다음, Unity가 보낸 원본으로 브라우저를 열기 전 Unity가 했던 계산을 똑같이 한다.

```python
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
if not secrets.compare_digest(challenge, row.challenge):
    return error()
row.grant = None
```

처음 저장한 `challenge`와 다르면 교환을 거절하고, 일치하면 `row.grant`를 비워 방금 쓴 승인 코드로 다시 교환할 수 없게 한다.

이 방식이 PKCE( Proof Key for Code Exchange )다. 승인 코드만 가져간 프로그램은 Unity에 남아 있는 `verifier`가 없어서 여기서 막힌다.

**Unity는** `state`로 이번 로그인에 대한 응답인지 확인하고, **Django는** `verifier`로 승인 코드를 교환하러 온 쪽이 처음 만든 값을 갖고 있는지 확인한다.

## 게임 서버에는 티켓 한 장만

승인 코드를 교환하고 나면 Unity에 토큰이 두 개 돌아오는데, 그중 게임 서버로 가는 건 하나뿐이다.

| 받은 값 | 어디에 쓰나? | 유효 기간 |
|---|---|---|
| `access_token` | 이번에 게임 서버에 접속할 때 내는 일회용 티켓 | 발급 후 90초 |
| `refresh_token` | Django에서 새 티켓을 받을 때 쓰는 갱신 토큰 | 최초 교환 후 30일간 갱신 가능. 갱신할 때마다 교체 |

```csharp
client.Connect(ClientLogin.Host, ClientLogin.Port, login: new Login { provider = "oauth", credential = pair.access_token });
```

게임 서버는 티켓을 Django의 `/api/game/login`에 전달한다. Django는 사용한 티켓을 지우고 웹에서 쓰던 계정 번호와 이름, 원딜 고양이처럼 열어 둔 직업과 기능, 남은 열쇠를 돌려준다.

타이틀 화면에 있던 **이 PC에서 자동 로그인**을 켜면 어떻게 될까? 접속 티켓은 이미 써 버렸으니 저장했다가 게임을 다시 켤 때 보낼 수 없다.

자동 로그인은 기본으로 꺼 두고, 켰을 때는 Windows 자격 증명 관리자에 티켓 대신 갱신 토큰을 보관하게 했다. 다음에 게임을 켰을 때 이 토큰이 아직 유효하면 브라우저를 열지 않고도 Django에서 새 티켓을 받아 온다.

## 같은 계정으로 게임을 두 번 켜면?

같은 계정으로 게임을 두 개 켜서 서로 대전을 시키면 혼자서도 열쇠를 모을 수 있다. 티켓을 일회용으로 만든 것만으로 이걸 막을 수 있는지는, 같은 티켓을 다시 보낼 때와 새 티켓을 받아 올 때가 다르다.

**같은 티켓을 두 번 보내면** Django에서 막힌다. 아래 테스트는 첫 번째 로그인에서 웹 계정과 같은 사용자 번호가 돌아왔는지, 방금 쓴 티켓을 다시 보냈을 때 401이 나오는지 확인한다.

```python
self.assertEqual(self.login(pair).json()["account"], self.user.pk)
self.assertEqual(self.login(pair).status_code, 401)
```

**새 티켓으로 같은 계정에 접속하면** 티켓 자체는 유효하므로, Unity 게임 서버의 `RoomHost`가 이미 연결된 계정인지 확인한다.

로그인을 마치면 게임에 계정 이름이 먼저 뜨고, 빠른 대전이나 친구 대전을 골라야 방에 들어간다. 중복 확인을 방에 들어갈 때만 하면 계정 이름만 떠 있는 동안의 두 번째 접속은 그대로 통과하므로, 아래 테스트는 이 구간을 확인한다.

```csharp
Assert.AreEqual("a", ((FakeLink)c.Link).Frames.Single().authenticatedName);
Assert.AreEqual(0, host.Rooms.Count);
Assert.AreEqual("signedIn", Lobby(Authenticate(host)));
host.Receive(c, UnityEngine.JsonUtility.ToJson(new Command { kind = "match", text = "abc" }));
Assert.IsNotNull(c.Room);
Assert.AreEqual(1, c.Room.State.seats[c.Seat].unlocks.keys);
```

가짜 계정 서버를 연결한 Unity 테스트에서, 첫 접속에 계정 이름이 돌아온 시점에는 방이 아직 0개다. 이 상태에서 들어온 두 번째 접속은 `signedIn`으로 거절되고, 첫 번째 접속이 대전 요청을 보낸 뒤에야 방이 생겨 배정받은 자리에서 내 계정의 열쇠 한 개를 확인할 수 있다.

## 로그인은 됐는데 승인 버튼을 누르면 403

EC2에 배포한 뒤 AI가 Chrome으로 이 과정을 검증하던 중에 문제가 하나 나왔다. 웹에서 로그인하고 계정까지 확인했는데 게임 접속을 승인하는 순간 403이 떴고, 브라우저가 Unity로 넘어가기도 전이었다.

승인 화면을 여는 건 GET이고, 그 화면에서 버튼을 눌러 승인 결과를 보내는 건 POST다. Django는 다른 사이트에서 내 계정으로 멋대로 승인하는 걸 막기 위해 이 POST에 담긴 CSRF 토큰과 요청이 온 출처를 검사한다.

같은 화면에서 버튼 하나 눌렀는데 왜 이게 문제가 됐을까? 당시 AI는 승인 페이지 응답에 붙이던 헤더 한 줄을 바꿨다.

```diff
- response["Referrer-Policy"] = "no-referrer"
+ response["Referrer-Policy"] = "same-origin"
```

Django는 HTTPS 요청에서 `Origin` 헤더가 없으면 `Referer`로 이전 페이지 주소를 검사한다. 기존 설정은 같은 출처로 보낼 때도 이 주소를 빼 버려서, 이 검사에 걸렸던 것으로 보인다. 바뀐 설정은 같은 출처로 보낼 때만 이전 페이지 주소를 붙이고, 내 PC의 Unity로 이동할 때는 여전히 보내지 않는다.

| 브라우저가 요청을 보낼 때 | 변경 전 | 변경 후 |
|---|---|---|
| 포마피 웹에서 같은 출처의 승인 주소로 POST | 이전 페이지 주소를 보내지 않음 | 이전 페이지 주소를 보냄 |
| 승인 후 내 PC의 Unity로 이동 | 보내지 않음 | 보내지 않음 |

글을 정리하면서 12월 15일 버전의 Django 테스트 클라이언트로 승인 요청을 다시 비교했다. 로그인한 계정과 정상적인 CSRF 토큰은 그대로 두고 HTTPS 요청의 헤더만 바꿨다.

| 로컬 테스트에서 보낸 출처 정보 | 응답 |
|---|---|
| `Origin`과 `Referer` 모두 없음 | 403 · 승인 거절 |
| `Origin` 없이 같은 출처의 `Referer`만 전달 | 302 · 게임의 콜백 주소로 이동 |
| 같은 출처의 `Origin`만 전달 | 302 · 게임의 콜백 주소로 이동 |

*당시 Chrome에서 실패한 요청의 헤더를 그대로 복원한 결과는 아니다. Django가 어떤 경우에 승인을 거절하는지 확인한 테스트다.*

당시에는 설정을 바꿔 다시 배포하자 승인이 정상적으로 처리됐다. 같은 배포에서 Google 로그인은 인증 페이지로 넘어가는 단계까지만 확인했고, 서로 다른 테스트 계정 둘로 같은 경기의 A와 B에 입장해 중복 접속 거절과 재접속, 로그아웃까지 확인했다.

## 소감

기존에는 웹에서 연결 코드를 받아서 내가 직접 게임에 넘겨줘야 했다. 이제는 브라우저에서 계정을 확인하고 승인만 누르면, 게임으로 돌아왔을 때 웹에서 쓰던 이름이 떠 있어 그대로 한 판 시작할 수 있다.

## 더 읽어볼 만한 것

- [변경 전 연결 코드 처리](https://github.com/ys143112/pomapy/blob/59a2a5007f55e4d3221579648421e01968764acf/Assets/ArenaMVP/Client/ClientLogin.cs) · [브라우저 열기와 응답 받기](https://github.com/ys143112/pomapy/blob/a27fb67159f678c527ff5fc069fc11d5b37c8c80/Assets/ArenaMVP/Client/BrowserLogin.cs) · [게임 서버 접속과 자동 로그인](https://github.com/ys143112/pomapy/blob/a27fb67159f678c527ff5fc069fc11d5b37c8c80/Assets/ArenaMVP/Client/MatchRoot.cs#L136-L173)
- [게임 서버의 중복 접속 확인](https://github.com/ys143112/pomapy/blob/a27fb67159f678c527ff5fc069fc11d5b37c8c80/Assets/ArenaMVP/Server/RoomHost.cs#L73-L96) · [로그인과 매칭을 구분한 테스트](https://github.com/ys143112/pomapy/blob/a27fb67159f678c527ff5fc069fc11d5b37c8c80/Assets/ArenaMVP/Tests/EditMode/RoomHostTests.cs)
- [네이티브 앱의 로컬 콜백 주소](https://www.rfc-editor.org/rfc/rfc8252#section-7.3) · [PKCE 검증 과정](https://www.rfc-editor.org/rfc/rfc7636#section-4.6) · [Django의 CSRF 검사](https://docs.djangoproject.com/en/5.2/ref/csrf/) · [브라우저의 Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy)
