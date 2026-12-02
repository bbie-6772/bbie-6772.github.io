---
layout: post
title: SSAFY - < Vue Props와 Emit >
subtitle: 나눠 둔 주문 화면을 다시 잇기 - 아래로는 props, 위로는 emit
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

지난 편에서 주문 화면을 `OrderSummary`( 합계 ), `DeliveryMemo`( 배송 메모 ), `PackingList`( 포장 목록 ) 세 컴포넌트로 나눴는데, 각자 자기 데이터를 따로 들고 있어서 서로 무슨 일이 있었는지 알 방법이 없었다. 포장 목록에서 '포장 완료'를 누르면 위쪽 요약에도 남은 상품 수가 줄어야 한다면, 상품 목록은 누가 가지고 있어야 할까?

답은 두 컴포넌트의 공통 부모인 `App`이다. 목록을 `App`으로 올려 두고, 자식에게는 props로 내려보내고, 자식은 바꾸고 싶은 일이 생기면 emit으로 부모에게 알린다.

![App이 items와 memo를 갖고 세 자식에게 props로 내려보낸다. DeliveryMemo는 update, PackingList는 packItem 이벤트로 App에 변경을 요청한다.](/assets/images/ssafy-vue/12-props-emit-flow.svg){: style="width: 100%; max-width: 700px; height: auto;" }

## 1. 함께 쓰는 데이터는 공통 부모가 갖는다

같은 사진이 프로필, 게시글, 댓글 옆에 동시에 뜨는 화면을 떠올려 보면, 컴포넌트마다 사진을 따로 들고 있을 경우 사진을 바꿀 때 모든 컴포넌트에 일일이 바꿔 달라고 해야 한다. 주문 화면도 마찬가지라서, 상품 목록을 `App` 한 곳에 두고 필요한 자식에게 나눠 주는 쪽이 맞다.

{% raw %}
```html
<!-- App.vue -->
<template>
  <h1>주문</h1>
  <OrderSummary :items="items" :memo="memo" />
  <DeliveryMemo v-model="memo" />
  <PackingList :items="items" @pack-item="packItem" />
</template>

<script setup>
import { ref } from 'vue'
import OrderSummary from '@/components/OrderSummary.vue'
import DeliveryMemo from '@/components/DeliveryMemo.vue'
import PackingList from '@/components/PackingList.vue'

// 화면 전체가 같이 보는 데이터는 여기 하나만 둔다
const items = ref([
  { id: 101, name: '노트', price: 3500, packed: false },
  { id: 102, name: '펜', price: 1500, packed: false },
])
const memo = ref('')

// 자식이 '이 상품 포장했어요'라고 알려 오면 실제로 바꾸는 건 App
function packItem(id) {
  const item = items.value.find((item) => item.id === id)
  item.packed = true
}
</script>
```
{% endraw %}

`App`이 하는 일은 두 가지뿐이다. `:items`처럼 속성으로 데이터를 내려보내고, `@pack-item`처럼 자식이 보낸 이벤트를 받아 자기 데이터를 고친다.

## 2. props는 자식이 선언해야 받을 수 있다

부모가 `:items="items"`를 적어도 자식이 받겠다고 선언하지 않으면 쓸 수 없다. `<script setup>`에서는 `defineProps()`로 선언하는데, `defineEmits()`와 함께 import 없이 쓰는 컴파일러 매크로다.

{% raw %}
```html
<!-- OrderSummary.vue -->
<template>
  <p>포장 남은 상품 {{ pendingCount }}개 · 합계 {{ total.toLocaleString('ko-KR') }}원</p>
  <p>배송 메모 {{ memo || '없음' }}</p>
</template>

<script setup>
import { computed } from 'vue'

// 받을 props와 타입을 선언
const props = defineProps({
  items: { type: Array, required: true },
  memo: String,
})

// 스크립트에서는 props.이름으로 읽는다
const pendingCount = computed(() => props.items.filter((item) => !item.packed).length)
const total = computed(() => props.items.reduce((sum, item) => sum + item.price, 0))
</script>
```
{% endraw %}

선언은 `defineProps(['items', 'memo'])`처럼 문자열 배열로도 되지만, 객체로 쓰면 타입과 필수 여부, 기본값까지 적을 수 있어서 권장된다. 다른 사람이 숫자 자리에 문자열을 넘기면 개발 중에 콘솔 경고로 알려 주고, 선언부만 읽어도 이 컴포넌트가 무엇을 받는지 알 수 있다. 템플릿에서는 `memo`처럼 이름만 쓰고, 스크립트에서는 `props.items`처럼 선언이 돌려준 객체로 읽는다.

