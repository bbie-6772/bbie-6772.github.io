---
layout: post
title: 포마피 - < 웹에서 플레이를 눌렀는데 파일이 받아진다 >
subtitle: "Unity WebGL 첫 배포에서 사라진 한글과 숲, 휴대폰 밖으로 밀려난 게임 화면"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/17-webgl-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, WebGL, Deployment, CSS, Troubleshooting]
---

## 개요

웹에서 플레이를 눌렀더니 파일 하나를 내려받는다. 설치할 필요 없이 링크만 보내면 한 판 할 수 있게 하려고 Unity에서 WebGL 빌드까지 따로 뽑았는데, 정작 그 링크를 열면 게임 화면이 안 나온다.

설정을 고쳤다고 해서 시크릿 탭으로 다시 들어가 봤는데도 똑같이 파일을 받았다.

## 서버는 이미 200을 보내고 있었다

`/play/`에 접속하면 nginx가 먼저 HTML 문서를 보내고 그 안에 있는 자바스크립트가 게임을 불러온다. 첫 번째 파일부터 브라우저가 HTML로 읽지 못하고 있었다.

수정 전에는 아래 네 가지 요청에 전부 `application/octet-stream`이라는 같은 응답 형식이 붙어 왔다. 수정 뒤의 `Content-Type`과 비교해 봤다.

| 요청한 파일 | 수정 후 Content-Type |
|---|---|
| 첫 화면 | text/html |
| 게임 로더 | application/javascript |
| 스타일 시트 | text/css |
| .unityweb | application/octet-stream |

`/play/`의 nginx 설정에 이런 줄이 있었다.

```nginx
types { application/wasm wasm; }
```

WebAssembly( `.wasm` ) 파일 형식 하나를 추가하려다 이 경로에서 쓸 확장자 표를 통째로 바꿔 버렸다. 표에 없는 HTML과 JS, CSS는 전부 일반 바이너리 파일로 내려갔고, 파일 자체는 잘 보내 줬으니 응답은 200이었다.

저 한 줄을 지워 원래 설정을 물려받게 했다. 맨 아래 `.unityweb`은 게임 로더가 받아 직접 압축을 풀기 때문에 그대로 뒀다.

수정 후에도 다운로드가 되던 시점의 기록에는 304 응답이 남아 있었다. 브라우저가 이전 응답을 다시 썼을 가능성이 있어 `Cache-Control: no-cache`로 재사용 전에 서버에 확인하도록 바꿨다. 시크릿 탭에서도 같은 이유였는지는 확인하지 못했다.

## 처음엔 글자가 없었고, 다음엔 숲이 없었다

게임 화면이 떴다고 전부 그려진 건 아니었다. 사이트에 올리기 전 로컬에서 첫 빌드를 띄웠을 때는 글자부터 빠져 있었다.

