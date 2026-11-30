---
layout: post
title: SSAFY - < Vue 기초 문법 >
subtitle: 수량 버튼에서 주문 합계까지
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

주문 화면에서 `+`를 누르면 수량이 1개에서 2개로 늘면서 합계도 3,500원에서 7,000원으로 오른다. 잠겼던 `−` 버튼까지 풀리는데, 클릭할 때마다 숫자와 버튼을 하나씩 고쳐 줘야 할까?

![주문 화면 개념도. 더하기 버튼을 누르면 수량이 1개에서 2개로, 합계가 3,500원에서 7,000원으로 바뀌고 잠겼던 빼기 버튼을 쓸 수 있다.](/assets/images/ssafy-vue/04-order-click.svg){: style="width: 100%; max-width: 700px; height: auto;" }

## 1. 클릭은 수량을 바꾸고, 템플릿은 그 값을 읽는다

수량은 `const quantity = ref(1)`로 시작한다. 스크립트에서 읽을 때는 `quantity.value`가 필요한데, 템플릿에서는 `quantity`를 그대로 쓸 수 있다. 주문 합계인 `total`은 이 수량에 단가를 곱한 값이다.

{% raw %}
```html
<!-- 수량에 따라 클래스 적용 -->
<p :class="{ minimum: quantity === 1 }">
  수량 {{ quantity }}개
</p>

<!-- 수량 조절 버튼 -->
<button @click="quantity++">+</button>
<button :disabled="quantity === 1"
  @click="quantity--">−</button>

<!-- 합계를 천 단위 쉼표와 함께 표시 -->
<p>
  {{ total.toLocaleString('ko-KR') }}원
</p>
```
{% endraw %}

`@click`은 `v-on:click`을 줄인 표기여서, 클릭이 들어오면 연결해 둔 `quantity++`가 실행된다. `:disabled`처럼 앞에 `:`을 붙이면 `v-bind`로 HTML 속성에 값을 연결할 수 있는데, 빼기 버튼은 `quantity === 1`이 참일 때 잠긴다.

`:class`와 `:style`은 객체도 받을 수 있다. 수량 표시 줄에 넘긴 `{ minimum: quantity === 1 }`을 보면, 키인 `minimum`이 붙을 클래스 이름이고 오른쪽이 그 클래스를 붙일 조건이다.

합계는 문장 안에 들어갈 값이니 중괄호로 감싼다. 변수 자리에 `total.toLocaleString('ko-KR')`처럼 값 하나를 돌려주는 표현식을 넣어도 돼서, 숫자에 쉼표를 붙이는 일은 템플릿에서 끝낼 수 있다.

## 2. 입력칸과 상태를 함께 바꾸는 `v-model`

배송 메모를 담을 `memo`는 `ref('')`로 비워 두고, 나중에 '문 앞'을 입력하면 그 내용을 `memo`에 담아야 한다. `:value`로 현재 값을 입력칸에 보내고, 타이핑한 내용은 `@input`으로 다시 받아 온다. 텍스트 입력에서 이 두 연결을 한 줄로 적은 게 `v-model="memo"`다.

![메모 상태에서 입력칸으로 가는 화살표는 value 바인딩, 입력칸에서 메모 상태로 돌아오는 화살표는 input 이벤트다.](/assets/images/ssafy-vue/05-model-directions.svg){: style="width: 100%; max-width: 700px; height: auto;" }

```html
<!-- 값을 표시하고 입력을 상태에 반영 -->
<input :value="memo"
  @input="memo = $event.target.value">

<!-- v-model로 줄여 쓰기 -->
<input v-model="memo">
```

입력 중인 값은 `memo`에 담고, 화면은 `savedMemo`를 읽는다. ‘메모 반영’을 누르면 `saveMemo`가 `memo`를 `savedMemo`에 복사해 화면에 표시할 내용을 바꾼다. 폼의 `@submit.prevent`는 브라우저의 기본 제출을 막아 페이지를 다시 열지 않고 메모를 반영할 수 있게 해 준다.

