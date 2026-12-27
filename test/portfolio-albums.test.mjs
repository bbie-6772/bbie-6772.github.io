import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { albums, picks, sections } from '../portfolio/albums.mjs';
import { covers, cover } from '../portfolio/covers.mjs';
import { stories, scenePath } from '../portfolio/stories.mjs';
import { nextUnread, readerMarkup, trackMarkup } from '../portfolio/reader.mjs';
import { showcase } from '../portfolio/showcase.mjs';

const base = new URL('../portfolio/', import.meta.url);
const ids = albums.map(a => a.id);
const paths = [
  'phone', 'emi', 'playplan', 'illust', 'rag', 'orch', 'blog', 'pomapy',
  'minor', 'fox', 'next', 'slime', 'survivor', 'ducktopia', 'mtd', 'tcp'
];

test('책장의 16장과 표지, 대표 사례와 상세 화면을 연결한다', () => {
  assert.deepEqual(ids, paths);
  for (const data of [stories,covers]) assert.deepEqual(Object.keys(data).sort(), [...ids].sort());
  assert.deepEqual(picks.map(([id])=>id), albums.filter(a=>a.feature).map(a=>a.id));
  assert.equal(picks.length,5);
  for (const [i,a] of albums.entries()) {
    assert.ok(a.intro && a.who.length && a.skills.length && sections[a.s],a.id);
    const svg = cover(a);
    for (const [,file] of svg.matchAll(/href="(art\/[^"]+)"/g))
      assert.ok(existsSync(new URL(file,base)),file);
    const page = readerMarkup(a,i+1,svg,albums[(i+1)%albums.length]);
    assert.doesNotMatch(svg+page,/undefined|NaN|javascript:|<script/);
    assert.equal((page.match(/<button data-story=/g)||[]).length,
      stories[a.id].length * (stories[a.id].length > 1 ? 2 : 1));
    if (a.feature) {
      assert.ok(stories[a.id][a.feature.track-1]);
      assert.match(showcase(a.id),/data-version="0"/);
      assert.match(showcase(a.id),/data-version="1"/);
    }
  }
});

test('41개 이야기에서 문장과 삽화를 한 장면씩 넘긴다', () => {
  const expected = [];
  assert.deepEqual(ids.map(id=>stories[id].length),[4,5,2,2,2,1,2,3,2,1,3,3,3,3,2,3]);
  for(const [id,tracks] of Object.entries(stories)) {
    for (const [i,t] of tracks.entries()) {
      const n = t.lines.length;
      assert.equal(n,id==='phone' && [1,3].includes(i) ? 4 : id==='emi' && i===0 ? 2 : 3);
      assert.ok(t.title && t.name && t.start && t.end && t.detail.length);
      if(id==='phone' && i===3) assert.match(t.lines.at(-1),/계약/);
      else assert.ok(t.result);
      assert.equal(t.alts.length,n);
      assert.ok([...t.lines,...t.alts,...t.detail].every(s=>s.trim().length>4));
      const track = trackMarkup(id,t,i);
      assert.doesNotMatch(track,/undefined|NaN/);
      assert.equal([...track.matchAll(/class="pr-frame"/g)].length,n);
      for(let j=0;j<n;j++){
        const path=scenePath(id,i,j);
        assert.ok(track.includes(path));
        expected.push(path.split('/')[1]);
        const png=readFileSync(new URL(path,base));
        assert.equal(png.toString('ascii',1,4),'PNG');
        assert.ok(png.readUInt32BE(16)>=1240 && png.readUInt32BE(20)>=768,path);
      }
    }
  }
  assert.equal(expected.length,124);
  assert.deepEqual(readdirSync(new URL('scenes/',base)).sort(),expected.sort());
});

test('이야기를 다 읽을 때까지 남은 이야기로, 그다음에는 다음 앨범으로 넘어간다', () => {
  // 대표 이야기(3번)부터 읽어도 앞의 이야기를 건너뛰지 않는다.
  const seen = new Set(), order = [];
  for (let i = 2; i !== undefined; i = nextUnread(4, i, seen)) { seen.add(i); order.push(i); }
  assert.deepEqual(order, [2, 3, 0, 1]);
  assert.equal(nextUnread(1, 0, new Set([0])), undefined);
});

test('고객의 사정과 팀의 역할을 유지하고 공개하지 않는 자료를 제외한다', () => {
  assert.match(stories.phone[3].lines[3],/^몇 달 뒤, 시험 기간이 끝나갈 무렵/);
  assert.match(stories.ducktopia[2].result,/팀장/);
  assert.match(stories.ducktopia[2].detail.join(' '),/팀장/);
  assert.doesNotMatch(JSON.stringify([albums,stories]),/첫 직장|세 대|010[- ]?\d{4}|https?:\/\/|@[\w.]+\.\w+|[A-Z]{4}[0-9A-Z]{16}/);
  assert.match(readFileSync(new URL('index.html',base),'utf8'),/name="robots" content="noindex"/);
});
