# AGENTS.md

bbie-6772.github.io — Jekyll(kramdown/GFM) + yat 계열 테마 블로그.

글의 문체와 구성은 `blog-post` 스킬(`.claude/skills/blog-post/`)이 다룬다. 이 파일에는 스킬이 열리지 않은 세션에서도 지켜야 할 값만 적는다.

## 포스트 파일

- 경로는 `_posts/YYYY-MM-DD-slug.md`. slug에 공백과 한글을 넣지 않는다.
- 기존 글을 고칠 때 파일명(게시일)과 URL을 유지한다.
- 로컬 이미지는 `assets/images/<series>/` 아래에 둔다. 임시 경로를 참조하지 않는다.
- 긴 본문·코드는 언어 태그가 있는 코드블록에 넣는다.

## front matter

`layout`, `title`, `subtitle`, `author`, `categories`, `banner`, `tags`가 모두 있어야 한다. `author`는 `bbie`다. `banner`는 `image`, `opacity`, `background`, `height`, `min_height`를 하위 키로 갖는 블록이다.

`: `나 ` #`이 들어간 값은 따옴표로 감싼다. 안 그러면 YAML이 깨진다.

## 카테고리·태그 표기

전체 포스트를 한 번 정리해 맞춘 관례다. 임의로 새 표기를 만들지 않는다.

- 카테고리는 글마다 하나이며 시리즈 단위다. `Title-Case`에 하이픈으로 잇는다: `Unity-Project`, `AI-Practice`, `NHN-Hackathon`, `OpenAI-Game-Builders`, `Education-Product-Manager`. 공백·언더스코어·전부 소문자 표기는 쓰지 않는다.
- 새 시리즈를 시작할 때만 새 카테고리를 만든다. 기존 시리즈의 후속 글이면 `_posts`에서 그 시리즈의 카테고리를 그대로 확인해 쓴다.
- 태그도 `Title-Case` + 하이픈이며 영문으로 쓴다: `Game-Design`, `Troubleshooting`, `Deep-Learning`, `On-Device`, `Prompt-Engineering`. 한글 태그(`트러블슈팅`, `설계`)는 쓰지 않는다.
- 약어·고유명사는 원래 표기를 지킨다: `AI`, `NLP`, `ML`, `LLM`, `SSAFY`, `C#`, `C++`, `PyTorch`, `JavaScript`, `Unity`, `ScriptableObject`.
- 같은 개념에 이미 태그가 있으면 그것을 쓴다. 대소문자만 다른 변형(`ai`/`AI`), 붙여쓴 변형(`deeplearning`), 유의어 중복(`Prompting` 대 `Prompt-Engineering`)을 새로 만들지 않는다.

태그를 붙이기 전에 기존 목록을 확인한다.

```bash
grep -h '^tags:' _posts/*.md | sed 's/tags: \[//;s/\]//' | tr ',' '\n' | sed 's/^ *//' | sort -u
```

## 검사

포스트를 만들거나 고쳤으면 저장소 루트에서 실행한다. Python 3 표준 라이브러리만 쓴다.

```bash
python scripts/post-lint.py _posts/YYYY-MM-DD-slug.md
```

ERROR는 그대로 배포하면 렌더링이 깨지는 것이다. WARN은 사람이 판단할 후보이며, `문체 후보:` WARN은 이번에 생성한 문장에만 적용한다.

같은 검사가 pre-commit 훅과 CI에서 변경분에만 돈다. 훅은 클론마다 한 번 켜야 한다.

```bash
git config core.hooksPath .githooks
```

오탐이면 `git commit --no-verify`로 넘긴다. 요청 없이 과거 글의 오류를 함께 고치지 않는다.

## 검토 편집기

저자가 글을 검토하는 브라우저 편집기다. 저자가 `scripts/review.cmd`를 더블클릭해 켜고 `http://localhost:4100/`에서 쓴다. Claude 없이 돌아가며, 고친 글은 `_posts` 파일에 바로 저장되고 커밋은 하지 않는다. 다른 워크트리에 있는 게시 전 글도 함께 나온다.

역할을 섞지 않는다.

- 글을 고쳐 달라는 요청에는 글 파일만 고친다. `scripts/review.*`는 편집기를 고쳐 달라고 할 때만 고친다.
- 저자는 글을 읽으며 걸리는 문단만 고치고 "다 읽었어요"를 누른다. 편집기는 그때의 글을 기억했다가 그 뒤 편집기 밖에서 바뀐 문단만 다시 보여 준다. 요청받지 않은 문단까지 고치면 저자가 다시 볼 곳이 그만큼 늘어난다.
- 검토를 단계나 항목으로 나누지 않는다. 저자가 "사항별로 따로따로 있고 다시 읽어봐야" 해서 불편하다고 했다. 글마다 한 번 읽으면 끝나야 한다.

"검토 메모 반영해 줘"라는 요청을 받으면 원래 저장소 폴더의 `.review/notes.json`을 읽는다. 글 파일명 아래 `memos`의 `quote`가 메모를 단 문단의 앞부분이고 `text`가 저자의 메모다. 적힌 곳만 고치고, 반영한 메모는 그 목록에서 지운다. `read`와 `base`는 편집기가 쓰는 기록이므로 고치지 않는다.
