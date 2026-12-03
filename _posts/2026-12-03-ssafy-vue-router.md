---
layout: post
title: SSAFY - < Vue Router >
subtitle: 페이지가 하나뿐인 SPA에서 주소에 맞는 컴포넌트를 골라 끼우기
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

지금까지 만든 주문 화면은 페이지가 하나였다. 실제 쇼핑몰이라면 상품 목록, 주문 상세, 로그인처럼 페이지가 여러 개 필요하고, 사용자는 `/orders/101` 같은 주소를 복사해 공유하거나 뒤로 가기로 이전 페이지에 돌아갈 수 있어야 한다. SPA는 HTML 파일이 하나뿐인데, 이 페이지들은 어떻게 나눌 수 있을까?

Vue Router는 주소를 보고 그에 맞는 컴포넌트를 골라 화면의 정해진 자리에 끼워 넣는다. 페이지를 새로 받아 오지 않으면서도 주소가 바뀌고, 뒤로 가기와 새로고침도 그 주소를 기준으로 동작한다.

## 1. 라우팅을 서버 대신 브라우저가 한다

라우팅은 사용자가 접속한 URL에 따라 어떤 화면을 보여 줄지 고르는 일이다. `/`에는 상품 목록을, `/login`에는 로그인 화면을 보여 주는 식으로 미리 정해 둔 경로표를 따른다.

전통적인 서버 렌더링( SSR )에서는 이 일을 서버가 했다. 링크를 누르면 브라우저가 새 주소로 요청을 보내고, 서버가 그 주소에 맞는 완성된 HTML을 돌려주면 브라우저는 페이지 전체를 새로 그린다. 클라이언트 렌더링( CSR )에서는 처음에 뼈대 HTML 하나만 받고, 그다음부터는 JavaScript가 필요한 데이터만 받아 와서 화면 일부를 바꾼다.

CSR로 만든 SPA에서 라우팅을 따로 하지 않으면 주소가 처음 그대로 남는다. 화면은 바뀌었는데 URL은 그대로라서 문제가 몇 가지 생긴다.

- 새로고침하면 처음 화면으로 돌아간다.
- 링크를 공유해도 첫 화면만 공유된다.
- 브라우저 뒤로 가기가 앱 안의 이전 화면이 아니라 다른 사이트로 나가 버린다.

그래서 SPA는 페이지가 하나지만 주소에 따라 다른 컴포넌트를 렌더링해서, 여러 페이지를 쓰는 것처럼 보이게 만들어야 한다. Vue에서는 공식 라우터인 Vue Router가 이 일을 맡는다.

## 2. 링크는 RouterLink, 화면이 바뀌는 자리는 RouterView

`npm create vue@latest`로 프로젝트를 만들 때 기능 선택에서 Router를 체크하면( 스페이스로 선택해야 하고, 엔터만 누르면 빠진다 ) 라우터가 붙은 프로젝트가 생긴다. 라우터가 없는 프로젝트와 비교하면 네 곳이 다르다.

| 바뀐 곳 | 하는 일 |
|---|---|
| `src/router/index.js` | 어떤 주소에 어떤 컴포넌트를 보여 줄지 적는 경로표 |
| `src/views/` | 경로마다 보여 줄 페이지 컴포넌트를 두는 폴더 |
| `App.vue` | `<RouterLink>`로 링크를 만들고 `<RouterView>` 자리를 둔다 |
| `main.js` | `app.use(router)`로 앱에 라우터 플러그인을 등록 |

`views` 폴더는 `components` 폴더와 기능상 차이가 없고 분류를 위한 것이다. 페이지 단위 컴포넌트는 `HomeView`, `LoginView`처럼 이름을 `View`로 끝내서 일반 컴포넌트와 구분하는 것이 권장된다.

### 경로표는 `router/index.js`에

```js
// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  // # 없이 /login 같은 깔끔한 주소를 쓰는 HTML5 History 모드
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 주소, 이름, 보여 줄 컴포넌트를 한 묶음으로 적는다
    { path: '/', name: 'home', component: HomeView },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  ],
})

export default router
```

`routes` 배열의 항목 하나가 경로 하나다. `component` 자리에 `() => import(...)`가 들어간 것은 9절의 lazy loading이다.