이름 표기는 자리마다 다르다. 스크립트에서 선언할 때는 JavaScript 식별자라서 `isGift` 같은 camelCase를 쓰고, 부모 템플릿에서 속성으로 넘길 때는 HTML 속성 관례대로 `is-gift` 같은 kebab-case로 쓴다. Vue가 둘을 같은 이름으로 이어 준다.

### 값 앞에 `:`이 없으면 전부 문자열이다

`items="items"`처럼 `:` 없이 쓰면 따옴표 안의 글자 `"items"`가 그대로 넘어가고, `:items="items"`라고 써야 `App`의 `items` 변수가 연결된다. 앞쪽이 정적 props, 뒤쪽이 동적 props인데, 숫자나 불리언을 넘길 때 이 차이가 함정이 된다.

```html
<!-- 문자열 "false"가 넘어간다. 비어 있지 않은 문자열이라 v-if에서는 참 -->
<PackingItem is-gift="false" />

<!-- 불리언 false가 넘어간다 -->
<PackingItem :is-gift="false" />

<!-- Boolean으로 선언한 props는 값 없이 쓰면 true -->
<PackingItem is-gift />
```

숫자, 불리언, 배열, 객체는 고정된 값이어도 `:`을 붙여 JavaScript 표현식으로 넘긴다.

### `v-for`로 만든 줄마다 props를 하나씩

포장 목록은 상품마다 `PackingItem`을 하나씩 그리고, 반복 중인 `item`을 그대로 props로 넘긴다.

{% raw %}
```html
<!-- PackingItem.vue -->
<template>
  <li>
    {{ item.name }}
    <span v-if="isGift">(선물 포장)</span>
    <button type="button" @click="emit('pack')">포장 완료</button>
  </li>
</template>

<script setup>
defineProps({
  item: { type: Object, required: true },
  isGift: Boolean,
})
const emit = defineEmits(['pack'])
</script>
```
{% endraw %}

`PackingList` 쪽에서는 `<PackingItem v-for="item in pendingItems" :key="item.id" :item="item" />`처럼 줄마다 다른 `item`이 들어간다. 같은 컴포넌트라도 부모가 무엇을 넘기느냐에 따라 내용이 달라진다.

## 3. 받은 props는 자식이 고치지 않는다

지난 편의 `PackingList`는 버튼을 누르면 `item.packed = true`로 직접 상태를 바꿨다. 그때는 상품 목록이 `PackingList` 자기 것이었으니 문제가 없었지만, 이제 목록의 주인은 `App`이다.

props는 부모에서 자식 쪽으로만 흐른다. 부모의 값이 바뀌면 그 값을 받는 자식은 모두 새 값으로 다시 그려지지만, 반대로 자식이 props를 고쳐서 부모 값을 바꾸는 길은 막혀 있다. 자식 안에서 `props.memo = '문 앞'`처럼 재할당하면 Vue가 경고를 띄우고 무시한다.

이렇게 막아 둔 이유는 데이터가 어디서 바뀌었는지 추적하기 위해서다. 자식 여럿이 같은 목록을 저마다 고칠 수 있다면, 화면이 이상해졌을 때 범인이 어느 컴포넌트인지 찾기 어렵다. 값을 바꾸는 곳이 주인 하나로 정해져 있으면 `App`의 `packItem`만 보면 된다.

빈틈도 하나 있다. 객체나 배열 props는 참조가 넘어오기 때문에, `PackingItem` 안에서 `item.packed = true`처럼 안쪽 속성을 바꾸면 Vue가 막지 않고 부모의 원본까지 바뀐다. 동작은 하더라도 위에서 말한 추적이 어려워지니 공식 문서도 피하라고 권한다. 그래서 `PackingItem`은 직접 바꾸는 대신 `emit('pack')`으로 알리기만 한다.

## 4. 바꾸고 싶으면 emit으로 부모에게 알린다

emit은 자식이 "이런 일이 있었다"는 이벤트를 만들어 부모에게 보내는 방법이다. 데이터는 아래로만 흐르는 대신, 이벤트가 위로 올라가서 부모가 직접 자기 데이터를 고치게 한다.

