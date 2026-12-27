---
layout: post
title: 포마피 - < 오늘도 배포 당번인 내 PC >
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

12월 21일에 Linux 서버를 새로 빌드해서 올렸는데, 켜지자마자 죽어 버려서 이전 버전으로 돌려놨다. 이제는 웹사이트와 게임 서버에 웹 게임까지 올려야 하니 매번 손으로 하다가는 또 사고가 나겠다 싶어 배포를 자동화하기로 했다.

그런데 그러려면 내 컴퓨터에 Docker를 켜야 한다고 한다. EC2에 웹사이트를 올릴 때는 코드만 바꿔 주고 Django를 다시 띄우면 됐고, 서버는 지금도 잘 돌고 있다. 그럼 어디에 Docker를 쓰겠다는 걸까?

[![GitHub와 GitLab에서 시킨 일을 개발 PC의 두 러너가 각각 실행한다. Docker는 웹 테스트에만 쓴다.](/assets/images/pomapy/18-jobs.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-jobs.svg)

처음부터 올릴 게 이렇게 많았던 건 아니다. GitHub에서 Unity 게임만 만들고 있었는데, SSAFY 관통 프로젝트에선 Django와 Vue로 추천 기능과 커뮤니티까지 만들어야 했다. 둘이 붙어서 싸우는 게임 안에서 채울 수 있는 조건이 아니다 보니, 전적을 보고 카드를 추천받거나 공략을 나눌 수 있는 포마피 웹사이트를 옆에 따로 만들었다. 이쪽은 SSAFY 프로젝트라 코드도 SSAFY GitLab에 올리면서 저장소까지 둘로 나뉘었다.

그러니 배포를 자동화하려고 해도 시킬 곳이 두 군데다. Jenkins를 쓰면 두 저장소를 한 곳에서 관리할 수 있지만, 저장소에 딸려 있는 기능이 아니라서 어딘가에 직접 설치하고 계속 켜 둬야 한다. 포마피를 올려 둔 EC2에 같이 설치하자니 메모리 2GB를 이미 게임 서버와 웹사이트가 나눠 쓰고 있는데, Jenkins는 작은 팀에서 쓸 때도 4GB 이상을 권장한다. 거기에 설치하더라도 게임을 빌드하려면 Unity가 깔려 있는 내 PC를 또 연결해야 했다.

어차피 내 PC를 써야 한다면 관리할 프로그램을 하나 더 늘릴 필요가 없었다. 게임은 GitHub Actions에서, 웹사이트는 GitLab CI/CD에서 시키고, 그 일을 받아서 실행할 프로그램( 러너 )만 내 PC에 하나씩 등록했다.

Docker는 그중 **웹 테스트를 돌릴 때** 썼다. Windows에서 Linux용 테스트 환경을 띄워 Django를 검사하고, 운영에 반영할 때는 예전처럼 EC2에서 코드를 교체했다. 반대편의 게임 러너는 이 PC에 깔려 있는 Unity를 켠다.

## 토큰 탓이 아니었던 토큰 안내

게임 러너를 등록하려고 토큰을 입력했더니 만료된 건 아닌지 확인하라는 안내가 나왔다. 오류 화면에는 `System.Private.CoreLib.dll`이 없다고 적혀 있었다. 압축이 중간까지만 풀려 러너가 등록을 시도할 수도 없는 상태였다.

설치 스크립트에선 토큰을 묻는 순서를 뒤로 옮겼다.

```powershell
& ".\$exe" --version
if ($LASTEXITCODE) { throw '러너가 실행되지 않습니다 (토큰과 무관)' }
```

압축을 다시 풀고 버전부터 출력해 본다. 여기서 실패하면 아직 토큰을 입력받지도 않았으니 다시 발급받으라는 안내가 나올 일도 없다.

## 일하는 도중에 Unity가 켜진다면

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

## 지우고, 빌드하고, 또 지우고

하루 전에 올리자마자 죽은 서버는 WebGL을 빌드하던 프로젝트에서 뽑은 것이었다. 그러다 보니 서버를 시작할 때 실행돼야 할 `ServerBoot.Register`가 초기화 목록에서 빠져 있었다.

그때는 에디터를 켤 때부터 `-buildTarget Linux64 -standaloneBuildSubtarget Server`를 붙여 다시 빌드했다. 그럼 이번엔 이 프로젝트로 곧바로 WebGL을 뽑아도 될까?

[![전용 작업 폴더에서 Linux 서버 빌드와 WebGL 빌드 사이에 에디터가 바꾼 설정을 복원한다. Library는 재사용한다.](/assets/images/pomapy/18-build.svg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-build.svg)

같은 날 웹에서 숲이 검게 나온 적도 있었다. 에디터가 바꾼 렌더링 설정이 빌드에 섞여 들어갔는데, 시작할 때 깨끗한 복사본을 받아도 **서버를 빌드하면서 에디터가 또 파일을 바꿀 수 있다.**

그래서 러너 전용 폴더에선 처음에 한 번, WebGL을 뽑기 직전에 한 번 더 Git이 관리하는 파일을 해당 커밋 상태로 돌린다. 그동안 Unity가 에셋을 읽고 처리해 둔 `Library`는 남겨 둔다. 빌드 결과물과 로그만 따로 비운다.

## 5초 뒤에도 같은 서버인지

버전을 바꿀 때는 기존 서버 위에 압축을 풀지 않고 새 폴더에 푼 다음, 실행 권한과 필요한 파일을 확인하고 서버와 웹 게임이 가리키는 폴더를 바꾼다.

```bash
pid=$(systemctl show -p MainPID --value pomapy)
sleep "${SETTLE:-5}"
healthy "$since" && [ "$pid" = "$(systemctl show -p MainPID --value pomapy)" ] && return 0
```

재시작을 반복하던 서버도 어쩌다 켜져 있는 순간에 확인하면 살아 있다. 첫 검사를 통과한 뒤 프로세스 번호를 적어 두고, 기본 5초를 기다렸다가 상태가 괜찮은지와 **아까 그 프로세스가 그대로 떠 있는지**를 같이 본다.

검사를 통과하지 못하면 이전 폴더로 다시 연결하고 서버를 띄우도록 했다. 실패시켜서 자동 복귀를 확인한 건 모의 서버에서였다. Django 쪽은 코드가 돌아가도 이미 바꾼 DB는 그대로 남아서 배포 전에 백업부터 한다.

## 빌드는 성공, 배포는 건너뜀

두 번 돌린 기록을 나란히 놓으면 이렇다.

| 실행 | 테스트 | 빌드 | 배포 |
|---|---:|---:|---:|
| 빌드만 | 6분 41초 | 20분 9초 | 건너뜀 |
| 배포 | 1분 21초 | 10분 20초 | 1분 23초 |

12월 22일 첫 실행은 빌드만 골랐다. 여기서 배포하려고 재실행을 누르면 빌드만 한 번 더 한다. 배포할 때는 `Re-run` 대신 `Run workflow`로 새로 시작해 배포를 골라야 했다. 두 번째 기록은 커밋도 달라서 줄어든 시간이 전부 `Library` 덕분인지는 알 수 없다.

그날 오전에 웹사이트부터 올리고 게임 서버와 WebGL까지 교체한 다음, 두 계정으로 접속해서 한 판이 정상적으로 되는 것까지 확인했다.

## 그래픽 가속을 켜야만 한다면

웹에 올린 게임을 해 본 팀원이 브라우저의 그래픽 가속을 켜라고 따로 시키지 않으면 프레임이 너무 떨어진다고 했다. 링크만 누르면 바로 해 볼 수 있게 하려고 웹으로 올렸는데, 이런 설정을 모르고 들어온 사람은 끊기는 화면부터 보게 된다.

그래서 웹이 느리거나 막힐 때 쓸 수 있게 브라우저 없이 실행하는 Windows판을 예비로 만들어 두기로 했다. 12월 9일에 앱으로 해 볼 때는 압축을 풀고 폴더 안에서 exe를 찾아 켜야 했는데, 그 번거로움까지 다시 가져올 필요는 없으니 이번엔 파일 하나만 실행하면 설치가 끝나고 바로가기도 생기게 했다.

[![12월 22일 사이트의 게임 설치 메뉴. 브라우저 앱으로 설치하기와 39MB Windows 설치 파일이 따로 있다.](/assets/images/pomapy/18-install.jpg){: style="width: 100%; max-width: 960px; height: auto;" }](/assets/images/pomapy/18-install.jpg)

*왼쪽은 웹 게임을 앱처럼 아이콘으로 여는 방식이고, 브라우저 없이 따로 실행하는 Windows판은 오른쪽이다.*

예비로 두는 거라 배포 순서도 웹 다음이다. Windows판을 빌드하고 설치 파일까지 만드는 데 8분 넘게 더 걸리는데, 게임 서버와 WebGL을 먼저 올려 두면 웹으로 들어올 사람은 그동안 기다리지 않아도 되고 설치 파일을 만들다 실패해도 웹은 그대로 돌아간다. 다만 설치판이 웹보다 얼마나 부드러운지는 따로 재 보지 않았다.

## 소감

배포 전에 마지막으로 점검만 하고 올리면 되니까 40분이면 되겠지 싶었다. 아침 8시쯤 시작했는데 손을 떼고 보니 오후 3시였다. 버튼 한 번으로 배포해 보겠다고 반나절을 넘게 썼다.

## 더 읽어볼 만한 것

- [GitHub Actions의 자체 호스팅 러너](https://docs.github.com/en/actions/concepts/runners/self-hosted-runners)
- [Jenkins 설치에 필요한 사양](https://www.jenkins.io/doc/book/installing/linux/)
- [이전 워크플로를 다시 실행할 때 쓰는 커밋과 브랜치](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)