`createWebHistory`를 쓰면 주소에 `#`이 붙지 않는 대신 배포할 때 하나 챙길 것이 있다. 사용자가 `/login`에서 새로고침하면 브라우저가 서버에 `/login`을 직접 요청하는데, 서버에는 그런 파일이 없어서 404가 날 수 있다. 개발 서버( Vite )는 이걸 알아서 처리해 주지만, 실제 배포 서버에서는 모든 경로를 `index.html`로 보내도록 따로 설정해야 한다.

프로젝트가 작을 때는 `index.js` 하나로 충분하고, 커지면 기능별로 경로를 나눠 관리하다가 `index.js`에서 합치는 방식으로 운영한다.

### `App.vue`에 링크와 자리를 둔다

```html
<!-- App.vue -->
<template>
  <nav>
    <!-- 클릭하면 페이지를 다시 받지 않고 주소만 바꾼다 -->
    <RouterLink to="/">상품</RouterLink>
    <RouterLink to="/login">로그인</RouterLink>
  </nav>

  <!-- 현재 주소에 맞는 컴포넌트가 여기에 그려진다 -->
  <RouterView />
</template>
```

`<RouterLink>`는 렌더링하면 HTML의 `<a>` 태그가 되지만, 클릭했을 때 페이지를 다시 불러오지 않고 URL만 바꾼다. `<RouterView>`는 그 URL에 해당하는 컴포넌트가 표시되는 자리라서 레이아웃의 원하는 곳에 둘 수 있다. 수업에서는 이 둘을 TV에 비유했는데, `<RouterView>`가 TV 화면이고 `<RouterLink>`가 리모컨의 채널 버튼, `index.js`가 어느 채널에 어떤 프로그램을 띄울지 적어 둔 편성표다.

동작 순서로 정리하면 이렇다.

1. `index.js`에 주소, 이름, 컴포넌트를 적는다.
2. `<RouterLink>`의 `to`에 그 주소를 적는다.
3. 링크를 누르면 주소와 일치하는 컴포넌트가 `<RouterView>` 자리에 렌더링된다.

`<RouterLink>`는 현재 주소와 맞으면 클래스를 자동으로 붙인다. 현재 경로를 포함하면 `router-link-active`, 정확히 일치하면 `router-link-exact-active`가 붙어서, 템플릿 프로젝트의 `App.vue` 스타일은 `nav a.router-link-exact-active`로 현재 메뉴를 강조한다.

## 3. 주소 대신 이름으로 이동하기

지금은 `index.js`에 적은 `path`를 `to="/login"`처럼 링크에 그대로 쓰고 있다. 나중에 로그인 주소를 `/signin`으로 바꾸면 이 주소를 쓴 파일을 전부 찾아다니며 고쳐야 한다.

경로마다 붙인 `name`을 쓰면 이 문제가 사라진다. `to`에 `v-bind`( `:` )로 객체를 넘기고 그 안에 이름을 적는다.

```html
<RouterLink :to="{ name: 'home' }">상품</RouterLink>
<RouterLink :to="{ name: 'login' }">로그인</RouterLink>
```

주소가 바뀌어도 `index.js`의 `path` 한 곳만 고치면 되고, 하드 코딩된 URL을 쓰지 않으니 오타도 줄어든다. 이걸 Named Routes라고 부른다.

## 4. 주소의 일부를 변수로 받기

주문 상세 페이지는 주문마다 하나씩 있어야 한다. `/orders/101`, `/orders/102`, `/orders/103`처럼 패턴은 같고 번호만 다른 주소를 경로마다 따로 등록할 수는 없으니, 번호 자리를 변수로 두고 컴포넌트 하나를 재사용한다( Dynamic Route Matching ).

변수 자리는 경로에 콜론( `:` )으로 표시한다.

```js
// router/index.js
import OrderView from '../views/OrderView.vue'

// routes 배열 안
{ path: '/orders/:id', name: 'order', component: OrderView },
```

이름으로 이동할 때는 `params` 객체에 값을 담는다. 객체의 키는 경로에 적은 변수 이름( `id` )과 같아야 한다.

```html
<!-- App.vue -->
<script setup>
import { ref } from 'vue'

const orderId = ref(101)
</script>

<template>
  <!-- /orders/101로 이동 -->
  <RouterLink :to="{ name: 'order', params: { id: orderId } }">주문 상세</RouterLink>
</template>
```

경로가 일치하면 컴포넌트 안에서 이 값을 꺼낼 수 있다. 템플릿에서는 `$route.params`로 바로 읽고, 스크립트에서는 `useRoute()`가 돌려주는 `route` 객체로 읽는다.

