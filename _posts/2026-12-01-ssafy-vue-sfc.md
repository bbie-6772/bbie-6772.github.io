---
layout: post
title: SSAFY - < Vue Single File Components >
subtitle: 주문 화면을 .vue 파일로 나누고, Vite로 띄우기까지
author: bbie
categories: SSAFY
banner:
  image: /assets/images/ssafy-vue/00-banner.webp
  opacity: 0.618
  background: "#000"
  height: "50vh"
  min_height: "20vh"
tags: [Vue, JavaScript, Web-Development, SSAFY]
---

## 개요

지난 편의 주문 화면은 HTML 파일 하나에 전부 들어 있었다. 수량 버튼과 합계, 배송 메모 폼, 포장할 상품 목록까지 한 `setup()` 안에서 만들고 마지막 `return`에 변수 이름을 줄줄이 적었는데, 여기에 쿠폰 입력이나 배송지 선택이 더 붙는다면 이 파일은 어디까지 길어질까?

Vue는 화면을 기능 단위로 잘라 `.vue` 파일 하나씩에 담는 방법을 쓴다. 주문 화면이라면 수량과 합계, 배송 메모, 포장 목록을 각각의 파일로 떼어 내고, `App.vue`가 이 셋을 불러와 조립하는 식이다. 다만 `.vue` 파일은 브라우저가 바로 읽을 수 없어서, 이번 편부터는 CDN 한 줄 대신 Vite로 만든 프로젝트 위에서 Vue를 쓴다.

![App.vue 아래에 OrderSummary, DeliveryMemo, PackingList 세 컴포넌트가 달린 트리. 각각 수량과 합계, 배송 메모 폼, 포장할 상품 목록을 맡는다.](/assets/images/ssafy-vue/09-order-components.svg){: style="width: 100%; max-width: 700px; height: auto;" }

## 1. 컴포넌트 하나는 `.vue` 파일 하나다

컴포넌트는 화면을 이루는 재사용 가능한 조각이다. 웹 페이지를 헤더, 본문, 사이드바로 나누고 본문 안을 다시 글 목록과 항목으로 나누다 보면, 화면은 자연스럽게 컴포넌트가 중첩된 트리 모양이 된다.

SFC( Single-File Component )는 이 조각 하나의 템플릿, 로직, 스타일을 `.vue` 파일 하나에 묶은 형식이다. 포장 목록을 떼어 낸 `PackingList.vue`는 이렇게 생겼다.

{% raw %}
```html
<!-- components/PackingList.vue -->
<template>
  <section class="packing">
    <h2>포장할 상품</h2>
    <ul>
      <!-- 아직 포장하지 않은 상품만 한 줄씩 -->
      <li v-for="item in pendingItems" :key="item.id">
        {{ item.name }}
        <button type="button" @click="item.packed = true">포장 완료</button>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'

// 포장 상태가 들어 있는 상품 목록
const items = ref([
  { id: 101, name: '노트', packed: false },
  { id: 102, name: '펜', packed: false },
])

// 화면에는 포장 전인 상품만 넘긴다
const pendingItems = computed(() => items.value.filter((item) => !item.packed))
</script>

<style scoped>
/* 이 컴포넌트 안의 .packing에만 적용 */
.packing {
  padding: 12px;
}
</style>
```
{% endraw %}

`<template>`과 `<script setup>`은 파일마다 하나씩만 둘 수 있고, `<style>`은 여러 개를 둘 수 있다. 세 블록의 순서는 상관없지만 보통 템플릿, 스크립트, 스타일 순으로 쓴다.

지난 편과 달라진 곳은 `<script setup>`이다. CDN 방식에서는 `setup()` 안에서 만든 값을 `return { ... }`으로 꺼내야 템플릿에서 쓸 수 있었는데, `<script setup>`에서는 선언한 변수와 함수를 템플릿이 바로 쓸 수 있다. 주문 화면의 `return` 줄이 길어지던 문제도 여기서 사라지고, 앱을 만들어 붙이는 `createApp().mount()`도 이 파일이 아니라 `main.js`가 맡는다.

HTML, CSS, JS를 한 파일에 섞는 게 괜찮을까 싶을 수 있는데, Vue 공식 문서는 관심사의 분리가 파일 종류의 분리와 같은 말은 아니라고 설명한다. 포장 목록의 마크업과 필터 로직, 스타일은 어차피 함께 바뀌니까, 파일 종류보다 쓰임새로 묶어 두는 편이 고치기 쉽다는 얘기다.