{% raw %}
```html
<form @submit.prevent="saveMemo">
  <label for="delivery-memo">배송 메모</label>
  <input id="delivery-memo" v-model="memo">
  <button type="submit">메모 반영</button>
</form>
<p>입력한 메모 {{ savedMemo || '없음' }}</p>
```
{% endraw %}

반영한 배송 메모는 중괄호 보간으로 표시해 꺾쇠도 그대로 보여 준다. `v-html`은 문자열을 HTML로 해석하므로 사용자 입력을 넘기지 않는다.

## 3. 합계는 `computed`, 탭 제목은 `watch`

![수량이 바뀌면 computed로 합계를 계산하고 watch로 브라우저 탭 제목을 바꾼다.](/assets/images/ssafy-vue/03-quantity-reactions.svg){: style="width: 100%; max-width: 700px; height: auto;" }

```javascript
const unitPrice = 3500 // 개당 가격

// 수량과 단가로 합계 계산
const total = computed(
  () => quantity.value * unitPrice
)

// 수량이 바뀌면 탭 제목 갱신
watch(quantity, (nextQuantity) => {
  document.title = `주문 (${nextQuantity}개)`
})
```

배송 메모를 반영하면 화면이 다시 그려지는데, 이때 합계도 다시 계산해야 할까? `computed`가 합계를 구할 때 읽는 반응형 값은 수량이라서, `savedMemo`만 바뀌면 앞서 계산한 합계를 그대로 돌려준다. 같은 계산을 템플릿에서 함수로 직접 호출하면 화면을 다시 그릴 때 그 함수도 실행된다.

Vue는 주문 화면의 템플릿을 갱신하므로, 그 범위 밖인 브라우저 탭 제목까지 맞추려면 `document.title`에 새 제목을 써 줘야 한다. `watch(quantity, ...)`로 수량 변화를 지켜보면 새 값을 받는 시점에 제목을 바꿀 수 있다. 수량이 2개가 되면 그 값으로 ‘주문 (2개)’를 만들어 탭에 표시하는 식이다.

## 4. 메모 칸을 다시 열면 입력이 남을까?

배송 메모 폼과 별도로, 여닫는 동작을 비교할 입력칸 두 개를 둔다. 입력값은 각 입력 요소에만 들어 있고, ‘메모 열기’ 버튼이 바꾸는 `notesOpen`으로 두 칸을 함께 열고 닫는다.

두 칸에 ‘문 앞’을 적었다가 닫아 보자. 다시 열었을 때 `v-if` 쪽은 비어 있고 `v-show` 쪽에는 글자가 남는다.

![두 입력칸에 문 앞이라고 적고 닫았다가 다시 연다. v-if는 닫으면 DOM에서 제거되고 다시 열면 빈 칸이 생긴다. v-show는 DOM에 남아 있으므로 문 앞이라는 입력값이 유지된다.](/assets/images/ssafy-vue/06-conditional-inputs.svg){: style="width: 100%; max-width: 700px; height: auto;" }

`v-if`는 조건이 거짓일 때 요소를 제거하므로 드물게 여는 영역을 필요할 때 만들기 좋다. 자주 여닫는 영역이라면 `v-show`로 같은 요소를 둔 채 `display: none`만 바꿔도 된다.

라벨까지 입력칸과 같이 여닫으려면 `<template v-if="notesOpen">`으로 묶어 두면, 조건이 참일 때 두 요소가 부모 요소 바로 아래에 들어간다.

그래도 `v-if`에서 메모를 살려 두고 싶다면? 입력값을 `v-model`로 조건 블록 밖의 `ref`에 저장해 두면, 새로 만들어진 입력칸도 그 값을 읽을 수 있다.

## 5. 포장할 상품만 화면에 남기려면

주문 화면 아래에 ‘포장할 상품’ 목록을 붙여 보자. 처음에는 노트와 펜 두 줄이 보이고, 각 줄의 ‘포장 완료’ 버튼으로 해당 상품의 포장 상태를 바꿀 수 있다.