{% raw %}
```html
<!-- OrderView.vue -->
<script setup>
import { useRoute } from 'vue-router'

const route = useRoute() // 현재 경로 정보가 담긴 route 객체
console.log(route.params) // { id: '101' }, 숫자로 넘겨도 문자열이 된다
</script>

<template>
  <!-- 템플릿에서는 import 없이 $route로 바로 읽는다 -->
  <h2>{{ $route.params.id }}번 주문</h2>
</template>
```
{% endraw %}

템플릿에서 표시만 할 거라면 `$route`로 충분하고, 스크립트에서 이 값으로 주문 데이터를 불러오는 등 계산이 필요하면 `useRoute()`를 쓴다. `useRoute()`는 컴포넌트의 `setup`이나 `<script setup>` 최상단에서만 호출해야 한다.

## 5. 페이지 안에서 일부만 바꾸는 중첩 라우트

주문 상세 페이지 안에 '상품'과 '배송' 탭이 있다고 해 보자. 주문 번호와 탭 메뉴는 그대로 두고 아래 내용만 바꾸고 싶다면, URL도 `/orders/101/items`, `/orders/101/delivery`처럼 화면 구조를 따라 한 단계 더 깊어진다. 이걸 Nested Routes라고 부른다.

![/orders/101/items와 /orders/101/delivery에서 OrderView는 그대로 있고 안쪽 RouterView 자리만 OrderItems와 OrderDelivery로 바뀐다](/assets/images/ssafy-vue/14-nested-routes.svg){: style="width: 100%; max-width: 600px; height: auto;" }

부모 경로에 `children` 배열을 두고, 자식 경로를 그 안에 등록한다.

```js
// router/index.js
import OrderSummary from '@/components/OrderSummary.vue'
import OrderItems from '@/components/OrderItems.vue'
import OrderDelivery from '@/components/OrderDelivery.vue'

{
  path: '/orders/:id',
  component: OrderView,
  children: [
    // 탭을 고르기 전 /orders/101 에서는 주문 요약을 보여 준다
    { path: '', name: 'order', component: OrderSummary },
    // 자식 path는 / 없이 쓴다 → /orders/:id/items
    { path: 'items', name: 'orderItems', component: OrderItems },
    { path: 'delivery', name: 'orderDelivery', component: OrderDelivery },
  ],
},
```

자식 컴포넌트는 부모 `OrderView` 안의 `<RouterView>`에 그려지므로, 부모에도 링크와 자리를 하나 더 둔다.

{% raw %}
```html
<!-- OrderView.vue -->
<script setup>
import { useRoute, RouterLink, RouterView } from 'vue-router'

const route = useRoute()
</script>

<template>
  <h2>{{ route.params.id }}번 주문</h2>
  <!-- params를 생략하면 현재 경로의 :id를 그대로 쓴다 -->
  <RouterLink :to="{ name: 'orderItems' }">상품</RouterLink>
  <RouterLink :to="{ name: 'orderDelivery' }">배송</RouterLink>
  <hr>
  <!-- 자식 경로의 컴포넌트가 여기에 그려진다 -->
  <RouterView />
</template>
```
{% endraw %}

중첩 라우트를 다룰 때 몇 가지를 기억해 둔다.

- 컴포넌트끼리의 부모-자식 관계라기보다 **URL에서의 중첩 관계**를 표현하는 것이다.
- 자식의 `path`는 `/` 없이 쓴다. `items`라고 쓰면 부모 경로 뒤에 붙어 `/orders/:id/items`가 되고, `/items`라고 쓰면 루트 경로로 취급된다.
- 부모의 `:id`는 자식 컴포넌트에서도 `route.params.id`로 바로 읽을 수 있다.
- 이름은 보통 자식에만 붙인다. 위 코드처럼 빈 경로( `''` ) 자식에 `order`라는 이름을 두면 `{ name: 'order' }`로 이동할 때 탭 자리에 주문 요약이 함께 렌더링된다. 반대로 부모에 이름을 두고 그 이름으로 이동하면 빈 경로 자식이 그려지지 않아서, Vue Router가 이름을 자식으로 옮기라는 경고를 띄운다.

## 6. 코드로 이동하기: `push`와 `replace`

