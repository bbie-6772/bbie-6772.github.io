// 첫 화면에서는 같은 작업의 전후를 비교한다. 모든 값은 해당 사례의 기록에서 가져온다.
const cases = {
  phone: {
    title: '고객 한 분께 맞춤 문자를 쓰는 시간',
    labels: ['직접 작성', '엑셀 양식'],
    notes: ['고객마다 다른 혜택을 정리해 보내려니 한 건에 10분이 걸려, 그동안 다른 분께는 연락을 드리기 어려웠습니다.',
      '요금제와 혜택만 넣으면 문자가 완성되는 양식을 만들었습니다. 한 건에 아낀 8분은 가족결합 할인을 받을 고객을 더 찾는 데 썼습니다.'],
    art: `<div class="sc-clock">
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <circle cx="80" cy="80" r="70" fill="#fffaf0" stroke="currentColor" stroke-width="3"/>
        <circle cx="80" cy="80" r="60" fill="none" stroke="#c8bfba" stroke-width="6" pathLength="120" stroke-dasharray="1 1"/>
        <circle class="sc-arc" cx="80" cy="80" r="48" fill="none" stroke-width="13" pathLength="10" transform="rotate(-90 80 80)"/>
        <path d="M80 1v8m-7-7h14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      </svg>
      <strong data-before="10분" data-after="2분"></strong>
      </div><div class="sc-msg" aria-hidden="true"><div class="sc-fields"><b>요금제</b><b>할인 혜택</b></div>
      <div class="sc-bubble"><i></i><i></i><i></i></div><span data-before="한 줄씩 작성" data-after="안내 문구 완성"></span></div>`
  },
  emi: {
    title: '부품 목록 한 건을 고치는 시간',
    labels: ['하나씩 수정', '한꺼번에 변환'],
    notes: ['부품 번호 체계가 바뀐 뒤로는, 주문할 때마다 예전 목록에 있는 번호를 일일이 확인해 고쳤습니다.',
      '번호가 바뀌는 규칙을 엑셀에 적용해 30~50분 걸리던 수정을 5분 안에 끝냈습니다. 기술팀 두 곳에서도 이 도구를 썼습니다.'],
    art: `<div class="sc-sheet" aria-hidden="true"><b>부품 번호</b>${['● ▲ ■','▲ ■ ○','■ ○ ▲','▲ ● ■'].map((s,i)=>`<div style="--row:${i}"><span>${s}</span><strong>→</strong><span>${s.split(' ').reverse().join(' ')}</span><i>✓</i></div>`).join('')}</div>
         <div class="sc-value"><small>목록 한 건</small><strong data-before="30~50분" data-after="5분 이내"></strong><div class="sc-bar"><i></i></div><small>최대 소요 시간 비교</small></div>`
  },
  playplan: {
    title: '강남역에서 부산까지 갈 수 있을까?',
    labels: ['직선거리로 추정', '도로 경로 반영'],
    notes: ['', ''], // 관람 시간에 따라 trip()이 채운다.
    art: `<div class="sc-trip"><div class="sc-route"><b>강남역</b><i></i><b>부산</b></div>
      <strong data-before="1,235분" data-after="294분"></strong> <span>편도</span>
      <div class="sc-day"><b>가는 길</b><b>행사</b><b>오는 길</b></div>
      <div class="sc-range"><span>출발</span><span>12시간</span></div>
      <label class="sc-stay">관람 시간<input type="range" min="30" max="240" step="30" value="120"><output>2시간</output></label></div>`
  },
  illust: {
    title: '설명 옆에 그림도 띄우려면?',
    labels: ['설명만 보일 때', '원본을 함께 보낼 때'],
    notes: ['AI가 그림을 보고 답해도 제 대화창에는 설명만 왔고, 작은 시험 그림을 보내 봐도 마찬가지였습니다.',
      '서버가 답변에 그림 데이터를 직접 담도록 바꾸자 원본 두 장이 나타나, 어떤 부분을 말하는지 바로 볼 수 있습니다.'],
    art: `<div class="sc-draw"><img src="scenes/illust-2-1.png" alt="설명만 보이고 두 칸이 비어 있는 대화창"><img src="scenes/illust-2-3.png" alt="대화창 안에 함께 표시된 그림 두 장"></div>`
  },
  ducktopia: {
    title: '중계 서버 안에서 걸린 시간',
    labels: ['모두 풀어 보기', '필요한 것만 읽기'],
    notes: ['중계 서버는 정보를 받아 다른 서버로 넘기는 곳인데, 처음에는 그대로 건네도 될 봉투까지 열어 보고 다시 포장했습니다.',
      '팀원과 함께 필요한 정보만 읽도록 고친 뒤 서버 안에서 걸린 시간만 재 보니, 약 19% 줄어 있었습니다.'],
    art: `<div class="sc-server"><div class="sc-pipe" aria-hidden="true">
      <b>받기</b><span data-before="열고 다시 포장" data-after="그대로 전달"></span><b>보내기</b>
      <i><svg viewBox="0 0 42 30"><rect x="1.5" y="1.5" width="39" height="27" rx="4" fill="#ffdb91"/><path d="M3 4l18 13L39 4" fill="none"/></svg></i>
      </div><div class="sc-value"><strong data-before="0.165" data-after="0.134"></strong> 밀리초</div><div class="sc-bar"><i></i></div></div>`
  }
};

