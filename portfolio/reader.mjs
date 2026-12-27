import { stories, scenePath } from './stories.mjs';
import { showcase, bindShowcase } from './showcase.mjs';
import { reveal } from './reveal.mjs';

const pad = n => String(n).padStart(2, '0');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ps = items => items.map(s => `<p>${escape(s)}</p>`).join('');
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>';

// 대표 사례는 첫 화면에서 비교한 이야기부터 읽는다.
const opening = album => (album.feature?.track ?? 1) - 1;

// 읽지 않은 이야기가 남았으면 그 번호를, 다 읽었으면 undefined를 돌려준다.
export const nextUnread = (total, index, seen) =>
  Array.from({ length: total }, (_, k) => (index + 1 + k) % total).find(k => !seen.has(k));

export function readerMarkup(album, number, cover, next) {
  const tracks = stories[album.id];
  const focus = showcase(album.id);
  const first = opening(album);
  const links = tracks.map((t,i)=>`<button data-story="${i}"><span>${pad(i+1)}</span> ${escape(t.name)}</button>`).join('');
  const jacket = `<div class="pr-jacket" aria-hidden="true"><div class="pr-record"></div><div class="pr-cover">${cover}</div></div>`;
  return `<div class="pr-bar">
    <button id="back" data-back>${arrow} 앨범 고르기</button>
    <button class="pr-album-title" data-top><i aria-hidden="true"></i>${escape(album.title)}</button>
    <nav aria-label="이야기 선택">${links}</nav>
  </div>
  <header class="pr-lead">
    <div class="pr-grid">
      <div class="pr-summary">
        <p class="pr-date">NO. ${pad(number)} <span>${album.when}</span></p>
        <h1>${escape(album.title)}</h1>
        <p class="pr-role">${escape(album.role)}</p>
        <div class="pr-intro">${ps(album.intro.split('\n'))}</div>
        ${focus ? '' : `<dl class="pr-highlights">${album.highlights.map(([v,d])=>`<div><dt>${escape(v)}</dt><dd>${escape(d)}</dd></div>`).join('')}</dl>`}
        <button class="pr-start" data-start="${first}">${escape(tracks[first].name)}${tracks.length > 1 ? '부터' : ' 이야기'} 읽기 <span>↓</span></button>
      </div>
      ${focus || jacket}
    </div>
  </header>
  <div class="pr-book"></div>
  <footer class="pr-footer">
    <div class="pr-grid">
      <div class="pr-credits">
        <h2>맡은 일</h2>
        <dl>${album.who.map(([a,...b])=>`<div><dt>${escape(a)}</dt><dd>${b.map(escape).join(' · ')}</dd></div>`).join('')}</dl>
      </div>
      ${tracks.length>1?`<div class="pr-others"><h2>이 앨범의 이야기</h2>${tracks.map((t,i)=>`<button data-story="${i}"><span>${pad(i+1)}</span>${escape(t.title)}${arrow}</button>`).join('')}</div>`:''}
    </div>
    <div class="pr-end"><button data-back>← 앨범 고르기</button><button data-next>다음 앨범 <strong>${escape(next.title)} →</strong></button></div>
  </footer>
  <dialog class="pr-notes" aria-labelledby="notes-title"></dialog>`;
}

export function trackMarkup(id,t,i) {
  return `<section class="pr-track" aria-labelledby="story-title">
    <div class="pr-pin">
      <div class="pr-grid">
        <div class="pr-heading">
          <p><span>${pad(i+1)}</span> ${escape(t.name)}</p>
          <h2 id="story-title" tabindex="-1">${escape(t.title)}</h2>
        </div>
        <figure class="pr-art">
          <div class="pr-scene">
          ${t.alts.map((alt,n)=>`<img class="pr-frame" width="620" height="384" alt="${escape(alt)}" src="${scenePath(id,i,n)}" aria-hidden="${n!==0}">`).join('')}
          </div>
          <div class="pr-controls">
            <button class="pr-dir prev-cut" aria-label="이전 장면">${arrow}</button>
            <div class="pr-timeline" role="group" aria-label="장면 선택">
              <div class="pr-steps">${t.lines.map((_,j)=>`<button aria-label="${j+1}번째 장면" data-cut="${j}"><i></i></button>`).join('')}</div>
              <div class="pr-times"><span>${escape(t.start)}</span><span>${escape(t.end)}</span></div>
            </div>
            <button class="pr-dir next-cut" aria-label="다음 장면">${arrow}</button>
          </div>
        </figure>
        <div class="pr-text">
          <div class="pr-lines">${t.lines.map((s,j)=>`<button data-cut="${j}">${escape(s)}</button>`).join('')}</div>
          ${t.result?`<p class="pr-result">${escape(t.result)}</p>`:''}
          <div class="pr-tools"><button data-notes aria-haspopup="dialog"><b>＋</b> 해설지 펼치기</button>
          <span class="pr-counter" aria-live="polite" aria-atomic="true"></span>
          <button class="pr-onward" data-onward hidden></button></div>
        </div>
      </div>
    </div>
  </section>`;
}