결제가 끝나면 사용자가 링크를 누르지 않아도 완료 페이지로 보내야 한다. 이렇게 `<RouterLink>` 대신 JavaScript 코드로 이동시키는 것을 Programmatic Navigation이라고 하고, `useRouter()`로 얻은 `router` 객체의 메서드를 쓴다.

```html
<!-- CheckoutView.vue -->
<script setup>
import { useRouter } from 'vue-router'

const router = useRouter() // 이동을 담당하는 router 인스턴스

const goHome = function () {
  router.push({ name: 'home' })
}
</script>

<template>
  <button type="button" @click="goHome">쇼핑 계속하기</button>
</template>
```

`router.push()`는 브라우저의 방문 기록( history stack )에 새 항목을 쌓으면서 이동한다. 사실 `<RouterLink>`를 클릭할 때도 내부적으로 이 메서드가 호출되므로, `<RouterLink :to="...">`는 선언적 표현이고 `router.push(...)`는 같은 일을 하는 프로그래밍적 표현이다.

`push`에 넘기는 인자는 여러 모양이 된다.

```js
// 문자열 경로
router.push('/orders/101')

// path를 담은 객체
router.push({ path: '/orders/101' })

// 이름 + params, URL은 라우터가 만들어 준다
router.push({ name: 'order', params: { id: 101 } })

// query 포함 → /login?redirect=checkout
router.push({ name: 'login', query: { redirect: 'checkout' } })
```

`router.replace()`는 이동하는 건 같지만 기록을 쌓지 않고 현재 항목을 교체한다. `<RouterLink :to="..." replace>`가 이와 같은 선언적 표현이다.

![/checkout에서 push로 이동하면 기록이 쌓여 뒤로 가기가 /checkout으로, replace로 이동하면 /checkout 자리가 교체되어 뒤로 가기가 /cart로 간다](/assets/images/ssafy-vue/15-push-replace-stack.svg){: style="width: 100%; max-width: 600px; height: auto;" }

`/cart → /checkout`까지 온 상태에서 결제 완료 페이지 `/done`으로 이동했다고 하면, `push`로 갔을 때는 뒤로 가기를 누르면 결제 페이지로 돌아간다. `replace`로 갔다면 `/checkout` 자리가 `/done`으로 바뀌었으니 뒤로 가기는 `/cart`로 간다. 로그인 성공 후 이동이나 결제 완료처럼 다시 돌아오면 안 되는 페이지에 `replace`를 쓴다.

## 7. route는 읽고, router는 움직인다

이름이 비슷해서 헷갈리는 두 객체를 정리하면 이렇다.

| 구분 | `useRoute()` → `route` | `useRouter()` → `router` |
|---|---|---|
| 정체 | 현재 경로 정보 | 앱 전체 라우팅을 관리하는 인스턴스 |
| 역할 | 지금 상태를 읽는다 | 경로를 바꾸고 이동시킨다 |
| 주로 쓰는 것 | `params`, `query`, `name`, `path` | `push`, `replace`, 내비게이션 가드 등록 |
| 예시 | `route.params.id` 확인 | `router.push({ name: 'home' })` |

`route`는 읽기 전용이라 이 객체로 페이지를 이동시킬 수는 없지만 반응형이어서, URL이 바뀌면 `route.params.id`도 자동으로 새 값이 된다. 8절의 컴포넌트 가드에서 이 성질이 다시 나온다.

## 8. Navigation Guard로 이동을 막거나 돌리기

로그인하지 않은 사용자가 주문 상세에 들어가려 하면 로그인 페이지로 보내야 한다. Navigation Guard는 특정 URL로 이동하기 전이나 후에 자동으로 실행되는 함수로, 이동을 허용하거나 취소하거나 다른 페이지로 redirect할 수 있다. 어디에 쓰느냐에 따라 세 종류가 있다.

| 종류 | 적용 범위 | 작성 위치 |
|---|---|---|
| Globally Guard( 전역 가드 ) | 앱의 모든 경로 이동 | `index.js` |
| Per-route Guard( 라우터 가드 ) | 특정 경로에 들어갈 때만 | `index.js`의 각 route |
| In-component Guard( 컴포넌트 가드 ) | 특정 컴포넌트 안에서만 | 각 컴포넌트의 `<script>` |

### 전역 가드: `beforeEach`

