// 앨범 재킷(600x600). 재킷 짜임 셋: obi(왼쪽 띠지), frame(여백을 두른 그림), 꽉 찬 그림.
import { albums } from './albums.mjs';

const INK = '#2b2030';
const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
const px = (rows, colors, s) => rows.map((r, y) => [...r].map((c, x) => colors[c] ? `<rect x="${x * s}" y="${y * s}" width="${s + 1}" height="${s + 1}" fill="${colors[c]}"/>` : '').join('')).join('');
const img = (f, x, y, w, h, more = '') => `<image href="art/${f}.webp" x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>`;
const dot = 'style="image-rendering:pixelated"';
const stamp = (x, y, c = '#d8322f') => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}"><circle r="40" stroke-width="5" fill="#fff"/><circle r="28" stroke-width="2"/><text y="30" font-size="9" font-family="Galmuri11" font-weight="700" fill="${c}" stroke="none" text-anchor="middle">BBIE</text><path d="M-17 15c-3-20 6-27 17-27s20 7 17 27c-6 4-28 4-34 0zM-13-7L3-27l9 18" stroke-width="2.500" stroke-linejoin="round"/><path d="M-7 1v3M7 1v3M-3 8q3 3 6 0" stroke-width="2.500" stroke-linecap="round"/></g>`;
const cut = 'filter="url(#cut)"';
const heart = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" ${cut}><path d="M0 12C-18-14-46 4-30 28-22 40-8 46 0 58 8 46 22 40 30 28 46 4 18-14 0 12z" fill="${c}"/></g>`;
const angry = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(8)" fill="none" stroke-linecap="round"><g stroke="#fff" stroke-width="27"><path d="M-14-38q2 24-24 24M14-38q-2 24 24 24M-14 38q2-24-24-24M14 38q-2-24 24-24"/></g><path d="M-14-38q2 24-24 24M14-38q-2 24 24 24M-14 38q2-24-24-24M14 38q-2-24 24-24" stroke="${c}" stroke-width="15"/></g>`;
const L = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

const breaker = (x, y, on) => `<g transform="translate(${x} ${y})" ${on ? L : 'stroke="#39466b" stroke-width="5" stroke-dasharray="12 11" stroke-linecap="round"'} fill="${on ? '#fff8e8' : '#d9eaff'}"><path d="M8 0h84q8 0 8 8v244q0 8-8 8H8q-8 0-8-8V8q0-8 8-8z"/>${on ? `<path d="M0 46h100M0 214h100" /><circle cx="28" cy="23" r="9" fill="#c9d3e2"/><circle cx="72" cy="23" r="9" fill="#c9d3e2"/><circle cx="28" cy="237" r="9" fill="#c9d3e2"/><circle cx="72" cy="237" r="9" fill="#c9d3e2"/><rect x="24" y="72" width="52" height="92" rx="8" fill="#39466b"/><rect x="32" y="80" width="36" height="42" rx="5" fill="#ff7a5c"/><path d="M22 186h56" stroke-width="4"/>` : '<path d="M0 46h100M0 214h100M24 72h52v92H24z"/>'}</g>`;
const GIRL = ['...kkkkkkkk....', '..krrrrrrrrk...', '.krrrrrrrrook..', 'krrrrrrrrrookk.', 'krorrrrrrorrrk.', 'krrrrrrrrrrrrk.', 'krskssskssrrrk.', 'krskyyyksrsrrk.', 'krsyyyyssrsrrk.', 'krsyyyyysrrrrrk', '.kwwppppwwrrrrk', '..kwplllpwkrrrk', '...kplllppkrrk.', '...kplllppkkk..', '...kpppppk.....', '...kpkkkpk.....', '...kk...kk.....'];
const girl = s => px(GIRL, { k: '#3d2b36', r: '#b2503f', o: '#ff9d7c', s: '#ffdcb0', y: '#fff2cf', w: '#fff', p: '#ff6b93', l: '#f6b3ff' }, s);