템플릿 안에서는 `$emit('pack')`으로 바로 보낼 수 있고, 스크립트에서 보내려면 `defineEmits()`로 이벤트 이름을 선언하고 돌려받은 `emit` 함수를 쓴다. 이름 뒤에 값을 붙이면 부모 쪽 핸들러가 인자로 받는다.

```html
<!-- PackingList.vue -->
<template>
  <ul>
    <PackingItem
      v-for="item in pendingItems"
      :key="item.id"
      :item="item"
      @pack="emit('packItem', item.id)"
    />
  </ul>
</template>

<script setup>
import { computed } from 'vue'
import PackingItem from '@/components/PackingItem.vue'

const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['packItem']) // 부모에게 보낼 이벤트 선언

const pendingItems = computed(() => props.items.filter((item) => !item.packed))
</script>
```

이벤트 이름도 props처럼 표기가 갈린다. 보내는 쪽은 `emit('packItem')`처럼 camelCase로, 받는 쪽 부모 템플릿에서는 `@pack-item`처럼 kebab-case로 쓴다. `App`의 `packItem(id)`가 `emit('packItem', item.id)`의 `item.id`를 받아 목록을 고치고, 고친 목록은 다시 props를 타고 `OrderSummary`와 `PackingList`에 함께 내려간다.

### 한 단계 더 깊으면 릴레이가 된다

버튼이 있는 `PackingItem`은 `App`의 손자라서, 이벤트가 `App`까지 가려면 가운데 `PackingList`가 한 번 받아서 다시 보내야 한다. 위 코드의 `@pack="emit('packItem', item.id)"`가 그 중계다.

![PackingItem이 pack 이벤트를 보내면 PackingList가 받아 상품 ID를 붙여 packItem으로 다시 올리고, App이 items를 고친다.](/assets/images/ssafy-vue/13-emit-relay.svg){: style="width: 100%; max-width: 700px; height: auto;" }

`PackingList`는 이 이벤트를 쓰지도 않으면서 받고 넘기는 코드만 늘어나고, 컴포넌트가 한 단계 깊어질 때마다 중계 코드도 한 겹씩 늘어난다. 수업에서는 이 문제를 나중에 상태 관리 라이브러리인 Pinia로 푼다고 했다.

## 5. 배송 메모는 `v-model` 한 줄로 잇는다

배송 메모는 입력칸에 쓰는 대로 `App`의 `memo`가 바뀌어야 한다. props로 내려주고 emit으로 올려 받는 일을 매번 쓰는 대신, 컴포넌트에도 `v-model`을 쓸 수 있다.

```html
<!-- DeliveryMemo.vue -->
<template>
  <label for="delivery-memo">배송 메모</label>
  <input id="delivery-memo" v-model="memo">
</template>

<script setup>
// 부모의 v-model과 연결된 ref, 바꾸면 부모의 memo도 바뀐다
const memo = defineModel()
</script>
```

`App`에서 `<DeliveryMemo v-model="memo" />`라고 쓰면, 입력칸의 `v-model`이 `:value`와 `@input`을 합친 것이었듯이 컴포넌트의 `v-model`은 props와 emit을 합친 것이 된다. 부모 쪽은 `:model-value="memo"`와 `@update:model-value="..."`로 펼쳐지고, 자식의 `defineModel()`( Vue 3.4 이상 )은 `modelValue` props 선언과 `update:modelValue` emit 선언을 한 줄로 대신한다. 자식에서 `memo`를 바꾸면 내부적으로 emit이 나가고 부모가 값을 고치는 구조라서, 단방향 흐름은 그대로 지켜진다.

## 소감

데이터는 아래로만 내려보내도록 막아 두었는데, 이벤트 하나를 더하니 위아래가 서로 주고받는 구조가 된다는 게 새롭게 느껴졌다.

## 더 읽어볼 만한 것

- Vue 공식 문서 [Props](https://vuejs.org/guide/components/props.html) · [One-Way Data Flow](https://vuejs.org/guide/components/props.html#one-way-data-flow) · [Boolean Casting](https://vuejs.org/guide/components/props.html#boolean-casting)
- Vue 공식 문서 [Component Events](https://vuejs.org/guide/components/events.html) · [Component v-model](https://vuejs.org/guide/components/v-model.html)
- Pinia 공식 문서 [Introduction](https://pinia.vuejs.org/introduction.html)