`router.beforeEach()`는 모든 이동 직전에 실행된다. 가드 콜백은 두 인자를 받는데, `to`는 이동할 경로의 route 객체이고 `from`은 지금 있는 경로의 route 객체다. 상품 목록에서 101번 주문으로 이동하면 `to`에는 `{ fullPath: '/orders/101', name: 'order', ... }`가, `from`에는 `{ fullPath: '/', name: 'home', ... }`가 들어온다.

돌려주는 값으로 이동을 정한다.

- `false`를 반환하면 이동을 취소한다. 사용자가 주소창이나 뒤로 가기로 URL을 이미 바꿨다면 `from`의 URL로 되돌린다.
- route 위치( `{ name: 'login' }` 같은 객체 )를 반환하면 `router.push()`를 호출한 것처럼 그곳으로 redirect한다.
- 아무것도 반환하지 않으면 원래대로 `to`로 이동한다.

```js
// router/index.js
router.beforeEach((to, from) => {
  const isAuthenticated = false // 지금은 상수, 나중에는 저장된 토큰으로 판단

  // 로그인 안 했고(1), 가려는 곳이 로그인 페이지도 아니면(2) 로그인으로 보낸다
  if (!isAuthenticated && to.name !== 'login') {
    console.log('로그인이 필요합니다.')
    return { name: 'login' }
  }
})

export default router
```

조건 (2)가 없으면 로그인 페이지로 가는 이동도 다시 이 가드에 걸려 로그인 페이지로 보내기를 끝없이 반복하게 되고, Vue Router가 경고를 띄운 뒤 이동을 중단한다. 수업에서는 로그인 여부를 상수로 두었지만, 이후 Vue와 DRF를 연결하는 수업에서는 Pinia store에 저장한 토큰이 있는지로 판단할 예정이라고 했다.

전역 가드는 두 개가 더 있다.

- `router.beforeResolve()`는 `beforeEach`와 컴포넌트 가드가 모두 통과되고, 비동기 컴포넌트도 다 로드된 뒤 이동이 확정되기 직전에 호출된다. 페이지에 들어가기 전에 권한 관련 데이터를 미리 가져오는 식으로 쓰는데, `beforeEach`보다 쓰는 일은 적다.
- `router.afterEach()`는 이동이 확정된 직후, 화면이 갱신되기 전에 호출된다. 이미 이동이 끝난 상태라 취소하거나 바꿀 수 없어서, 이동 기록을 남기거나 `document.title`을 바꾸는 후처리에 쓴다.

### 라우터 가드: `beforeEnter`

특정 경로에 들어갈 때만 검사하고 싶으면 그 route 설정 객체에 `beforeEnter`를 직접 적는다. 이미 로그인한 사용자가 로그인 페이지에 들어오면 홈으로 돌려보내는 가드는 이렇게 된다.

```js
// router/index.js
const isAuthenticated = true

// routes 배열 안
{
  path: '/login',
  name: 'login',
  component: LoginView,
  beforeEnter: (to, from) => {
    if (isAuthenticated === true) {
      console.log('이미 로그인 상태입니다.')
      return { name: 'home' }
    }
  },
},
```

`beforeEnter`는 다른 URL에서 이 경로로 들어올 때만 실행된다. 같은 경로 안에서 `params`나 `query`만 바뀔 때( `/orders/101 → /orders/102` )는 실행되지 않는다.

### 컴포넌트 가드: `onBeforeRouteLeave`, `onBeforeRouteUpdate`

컴포넌트 안에서 쓰는 가드는 두 가지다. `onBeforeRouteLeave()`는 현재 경로에서 다른 경로로 떠나기 전에 실행되어, 사용자가 페이지를 떠나는 동작을 처리한다. 결제 페이지를 벗어나려 할 때 한 번 더 묻는 것이 그 예다.

```js
// CheckoutView.vue
import { onBeforeRouteLeave } from 'vue-router'

onBeforeRouteLeave((to, from) => {
  const answer = window.confirm('결제를 그만두고 나가실 건가요?')
  if (answer === false) {
    return false // 취소를 누르면 이동하지 않는다
  }
})
```

`onBeforeRouteUpdate()`는 이미 렌더링된 컴포넌트가 같은 경로 안에서 업데이트되기 전에 실행된다. 이 가드가 왜 필요한지는 101번 주문 화면에서 102번 주문으로 이동해 보면 드러난다.