export function showcase(id) {
  const c=cases[id];
  if(!c) return '';
  return `<section class="pr-showcase sc-${id}" aria-labelledby="compare-title">
    <h2 id="compare-title">${c.title}</h2>
    <div class="sc-switch" role="group" aria-label="바꾸기 전과 후 비교">
      ${c.labels.map((s,i)=>`<button data-version="${i}">${s}</button>`).join('')}
    </div>
    <div class="sc-visual">${c.art}</div>
    <p class="sc-note" aria-live="polite" aria-atomic="true"></p>
  </section>`;
}
export function bindShowcase(root,id,signal) {
  const c=cases[id];
  if(!c) return;
  const box=root.querySelector('.pr-showcase');
  const controls=[...box.querySelectorAll('[data-version]')];
  const stay=box.querySelector('input');
  function trip() {
    const road=box.dataset.after==='1';
    const visit=Number(stay.value);
    const oneWay=road?294:1235;
    const total=2*oneWay+visit;
    const time=m=>[m>=60?Math.floor(m/60)+'시간':'',m%60?m%60+'분':''].filter(Boolean).join(' ');
    const widths=[oneWay,visit,oneWay];
    // 12시간을 넘기면 막대를 자르지 않고 기준선을 안쪽으로 옮겨, 오는 길이 짧아 보이지 않게 한다.
    const scale=Math.max(720,total);
    box.querySelectorAll('.sc-day b').forEach((part,i)=>{
      part.style.width=100*widths[i]/scale+'%';
      part.style.color=widths[i]/scale<.13?'transparent':'';
    });
    box.querySelector('.sc-trip').style.setProperty('--limit',100*720/scale+'%');
    box.querySelector('output').textContent=time(visit);
    stay.setAttribute('aria-valuetext',time(visit));
    box.querySelector('.sc-note').textContent=
      '행사를 '+time(visit)+' 동안 보면 왕복 이동까지 '+time(total)+'. '+
      (total<=720?'12시간 안에 다녀올 수 있습니다.':'12시간을 '+time(total-720)+' 넘겨 추천에서 빠집니다.');
  }
  if(stay) stay.addEventListener('input',trip,{signal});
  function show(after) {
    box.dataset.after=String(after);
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',i===after));
    box.querySelectorAll('[data-before]').forEach(el=>el.textContent=after?el.dataset.after:el.dataset.before);
    box.querySelectorAll('img').forEach((img,i)=>img.setAttribute('aria-hidden',i!==after));
    box.querySelector('.sc-note').textContent=c.notes[after];
    if(stay)trip();
  }
  controls.forEach((b,i)=>b.addEventListener('click',()=>show(i),{signal}));
  show(1);
}
