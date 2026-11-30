---
layout: post
title: 포마피 - < 서버에 둔 키와 클라이언트에서 뺀 코드 >
subtitle: "Unity asmdef로 작전 해석기의 빌드 경계를 잡고 결과물에서 확인하기"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/00-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, C#, Architecture, LLM]
---

## 개요

두 사람이 문장으로 작전을 적으면 서버가 그 문장을 Gemini에 보내 해석하고, 검증을 마친 작전으로 전투를 돌린다. 그러면 게임을 배포할 때 Gemini API 키는 누가 갖고 있어야 할까? 서버에 키를 둔다고 해도, Unity의 같은 프로젝트 안에 있는 서버 코드가 클라이언트 빌드에 어디까지 섞이는지는 별도로 확인해야 했다.

## 키는 서버를 실행하는 쪽에서 읽는다

플레이어가 ‘작전 해석’을 누르면 클라이언트는 작전 문장과 요청 정보를 포마피 서버에 보낸다. Gemini를 부르는 쪽은 서버다. 서버에서 키를 읽어 요청에 사용하고, 게임에는 검증한 미리보기와 경기 상태를 돌려준다.

![작전 문장은 클라이언트에서 전용 서버로, 서버에서 키와 함께 Gemini로 간다. 해석 결과는 서버가 받아 검증한 뒤 미리보기만 클라이언트로 돌려준다. 키는 서버에만 있다.](/assets/images/pomapy/02-key-flow.svg){: style="width: 100%; max-width: 720px; height: auto;" }

이렇게 하면 배포할 클라이언트에 키를 넣을 이유가 없다. 누가 키를 준비하고 호출 비용을 부담하는지는 누가 서버를 띄우는지에 달려 있다. 우리가 서버를 운영하면 그 서버에 설정한 키를 쓰고, 플레이어가 자기 전용 서버를 띄우는 배포 방식이라면 그 운영자가 키를 준비하게 된다.

## Windows 빌드 두 개를 무엇으로 가를까?

소스에서 서버 코드가 어디에 있는지부터 걸렸다. 당시에는 화면을 그리는 코드, 경기 규칙, 외부 API를 호출하는 코드가 모두 `Pomapy.Arena`라는 어셈블리 하나에 있었다. 일부 줄은 파일 안의 `#if`로 나뉘었는데, 문제가 생겨 파일을 펼쳤을 때 어느 실행 경로부터 봐야 할지 찾기 어려워 보여 서버와 클라이언트 분리를 추가 요청했다.

폴더를 옮기면서 Unity가 스크립트를 컴파일하는 단위도 셋으로 나눴다. `Shared`에는 경기 규칙과 통신 형식, `Client`에는 화면과 연출, `Server`에는 Gemini를 호출하는 `StrategyCompiler`를 뒀다. 작업 전에 팀 Figma에 지금 구조와 목표 구조, 빌드마다 들어갈 어셈블리를 먼저 그려 두고 그대로 옮겼다. 그 보드에서 PR #4에 들어간 부분만 다시 그리면 이렇다.

![전에는 Pomapy.Arena 한 어셈블리에 18개 파일이 있었다. PR #4 뒤에는 StrategyCompiler만 든 Server, 경기 규칙과 통신 형식 7개가 든 Shared, 화면과 연출 10개가 든 Client로 나뉘고, Server와 Client는 Shared만 참조한다.](/assets/images/pomapy/02-assembly-split.svg){: style="width: 100%; max-width: 760px; height: auto;" }

Server와 Client는 서로를 참조하지 않고 Shared만 본다. 그래서 Gemini를 부르는 코드를 찾을 때는 Server 폴더 하나만 열면 된다. Client는 아직 서버 빌드에도 들어가는데, 보드에서 이걸 빼는 일은 `MatchRoot`를 나누는 다음 단계로 미뤄 뒀다.

스크립트 옆의 `.meta`도 함께 옮겨, 씬이 스크립트를 찾는 데 쓰는 GUID를 유지했다. 그래서 PR #4의 커밋은 48개 파일을 건드렸는데도 추가된 줄은 41줄, 지운 줄은 11줄이다. 48개 중 38개는 Git이 이름 변경으로 잡은 이동이었고, 나머지는 새 어셈블리 정의와 폴더 `.meta`, 테스트 어셈블리의 참조 수정이다. 경계를 넘게 된 `internal` 멤버 몇 개를 `public`으로 바꾼 줄은 이동한 파일 안에 들어 있다.

양쪽 모두 Windows 대상으로 빌드할 수 있으니 운영체제로만 가를 수는 없다. 서버 어셈블리의 `.asmdef`에 Define Constraints를 두고, 전용 서버를 빌드할 때의 `UNITY_SERVER`나 에디터에서 사용하는 `UNITY_EDITOR`가 있을 때만 그 어셈블리를 포함하도록 했다.

```json
{
  "name": "Pomapy.Server",
  "references": ["Pomapy.Shared"],
  "defineConstraints": ["UNITY_SERVER || UNITY_EDITOR"],
  "autoReferenced": true
}
```

## 클라이언트 결과물에서 해석기가 빠졌는지 확인했다

분리 작업과 검증은 AI가 수행했다. 당시 PR에 남은 Windows 클라이언트 빌드에는 `Pomapy.Client.dll`과 `Pomapy.Shared.dll`이 있었고, `Pomapy.Server.dll`은 없었다. 빌드 결과물에서도 `StrategyCompiler`나 키를 읽을 때 쓰는 이름이 검색되지 않았다. 코드가 분리됐다는 판단을 폴더 이름보다 결과물에서 확인할 수 있는 증거였다.

![PR #4에 남은 클라이언트 빌드 검사 결과. Managed 폴더에는 Pomapy.Client.dll과 Pomapy.Shared.dll만 있고 Pomapy.Server.dll은 없다. 결과물 전체에서 StrategyCompiler, GEMINI_API_KEY, Gemini API 주소는 0건이다.](/assets/images/pomapy/03-build-boundary.svg){: style="width: 100%; max-width: 700px; height: auto;" }

이 PR에서 확인한 건 클라이언트 배포본에서 해석기를 제외한 것까지였다. 전용 서버 빌드는 빌드 지원 모듈이 없어 실행하지 않았고, 연결을 받는 `MatchRoot`는 서버·클라이언트가 여전히 함께 쓰는 파일이라 `Client` 폴더에서 조건부로 갈린다. 두 실행 경로 전체를 별도 진입점으로 나누는 설계는 남아 있었다.

## 소감

서버 코드가 어디에 있는지 찾기 어렵다는 게 분리를 요청한 이유였다. 이번 변경으로 Gemini 해석기를 찾을 위치가 정해졌고, 배포할 파일을 열어 클라이언트에서 빠졌는지도 확인할 수 있었다.

## 더 읽어볼 만한 것

- [포마피 · 두 사람이 끝까지 만들 수 있는 분담]({% post_url 2026-11-30-pomapy-01-collaboration %})
- [포마피 · 해석을 거절한 뒤에도 대기는 풀려야 한다]({% post_url 2026-11-30-pomapy-03-interpret-limit %})
- [포마피 어셈블리 분리 PR과 빌드 검증 기록](https://github.com/ys143112/pomapy/pull/4)
- [Unity 6.3의 어셈블리 포함 조건](https://docs.unity.com/en-us/engine/6000.3/manual/programming-environment/script-compilation/assembly-definition-files/includes) · [Unity 에셋과 .meta](https://docs.unity.com/en-us/engine/6000.3/manual/assets-and-media/import-assets/asset-metadata)
- [Gemini API 키 문서](https://aistudio.google.com/docs/api-key)