## 2. 브라우저는 `.vue`를 읽지 못해서, 사이에 Vite가 들어간다

`.vue` 파일은 브라우저가 아는 형식이 아니라서, 실행하려면 먼저 JavaScript로 바꾸는 빌드 과정을 거쳐야 한다. Vite는 이 일을 맡는 프론트엔드 빌드 도구이고, 개발하는 동안 쓸 서버도 함께 띄워 준다.

개발 중( `npm run dev` )에는 파일을 미리 하나로 묶지 않는다. 브라우저가 어떤 모듈을 요청하면 그때 그 파일만 변환해서 네이티브 ES 모듈로 내주기 때문에, 서버가 빨리 뜨고 코드를 고치면 화면에 거의 바로 반영된다. 배포할 때( `npm run build` )는 반대로 흩어진 파일을 묶어 `dist/` 폴더에 내놓는데, 이 묶는 작업을 번들링이라고 한다.

모듈을 잘게 나눌수록 브라우저가 보내는 요청은 늘어나니까 배포할 때는 묶어 주는 게 낫다. 번들러는 `import`를 따라가며 의존성 그래프를 그리고, `.vue`를 JS로 바꾸고, 어디서도 `import`하지 않는 코드는 빼고( 트리 셰이킹 ), 남은 것을 압축해 몇 개의 파일로 묶는다. 공식 문서 기준으로 지금 Vite는 빌드할 때 Rolldown이라는 번들러를 쓰고, 그 설정은 Vite가 미리 해 둬서 직접 손댈 일은 거의 없다.

## 3. 이번엔 Node.js가 서버가 아니라 도구로 쓰인다

Express로 서버를 만들 때는 Node.js 위에 백엔드를 직접 올렸는데, 이번 수업에서 Node.js는 Vite와 npm을 돌리는 개발 도구 역할만 한다. 백엔드는 그대로 Django가 맡는다.

Vue 프로젝트는 `npm create vue@latest`로 만든다. 처음 Vite를 써 봤을 때 예전에 써 본 Express.js가 조금 떠올랐는데, 명령어 하나로 초기 구조를 만드는 흐름이 `express-generator`와 비슷했기 때문이다. 이렇게 기본 파일과 폴더 구조를 자동으로 만들어 주는 걸 스캐폴딩이라고 부른다.

```bash
npm create vue@latest   # 최신 안정 버전의 create-vue로 프로젝트 생성
cd vue-project          # 만든 프로젝트 폴더로 이동
npm install             # 패키지 설치
npm run dev             # Vite 개발 서버 실행, 기본 주소는 http://localhost:5173
```

`npm create vue@latest`를 실행하면 몇 가지를 묻는데, 수업에서는 이렇게 골랐다.

| 질문 | 기본값 | 수업에서 고른 것 |
|---|---|---|
| Project name | `vue-project` | 그대로 enter |
| Use TypeScript? | Yes | No |
| Select features to include | 선택 없음 | 그대로 enter( Router, Pinia는 나중에 ) |
| Select experimental features | 선택 없음 | 그대로 enter |
| Skip all example code? | No | No( 예시 코드 포함 ) |

TypeScript를 실수로 골랐다면 폴더를 지우고 다시 만드는 게 가장 빠르다고 한다.

## 4. 빈 `<div id="app">`이 채워지기까지

만들어진 프로젝트를 열면 파일이 꽤 많다.

```text
vue-project/
  node_modules/       # 설치된 패키지 실물
  public/             # 가공 없이 그대로 복사할 정적 파일
  src/
    assets/           # 컴포넌트에서 import해 쓰는 이미지, CSS
    components/       # 재사용할 .vue 파일
    App.vue           # 루트 컴포넌트
    main.js           # 앱을 만들고 화면에 붙이는 시작점
  index.html          # 브라우저가 처음 받는 HTML
  jsconfig.json       # 편집기용 경로 설정
  vite.config.js      # Vite 설정
  package.json
  package-lock.json
```

화면이 뜨는 순서는 `index.html`에서 시작한다. 이 파일에는 `<div id="app"></div>`라는 빈 자리와 `<script type="module" src="/src/main.js">` 한 줄이 있고, `main.js`는 `App.vue`를 가져와 `createApp(App).mount('#app')`으로 그 빈 자리를 채운다. Vite 프로젝트에서는 `index.html`이 `public/`이 아니라 프로젝트 최상위에 있다는 점도 눈여겨볼 만하다.