원본 배열 `items`에는 상품의 ID와 이름, 포장 여부를 담는다. 두 상품 모두 `packed: false`로 시작하니까 처음 화면에는 둘 다 나온다. 화면에 넘길 배열은 `computed`로 만들고, `filter`로 아직 포장하지 않은 상품만 고른다.

```javascript
const items = ref([
  { id: 101, name: '노트', packed: false },
  { id: 102, name: '펜', packed: false },
])

const pendingItems = computed(() =>
  items.value.filter((item) => !item.packed)
)
```

`v-for`는 `pendingItems`의 상품마다 `<li>`를 하나씩 만든다. 버튼을 누르면 지금 보고 있는 줄의 `item.packed`가 `true`로 바뀐다.

{% raw %}
```html
<ul>
  <li v-for="item in pendingItems"
    :key="item.id">
    {{ item.name }}
    <button type="button"
      @click="item.packed = true">
      포장 완료
    </button>
  </li>
</ul>
```
{% endraw %}

노트 줄에서 ‘포장 완료’를 누르면 필터 결과에 펜만 남는다. 펜은 첫 줄로 당겨져도 상품 ID가 `102`로 같으니, Vue는 `:key`를 보고 여전히 같은 상품의 줄임을 알 수 있다.

![포장한 노트는 원본 배열에 남고 화면의 목록에서는 빠진다. 펜은 첫 줄로 이동해도 키 102를 유지한다.](/assets/images/ssafy-vue/07-list-filter-key.svg){: style="width: 100%; max-width: 700px; height: auto;" }

`<li>`에 `v-if="!item.packed"`를 같이 붙이면 어떨까? Vue 3에서는 같은 요소의 `v-if`를 먼저 평가하므로, 그 시점에는 `v-for`의 `item`이 아직 없다. 포장 여부는 배열을 거를 때 확인하고, `v-for`에는 걸러 낸 목록을 넘기면 된다.

## 6. 첫 화면이 만들어지는 시점도 잡을 수 있다

처음 화면을 열 때는 수량이 이미 1개인데 아직 바뀐 적이 없으니, 기본 설정의 `watch`는 실행되지 않는다. 첫 탭 제목은 Vue가 주문 화면을 붙인 직후 `onMounted`에서 넣어 두고, 버튼을 누른 뒤부터는 `watch`에 맡기면 된다.

![생명주기 타임라인. onMounted는 첫 화면 표시 후, onUpdated는 화면 갱신 후, onUnmounted는 컴포넌트 제거 후 호출된다.](/assets/images/ssafy-vue/08-component-hooks.svg){: style="width: 100%; max-width: 700px; height: auto;" }

이 훅들은 `setup()`에서 등록해 둔다. 화면이 갱신된 뒤 결과를 확인할 때는 `onUpdated`를 쓸 수 있는데, 여기서 반응형 상태를 또 바꾸면 화면 갱신이 이어질 수 있다. 수량처럼 특정 값의 변화가 궁금할 때 `watch`를 쓰는 이유다.

컴포넌트가 제거되면 `onUnmounted`가 호출되니, 화면에서 돌리던 타이머나 이벤트 구독이 있다면 이때 정리한다.

## 직접 실행해 보기

전체 HTML을 `index.html`로 저장해 브라우저에서 열면, 배송 메모 폼과 여닫기 비교용 입력칸을 함께 볼 수 있다.

1. `+`를 눌렀을 때 합계와 탭 제목이 같이 바뀌는지 보기
2. 배송 메모를 반영한 다음, 비교용 두 칸에도 같은 문구를 써 보고 닫았다 다시 열기
3. 포장 완료를 눌렀을 때 목록에서 어떤 상품이 빠지는지 보기

<details markdown="1">
<summary>전체 HTML 코드 보기</summary>