```js
// OrderView.vue
import { ref } from 'vue'
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router'

const route = useRoute()
const router = useRouter()
const orderId = ref(route.params.id) // 지금 값만 복사된다

const goNext = function () {
  router.push({ name: 'order', params: { id: 102 } })
}

// /orders/101 → /orders/102 이동 직전에 새 id로 직접 갱신
onBeforeRouteUpdate((to, from) => {
  orderId.value = to.params.id
})
```

같은 경로 안에서 이동하면 Vue는 `OrderView`를 새로 만들지 않고 재사용하기 때문에 `setup` 코드가 다시 실행되지 않는다. `ref(route.params.id)`는 처음에 `101`을 복사해 둔 값이라, `onBeforeRouteUpdate`가 없으면 주소는 `/orders/102`인데 화면에는 계속 101번이 남는다. `route` 객체 자체는 반응형이지만 값을 꺼내 다른 변수에 복사하는 순간 연결이 끊긴다.

그래서 route 값을 쓰는 방법에 따라 결과가 갈린다.

| 작성 방법 | `/orders/101 → /orders/102` 이동 시 | 비고 |
|---|---|---|
| `const orderId = ref(route.params.id)` | 갱신 안 됨( 101 그대로 ) | `onBeforeRouteUpdate`로 직접 갱신해야 한다 |
| 템플릿에서 `route.params.id` | 자동 갱신( 102 ) | `route` 객체가 반응형 |
| `const orderId = computed(() => route.params.id)` | 자동 갱신( 102 ) | 스크립트에서 계산이 필요할 때 |

### 가드가 실행되는 순서

`/orders/101`에서 `/login`으로 이동하면 가드는 떠나는 쪽부터 들어가는 쪽 순서로 실행된다.

![/orders/101에서 /login으로 이동할 때 onBeforeRouteLeave, beforeEach, beforeEnter, beforeResolve가 차례로 실행되고, 이동이 확정된 뒤 afterEach와 화면 갱신이 일어난다](/assets/images/ssafy-vue/16-guard-order.svg){: style="width: 100%; max-width: 600px; height: auto;" }

앞의 네 가드는 `false`로 취소하거나 다른 위치를 돌려줘 redirect할 수 있고, `afterEach`부터는 이동이 확정된 뒤라 바꿀 수 없다. 같은 경로에서 `params`만 바뀌는 이동이면 `beforeEnter`가 실행되지 않고, 재사용되는 컴포넌트의 `onBeforeRouteUpdate`가 실행된다.

## 9. 처음 방문할 때 받아 오는 Lazy Loading

2절의 `index.js`에서 `HomeView`는 맨 위에서 `import`했고, `LoginView`는 `component: () => import(...)`로 적었다. 둘은 파일을 언제 내려받느냐가 다르다.

```js
// 앱을 열 때 바로 함께 받는다
import HomeView from '../views/HomeView.vue'

// 이 경로에 처음 방문할 때 LoginView 파일을 받는다 (빌드 시 별도 파일로 분리)
{ path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
```

일반 `import`로 적은 페이지는 빌드했을 때 하나의 파일에 묶여서 첫 접속 때 한꺼번에 내려온다. 페이지가 많아질수록 이 파일이 커지고 첫 화면이 늦게 뜬다. `() => import()`로 적으면 그 페이지가 별도 파일로 분리되어, 해당 경로에 처음 들어갈 때 한 번만 내려받는다. 빌드한 결과를 띄워 개발자 도구 Network 탭을 보면 `/login`을 처음 누를 때 JS 파일이 하나 더 받아지는 것을 확인할 수 있다.

## 더 읽어볼 만한 것

- Vue Router 공식 문서 [Getting Started](https://router.vuejs.org/guide/) · [Named Routes](https://router.vuejs.org/guide/essentials/named-routes.html) · [Dynamic Route Matching](https://router.vuejs.org/guide/essentials/dynamic-matching.html)
- Vue Router 공식 문서 [Nested Routes](https://router.vuejs.org/guide/essentials/nested-routes.html) · [Programmatic Navigation](https://router.vuejs.org/guide/essentials/navigation.html)
- Vue Router 공식 문서 [Navigation Guards](https://router.vuejs.org/guide/advanced/navigation-guards.html) · [Lazy Loading Routes](https://router.vuejs.org/guide/advanced/lazy-loading.html) · [HTML5 Mode 서버 설정](https://router.vuejs.org/guide/essentials/history-mode.html#Example-Server-Configurations)