[![12월 21일 첫 WebGL 빌드. 제목이 비고 시작 버튼에는 화살표만 남았다.](/assets/images/pomapy/17-font-before.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-font-before.jpg) [![나눔고딕을 포함한 같은 날의 로컬 빌드. 포마피와 시작이 보인다.](/assets/images/pomapy/17-font-after.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-font-after.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

왼쪽이 그때 화면인데, 노란 시작 버튼에 화살표 하나만 남았다. 오른쪽은 글꼴을 넣고 다시 뽑은 빌드다.

PC에서는 맑은 고딕을 찾아 쓰고 있었다. WebGL 빌드에선 그 방법으로 쓸 한글 글꼴이 없어 나눔고딕을 같이 넣어 줬다.

```csharp
font = Resources.Load<Font>("Fonts/NanumGothic-Regular"); // the browser has no OS fonts
```

[![사이트 디자인을 적용한 뒤의 PC 웹 화면. 제목과 버튼만 남고 숲이 검게 나온다.](/assets/images/pomapy/17-forest-before.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-forest-before.jpg)

이번에는 휴대폰으로 들어가 보니 배경이 검게 나왔다. 위 사진은 같은 배포본을 **PC 브라우저**에서 열어 본 건데 여기서도 숲이 통째로 사라졌다. 글자는 멀쩡하다. 이때 나온 오류는 이랬다.

```text
FRAGMENT shader texture image units count exceeds MAX_TEXTURE_IMAGE_UNITS(16)
```

숲과 캐릭터를 그리는 셰이더가 픽셀 색을 계산할 때 한꺼번에 참조하려던 텍스처 수가 이 환경의 한도인 16개를 넘었다. 배경이 검게 보인 건 셰이더가 이 단계에서 실패했기 때문이다.

빌드용으로 복사한 프로젝트에 에디터가 바꿔 놓은 URP( Unity의 렌더링 파이프라인 ) 설정이 섞여 있었다. 작업하던 쪽은 그대로 두고 커밋된 설정으로 다시 빌드해서 올리자 숲이 돌아왔다. 설정 중 어느 항목이 얼마나 영향을 줬는지는 따로 측정하지 않았다.

[![12월 22일 재배포한 사이트의 타이틀 화면. 같은 자리에 숲이 다시 그려졌다.](/assets/images/pomapy/17-forest-after.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-forest-after.jpg)

## 뽑기 화면 때문에 게임 오른쪽이 잘렸다

[![너비 375px로 재현한 수정 전 페이지. 로딩 중인 게임 영역의 오른쪽 끝이 잘린다.](/assets/images/pomapy/17-narrow.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-narrow.jpg) [![같은 너비에서 수정 후 게임이 양쪽 여백 안에 들어온 모습.](/assets/images/pomapy/17-fit.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-fit.jpg)
{: style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; align-items: center;" }

왼쪽은 로딩 중이고 오른쪽은 게임이 켜진 뒤라 배경도 달라 보이는데, 여기서는 **게임 화면의 오른쪽 모서리**를 보면 된다.

기존 사이트와 디자인을 맞추려고 공통 CSS를 가져오면서 게임이 들어갈 자리에 `.stage`라는 이름을 붙였다. 마침 뽑기 화면도 이름이 `.stage`였다.

뽑기 쪽에서 작은 화면일 때도 높이를 최소 220px로 잡아 둔 탓에, 가로세로 비율이 16:9인 게임은 폭이 약 391px( 220 × 16 ÷ 9 )까지 늘어났다. 휴대폰 폭 375px에서 양옆 여백을 24px씩 빼면 327px밖에 안 남으니, 넘친 만큼 오른쪽이 잘렸다.

게임 쪽 이름을 `.game-stage`로 따로 짓고 폭을 부모 너비에 맞췄다. 브라우저 폭을 375px로 맞춰 다시 쟀을 때 게임은 그 327px 안에 들어왔다.

## 다시 접속하러 온 사람을 막고 있었다

휴대폰에서 시작을 눌렀을 때는 이미 다른 경기에 접속해 있다는 안내까지 떴다. 먼저 열어 둔 탭이나 다른 기기에 접속이 남아 있으면 새로 들어온 쪽을 막고 있었다.

순서를 뒤집어서, 같은 계정이 다시 들어오면 먼저 있던 연결을 끊고 새로 온 쪽을 들여보냈다.

```csharp
var old = connections.Find(x => x.Account?.account == account.account);
if (old != null)
{
    old.Link.SendAndClose(new Frame { lobby = "replaced" });
    Leave(old);
}
c.Account = account;
```

[![로컬 테스트 계정으로 두 번째 탭에서 로그인한 뒤 첫 탭에 연결을 끊었다는 안내가 표시됐다.](/assets/images/pomapy/17-session.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/17-session.jpg)

바꾼 뒤에 먼저 열어 둔 탭을 찍은 사진이다. 로컬에서 같은 계정으로 다른 탭에 로그인하자 이쪽에는 연결을 끊었다고 나오고 새 탭은 로비로 들어갔다. 접속 인원은 한 명 그대로였다. 끊긴 경기까지 이어지진 않는다.

## 소감

PC에 게임을 켜 두고 나왔는데 휴대폰으로 접속하려면 집에 가서 PC부터 끄고 와야 한다면 웹으로 만들고도 꽤 불편할 것 같다. 같은 계정으로 다시 로그인했다면 지금 내 손에 있는 기기에서 게임을 할 수 있는 쪽이 좋았다.

## 더 읽어볼 만한 것

- [nginx의 확장자별 응답 형식 설정](https://nginx.org/en/docs/http/ngx_http_core_module.html#types)
- [브라우저가 받는 Content-Type 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type)