![index.html은 빈 #app 자리와 main.js를 부르는 스크립트를 가지고, main.js는 App.vue를 import해 앱을 만든 뒤 #app에 붙인다.](/assets/images/ssafy-vue/10-mount-flow.svg){: style="width: 100%; max-width: 700px; height: auto;" }

페이지를 옮겨 다녀도 이 `index.html` 하나는 그대로이고 `#app` 안쪽만 바뀐다. Vue 앱이 SPA인 이유가 여기 있다.

정적 파일을 두는 곳은 두 군데다. `public/`의 파일은 빌드할 때 이름 그대로 복사되므로 `/favicon.ico`처럼 루트 절대 경로로 부르고, 파비콘이나 `robots.txt`처럼 이름이 바뀌면 안 되는 파일을 둔다. `src/assets/`의 파일은 컴포넌트에서 `import`해서 쓰는데, 빌드할 때 Vite가 최적화하고 파일명에 해시를 붙인다. 파일 내용이 바뀌면 이름도 바뀌니까 브라우저가 예전 캐시를 붙잡고 있지 않게 된다.

`import logo from '@/assets/logo.svg'`의 `@`는 `src/`를 줄인 경로 별칭이다. `@`를 `src`로 바꿔 주는 설정은 `vite.config.js`에 있고, `jsconfig.json`은 VS Code가 이 별칭을 알아듣게 해 주는 편집기 설정이라 빌드에는 영향이 없다.

## 5. 떼어 낸 컴포넌트를 `App.vue`에 붙이기

컴포넌트를 쓰는 순서는 파일을 만들고, 부모에서 `import`하고, 템플릿에 태그로 적는 것이다. 예시 컴포넌트를 지운 뒤 `App.vue`를 이렇게 바꾸면 주문 화면이 다시 조립된다.

```html
<!-- App.vue -->
<template>
  <h1>주문</h1>
  <OrderSummary />
  <DeliveryMemo />
  <PackingList />
</template>

<script setup>
// @는 src/를 가리킨다
import OrderSummary from '@/components/OrderSummary.vue'
import DeliveryMemo from '@/components/DeliveryMemo.vue'
import PackingList from '@/components/PackingList.vue'
</script>
```

`<script setup>`에서는 `import`만 하면 바로 태그로 쓸 수 있어서 따로 등록하는 코드가 없다. `App`과 `PackingList`는 부모와 자식 관계가 되고, 브라우저 확장이나 개발 서버 화면의 Vue DevTools에서 이 트리를 그대로 볼 수 있다. 컴포넌트 이름은 공식 스타일 가이드를 따라 `PackingList`처럼 두 단어 이상의 PascalCase로 지었는데, HTML 기본 태그 이름과 겹치지 않게 하려는 규칙이다.

### 자식 컴포넌트에는 최상위 요소를 하나 둔다

Vue 3은 템플릿에 최상위 요소가 여러 개여도 동작하지만, 컴포넌트마다 최상위 요소를 하나로 감싸 두는 것을 권장한다. `PackingList.vue`가 `<section>` 하나로 전체를 감싼 이유인데, 부모가 넘긴 class나 style, 그리고 아래에서 볼 부모의 scoped 스타일이 붙을 자리가 이 루트로 분명해진다.

### `scoped`는 자식의 루트 요소까지만 넘어온다

`<style scoped>`를 쓰면 Vue가 그 컴포넌트의 요소마다 `data-v-xxxx` 같은 속성을 붙이고, 선택자도 `section[data-v-xxxx]`처럼 바꿔서 스타일이 그 컴포넌트 안에만 걸리게 한다. `scoped`를 빼면 같은 `section` 선택자가 다른 컴포넌트의 `section`에도 전부 적용된다.

예외가 하나 있는데, 자식 컴포넌트의 루트 요소는 부모의 속성과 자기 속성을 둘 다 받는다. `App.vue`에 `<style scoped>section { border: 1px solid #ccc; }</style>`을 쓰면 `App.vue` 안에는 `section`이 없어도 `PackingList`의 루트 `<section>`에는 테두리가 생기고, 그 안쪽 요소에는 닿지 않는다. 부모가 자식을 배치할 때 바깥 상자의 크기나 여백을 조절할 수 있게 일부러 열어 둔 것이다. 개발자 도구의 Elements 탭을 열면 붙은 속성을 직접 볼 수 있다. 그래서 레이아웃용 전역 스타일은 최상위 `App`에 두고, 나머지 컴포넌트는 범위를 지정한 스타일을 쓰는 것이 권장된다.

## 6. 미리 그려 보고 바뀐 곳만 고친다는 게 정말 빠를까?

Vue에서는 `querySelector`, `createElement`, `addEventListener` 같은 DOM 메서드로 화면을 직접 건드리지 말라고 한다. 대신 데이터를 바꾸면 Vue가 Virtual DOM이라는 걸 통해 화면을 고친다.

Virtual DOM은 실제 DOM의 모양을 JavaScript 객체로 본뜬, 메모리 위의 설계도다. 컴포넌트가 처음 그려질 때 Vue는 템플릿을 렌더 함수로 바꾸고, 렌더 함수로 가상 DOM 트리를 만들어 실제 DOM에 붙인다. 그 뒤 반응형 상태가 바뀌면 새 가상 DOM 트리를 다시 만들고, 이전 트리와 비교해서 달라진 부분만 실제 DOM에 반영한다.

주문 화면에서 `+`를 누르면 새 트리에서 달라진 곳은 수량 글자, 빼기 버튼의 `disabled`, 합계 글자 세 곳이다. 버튼 `+`와 배송 메모 폼은 그대로니까 실제 DOM에서는 건드리지 않는다.

![이전 가상 DOM과 새 가상 DOM을 줄마다 비교하면 수량, 빼기 버튼, 합계 세 줄만 달라졌고, 이 세 곳만 실제 DOM에 반영한다.](/assets/images/ssafy-vue/11-vdom-patch.svg){: style="width: 100%; max-width: 700px; height: auto;" }

처음 이 설명을 들었을 때는 조금 신기했는데, 한편으로 가상으로 한 번 더 그려 보고 비교까지 하는 게 정말 효율적인 건가? 싶었다. 실제 DOM을 바로 고치면 될 일을 트리를 하나 더 만들고 비교하는 일이 끼어드니까 오히려 일이 늘어난 것처럼 보였기 때문이다.

이 의문은 반쯤 맞다. 바뀐 세 곳을 정확히 알고 손으로 그 세 곳만 고친다면, 그 코드가 Virtual DOM보다 빠르다. Vue 공식 문서도 런타임에서만 트리를 비교하는 방식은 효율을 조금 내주고 선언적인 작성과 정확성을 얻는 거래라고 설명하고, 트리 전체를 훑는 비교가 Virtual DOM에서 가장 많이 비판받는 부분이라고 적어 두었다.

그래도 Virtual DOM을 쓰는 이유는 비교 대상이 손으로 최적화한 코드가 아니기 때문이다. Virtual DOM 없이 갱신을 사람이 직접 맡으면, 수량이 바뀔 때 수량 글자와 버튼 상태와 합계를 전부 기억해서 하나씩 고쳐야 하는데 그러다 보면, 하나를 빠뜨려 데이터와 화면이 어긋나기 쉽다. 그렇다고 데이터가 바뀔 때마다 화면 전체를 새로 그리면 입력 중이던 칸이나 스크롤 위치까지 날아가고 느리다. Virtual DOM은 개발자는 "이 데이터면 화면이 이렇게 생긴다"만 적고, 어디를 고칠지는 비교로 찾아내게 해서 이 둘 사이의 적당한 지점을 잡는다.

비교 비용은 Vue가 컴파일러로 줄인다. 공식 문서는 Vue의 방식을 컴파일러가 정보를 주는 Virtual DOM( Compiler-Informed Virtual DOM )이라고 부르는데, 템플릿을 미리 분석해서 렌더 함수에 힌트를 남겨 두는 방식이다. 바뀔 일이 없는 정적인 부분은 캐시해 두고 비교에서 건너뛰고, 동적인 요소에는 "이 요소는 class만 바뀐다" 같은 패치 플래그를 붙여 그 부분만 확인한다. `+`를 눌렀을 때도 `<h1>주문</h1>` 같은 고정된 요소는 처음부터 비교 대상에 들어가지 않는다.

### DOM을 직접 만져야 할 때는 template ref

입력칸에 포커스를 주는 것처럼 DOM 요소에 직접 접근해야 할 때도 있다. 그럴 때는 `querySelector` 대신 템플릿에 `ref` 속성으로 이름을 붙이고, 스크립트에서 `useTemplateRef()`( Vue 3.5 이상 )로 그 요소를 받아 온다. 배송 메모 칸이 화면에 붙자마자 포커스를 주려면 이렇게 쓴다.

```html
<!-- DeliveryMemo.vue 일부 -->
<template>
  <input ref="memo-input" placeholder="배송 메모">
</template>

<script setup>
import { useTemplateRef, onMounted } from 'vue'

// 템플릿의 ref 이름(문자열)과 연결
const memoInput = useTemplateRef('memo-input')

onMounted(() => {
  memoInput.value.focus() // 화면에 붙은 뒤라 실제 <input>이 들어 있다
})
</script>
```

요소는 화면에 붙은 뒤에야 존재하니까 `onMounted` 안에서 접근한다.

## 7. 같은 수량 버튼을 두 가지 스타일로 쓰기

Vue 컴포넌트를 쓰는 방식은 두 가지다. 지금까지 쓴 `ref`, `computed`, `onMounted`를 `import`해서 쓰는 방식이 Composition API이고, Vue 2 시절부터 써 온 방식이 Options API다. 수량 버튼 하나를 두 방식으로 쓰면 차이가 잘 보인다.

{% raw %}
```html
<!-- Composition API -->
<template>
  <button @click="increment">수량 {{ quantity }}개</button>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const quantity = ref(1)                  // 상태
const increment = () => quantity.value++ // 동작

onMounted(() => {
  console.log(`처음 수량은 ${quantity.value}개`)
})
</script>
```
{% endraw %}

{% raw %}
```html
<!-- Options API -->
<template>
  <button @click="increment">수량 {{ quantity }}개</button>
</template>

<script>
export default {
  data() {
    return { quantity: 1 }     // 상태는 data에
  },
  methods: {
    increment() {
      this.quantity++          // 동작은 methods에, this로 접근
    },
  },
  mounted() {
    console.log(`처음 수량은 ${this.quantity}개`)
  },
}
</script>
```
{% endraw %}

Options API는 상태는 `data`, 함수는 `methods`, 생명주기는 `mounted`처럼 정해진 칸에 나눠 넣는다. 처음 읽기는 쉽지만 기능 하나에 관련된 코드가 여러 칸에 흩어지기 쉬운데, Composition API는 수량에 관한 상태와 함수와 훅을 한곳에 모아 둘 수 있고 그 묶음을 함수로 떼어 다른 컴포넌트에서 다시 쓰기도 좋다. 공식 문서는 빌드 도구를 쓰는 규모 있는 앱에는 Composition API와 SFC를, 빌드 도구 없이 쓰거나 복잡도가 낮은 프로젝트에는 Options API를 권한다. 수업에서도 Composition API를 기본으로 쓴다.

## 소감

오늘 배운 것 중에는 Virtual DOM이 제일 신기했다. 가상으로 한 번 더 그려 본다는 게 오히려 일을 늘리는 것처럼 보였는데, 손으로 정확히 고치는 것보다 빠르다는 얘기가 아니라 사람이 놓치기 쉬운 갱신을 맡기면서도 충분히 빠르게 만든 방식이었다.

## 더 읽어볼 만한 것

- Vue 공식 문서 [Single-File Components](https://vuejs.org/guide/scaling-up/sfc.html) · [Tooling](https://vuejs.org/guide/scaling-up/tooling.html) · [Component Basics](https://vuejs.org/guide/essentials/component-basics.html)
- Vue 공식 문서 [Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html) · [Template Refs](https://vuejs.org/guide/essentials/template-refs.html) · [Composition API FAQ](https://vuejs.org/guide/extras/composition-api-faq.html)
- Vue 스타일 가이드 [Use component-scoped styling](https://vuejs.org/style-guide/rules-essential.html#use-component-scoped-styling) · [Multi-word component names](https://vuejs.org/style-guide/rules-essential.html#use-multi-word-component-names)
- Vite 공식 문서 [Getting Started](https://vite.dev/guide/) · [Why Vite](https://vite.dev/guide/why) · [The public directory](https://vite.dev/guide/assets.html#the-public-directory)