const BAGEL = "'Bagel Fat One'", RETRO = 'Shrikhand', PIXEL = 'Galmuri11';
const word = (s, x, y, size, { font = BAGEL, fill = '#fff', edge = '', gap = 0, at = 'start', turn = 0 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}, sans-serif" font-weight="${font === PIXEL ? 700 : 400}" fill="${fill}" text-anchor="${at}"${edge ? ` stroke="${edge}" stroke-width="${gap}" stroke-linejoin="round" paint-order="stroke"` : ''}${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}>${s}</text>`;
const bg = c => `<rect width="600" height="600" fill="${c}"/>`;
const serial = a => 'BBIE-' + String(albums.indexOf(a) + 1).padStart(3, '0');
const stereo = (x, y, c) => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="3"><rect width="86" height="24" rx="12"/><text x="43" y="17" font-size="14" font-family="Galmuri11" font-weight="700" fill="${c}" stroke="none" text-anchor="middle">STEREO</text></g>`;
// 띠지: 재킷 왼쪽을 감싸는 종이. 앨범 이름은 세로로 쓴다
const obi = (a, art, paper = '#fffaf0', ink = INK) => `${art}<path d="M88 0h7v600h-7z" fill="#0002"/><rect width="88" height="600" fill="${paper}"/><rect width="88" height="54" fill="${a.c[2]}"/><text x="44" y="35" font-size="20" font-family="Galmuri11" font-weight="700" fill="#fff" text-anchor="middle">LP</text><text x="48" y="76" font-size="${a.title.length > 8 ? 31 : 39}" font-family="${BAGEL}" fill="${ink}" style="writing-mode:vertical-rl">${a.title}</text><g transform="translate(44 520) scale(.8)">${stamp(0, 0)}</g><text x="44" y="584" font-size="13" font-family="Galmuri11" fill="${ink}" text-anchor="middle">${serial(a)}</text>`;
// 여백을 두른 그림: 위에 제목, 아래에 기간과 번호
const frame = (a, art, { paper = '#fffaf0', font = BAGEL, size = 62, ink = INK } = {}) => `${bg(paper)}${word(a.title, 36, 84, size, { font, fill: ink })}<svg x="36" y="112" width="528" height="414" viewBox="36 112 528 414">${art}</svg><g font-family="Galmuri11" font-size="16" fill="${ink}"><text x="36" y="565">${a.when.replaceAll(' ', '')}</text><text x="564" y="565" text-anchor="end">${serial(a)}</text></g>${stereo(257, 547, ink)}`;

export const covers = {
  emi: a => { const b = '#8fc0f5'; return obi(a, `${bg(b)}${word('제조 장비', 118, 122, 98, {fill: '#142e57'})}${word('기술개발', 118, 232, 98, {fill: '#142e57'})}<path d="M88 420h512" stroke="#6ea7e6" stroke-width="16"/>${breaker(110, 290, 1)}${breaker(230, 290, 1)}${breaker(350, 290)}${breaker(470, 290)}`); },

  phone: a => { const b = '#ff9fb4'; return `${bg(b)}<path d="M0 420L600 340V600H0z" fill="#ffe3df"/>${n(24, i => `<path d="M${28 + i % 8 * 78 + (i / 8 | 0) % 2 * 38} ${446 + (i / 8 | 0) * 62}q8-18 16 0t16 0" stroke="#ffc6cb" stroke-width="6" fill="none" stroke-linecap="round"/>`)}
    ${word('휴대폰', 26, 166, 168, {fill: '#72224b'})}${word('영업', 26, 324, 168, {fill: '#72224b'})}
    <g transform="translate(372 182) rotate(9) scale(.85)" ${L}><rect width="226" height="436" rx="34" fill="#39466b"/><rect x="14" y="16" width="198" height="404" rx="22" fill="#fffaf2"/><rect x="78" y="26" width="70" height="16" rx="8" fill="#39466b" stroke="none"/><path d="M34 92h112q14 0 14 14v38q0 14-14 14H60l-20 18v-18h-6q-10 0-10-14v-38q0-14 10-14z" fill="#e4e8f2"/><path d="M44 116h88M44 136h56" stroke="#8b94ab" stroke-width="7"/><path d="M80 206h104q14 0 14 14v66q0 14-14 14h-4v18l-22-18H80q-14 0-14-14v-66q0-14 14-14z" fill="#ff7f98"/><path d="M84 236h92M84 262h60" stroke="#fff" stroke-width="8"/><path d="M24 366h178v32H24z" fill="#eef1f7" stroke="#c3cad9" stroke-width="3"/></g>
    ${heart(300, 410, .9, '#ff5f7f')}${stereo(28, 552, INK)}<text x="130" y="570" font-size="16" font-family="Galmuri11" fill="${INK}">${serial(a)}</text>`; },

  playplan: a => frame(a, `${bg('#ffb877')}<circle cx="430" cy="240" r="92" fill="#fff1c9"/><path d="M0 400C140 300 250 470 640 300V620H0z" fill="#ff8f5c"/><path d="M0 470C150 370 260 540 620 380" stroke="#fff" stroke-width="8" stroke-dasharray="34 24" fill="none"/>
    <g transform="translate(84 226) rotate(4) scale(.96)" ${L}><path d="M26 0h286q34 0 42 34l18 74v58q0 16-16 16H18q-18 0-18-18V26Q0 0 26 0z" fill="#fff8e8"/><path d="M0 112h372v54q0 16-16 16H18q-18 0-18-18z" fill="#4fb6b1"/><path d="M26 28h66v58H26zM108 28h66v58h-66zM190 28h66v58h-66zM274 28h46q12 0 16 12l12 46h-74z" fill="#bfe8f5"/><circle cx="84" cy="182" r="33" fill="#39466b"/><circle cx="84" cy="182" r="13" fill="#fff8e8"/><circle cx="290" cy="182" r="33" fill="#39466b"/><circle cx="290" cy="182" r="13" fill="#fff8e8"/><path d="M340 128h28" stroke="#ffd96a" stroke-width="12"/></g>
    <g transform="translate(508 262)" ${L}><path d="M0 74C-20 40-34 26-34 0a34 34 0 0 1 68 0C34 26 20 40 0 74z" fill="#ff5f4a"/><circle r="13" fill="#fff"/></g>`, { font: RETRO, size: 76, ink: '#e8623c' }),

  illust: a => obi(a, `${bg('#c6b5f3')}${word('일러스트 RAG', 116, 112, 68, { fill: '#47326d' })}
    <g transform="translate(190 166) rotate(-6) scale(1.06)"><path d="M10 12h316v356H10z" fill="#8f78cf" opacity=".5"/><rect width="316" height="356" fill="#fff"/>${img('sketch', 16, 16, 284, 308, 'preserveAspectRatio="xMidYMid slice"')}<rect x="106" y="-20" width="104" height="38" fill="#ffd96a" opacity=".92"/></g>
    <g transform="translate(436 570) rotate(-42)" ${cut}><path d="M0 0l34-17h148v34H34z" fill="#ff5f5a"/><path d="M0 0l34-17v34z" fill="#ffe0b8"/><path d="M0 0l12-6v12z" fill="${INK}"/><path d="M162-17h20v34h-20z" fill="#fff0f0"/></g>
    <path d="M352 290c44-34 118-16 104 34s-118 56-126 6c-4-26 14-40 40-48" fill="none" stroke="#ff4d4d" stroke-width="8" stroke-linecap="round"/>`),

  rag: a => obi(a, `${bg('#5a4596')}${n(40, i => `<circle cx="${(i * 97) % 600}" cy="${(i * 61) % 600}" r="${1.5 + i % 3}" fill="#b9f07a" opacity=".7"/>`)}${word('게임 설계', 118, 116, 98)}${word('RAG', 118, 255, 152, { fill: '#b9f07a' })}
    <g transform="translate(34 24)" ${L}><g transform="rotate(-11 350 420)"><rect x="224" y="260" width="250" height="310" rx="16" fill="#b9a6ee"/></g><g transform="rotate(6 350 420)"><rect x="226" y="250" width="250" height="310" rx="16" fill="#fffaf0"/><path d="M226 298h250"/><path d="M256 508h190M256 532h120" stroke="#cbbfe8" stroke-width="10"/></g></g><g transform="translate(34 24) rotate(6 350 420)">${img('skull', 288, 314, 126, 168, dot)}</g>`, '#b9f07a'),

  orch: a => obi(a, `${bg('#ff9f87')}<g fill="#ffc0ad">${n(5, r => n(7 + r * 3, i => { const k = 7 + r * 3, q = Math.PI * (1.02 + .96 * i / (k - 1)); return `<circle cx="${345 + (150 + r * 62) * Math.cos(q)}" cy="${600 + (150 + r * 62) * Math.sin(q)}" r="17"/>`; }))}</g>
    ${word('Game', 114, 92, 92, { font: RETRO, fill: INK })}${word('Orchestration', 114, 156, 55, { font: RETRO, fill: INK })}
    <g transform="translate(88 142) scale(.78)"><path d="M206 101q52 0 85-57h94v480H265V195q-32 13-59 13Z" fill="#fff" ${L}/>
    <g ${L}><path d="M402 330c36 6 64-24 78-74M274 356c-44 16-76 4-96-32" fill="none" stroke-width="13"/><circle cx="482" cy="250" r="19" fill="#fff"/><circle cx="162" cy="316" r="19" fill="#fff"/><path d="M474 264L556 92" stroke-width="13"/><path d="M474 264L556 92" stroke="#ffd96a" stroke-width="6"/><path d="M336 384l-44-24v48zM336 384l44-24v48z" fill="#ff5f4a"/><circle cx="336" cy="384" r="11" fill="#ff5f4a"/></g>
    <circle cx="312" cy="262" r="10" fill="${INK}"/><circle cx="364" cy="262" r="10" fill="${INK}"/><path d="M326 286q12 14 24 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M286 284h16M374 284h16" stroke="#ff9f87" stroke-width="11" stroke-linecap="round"/></g>`),

  blog: a => frame(a, `${bg('#ffdf85')}<circle cx="300" cy="330" r="190" fill="#ffeeb8"/>
    <g ${L}>${n(3, i => { const w = 330 - (i % 2) * 34 + i * 14, x = 300 - w / 2 + (i % 2 ? 14 : -10); return `<rect x="${x}" y="${418 + i * 36}" width="${w}" height="36" rx="7" fill="${['#ff8f9e', '#4fb6b1', '#fff8e8'][i]}"/><path d="M${x + 34} ${418 + i * 36}v36M${x + 48} ${418 + i * 36}v36" stroke-width="4"/>`; })}</g>
    <svg x="128" y="118" width="340" height="340" viewBox="0 0 64 64"><image href="bbie.png" width="768" height="64" ${dot}/></svg>`, { size: 58 }),

  pomapy: a => obi(a, `${bg('#a9d67c')}<path d="M88 0H600V230L88 310z" fill="#ff9a5c"/><g fill="#94c465"><path d="M130 380h90v22h-90zM440 340h110v22H440zM330 550h140v22H330z"/></g>
    ${word('포마피', 344, 197, 152, { at: 'middle', fill: '#43262f' })}${img('foxie', 392, 340, 204, 206)}${img('cat', 96, 246, 356, 311)}${angry(352, 268, .7, '#ff4d3d')}`),

  minor: a => `${bg('#ffd45e')}<path d="M0 520q120-34 260-10t340-8V600H0z" fill="#6d5140"/><ellipse cx="300" cy="546" rx="230" ry="16" fill="#4c372b"/>${word('Minor', 26, 128, 136, { font: RETRO, fill: '#513322' })}${word('On Air', 89, 246, 136, { font: RETRO, fill: '#513322' })}${img('robot', 72, 238, 446, 308)}
    <g transform="translate(494 270) rotate(14) scale(.8)" ${cut}><path d="M8 34L42 0l46 12 14 44-34 40-48-10z" fill="#ff9a3c"/><path d="M42 0l46 12-30 30zM58 42l44 14-34 40z" fill="#ffc56e"/><path d="M30 44v8M48 48v8" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>${stereo(486, 562, '#fff')}<text x="28" y="580" font-size="16" font-family="Galmuri11" fill="#fff">${serial(a)}</text>`,

  fox: a => frame(a, `<svg x="36" y="112" width="528" height="414" viewBox="0 0 520 408" preserveAspectRatio="none">${img('shrine', 0, 0, 520, 408, dot)}<path d="M260 0v408M0 204h520" stroke="#fffaf0" stroke-width="8"/></svg>`, { size: 51, ink: '#304b72' }),

  next: a => obi(a, `${bg('#f58b3c')}<circle cx="344" cy="350" r="230" fill="#ffb35c"/>${word('다음에', 344, 135, 136, { at: 'middle', fill: '#401e1d' })}
    ${img('trauma', 312, 124, 258, 493, dot)}<path d="M88 552H600V600H88z" fill="#1d1418"/>${img('hero', 142, 311, 132, 264, dot)}`),

  slime: a => `${bg('#ffb3cc')}${n(20, i => `<circle cx="${40 + i % 5 * 130 + (i / 5 | 0) % 2 * 65}" cy="${60 + (i / 5 | 0) * 150}" r="17" fill="#ffc6da"/>`)}${word('Slime', 24, 128, 140, { font: RETRO, fill: '#62244b' })}${word('Ranch', 84, 246, 140, { font: RETRO, fill: '#62244b' })}
    <ellipse cx="270" cy="566" rx="180" ry="14" fill="#ee8fb0"/>${img('slime', 116, 268, 346, 300, dot)}<g ${cut}>${img('slime2', 452, 440, 110, 120, dot)}</g>${stereo(28, 564, INK)}`,

  survivor: a => { const b = '#a8dba0'; let s = ''; for (let i = 20; i < 190; i++) { const r = 27 * Math.sqrt(i), q = i * 2.39996, x = 300 + r * Math.cos(q), y = 410 + r * Math.sin(q); if (y > 262 && x > -30 && x < 630 && y < 640) s += `<rect x="-13" y="-25" width="26" height="50" rx="13" fill="${i % 3 ? '#5bb35a' : '#3f9247'}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 31) % 40 - 20})"/>`; }
    return `${bg(b)}${s}<circle cx="300" cy="420" r="96" fill="${b}"/><path d="M322 400L600 250V550z" fill="#ffe680" opacity=".85"/>${word('2D', 28, 118, 118, { fill: '#2f7a3a' })}${word('SURVIVOR', 28, 224, 103, { edge: b, gap: 14, fill: '#1a492b' })}
    <g transform="translate(0 48)"><g ${L}><rect x="254" y="286" width="92" height="172" rx="46" fill="#fff"/><path d="M300 344v14M326 344v14" stroke-width="9"/><path d="M306 378q8 6 16 0"/></g><path d="M282 372h8M336 372h6" stroke="#ff9fb4" stroke-width="9" stroke-linecap="round"/></g>${stereo(486, 28, '#2f7a3a')}`; },

  ducktopia: a => obi(a, `${bg('#9ed8f0')}<path d="M88 470q130-40 260-14t252-18V600H88z" fill="#a9d67c"/>${word('DUCKTOPIA', 344, 112, 80, { at: 'middle', fill: '#142e57' })}<ellipse cx="350" cy="578" rx="160" ry="12" fill="#86b85c"/>${img('duck', 186, 142, 336, 433, dot)}<g ${cut}>${img('duckling', 112, 478, 104, 97, dot)}</g>`),

  mtd: a => { const P = [[60, 560], [130, 400], [270, 480], [352, 270], [600, 190]].map(p => p.join(' ')).join('L'); return `${bg('#b7a3f2')}<path d="M${P}" fill="none" stroke="#fff" stroke-width="96" stroke-linecap="round" stroke-linejoin="round"/><path d="M${P}" fill="none" stroke="#d9cdfb" stroke-width="7" stroke-dasharray="20 20" stroke-linecap="round"/>
    ${[[60, 560], [130, 400], [270, 480], [352, 270]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#ff7fa8"/>`).join('')}${img('castle', 330, 290, 262, 286)}
    ${word('Multi', 28, 100, 92, {fill: '#372456'})}${word('Tower', 28, 190, 92, {fill: '#372456'})}${word('Defense', 28, 280, 92, { edge: '#b7a3f2', gap: 12, fill: '#372456' })}${stereo(486, 28, '#fff')}`; },

  tcp: a => { const w = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})" ${L}><rect width="164" height="190" rx="14" fill="${c}"/><path d="M0 34h164"/><circle cx="20" cy="18" r="5" fill="${INK}" stroke="none"/><circle cx="38" cy="18" r="5" fill="${INK}" stroke="none"/><g transform="translate(45 60)" stroke="none">${girl(5)}</g></g>`;
    return frame(a, `${bg('#6fcf9f')}<g fill="#5dbf8e">${n(18, i => `<path d="M${50 + i % 6 * 92} ${140 + (i / 6 | 0) * 130}h12v-12h12v12h12v12H${50 + i % 6 * 92}z"/>`)}</g>${w(66, 270, -8, '#ffd96a')}${w(376, 248, 8, '#ff9fb4')}<g transform="translate(174 176)">${girl(18)}</g>`, { size: 60 }); },
};

export const cover = a => `<svg viewBox="0 0 600 600" aria-hidden="true">${covers[a.id](a)}</svg>`;