{% raw %}
```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <title>주문 예제</title>
</head>
<body>
  <main id="order">
    <!-- 수량과 합계를 표시하고, 수량이 1개면 빼기 버튼을 잠근다 -->
    <p :class="{ minimum: quantity === 1 }">수량 {{ quantity }}개</p>
    <button type="button" aria-label="수량 빼기"
      :disabled="quantity === 1" @click="quantity--">−</button>
    <button type="button" aria-label="수량 더하기" @click="quantity++">+</button>
    <p>합계 {{ total.toLocaleString('ko-KR') }}원</p>

    <!-- 입력은 memo에 연결하고, 제출하면 표시용 메모를 저장한다 -->
    <form @submit.prevent="saveMemo">
      <label for="delivery-memo">배송 메모</label>
      <input id="delivery-memo" v-model="memo">
      <button type="submit">메모 반영</button>
    </form>
    <p>입력한 메모 {{ savedMemo || '없음' }}</p>

    <!-- 같은 버튼으로 비교용 입력칸 두 개를 함께 여닫는다 -->
    <button type="button" @click="notesOpen = !notesOpen">
      {{ notesOpen ? '메모 닫기' : '메모 열기' }}
    </button>
    <template v-if="notesOpen">
      <label for="note-if">v-if 메모</label>
      <input id="note-if" type="text">
    </template>
    <div v-show="notesOpen">
      <label for="note-show">v-show 메모</label>
      <input id="note-show" type="text">
    </div>

    <!-- 포장이 끝나지 않은 상품을 상품 ID로 구별한다 -->
    <h2>포장할 상품</h2>
    <ul>
      <li v-for="item in pendingItems" :key="item.id">
        {{ item.name }}
        <button type="button" @click="item.packed = true">포장 완료</button>
      </li>
    </ul>
  </main>

  <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
  <script>
    const { createApp, ref, computed, watch, onMounted } = Vue

    createApp({
      setup() {
        const quantity = ref(1) // 주문 수량
        const unitPrice = 3500 // 상품 한 개의 가격
        const total = computed(() => quantity.value * unitPrice) // 주문 합계
        const notesOpen = ref(false) // 메모 비교 칸의 표시 상태
        const memo = ref('') // 입력 중인 메모
        const savedMemo = ref('') // 제출한 메모
        const items = ref([
          { id: 101, name: '노트', packed: false },
          { id: 102, name: '펜', packed: false },
        ]) // 포장 상태가 들어 있는 상품 목록
        const pendingItems = computed(() => items.value.filter((item) => !item.packed))

        function saveMemo() {
          savedMemo.value = memo.value // 입력 중인 메모를 반영
        }

        function setOrderTitle(count) {
          document.title = `주문 (${count}개)` // 탭 제목에 수량 표시
        }

        onMounted(() => setOrderTitle(quantity.value)) // 첫 제목 설정
        watch(quantity, setOrderTitle) // 수량 변경 후 제목 갱신

        return { quantity, total, notesOpen, memo, savedMemo, saveMemo, pendingItems }
      },
    }).mount('#order')
  </script>
</body>
</html>
```
{% endraw %}

</details>

## 소감

메모 칸을 접을 때 라벨도 함께 숨기고 싶은데, 그 조건 때문에 `<div>`를 하나 더 넣어야 할까? 화면에 그려지지 않는 `<template>`으로 둘을 묶어, HTML 구조는 그대로 두고 `v-if`가 적용될 범위만 정하는 발상이 재밌었다.

## 더 읽어볼 만한 것

- Vue 공식 문서 [템플릿 문법](https://vuejs.org/guide/essentials/template-syntax.html) · [클래스와 스타일](https://vuejs.org/guide/essentials/class-and-style.html) · [이벤트 처리](https://vuejs.org/guide/essentials/event-handling.html) · [폼 입력](https://vuejs.org/guide/essentials/forms.html)
- Vue 공식 문서 [Computed](https://vuejs.org/guide/essentials/computed.html) · [Watchers](https://vuejs.org/guide/essentials/watchers.html) · [조건부 렌더링](https://vuejs.org/guide/essentials/conditional.html) · [목록 렌더링](https://vuejs.org/guide/essentials/list.html) · [생명주기 훅](https://vuejs.org/guide/essentials/lifecycle.html)