// 스크롤, 문장 버튼, 좌우 키가 하나의 장면 번호를 공유한다.
export function mountReader(root,{album,number,cover,next,onNext,onBack,track,direct}) {
  const tracks=stories[album.id];
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const controller=new AbortController();
  const {signal}=controller;
  root.innerHTML=readerMarkup(album,number,cover,next);
  const $=s=>root.querySelector(s);
  const all=s=>[...root.querySelectorAll(s)];
  const bar=$('.pr-bar'), book=$('.pr-book'), sheet=$('dialog');
  const first=opening(album), seen=new Set();
  let index=0, active=-1, last, pin, scenes, top=0, step=0, raf=0;
  let disposeEffect, sticky=true, swipe=null;
  const resize=new ResizeObserver(layout);
  resize.observe(bar);
  resize.observe($('.pr-lead'));
  function setCut(n) {
    if(n===active) return;
    const forward=active>=0 && n>active;
    active=n;
    disposeEffect?.();
    scenes.forEach((img,j)=>img.setAttribute('aria-hidden',j!==n));
    all('[data-cut]').forEach(el=>{
      const k=Number(el.dataset.cut);
      el.setAttribute('aria-pressed',k===n);
      el.classList.toggle('past',k<n);
    });
    $('.pr-steps').style.setProperty('--progress',100*n/last+'%');
    $('.pr-counter').textContent=`${n+1} / ${last+1}`;
    $('.prev-cut').disabled=n===0;
    $('.next-cut').setAttribute('aria-label',n===last?$('.pr-onward').textContent:'다음 장면');
    $('.pr-onward').hidden=n!==last&&sticky;
    $('.pr-result')?.setAttribute('aria-hidden',n!==last && sticky);
    if(forward&&!calm.matches) disposeEffect=reveal(scenes[n]);
  }
  function sync() {
    raf=0;
    if(!sticky||sheet.open) return;
    const moved=top-pin.parentElement.getBoundingClientRect().top;
    setCut(Math.max(0,Math.min(last,Math.round(moved/step))));
  }
  function requestSync() { if(!raf) raf=requestAnimationFrame(sync); }
  function layout() {
    // 세로 공간이 다시 넓어지면 모든 문장을 펼치기 전의 높이로 판단한다.
    pin.classList.remove('pr-static');
    const free=innerHeight-bar.offsetHeight;
    const h=pin.offsetHeight;
    sticky=h<=free+2 && !matchMedia('(max-height:540px)').matches;
    top=bar.offsetHeight+Math.max(0,Math.floor((free-h)/2));
    step=Math.round(Math.min(335,Math.max(194,free*.39)));
    book.style.setProperty('--pin-top',top+'px');
    book.style.setProperty('--reading-space',Math.max(0,top-bar.offsetHeight)+'px');
    book.style.setProperty('--travel',sticky?step*last+'px':'0px');
    pin.classList.toggle('pr-static',!sticky);
    $('.pr-result')?.setAttribute('aria-hidden',active!==last&&sticky);
    $('.pr-onward').hidden=active!==last&&sticky;
    requestSync();
  }
  const unread=()=>nextUnread(tracks.length,index,seen);
  function onward() {
    const i=unread();
    if(i===undefined) onNext();
    else choose(i);
  }
  function jump(n,smooth=true) {
    if(n<0)return;
    if(n>last)return onward();
    const offset=pin.parentElement.getBoundingClientRect().top-top;
    const distance=offset+(sticky?step*n:0);
    // 고정된 동안에는(글꼴이 늦게 떠 조금 밀린 경우까지) 화면이 그대로라 번호와 스크롤을 바로 옮긴다. 부드럽게 옮기면 연달아 누른 입력이 사라진다.
    const pinned=offset<=40 && -offset<=step*last+1;
    if(!sticky||pinned) setCut(n);
    if(sticky || !smooth)
      window.scrollBy({top:distance,behavior:smooth&&!pinned&&!calm.matches&&Math.abs(distance)<innerHeight*1.4?'smooth':'instant'});
  }

  function select(i,go) {
    if(!tracks[i])i=first;
    if(pin)resize.unobserve(pin);
    index=i;
    seen.add(i);
    const t=tracks[i], rest=unread();
    last=t.lines.length-1;
    active=-1;
    book.innerHTML=trackMarkup(album.id,t,i);
    pin=$('.pr-pin');
    $('.pr-onward').textContent=rest===undefined?`다음 앨범 · ${next.title} →`:`다음 이야기 · ${tracks[rest].name} →`;
    scenes=all('.pr-frame');
    all('[data-story]').forEach(el=>{
      if(+el.dataset.story===i)el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    });
    const tab=$('.pr-bar [aria-current]');
    const nav=tab.parentElement;
    if(tab.offsetLeft<nav.scrollLeft || tab.offsetLeft+tab.offsetWidth>nav.scrollLeft+nav.clientWidth)
      nav.scrollLeft=tab.offsetLeft-(nav.clientWidth-tab.offsetWidth)/2;
    setCut(0);
    layout();
    resize.observe(pin);
    if(go){
      jump(0,false);
      $('#story-title').focus({preventScroll:true});
    }
  }
  function openNotes() {
    const t=tracks[index];
    sheet.innerHTML=`<div class="pr-sheet-top"><b>해설지 · ${escape(t.name)}</b><button aria-label="해설지 닫기" autofocus>닫기 ×</button></div>
      <div class="pr-paper"><h2 id="notes-title">${escape(t.title)}</h2>
        <img src="${scenePath(album.id,index,last)}" alt="${escape(t.alts[last])}">
        ${ps(t.detail)}</div>`;
    sheet.querySelector('button').onclick=()=>sheet.close();
    sheet.showModal();
    sheet.scrollTop=0;
  }
  function choose(i){
    history.replaceState(history.state,'',`#${album.id}/${i+1}`);
    select(i,true);
  }
  function home(){
    history.replaceState(history.state,'','#'+album.id);
    window.scrollTo({top:0,behavior:'instant'});
    root.focus({preventScroll:true});
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(e.target===sheet) {
      const r=sheet.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
    }
    if(!b)return;
    if(b.hasAttribute('data-back'))onBack();
    else if(b.hasAttribute('data-next'))onNext();
    else if(b.hasAttribute('data-top'))home();
    else if(b.hasAttribute('data-start'))choose(+b.dataset.start);
    else if(b.hasAttribute('data-onward'))onward();
    else if(b.hasAttribute('data-notes'))openNotes();
    else if(b.hasAttribute('data-story'))choose(+b.dataset.story);
    else if(b.hasAttribute('data-cut'))jump(+b.dataset.cut);
    else if(b.classList.contains('pr-dir'))jump(active+(b.classList.contains('next-cut')?1:-1));
  },{signal});
  // 홈의 재킷처럼 그림도 옆으로 밀어 넘긴다.
  root.addEventListener('pointerdown',e=>{swipe=e.isPrimary&&e.target.closest('.pr-scene')?e.clientX:null;},{signal});
  root.addEventListener('pointercancel',()=>{swipe=null;},{signal});
  root.addEventListener('pointerup',e=>{
    const moved=swipe===null?0:e.clientX-swipe;
    swipe=null;
    if(Math.abs(moved)>46)jump(active+(moved<0?1:-1));
  },{signal});
  window.addEventListener('keydown',e=>{
    if(sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,.pr-showcase'))return;
    const bounds=pin.getBoundingClientRect();
    if(bounds.top>innerHeight*.65||bounds.bottom<innerHeight*.35)return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      if(e.repeat&&active===last&&e.key==='ArrowRight')return;
      jump(active+(e.key==='ArrowRight'?1:-1));
    }
  },{signal});
  addEventListener('scroll',requestSync,{passive:true,signal});
  addEventListener('resize',layout,{signal});
  calm.addEventListener('change',()=>disposeEffect?.(),{signal});
  select(direct?track-1:first,direct);
  bindShowcase(root,album.id,signal);
  return ()=>{
    controller.abort();
    cancelAnimationFrame(raf);
    resize.disconnect();
    disposeEffect?.();
    if(sheet.open) sheet.close();
    root.replaceChildren();
  };
}
