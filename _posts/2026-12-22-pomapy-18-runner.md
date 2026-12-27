---
layout: post
title: 포마피 - < 배포 버튼은 GitHub에 있는데 내 PC가 켜져 있어야 한다 >
subtitle: "Unity와 Django를 개발 PC에서 검사하고 EC2에 올리기까지"
author: bbie
categories: Pomapy
banner:
  image: /assets/images/pomapy/18-runner-banner.svg
  opacity: 0.9
  background: "#112538"
  height: "50vh"
  min_height: "20vh"
tags: [Game, Unity, CI-CD, Deployment, Docker, AWS-EC2]
---

## 개요

EC2에 웹사이트를 올릴 땐 코드를 바꿔 주고 Django를 다시 띄우면 됐다. 배포를 자동화하려고 보니 갑자기 내 컴퓨터에 Docker를 켜야 한다고 한다. 서버는 지금도 잘 돌고 있는데 어디에 Docker를 쓰겠다는 걸까?

[![GitHub와 GitLab에서 시킨 일을 개발 PC의 두 러너가 각각 실행한다. Docker는 웹 테스트에만 쓴다.](/assets/images/pomapy/18-jobs.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-jobs.svg)

포마피는 저장소가 두 개다. GitHub엔 Unity 게임을, SSAFY GitLab엔 웹사이트 코드를 올렸다. 두 곳에서 할 일을 받아 실행할 프로그램( 러너 )을 개발 PC에 하나씩 등록했다.

Docker는 그중 **웹 테스트를 돌릴 때** 썼다. Windows에서 Linux용 테스트 환경을 띄워 Django를 검사하고, 운영에 반영할 때는 예전처럼 EC2에서 코드를 교체했다. 반대편의 게임 러너는 이 PC에 깔려 있는 Unity를 켠다.

## 토큰을 확인하라는데 러너가 켜지지도 않았다

게임 러너를 등록하려고 토큰을 입력했더니 만료된 건 아닌지 확인하라는 안내가 나왔다. 오류 화면에는 `System.Private.CoreLib.dll`이 없다고 적혀 있었다. 압축이 중간까지만 풀려 러너가 등록을 시도할 수도 없는 상태였다.

설치 스크립트에선 토큰을 묻는 순서를 뒤로 옮겼다.

```powershell
& ".\$exe" --version
if ($LASTEXITCODE) { throw '러너가 실행되지 않습니다 (토큰과 무관)' }
```

압축을 다시 풀고 버전부터 출력해 본다. 여기서 실패하면 아직 토큰을 입력받지도 않았으니 다시 발급받으라는 안내가 나올 일도 없다.

## 내가 모르는 사이에 Unity가 켜지는 건 싫었다

러너를 등록하고도 게임 쪽은 코드를 올릴 때마다 자동으로 돌지 않게 했다. 평소 작업하는 PC라서, 다른 일을 하는 도중에 Unity가 실행되거나 GPU를 쓰는 건 원치 않았다.

```yaml
on:
  workflow_dispatch:
    inputs:
      action:
        description: 할 일
        type: choice
        options: [빌드만, 배포, 되돌리기]
        default: 빌드만
```

GitHub Actions에서 직접 실행할 때 셋 중 하나를 고른다. Unity를 띄우는 단계에는 `-nographics` 옵션도 넣었다.

## 한 번 지운 설정을 빌드 도중에 또 지우는 이유

하루 전엔 Linux 서버를 올리자마자 죽어서 이전 버전으로 돌려놓은 적이 있었다. WebGL을 빌드하던 프로젝트에서 서버를 뽑았는데, 서버를 시작할 때 실행돼야 할 `ServerBoot.Register`가 초기화 목록에서 빠져 있었다.

그때는 에디터를 켤 때부터 `-buildTarget Linux64 -standaloneBuildSubtarget Server`를 붙여 다시 빌드했다. 그럼 이번엔 이 프로젝트로 곧바로 WebGL을 뽑아도 될까?

[![전용 작업 폴더에서 Linux 서버 빌드와 WebGL 빌드 사이에 에디터가 바꾼 설정을 복원한다. Library는 재사용한다.](/assets/images/pomapy/18-build.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-build.svg)

같은 날 웹에서 숲이 검게 나온 적도 있었다. 에디터가 바꾼 렌더링 설정이 빌드에 섞여 들어갔는데, 시작할 때 깨끗한 복사본을 받아도 **서버를 빌드하면서 에디터가 또 파일을 바꿀 수 있다.**

그래서 러너 전용 폴더에선 처음에 한 번, WebGL을 뽑기 직전에 한 번 더 Git이 관리하는 파일을 해당 커밋 상태로 돌린다. 그동안 Unity가 에셋을 읽고 처리해 둔 `Library`는 남겨 둔다. 빌드 결과물과 로그만 따로 비운다.

## 서버가 켜졌다가 또 꺼지면?

버전을 바꿀 때는 기존 서버 위에 압축을 풀지 않고 새 폴더에 푼 다음, 실행 권한과 필요한 파일을 확인하고 서버와 웹 게임이 가리키는 폴더를 바꾼다.

```bash
pid=$(systemctl show -p MainPID --value pomapy)
sleep "${SETTLE:-5}"
healthy "$since" && [ "$pid" = "$(systemctl show -p MainPID --value pomapy)" ] && return 0
```

재시작을 반복하던 서버도 어쩌다 켜져 있는 순간에 확인하면 살아 있다. 첫 검사를 통과한 뒤 프로세스 번호를 적어 두고, 기본 5초를 기다렸다가 상태가 괜찮은지와 **아까 그 프로세스가 그대로 떠 있는지**를 같이 본다.

검사를 통과하지 못하면 이전 폴더로 다시 연결하고 서버를 띄우도록 했다. 실패시켜서 자동 복귀를 확인한 건 모의 서버에서였다. Django 쪽은 코드가 돌아가도 이미 바꾼 DB는 그대로 남아서 배포 전에 백업부터 한다.

## 빌드는 성공했는데 배포가 건너뛰어졌다

두 번 돌린 기록을 나란히 놓으면 이렇다.

| 실행 | 테스트 | 빌드 | 배포 |
|---|---:|---:|---:|
| 빌드만 | 6분 41초 | 20분 9초 | 건너뜀 |
| 배포 | 1분 21초 | 10분 20초 | 1분 23초 |

12월 22일 첫 실행은 빌드만 골랐다. 여기서 배포하려고 재실행을 누르면 빌드만 한 번 더 한다. 배포할 때는 `Re-run` 대신 `Run workflow`로 새로 시작해 배포를 골라야 했다. 두 번째 기록은 커밋도 달라서 줄어든 시간이 전부 `Library` 덕분인지는 알 수 없다.

그날 오전에 웹사이트부터 올리고 게임 서버와 WebGL까지 교체한 다음, 두 계정으로 접속해서 한 판이 정상적으로 되는 것까지 확인했다.

[![12월 22일 사이트의 게임 설치 메뉴. 브라우저 앱으로 설치하기와 39MB Windows 설치 파일이 따로 있다.](/assets/images/pomapy/18-install.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-install.jpg)

오후엔 여기에 Windows 설치판도 붙였다. 웹에서 먼저 플레이할 수 있게 하고 PC 설치 파일은 예비로 만들어 두기로 했다. 게임 서버와 WebGL을 올린 뒤에 Windows 빌드와 설치 파일 제작이 8분 넘게 더 걸렸는데, 그동안 웹에서 게임을 시작할 사람까지 기다릴 필요는 없었다.

## 소감

배포를 자동화하면서도 Unity를 언제 돌릴지는 내가 정하고 싶었다. 지금은 PC를 켜 두고 빌드만 할지, 배포까지 할지 고른다. 그 뒤엔 Linux 서버를 뽑을 때 무슨 옵션을 줬는지, 웹 빌드 전에 설정을 돌려놨는지까지 매번 기억할 필요는 없어졌다.

## 더 읽어볼 만한 것

- [GitHub Actions의 자체 호스팅 러너](https://docs.github.com/en/actions/concepts/runners/self-hosted-runners)
- [이전 워크플로를 다시 실행할 때 쓰는 커밋과 브랜치](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)
