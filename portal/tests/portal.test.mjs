import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildSite, defaultContent, validateContent } from '../scripts/build.mjs';
import { publicDestination } from '../src/homepage.mjs';
import { onRequest, servePortal } from '../functions/_middleware.js';
import { richText } from '../src/render.mjs';

const clone = value => structuredClone(value);
// 실제 날짜와 무관하게 검사하도록 기준 시각을 고정합니다.
const BEFORE_WS2 = Date.parse('2026-10-27T12:00:00+09:00');
const WS2_OPENS = Date.parse('2026-11-02T18:00:00+09:00');
const WS2_ENDS = Date.parse('2026-11-02T19:00:00+09:00');

async function build(t, content = defaultContent, now = BEFORE_WS2) {
  const outDir = await mkdtemp(path.join(os.tmpdir(), 'portal-build-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const result = await buildSite({ outDir, content, now });
  const read = route => readFile(path.join(outDir, route, route.endsWith('.html') || route.endsWith('.xml') ? '' : 'index.html'), 'utf8');
  return { ...result, outDir, read };
}

async function exists(file) {
  try { return (await stat(file)).isFile(); } catch { return false; }
}

test('portal pages have English copies under /en/ with a language switch, while lessons stay Korean', async t => {
  const { read, untranslated } = await build(t);
  assert.deepEqual(untranslated, [], 'every Korean piece on the English pages has a translation in content/en.mjs');
  const ko = await read('/');
  const en = await read('/en/');
  assert.match(ko, /<html lang="ko">/);
  assert.match(en, /<html lang="en">/);
  assert.match(en, /<meta property="og:locale" content="en_US">/);
  for (const page of [ko, en]) {
    assert.match(page, /<link rel="alternate" hreflang="ko" href="https:\/\/[^"]+\/">/);
    assert.match(page, /<link rel="alternate" hreflang="en" href="https:\/\/[^"]+\/en\/">/);
  }
  // 같은 페이지의 다른 언어로 가는 전환 버튼
  assert.match(ko, /<a class="lang-switch" href="\/en\/" hreflang="en" lang="en" data-lang-switch>EN<\/a>/);
  assert.match(en, /<a class="lang-switch" href="\/" hreflang="ko" lang="ko" data-lang-switch>한국어<\/a>/);
  assert.match(en, /Build your idea yourself,/);
  assert.match(en, /href="\/en\/roadmap\/"/, 'portal links stay in English');
  const ws1 = await read('/en/workshops/01/');
  assert.match(ws1, /<a class="lang-switch" href="\/workshops\/01\/"/);
  assert.match(ws1, /href="\/learn\/01\/"[^>]*>Practice in Lessons \(Korean\)/, 'lessons open the Korean lesson page');
  assert.doesNotMatch(ws1, /href="\/en\/learn/);
  assert.match(ws1, /Mon, Oct 26, 2026 18:00–19:00/, 'dates are written in English');
  // 학습실은 영어 페이지를 만들지 않고 전환 버튼도 없습니다.
  assert.doesNotMatch(await read('/learn/'), /lang-switch/);
});

// Recap 검사용: 실제 행사 기록이 아니라 테스트에서만 쓰는 값입니다. 사진은 저장소에 이미 있는 그림을 빌려 씁니다.
const PHOTO = '/images/walk/codex/01-chatgpt-home.webp';
const recapFixture = (slug, eventDate, extra = {}) => ({ slug, status: 'published', title: `Event ${slug}`, eventDate, summary: `summary ${slug}`, intro: `intro ${slug}`, photos: [{ src: PHOTO, alt: `photo ${slug}` }], ...extra });

test('Recap sits alone under 활동 기록 in the menu and shows an empty state until a record is published', async t => {
  const empty = clone(defaultContent);
  empty.recaps = [];
  const { read } = await build(t, empty);
  const home = await read('/');
  const nav = home.match(/<aside class="sidebar">[\s\S]*?<\/aside>/)[0];
  const titles = [...nav.matchAll(/<p class="nav-title">([^<]+)<\/p>/g)].map(m => m[1]);
  assert.deepEqual(titles, ['학기 과정', '활동 기록', '안내']);
  const group = nav.match(/<p class="nav-title">활동 기록<\/p>\s*<ul>([\s\S]*?)<\/ul>/)[1];
  assert.equal((group.match(/<li>/g) ?? []).length, 1);
  assert.match(group, /href="\/recap\/"[\s\S]*Recap/);
  const recap = await read('/recap/');
  assert.match(recap, /<h1>Recap<\/h1>/);
  assert.match(recap, /아직 등록된 활동 기록이 없습니다\./);
  assert.match(recap, /href="\/recap\/" aria-current="page"/);
  assert.doesNotMatch(recap, /learn\.js/, 'Recap does not depend on the lesson scripts');
});

test('Recap lists published records newest event first with a stable order, hides drafts and opens a gallery page', async t => {
  const content = clone(defaultContent);
  content.recaps = [
    recapFixture('older', '2026-10-01'),
    recapFixture('b-same-day', '2026-10-26'),
    recapFixture('a-same-day', '2026-10-26', { cover: 1, photos: [{ src: PHOTO, alt: 'first' }, { src: PHOTO, alt: 'second', caption: 'a caption' }] }),
    { slug: 'not-ready', status: 'draft', title: 'Draft only' }
  ];
  const { read, pages, outDir } = await build(t, content);
  const list = await read('/recap/');
  const order = [...list.matchAll(/<a class="recap-card" href="\/recap\/([^/]+)\/">/g)].map(m => m[1]);
  assert.deepEqual(order, ['a-same-day', 'b-same-day', 'older']);
  assert.match(list, /<time class="recap-date" datetime="2026-10-26">2026년 10월 26일 \(월\)<\/time>/);
  assert.doesNotMatch(list, /Draft only/);
  assert.ok(!pages.includes('/recap/not-ready/'));
  assert.ok(!(await exists(path.join(outDir, 'recap/not-ready/index.html'))), 'drafts are not built');
  const detail = await read('/recap/a-same-day/');
  assert.match(detail, /<nav class="crumbs"[^>]*><a href="\/recap\/">Recap<\/a> › Event a-same-day<\/nav>/);
  assert.match(detail, /<h1>Event a-same-day<\/h1>/);
  assert.match(detail, /<p class="lead">intro a-same-day<\/p>/);
  assert.equal((detail.match(/<figure>/g) ?? []).length, 2);
  assert.match(detail, /alt="second"[\s\S]*<figcaption>a caption<\/figcaption>/);
  assert.match(detail, /href="\/recap\/">[\s\S]*Recap 목록<\/a>/);
  assert.match(detail, /href="\/recap\/" aria-current="true"/, 'the menu keeps Recap selected on a record');
  assert.match(await read('/en/recap/a-same-day/'), /All Recaps/);
});

test('a published Recap needs a real date, text and photos that exist with alt text', () => {
  const content = clone(defaultContent);
  content.recaps = [{ slug: 'Bad Slug', status: 'published', title: '', eventDate: '2026-13-40', summary: 's', intro: 'i', photos: [{ src: '/images/recap/none.jpg', alt: '' }], cover: 3 }];
  assert.throws(() => validateContent(content), error => ['slug는', 'eventDate', 'title', 'public/에 없어요', 'alt', 'cover'].every(part => error.message.includes(part)));
  content.recaps = [{ slug: 'half-done', status: 'draft', title: 'later' }];
  assert.doesNotThrow(() => validateContent(content), 'drafts may be incomplete');
});

test('every route, 404, sitemap and one page set per schedule window are built', async t => {
  const { pages, outDir, read, variants } = await build(t);
  const recapPages = defaultContent.recaps.filter(r => r.status === 'published').sort((a, b) => b.eventDate.localeCompare(a.eventDate) || a.slug.localeCompare(b.slug)).map(r => `/recap/${r.slug}/`);
  const portalPages = ['/', '/roadmap/', '/workshops/', '/workshops/01/', '/workshops/02/', '/workshops/03/', '/workshops/04/', '/studio/', '/showcase/', '/recap/', ...recapPages, '/about/'];
  assert.deepEqual(pages, [...portalPages.flatMap(p => [p, `/en${p}`]), '/learn/', '/learn/questions/', '/admin/', '/learn/01/']);
  assert.ok(await exists(path.join(outDir, '404.html')));
  const sitemap = await read('sitemap.xml');
  const privatePages = ['/learn/questions/', '/admin/'];
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), [defaultContent.site.url + '/', defaultContent.site.url + '/en/']);
  for (const page of privatePages) {
    assert.doesNotMatch(sitemap, new RegExp(`${page}</loc>`));
    assert.match(await readFile(path.join(outDir, 'robots.txt'), 'utf8'), new RegExp(`Disallow: ${page}`));
  }
  const dirs = (await readdir(path.join(outDir, '_v'))).filter(name => /^\d+$/.test(name));
  assert.equal(dirs.length, variants);
});

test('internal links resolve, no placeholder links, and share metadata uses the public URL', async t => {
  const { pages, outDir, variants } = await build(t);
  const roots = [outDir, ...Array.from({ length: variants }, (_, i) => path.join(outDir, '_v', String(i)))];
  for (const root of roots) {
    for (const page of pages) {
      const html = await readFile(path.join(root, page, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /href="(#|)"/, `${page} has an empty link`);
      assert.doesNotMatch(html, /href="http:/, `${page} has an insecure link`);
      assert.match(html, new RegExp(`<link rel="canonical" href="${defaultContent.site.url}${page}">`));
      assert.match(html, new RegExp(`<meta property="og:image" content="${defaultContent.site.url}/og\\.png\\?v=2">`));
      for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        const clean = href.split(/[?#]/)[0];
        // 공용 파일(css·js·이미지)은 루트에, 페이지와 예제는 같은 묶음 안에 있어야 합니다.
        const shared = /^\/(styles\.css|main\.js|home\.js|learn\.js|questions\.js|admin\.js|favicon\.svg|og\.png|images\/|downloads\/)/.test(clean);
        const file = path.join(shared ? outDir : root, clean, clean.endsWith('/') ? 'index.html' : '');
        assert.ok(await exists(file), `${path.relative(outDir, root) || '/'}${page} → ${href} does not exist`);
      }
    }
  }
});

test('before Workshop 2 starts, its missions, slides and examples are not published', async t => {
  const { outDir, read } = await build(t, defaultContent, WS2_OPENS - 60_000);
  const page = await read('/workshops/02/');
  assert.match(page, /11\/2 \(월\) 18:00에 열려요/);
  assert.match(page, /준비물/);
  // 시작 전 확인 도움말(template)은 행사 전에도 보여야 하므로 빼고 검사합니다.
  const outsideHelp = page.replace(/<template>[\s\S]*?<\/template>/g, '');
  assert.doesNotMatch(outsideHelp, /class="mission"|copy-block|docs\.google\.com\/presentation|\/examples\//);
  const list = await read('/workshops/');
  const ws2Card = list.match(/<article class="track c-violet[\s\S]*?<\/article>/)[0];
  assert.match(ws2Card, /11\/2 \(월\) 18:00/);
  assert.doesNotMatch(ws2Card, /실습 시작하기|슬라이드<|docs\.google/);
  assert.equal(await exists(path.join(outDir, 'examples/workshop2/complete/index.html')), false);
});

test('at the start time Workshop 2 opens, and after it ends it is marked done', async t => {
  const opened = await build(t, defaultContent, WS2_OPENS);
  const page = await opened.read('/workshops/02/');
  assert.match(page, /class="learn-card" href="\/learn\/02\/"/);
  assert.match(page, /docs\.google\.com\/presentation/);
  assert.match(page, /진행 중/);
  assert.ok(await exists(path.join(opened.outDir, 'examples/workshop2/complete/index.html')));
  const ended = await build(t, defaultContent, WS2_ENDS);
  assert.match((await ended.read('/workshops/')).match(/<article class="track c-violet[\s\S]*?<\/article>/)[0], /진행 완료/);
});

test('both public homepages use the introduction independently of lesson settings', async t => {
  const { outDir } = await build(t);
  const config = JSON.parse(await readFile(path.join(outDir, '_routes.json'), 'utf8'));
  assert.ok(config.exclude.includes('/introduction/*'));
  const ASSETS = {
    async fetch(req) {
      const uri = new URL(req.url);
      assert.ok(['/introduction/', '/introduction/en/'].includes(uri.pathname));
      const content = await readFile(path.join(outDir, uri.pathname, 'index.html'), 'utf8');
      return new Response(req.method === 'HEAD' ? null : content);
    }
  };
  for (const env of [{ ASSETS }, { ASSETS, LEARN_API_ORIGIN: 'https://learn.test', PROXY_SECRET: 'test' }]) {
    for (const [route, lang] of [['/', 'ko'], ['/en/', 'en'], ['/index.html', 'ko'], ['/en/index.html', 'en']]) {
      const request = new Request('https://portal.test' + route + '?source=link');
      const homepage = await (await onRequest({ request, env })).text();
      assert.ok(homepage.includes('<html lang="' + lang + '">'));
      assert.match(homepage, /id="recap"/);
      assert.match(homepage, /src="\/introduction\/globe.js"/);
      for (const [, file] of homepage.matchAll(/(?:src|href)="(\/introduction\/[^"]+)"/g)) {
        assert.ok(await exists(path.join(outDir, file)), file);
      }
      const head = new Request(request, { method: 'HEAD' });
      assert.equal((await onRequest({ request: head, env })).body, null);
    }
  }
});

test('public bookmarks go straight to the redesigned section in the same language', async () => {
  for (const [path, hash] of [
    ['/recap/', 'recap'], ['/recap/ws1-1026/', 'recap/10-26'],
    ['/recap/ax-hackathon-1031', 'recap/10-31'], ['/recap/ws2-1102/index.html', 'recap/11-02'],
    ['/workshops/01/', 'recap/10-26'], ['/learn/02', 'recap/11-02'], ['/about/', 'leads'],
    ['/workshops/03/', 'recap/12-20'], ['/workshops/04/', 'recap/12-20'],
    ['/showcase/', 'recap/12-22'], ['/learn/', 'program'], ['/workshops/', 'program'],
    ['/studio/', 'program'], ['/roadmap/index.html', 'program']
  ]) {
    for (const prefix of ['', '/en']) {
      for (const method of ['GET', 'HEAD']) {
        const origin = 'https://portal.test' + prefix;
        const request = new Request(origin + path + '?source=old', { method });
        const response = await onRequest({ request, env: {} });
        assert.equal(response.status, 302);
        assert.equal(response.headers.get('location'), origin + '/#' + hash);
      }
    }
  }
  for (const path of ['/admin/', '/api/me', '/downloads/workshop2-site.zip', '/workshops/01/event.ics', '/slides/01/page.jpg']) {
    assert.equal(publicDestination(path), null);
  }
});

test('the underlying asset handler serves scheduled materials and hides future pages', async t => {
  const { outDir } = await build(t);
  const env = {
    ASSETS: {
      async fetch(input) {
        const { pathname } = new URL(input.url ?? input);
        const file = path.join(outDir, decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : '');
        return await exists(file) ? new Response(await readFile(file)) : new Response('missing', { status: 404 });
      }
    }
  };
  const get = async (pathname, now) => {
    t.mock.timers.enable({ apis: ['Date'], now });
    try {
      const response = await servePortal({ request: new Request(`https://example.test${pathname}`), env, next: () => new Response('root', { status: 299 }) });
      return { status: response.status, body: await response.text(), location: response.headers.get('Location') };
    } finally {
      t.mock.timers.reset();
    }
  };
  const before = await get('/workshops/02/', WS2_OPENS - 1);
  assert.equal(before.status, 200);
  assert.doesNotMatch(before.body, /class="learn-card"/);
  const after = await get('/workshops/02/', WS2_OPENS);
  assert.match(after.body, /class="learn-card"/);
  assert.equal((await get('/examples/workshop2/complete/', WS2_OPENS - 1)).status, 404);
  assert.equal((await get('/examples/workshop2/complete/', WS2_OPENS)).status, 200);
  assert.equal((await get('/_v/1/workshops/02/', WS2_OPENS - 1)).status, 404);
  const redirect = await get('/workshops/02', WS2_OPENS - 1);
  assert.equal(redirect.status, 308);
  assert.equal(redirect.location, 'https://example.test/workshops/02/');
  const showcaseCutoff = Date.parse('2026-12-16T00:00:00+09:00');
  const formLink = 'href="https://forms.gle/LPk3rHwQh6eaLnBZ6"';
  for (const route of ['/showcase/', '/en/showcase/']) {
    assert.ok((await get(route, showcaseCutoff - 1)).body.includes(formLink));
    assert.ok(!(await get(route, showcaseCutoff)).body.includes(formLink));
  }
  assert.match((await get('/showcase/', showcaseCutoff)).body, /사전 신청이 마감되었습니다/);
});

test('undated items say 준비 중, never 미정', async t => {
  const content = clone(defaultContent);
  for (const w of content.workshops.slice(2)) w.event = { status: 'planning', start: null, end: null };
  const { pages, read } = await build(t, content);
  for (const page of pages) assert.doesNotMatch(await read(page), /미정/, `${page} still says 미정`);
  const home = await read('/workshops/');
  for (const kicker of ['Workshop 03</p>', 'Workshop 04</p>']) {
    const card = home.split(kicker)[1].split('</article>')[0];
    assert.match(card, /badge-planning">준비 중/, `${kicker} should be 준비 중`);
  }
});

test('a past sign-up form is never offered and recruiting ends with the event', async t => {
  const { pages, read } = await build(t, defaultContent, WS2_ENDS);
  for (const page of pages) {
    const html = await read(page);
    assert.doesNotMatch(html, /forms\.gle\/dRtqQzjj7tvUmaQs9/);
    assert.doesNotMatch(html, /모집 중/);
    // The lesson quotes “신청하기” as the button-label editing exercise.
    // An ended event must not expose an actual enrollment action.
    for (const workshop of defaultContent.workshops.filter(w => w.event?.end && Date.parse(w.event.end) <= WS2_ENDS)) {
      if (workshop.recruitment?.url) assert.ok(!html.includes(`href="${workshop.recruitment.url}"`), `${page}: ended event enrollment link`);
    }
  }
  assert.match(await read('/'), /Workshop 2 다시 해보기/);
});

test('an open recruitment with a real link becomes the primary action', async t => {
  const content = clone(defaultContent);
  content.workshops[1].recruitment = { open: true, url: 'https://forms.gle/example-next' };
  const { read } = await build(t, content);
  assert.match(await read('/'), /href="https:\/\/forms\.gle\/example-next"[^>]*>Workshop 2 신청하기/);
  assert.match(await read('/workshops/02/'), /모집 중/);
  assert.doesNotMatch(await read('/workshops/02/'), /docs\.google\.com\/presentation/);
});

test('Workshop 3 points to the rescheduled game battle in Workshop 4 with its date in both languages', async t => {
  const { read, outDir } = await build(t, defaultContent, Date.parse('2026-11-28T12:00:00+09:00'));
  const previous = await read('/workshops/03/');
  assert.match(previous, /<h1>크리스마스 마켓 워크숍<\/h1>/);
  assert.match(previous, /<dd>2026년 11월 27일 \(금\) 18:00<\/dd>/);
  assert.match(previous, /일정 변경[\s\S]*?href="\/workshops\/04\/">Workshop 04 · 대학전쟁/);
  assert.doesNotMatch(previous, /이 회차는 준비하고 있어요/);
  const current = await read('/workshops/04/');
  assert.match(current, /<h1>대학전쟁: AI 게임 빌드 배틀<\/h1>/);
  assert.match(current, /<dd>2026년 12월 20일 \(일\) · 시간 추후 안내<\/dd>/);
  assert.doesNotMatch(current, /class="mission"|copy-block|<video/);
  assert.match(await read('/en/workshops/03/'), /href="\/en\/workshops\/04\/">Workshop 04 · Campus Wars/);
  assert.match(await read('/en/workshops/04/'), /Sun, Dec 20, 2026 · time to be announced/);
  const home = await read('/');
  assert.match(home, /id="next-ws-title"><a href="\/workshops\/04\/">Workshop 04 · 대학전쟁/);
  assert.match(home, /dates=20261220%2F20261221/);
  const ics = await readFile(path.join(outDir, 'workshops/04/event.ics'), 'utf8');
  assert.match(ics, /\r\nDTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221\r\n/);
});

test('workshops link the student slides, never the presenter deck', async t => {
  const { read } = await build(t, defaultContent, WS2_OPENS);
  const presenterDecks = ['1OYbhNdlJFerD-LumLyBXP3SUZKata9K1m_avNXCvUvM', '17PScZeZtImAaSqLmmq5VUY9kSDZb60RTFyzo1U8ReQg', '1rUCvsJvfaKOH13tPIRh-ZlsAGvh3S_zWljE84p_BakQ'];
  for (const page of ['/workshops/01/', '/workshops/02/']) {
    const html = await read(page);
    const rows = html.match(/<li><a class="res-card[\s\S]*?<\/li>/g) ?? [];
    const slides = rows.filter(row => row.includes('docs.google.com/presentation'));
    assert.equal(slides.length, 1, `${page} lists the slides once`);
    assert.match(slides[0], /실습 슬라이드/);
    assert.doesNotMatch(html, /발표 자료/);
    for (const id of presenterDecks) assert.ok(!html.includes(id), `${page} links a presenter deck`);
  }
});

test('open chat and contact buttons appear only when their links are set', async t => {
  const empty = clone(defaultContent);
  empty.site.links.openChat = null;
  empty.site.links.contact = null;
  const without = await build(t, empty);
  assert.doesNotMatch(await without.read('/about/'), /협력 문의하기|오픈채팅/);
  // 협력 문의를 오픈채팅으로 받으면(같은 주소) 문의 버튼 하나만 보입니다.
  const sameLinks = clone(defaultContent);
  sameLinks.site.links.contact = sameLinks.site.links.openChat;
  const same = await (await build(t, sameLinks)).read('/about/');
  assert.match(same, /href="https:\/\/open\.kakao\.com\/o\/pqDgx8Pi"[^>]*>협력 문의하기/);
  assert.doesNotMatch(same, /학생 커뮤니티 오픈채팅/);
  const content = clone(defaultContent);
  content.site.links.openChat = 'https://open.kakao.com/o/example';
  content.site.links.contact = 'mailto:team@example.com';
  const withLinks = await build(t, content);
  const about = await withLinks.read('/about/');
  assert.match(about, /href="mailto:team@example\.com">협력 문의하기/);
  assert.match(about, /open\.kakao\.com\/o\/example/);
});

test('showcase advertises all three ways to participate and keeps the operator examples', async t => {
  const { read } = await build(t, defaultContent, Date.parse('2026-11-28T12:00:00+09:00'));
  const html = await read('/showcase/');
  assert.match(await read('/'), /href="\/showcase\/"[^>]*>\s*<span><strong>Final Showcase/);
  assert.match(html, /12월 15일\(화\)까지/);
  assert.match(html, /신청 마감 후 심사해서 결과를 개별 안내드립니다/);
  assert.match(html, /무대 발표 · 4팀/);
  assert.match(html, /부스 전시 · 4팀/);
  assert.match(html, /선착순 100명/);
  assert.match(html, /OpenAI 공식 Featured Project 배지와 감사 선물/);
  assert.match(html, /19:05–19:40/);
  assert.doesNotMatch(html, /학생 프로젝트|학기 말 개최/, 'no empty student section or extra notes');
  assert.match(html, /<p class="track-kicker">Final Showcase /);
  assert.equal((html.match(/class="tag-operator">운영진 예제/g) ?? []).length, defaultContent.projects.filter(p => p.kind === 'operator').length);
});

test('content validation rejects placeholder or insecure links, missing recruitment links and zoneless times', () => {
  for (const url of ['#', '', 'http://example.com', 'example.com']) {
    const content = clone(defaultContent);
    content.workshops[0].resources[0].url = url;
    assert.throws(() => validateContent(content), /사용할 수 없는 주소/);
  }
  const content = clone(defaultContent);
  content.workshops[1].recruitment = { open: true, url: null };
  assert.throws(() => validateContent(content), /recruitment\.url/);
  const noZone = clone(defaultContent);
  noZone.workshops[1].event = { status: 'scheduled', start: '2026-11-30T18:00:00', end: null, place: null };
  assert.throws(() => validateContent(noZone), /시간대/);
  const presenter = clone(defaultContent);
  presenter.workshops[0].resources.push({ label: '발표 슬라이드', kind: 'slides', audience: 'presenter', url: 'https://docs.google.com/presentation/d/example/edit', checked: '2026-10-27' });
  assert.throws(() => validateContent(presenter), /학생용만/);
  const unlabelled = clone(defaultContent);
  unlabelled.workshops[0].resources.push({ label: '슬라이드', kind: 'guide', audience: 'student', url: 'https://docs.google.com/presentation/d/example/edit', checked: '2026-10-27' });
  assert.throws(() => validateContent(unlabelled), /학생용만/);
  const noSlide = clone(defaultContent);
  delete noSlide.workshops[1].missions[0].slideId;
  assert.throws(() => validateContent(noSlide), /slideId/);
  const badOption = clone(defaultContent);
  badOption.workshops[0].missions.find(m => m.options).options[0].slideId = 'not_in_the_deck';
  assert.throws(() => validateContent(badOption), /slideId가 슬라이드에 없어요/);
  const badTask = clone(defaultContent);
  badTask.workshops[0].missions[0].taskSlides = ['ws1_task_missing'];
  assert.throws(() => validateContent(badTask), /taskSlides의 "ws1_task_missing"/);
  const noImages = clone(defaultContent);
  noImages.decks = {};
  assert.throws(() => validateContent(noImages), /slides-snapshot\.mjs/);
  const published = clone(defaultContent);
  published.workshops[1].resources.find(r => r.kind === 'slides').url = 'https://docs.google.com/presentation/d/e/2PACX-abc/pub';
  assert.throws(() => validateContent(published), /presentation\/d\/<ID>/);
  const badOpen = clone(defaultContent);
  badOpen.workshops[1].materialsOpenAt = '2026-11-02 18:00';
  assert.throws(() => validateContent(badOpen), /materialsOpenAt/);
});

test('a ready video loads only on play, never autoplays, and replaces the screenshot', async t => {
  const without = await build(t, defaultContent, WS2_OPENS);
  assert.doesNotMatch(await without.read('/workshops/02/'), /<video/);
  const content = clone(defaultContent);
  content.workshops[1].video = { ready: true, src: '/videos/ws2.mp4', poster: '/images/examples/ws2-complete.png', description: '즐겨찾기를 눌러보는 장면' };
  const html = await (await build(t, content, WS2_OPENS)).read('/workshops/02/');
  assert.match(html, /<video controls playsinline preload="none"/);
  assert.doesNotMatch(html, /autoplay/);
  assert.match(html, /즐겨찾기를 눌러보는 장면/);
});

test('an open workshop page gathers info and materials and sends practice to the lesson page', async t => {
  const { read } = await build(t);
  const html = await read('/workshops/01/');
  // 실습 단계는 수업 듣기에만 있고, 회차 페이지에는 큰 카드와 단계 제목만 있습니다.
  assert.doesNotMatch(html, /class="mission" id="mission-/);
  assert.doesNotMatch(html, /data-hints/);
  assert.match(html, /<a class="btn btn-fill" href="\/learn\/01\/">수업 듣기에서 실습하기/);
  // 순서: 기본 정보(? 도움말 포함) → 준비물·시작 전 확인 → 실습 순서(파일 받기 → 단계별 실습 → 완료 목표) → 참고 자료
  const order = ['<header class="detail-head', 'class="help-pop" id="help"', 'id="prepare"', 'id="materials"', 'id="references"'].map(mark => html.indexOf(mark));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1])), `sections out of order: ${order}`);
  const materials = html.match(/<section class="block reveal" id="materials">[\s\S]*?<\/section>/)[0];
  const steps = [...materials.matchAll(/<li class="flow-step"><span class="flow-no" aria-hidden="true">(\d)<\/span><div class="flow-body"><h3>([^<]+)<\/h3>/g)].map(m => `${m[1]} ${m[2]}`);
  assert.deepEqual(steps, ['1 파일 받기', '2 단계별 실습', '3 완료 목표']);
  assert.match(materials, /기초 틀 받기[\s\S]*시작 안내/, 'start files sit in step 1');
  assert.match(materials, /<a class="learn-card" href="\/learn\/01\/">[\s\S]*01 기초 틀 받고 화면 열기[\s\S]*04 내 서비스에 필요한 기능 하나 연결하기/);
  const references = html.match(/<section class="block reveal" id="references">[\s\S]*?<\/section>/)[0];
  for (const label of ['기능별 안내', '운영진 예제', '실습 슬라이드']) assert.match(references, new RegExp(label));
  assert.doesNotMatch(references, /기초 틀 받기/);
  // 내 아이디어로 넓히기는 수업 듣기의 완료 화면으로 옮겼고, 수업 화면에서 자료 모음으로 돌아올 수 있어요.
  const lesson = await read('/learn/01/');
  assert.match(lesson, /<div class="finish-apply">/);
  assert.match(lesson, /href="\/workshops\/01\/#materials">예제·자료 모음/);
});

test('copy buttons start hidden so they only appear when the script can run', async t => {
  const { read } = await build(t);
  const html = await read('/learn/01/');
  const buttons = html.match(/<button[^>]*copy-button[^>]*>/g) ?? [];
  assert.ok(buttons.length >= 4);
  for (const button of buttons) assert.match(button, /\shidden>/);
});

test('mission text turns [글](주소) into links, but copy blocks stay plain', async t => {
  const content = clone(defaultContent);
  const m = content.workshops[0].missions[0];
  m.todo = '먼저 [저장소](https://github.com/example/repo)를 열고 [수업 목록](/learn/)도 봐요. <b>굵게</b>';
  m.expected = '[결과 예시](https://github.com/example/result)처럼 보여요.';
  m.verify = ['[확인 화면](/workshops/01/) 열기'];
  m.stuck = ['[문제 해결](https://github.com/example/help) 보기'];
  m.prompt = '[요청](https://github.com/example/prompt) 그대로';
  const html = await (await build(t, content)).read('/learn/01/');
  const body = html.match(/id="step-open-starter"[\s\S]*?<\/section>/)[0];
  assert.match(body, /<a href="https:\/\/github\.com\/example\/repo" target="_blank" rel="noopener">저장소<span class="ext" aria-hidden="true">↗<\/span><span class="sr-only"> \(새 창\)<\/span><\/a>를 열고/);
  assert.match(body, /<a href="\/learn\/">수업 목록<\/a>/);
  assert.match(body, /&lt;b&gt;굵게&lt;\/b&gt;/);
  for (const url of ['example/result', 'example/help']) assert.match(body, new RegExp(`<a href="https://github\\.com/${url}" target="_blank"`));
  assert.match(body, /<li><a href="\/workshops\/01\/">확인 화면<\/a> 열기<\/li>/);
  assert.match(body, /<code>\[요청\]\(https:\/\/github\.com\/example\/prompt\) 그대로<\/code>/);
  // 쓸 수 없는 주소나 다른 모양은 글자 그대로 둡니다.
  assert.equal(String(richText('[a](http://x.test) [b](javascript:alert(1)) <i>')), '[a](http://x.test) [b](javascript:alert(1)) &lt;i&gt;');
  assert.equal(String(richText('[a](/x) "q"')), '<a href="/x">a</a> &quot;q&quot;');
});

test('hints render one details per hint before the result box, with the last of three as a walkthrough', async t => {
  const content = clone(defaultContent);
  const m = content.workshops[0].missions[1];
  m.hints = ['첫 힌트: [안내](https://github.com/example/hint) 보기', '둘째 힌트\n둘째 줄', '처음부터 차례로 따라 해요.'];
  const option = content.workshops[0].missions.find(x => x.options).options[0];
  option.hints = ['선택지 힌트'];
  delete m.hintSlides; // 힌트 본문만 확인합니다. '관련 실습 페이지 보기'는 practice.test.mjs에서 확인해요.
  delete option.hintSlides;
  const { read } = await build(t, content);
  for (const page of ['/learn/01/']) {
    const html = await read(page);
    const step = html.split(`id="step-${m.id}"`)[1].split('class="result"')[0];
    assert.match(step, /<div class="hints" data-hints>/);
    assert.match(step, /<details class="hint" data-hint="1"><summary>힌트 1 <span class="hint-verb">보기<\/span><\/summary><div class="hint-text">첫 힌트: <a href="https:\/\/github\.com\/example\/hint" target="_blank" rel="noopener">안내/);
    assert.match(step, /<details class="hint" data-hint="2"><summary>힌트 2 <span class="hint-verb">보기<\/span><\/summary><div class="hint-text">둘째 힌트\n둘째 줄<\/div>/);
    assert.match(step, /<details class="hint" data-hint="3"><summary>힌트 3 · 자세한 따라하기<\/summary>/);
    assert.doesNotMatch(step, /data-hint="\d"[^>]*hidden/);
    assert.match(html, /<details class="option"[\s\S]*?<details class="hint" data-hint="1"><summary>힌트 1 <span class="hint-verb">보기<\/span><\/summary><div class="hint-text">선택지 힌트<\/div>/);
  }
  // 힌트도 화면 따라 하기도 없는 미션에는 힌트 상자가 없습니다.
  const plain = clone(defaultContent);
  for (const w of plain.workshops) for (const x of w.missions) for (const item of [x, ...(x.options ?? [])]) { delete item.hints; delete item.walkthrough; delete item.hintSlides; }
  assert.doesNotMatch(await (await build(t, plain)).read('/learn/01/'), /data-hints/);
});

test('content validation rejects unusable inline links and malformed hints', () => {
  const at = (edit, pattern) => {
    const content = clone(defaultContent);
    edit(content.workshops[0].missions[0], content.workshops[0].missions.find(m => m.options).options[0]);
    assert.throws(() => validateContent(content), pattern);
  };
  at(m => { m.todo = '[저장소](http://github.com/x)'; }, /Workshop 1 open-starter\.todo: 글 속 링크 주소 "http:\/\/github\.com\/x"/);
  at(m => { m.expected = '[빈 주소]()'; }, /open-starter\.expected: 글 속 링크/);
  at(m => { m.verify = ['[빈칸](https://a b)']; }, /open-starter\.verify: 글 속 링크/);
  at(m => { m.stuck = ['[상대](docs/x)']; }, /open-starter\.stuck: 글 속 링크/);
  at((m, o) => { o.needs = '[키](#)'; }, /options\[0\]\.needs: 글 속 링크/);
  at(m => { m.hints = ['[x](ftp://x)']; }, /open-starter\.hints: 글 속 링크/);
  at(m => { m.hints = ['1', '2', '3', '4']; }, /open-starter\.hints: 힌트는 1~3개/);
  at(m => { m.hints = []; }, /hints: 힌트는 1~3개/);
  at(m => { m.hints = ['  ']; }, /hints: 힌트는 1~3개/);
  at(m => { m.hints = ['가'.repeat(801)]; }, /hints: 힌트는 1~3개/);
  at(m => { m.hints = '힌트'; }, /hints: 힌트는 1~3개/);
  at((m, o) => { o.hints = ['a', 'b', 'c', 'd']; }, /options\[0\]\.hints: 힌트는 1~3개/);
  const ok = clone(defaultContent);
  ok.workshops[0].missions[0].hints = ['[안내](https://github.com/x)', '두 번째', '가'.repeat(800)];
  ok.workshops[0].missions[0].todo = '[목록](/learn/) [메일](mailto:a@b.co)';
  assert.doesNotThrow(() => validateContent(ok));
});

test('studio reads like a workshop page: next topic, schedule, place, audience, then what to bring', async t => {
  const before = await build(t);
  const page = await before.read('/studio/');
  const head = page.match(/<header class="detail-head c-navy">[\s\S]*?<\/header>/)[0];
  assert.match(head, /<h1>VS Code 세팅 · GitHub·Cloudflare 실습 Q&amp;A<\/h1>/);
  assert.match(head, /<dt>일정<\/dt><dd>2026년 11월 2일 \(월\) 19:00–20:00<\/dd>/);
  assert.match(head, /<dt>장소<\/dt><dd>추후 안내<\/dd>/);
  assert.doesNotMatch(head, /<dt>대상<\/dt>/);
  assert.match(head, />오픈채팅방</);
  assert.doesNotMatch(page, /필수 참여|꼭 참여|처음이라면 추천|못 와도|주마다 달라질|class="sessions"/);
  assert.match(page, /<h2>가져올 것<\/h2>[\s\S]*?<h2>질문 정리 틀<\/h2>/);
  const homeStrip = (await before.read('/')).match(/<a class="strip[\s\S]*?<\/a>/)[0];
  // 시간 : 내용1 · 내용2
  assert.match(homeStrip, /<\/strong> <span class="kv-key">11\/2 \(월\) 19:00<\/span><span class="kv-sep" aria-hidden="true">:<\/span> VS Code 세팅 · GitHub·Cloudflare/);
  // 세션 슬라이드: 세션이 끝나도 가장 최근 슬라이드를 계속 열 수 있어요.
  const deck = 'https://docs.google.com/presentation/d/1TwJDjzG1Oo24YirHCgSs3BGoOPhncrmkVkVTDjmOpCQ/edit?usp=sharing';
  assert.ok(head.includes(`href="${deck}"`) && head.includes('세션 슬라이드'));
  // 다음 회차로 넘어가면 그 회차의 주제와 참가 신청이 나오고, 지난 회차 슬라이드는 내려갑니다.
  const after = await build(t, defaultContent, Date.parse('2026-11-02T20:00:00+09:00'));
  const third = (await after.read('/studio/')).match(/<header class="detail-head c-navy">[\s\S]*?<\/header>/)[0];
  assert.match(third, /<h1>AI 시대의 Identity<\/h1>/);
  assert.match(third, /<dt>일정<\/dt><dd>2026년 11월 9일 \(월\) 19:00–20:00<\/dd>/);
  assert.match(third, /href="https:\/\/luma\.com\/yj2yy948"[^>]*>참가 신청/);
  assert.ok(!third.includes(deck));
  // 연사 특강은 작업 시간이 아니라서 가져올 것·질문 틀이 없어요.
  assert.doesNotMatch(await after.read('/studio/'), /가져올 것|질문 정리 틀/);
  // 다음 워크숍보다 먼저 열리는 Studio Session은 홈에서 크게 보여주고, 주 버튼이 Luma 신청이 됩니다.
  const home = await after.read('/');
  const next = home.match(/<section class="next-ws[\s\S]*?<\/section>/)[0];
  assert.match(next, /다음 일정 · Studio Session[\s\S]*?AI 시대의 Identity/);
  assert.match(next, /<td data-date="2026-11-09" class="is-event">/);
  assert.match(next, /href="https:\/\/luma\.com\/yj2yy948"[^>]*>참가 신청/);
  assert.match(home, /class="hero[\s\S]*?href="https:\/\/luma\.com\/yj2yy948"[^>]*>Studio Session 신청하기/);
  assert.doesNotMatch(home, /<a class="strip/);
  const last = await build(t, defaultContent, Date.parse('2026-11-09T20:00:00+09:00'));
  const done = await last.read('/studio/');
  assert.match(done, /badge-scheduled">매주 월요일/);
  assert.match(done, /<h1>함께 만드는 시간<\/h1>/);
  assert.ok(done.includes(`href="${deck}"`));
  const bad = clone(defaultContent);
  bad.studio.sessions[1].slides = 'https://example.com/slides';
  assert.throws(() => validateContent(bad), /slides/);
});

test('Workshop 2 sign-up links to Luma until the event starts', async t => {
  const before = await build(t);
  const home = await before.read('/');
  assert.match(home, /href="https:\/\/luma\.com\/54mgt7n8"[^>]*>Workshop 2 신청하기/);
  assert.match(await before.read('/workshops/02/'), /href="https:\/\/luma\.com\/54mgt7n8"[^>]*>신청하기/);
  const during = await build(t, defaultContent, WS2_OPENS);
  assert.doesNotMatch(await during.read('/workshops/02/'), /luma\.com/);
  assert.match(await during.read('/'), /Workshop 2 실습 시작하기/);
  const ended = await build(t, defaultContent, WS2_ENDS);
  for (const page of ['/', '/workshops/02/']) assert.doesNotMatch(await ended.read(page), /luma\.com/);
});

test('start checks come with a step-by-step help that needs the script to open', async t => {
  const { read } = await build(t);
  const page = await read('/workshops/02/');
  assert.match(page, /data-check-guide/);
  assert.match(page, /<button type="button" class="help-start" hidden>/);
  const template = page.match(/<template>([\s\S]*?)<\/template>/)[1];
  assert.equal((template.match(/class="help-step"/g) ?? []).length, defaultContent.workshops[1].checks.length);
  assert.match(template, /계정 두 개/);
  assert.match(template, /downloads\/workshop2-site\.zip/);
  const bad = structuredClone(defaultContent);
  bad.workshops[1].checkHelp.pop();
  assert.throws(() => validateContent(bad), /checkHelp/);
});

async function withFetch(fake, run) {
  const original = globalThis.fetch;
  globalThis.fetch = fake;
  try { return await run(); } finally { globalThis.fetch = original; }
}
const learnEnv = { LEARN_API_ORIGIN: 'https://learn.example', PROXY_SECRET: 'q'.repeat(40), ASSETS: { fetch: () => { throw new Error('assets must not be used for /api'); } } };
const noNext = () => { throw new Error('/api must not fall through to pages'); };

test('/api requests go to the learn server with the proxy secret, cookies and redirects intact', async () => {
  const seen = [];
  const response = await withFetch(async (input, init) => {
    seen.push({ url: String(input), init });
    const headers = new Headers({ Location: 'https://accounts.google.com/o/oauth2/v2/auth?x=1' });
    headers.append('Set-Cookie', '__Host-learn_oauth=abc; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600');
    return new Response(null, { status: 302, headers });
  }, () => onRequest({
    request: new Request('https://portal.test/api/auth/google?next=%2Flearn%2F', { headers: { 'x-proxy-secret': 'forged', cookie: 'a=b' } }),
    env: learnEnv, next: noNext
  }));
  assert.equal(seen[0].url, 'https://learn.example/api/auth/google?next=%2Flearn%2F');
  assert.equal(seen[0].init.headers.get('x-proxy-secret'), learnEnv.PROXY_SECRET);
  assert.equal(seen[0].init.headers.get('cookie'), 'a=b');
  assert.equal(seen[0].init.redirect, 'manual');
  assert.equal(response.status, 302);
  assert.match(response.headers.get('location'), /^https:\/\/accounts\.google\.com\//);
  assert.match(response.headers.get('set-cookie'), /__Host-learn_oauth=abc/);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('/api write requests keep their method, origin and body', async () => {
  const seen = [];
  await withFetch(async (input, init) => { seen.push(init); return new Response('{}', { status: 200 }); }, () => onRequest({
    request: new Request('https://portal.test/api/session', { method: 'DELETE', headers: { origin: 'https://portal.test' } }),
    env: learnEnv, next: noNext
  }));
  await withFetch(async (input, init) => { seen.push(init); return new Response('{}', { status: 200 }); }, () => onRequest({
    request: new Request('https://portal.test/api/x', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"a":1}' }),
    env: learnEnv, next: noNext
  }));
  assert.equal(seen[0].method, 'DELETE');
  assert.equal(seen[0].headers.get('origin'), 'https://portal.test');
  assert.equal(seen[1].method, 'POST');
  assert.equal(new TextDecoder().decode(seen[1].body), '{"a":1}');
});

test('/api answers 503 when the learn server is not configured and 502 when it cannot be reached', async () => {
  const unconfigured = await onRequest({ request: new Request('https://portal.test/api/me'), env: { ASSETS: learnEnv.ASSETS }, next: noNext });
  assert.equal(unconfigured.status, 503);
  assert.equal((await unconfigured.json()).error, 'LEARN_NOT_CONFIGURED');
  const down = await withFetch(async () => { throw new Error('connect failed'); }, () => onRequest({ request: new Request('https://portal.test/api/me'), env: learnEnv, next: noNext }));
  assert.equal(down.status, 502);
  assert.equal((await down.json()).error, 'LEARN_UNAVAILABLE');
});

test('the learn page loads its script, explains the SNU login and is in the menu', async t => {
  const { read, outDir } = await build(t);
  const html = await read('/learn/');
  assert.match(html, /<script src="\/learn\.js\?v=[0-9a-f]{10}" defer><\/script>/);
  assert.match(html, /data-learn/);
  assert.match(html, /@snu\.ac\.kr/);
  assert.ok(await exists(path.join(outDir, 'learn.js')));
  assert.doesNotMatch(await read('/'), /learn\.js/);
  assert.match(await read('/'), /href="\/learn\/"[^>]*>[\s\S]*?수업 듣기/);
  const routes = JSON.parse(await readFile(path.join(outDir, '_routes.json'), 'utf8'));
  assert.ok(routes.exclude.includes('/learn.js'));
});

test('each open workshop gets a lesson page with the student slides and every step', async t => {
  const { read } = await build(t, defaultContent, WS2_OPENS);
  const html = await read('/learn/02/');
  const ws2 = defaultContent.workshops[1];
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /<img data-deck-img src="\/slides\/1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE\/ws2_task_20261029_deploy_1\.webp"/);
  // 각 과제에 명시한 실습 페이지만 연결합니다.
  for (const m of ws2.missions) assert.match(html, new RegExp(`data-step="${m.id}" data-task-slides="${m.taskSlides?.join(' ') ?? m.slideId}"`));
  assert.equal((html.match(/class="lesson-step"/g) ?? []).length, ws2.missions.length);
  assert.match(html, /data-learn-content data-lesson="2" hidden/);
  assert.match(html, /<script src="\/learn\.js\?v=/);
  assert.match(await read('/learn/'), /href="\/learn\/02\/#step-/);
  const ws1 = await read('/learn/01/');
  assert.match(ws1, /<details class="option" data-task-slides="ws1_task_20261029_login_1 ws1_task_20261029_login_2 ws1_task_20261029_login_3">/);
});

test('a lesson page does not exist before its workshop opens', async t => {
  const { outDir, read } = await build(t, defaultContent, WS2_OPENS - 60_000);
  assert.equal(await exists(path.join(outDir, 'learn/02/index.html')), false);
  assert.ok(await exists(path.join(outDir, 'learn/01/index.html')));
  assert.match(await read('/learn/'), /11\/2 \(월\) 18:00에 열려요/);
});

test('question and operator pages load their scripts in order and the lesson has ask buttons', async t => {
  const { read, outDir } = await build(t);
  const scripts = html => [...html.matchAll(/<script src="\/([a-z.]+)\?v=[0-9a-f]{10}" defer>/g)].map(m => m[1]);
  assert.deepEqual(scripts(await read('/learn/')), ['main.js', 'learn.js', 'questions.js']);
  assert.deepEqual(scripts(await read('/learn/01/')), ['main.js', 'learn.js', 'questions.js']);
  assert.deepEqual(scripts(await read('/learn/questions/')), ['main.js', 'learn.js', 'questions.js']);
  const admin = await read('/admin/');
  assert.deepEqual(scripts(admin), ['main.js', 'learn.js', 'questions.js', 'admin.js']);
  assert.match(admin, /data-admin/);
  assert.match(await read('/learn/questions/'), /data-questions/);
  const raw = /data-steps=(["'])(.*?)\1/.exec(admin)[2];
  const json = raw.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const steps = JSON.parse(json);
  assert.deepEqual(steps[0].steps.map(s => s.id), ['open-starter', 'run-local', 'first-change', 'connect-feature']);
  assert.equal(steps[0].number, 1);
  const lesson = await read('/learn/01/');
  assert.equal((lesson.match(/data-ask-open/g) ?? []).length, defaultContent.workshops[0].missions.length);
  // 내 질문 링크와 답변 수 칸은 학습실 상단 바에 있습니다.
  for (const page of ['/learn/', '/learn/01/', '/learn/questions/', '/admin/']) assert.match(await read(page), /<a href="\/learn\/questions\/"[^>]*>내 질문 <span data-answer-count><\/span><\/a>/);
  assert.doesNotMatch(await read('/'), /href="\/admin\//);
  for (const name of ['questions.js', 'admin.js']) assert.ok(await exists(path.join(outDir, name)));
  const routes = JSON.parse(await readFile(path.join(outDir, '_routes.json'), 'utf8'));
  assert.ok(routes.exclude.includes('/questions.js') && routes.exclude.includes('/admin.js'));
});

test('the question list page carries the step names', async t => {
  const { read } = await build(t);
  const raw = /data-steps=(["'])(.*?)\1/.exec(await read('/learn/questions/'))[2];
  const steps = JSON.parse(raw.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  assert.deepEqual(steps[0].steps.map(s => s.id), ['open-starter', 'run-local', 'first-change', 'connect-feature']);
});

test('lesson ask buttons point at their ask boxes', async t => {
  const { read } = await build(t);
  const lesson = await read('/learn/01/');
  const buttons = [...lesson.matchAll(/<button[^>]*data-ask-open[^>]*>/g)].map(m => m[0]);
  assert.equal(buttons.length, defaultContent.workshops[0].missions.length);
  for (const tag of buttons) {
    assert.match(tag, /aria-expanded="false"/);
    const target = /aria-controls="([^"]+)"/.exec(tag)[1];
    assert.match(lesson, new RegExp(`<div class="ask" data-ask id="${target}" hidden>`));
  }
});

test('learn pages use the study layout without the portal menu, other pages keep it', async t => {
  const { read } = await build(t);
  for (const page of ['/learn/', '/learn/01/', '/learn/questions/', '/admin/']) {
    const html = await read(page);
    assert.match(html, /<body class="study">/, `${page} uses the study layout`);
    assert.doesNotMatch(html, /class="sidebar"|class="topbar"|class="mobile-menu"|class="site-footer"/, `${page} has no portal menu`);
    const bar = html.match(/<header class="study-bar">[\s\S]*?<\/header>/)[0];
    for (const href of ['/', '/learn/', '/learn/questions/']) assert.match(bar, new RegExp(`href="${href}"`), `${page} top bar links ${href}`);
    assert.match(bar, /data-learn-user/);
    // 로그인 카드 안의 확인 칸은 그대로, 화면 내용은 로그인 전까지 숨김
    assert.match(html, /<section class="study-login" data-learn-login>[\s\S]*?data-learn-gate/);
    assert.match(html, /data-learn-content[^>]*hidden/);
  }
  assert.match(await read('/learn/'), /<nav class="study-nav"[^>]*><a href="\/learn\/" aria-current="page">수업<\/a>/);
  assert.match(await read('/learn/questions/'), /<a href="\/learn\/questions\/" aria-current="page">/);
  for (const page of ['/', '/workshops/01/', '/about/']) {
    const html = await read(page);
    assert.match(html, /<aside class="sidebar">/);
    assert.doesNotMatch(html, /class="study/);
  }
});

test('the course map shows one island at a time with a stage bar, a mission panel and next/review branches', async t => {
  const { read, outDir } = await build(t, defaultContent, WS2_OPENS);
  const html = await read('/learn/');
  const [ws1, ws2] = defaultContent.workshops;
  assert.match(html, /<h1 class="quest-title">수업 지도<\/h1>/);
  assert.match(html, new RegExp(`수업 완료 <strong data-clear-count>0 / ${defaultContent.workshops.length}</strong>`));
  // 스테이지 줄: 회차마다 한 칸 + FINAL. 열리지 않은 회차는 잠김 표시
  const tabs = [...html.matchAll(/<button type="button" class="stage-tab([^"]*)" data-tab="([^"]+)"/g)].map(m => [m[2], m[1].trim()]);
  assert.deepEqual(tabs, [['1', ''], ['2', ''], ['3', 'is-locked'], ['4', 'is-locked'], ['final', '']]);
  // 스테이지는 회차마다 + FINAL + 복습 섬. 처음에는 마지막으로 열린 회차 하나만 보입니다.
  const scenes = [...html.matchAll(/<section class="scene[^"]*" id="scene-([^"]+)" data-scene="[^"]+"[^>]*>/g)];
  assert.deepEqual(scenes.map(m => m[1]), ['1', '2', '3', '4', 'final', 'review']);
  assert.deepEqual(scenes.filter(m => !/ hidden>$/.test(m[0])).map(m => m[1]), ['2']);
  assert.match(html, /data-map data-default="2"/);
  // 열린 회차: 단계 목록·첫 단계로 가는 미션 버튼(learn.js가 안 끝낸 단계로 바꿈)·장치 설명, 로봇은 숨겨 두고 learn.js가 지금 여기에만 엶
  const s2 = html.match(/<section class="scene" id="scene-2"[\s\S]*?<\/section>/)[0];
  assert.ok(s2.includes(`data-path="/learn/02/" data-steps="[${ws2.missions.map(m => `&quot;${m.id}&quot;`).join(',')}]"`));
  assert.ok(s2.includes(`href="/learn/02/#step-${ws2.missions[0].id}" data-continue>미션 시작 →</a>`));
  for (const text of ['다음 미션', ws2.missions[0].title, `0 / ${ws2.missions.length} 미션 완료`]) assert.ok(s2.includes(text), text);
  assert.match(s2, /<span class="scene-robot" data-robot[^>]*hidden>/);
  const devices = [...s2.matchAll(/data-device="\d"(?: data-device-step="([^"]+)")?/g)].map(m => m[1]);
  assert.equal(devices.length, 3);
  for (const step of devices) assert.ok(ws2.missions.some(m => m.id === step), `${step} is a real step`);
  assert.match(s2, /data-go="review"[\s\S]*?복습 섬 →/);
  assert.match(s2, /data-go="3"[\s\S]*?03 · 크리스마스 마켓/);
  // Workshop 01의 로그인·지도·날씨 블록은 실제 수업처럼 셋 중 하나를 고르는 것으로 설명합니다.
  const s1 = html.match(/<section class="scene" id="scene-1"[\s\S]*?<\/section>/)[0];
  assert.ok(s1.includes(`href="/learn/01/#step-${ws1.missions[0].id}"`));
  for (const label of ['로그인', '지도', '날씨']) assert.match(s1, new RegExp(`<span class="device-label">${label}</span>`));
  assert.match(s1, /셋 중 하나를 골라/);
  // 열리지 않은 회차·FINAL: 수업 링크와 장치 없이 안내만
  const s3 = html.match(/<section class="scene is-fog" id="scene-3"[\s\S]*?<\/section>/)[0];
  assert.match(s3, /Early Christmas Workshop[\s\S]*?11\/27 \(금\) 18:00/);
  assert.doesNotMatch(s3, /data-device=|data-continue|\/learn\/03\//);
  assert.match(s3, /data-go="4"[\s\S]*?04 · 게임 배틀/);
  assert.match(html, /<section class="scene is-fog" id="scene-4"[\s\S]*?Game Build Battle[\s\S]*?12\/20 \(일\)/);
  const final = html.match(/<section class="scene" id="scene-final"[\s\S]*?<\/section>/)[0];
  assert.match(final, /Final Showcase[\s\S]*?href="\/showcase\/"/);
  assert.doesNotMatch(final, /data-go="(?!review)/);
  // 복습 섬: 연습 문제는 저장하지 않는다고 밝히고, 원래 수업으로 돌아갈 수 있어요. 별·경험치 같은 숫자는 없습니다.
  const review = html.match(/<section class="scene" id="scene-review"[\s\S]*?<\/section>/)[0];
  assert.match(review, /연습 · 기록되지 않아요/);
  assert.equal((review.match(/data-quiz="\d"/g) ?? []).length, 3);
  assert.equal((review.match(/data-answer/g) ?? []).length, 3);
  assert.match(review, /<button[^>]*data-quiz-next[^>]*hidden[^>]*>다음 퀴즈[^<]*<\/button>/);
  assert.match(review, /<a[^>]*href="\/learn\/01\/"[^>]*data-quiz-finish[^>]*hidden[^>]*>Workshop 01 다시 보기<\/a>/);
  assert.match(review, /data-go="1"[\s\S]*?01 · API 연결/);
  assert.doesNotMatch(html, /별을 모아|경험치|XP/);
  // 섬 그림 여섯 장과 로봇이 빌드 결과에 있어요.
  const art = [...new Set([...html.matchAll(/\/images\/learn-map\/[\w-]+\.webp/g)].map(m => m[0]))];
  assert.equal(art.length, 7);
  for (const file of art) assert.ok(await exists(path.join(outDir, file)), file);
});

test('before Workshop 02 opens, the map shows Workshop 01 and a locked Workshop 02 with its opening time', async t => {
  const { read } = await build(t, defaultContent, WS2_OPENS - 60_000);
  const html = await read('/learn/');
  assert.match(html, /data-map data-default="1"/);
  const s2 = html.match(/<section class="scene is-locked" id="scene-2"[\s\S]*?<\/section>/)[0];
  assert.match(s2, /11\/2 \(월\) 18:00에 열려요/);
  assert.doesNotMatch(s2, /data-device=|data-continue|data-course/);
  assert.match(html, /class="stage-tab is-locked" data-tab="2"/);
});

test('the lesson page has a step tab bar, then the slides beside the current step, and a progress header', async t => {
  const { read } = await build(t);
  const html = await read('/learn/01/');
  const ws1 = defaultContent.workshops[0];
  const nav = html.match(/<nav class="lesson-tabs" aria-label="단계">[\s\S]*?<\/nav>/)[0];
  const gotos = [...nav.matchAll(/<button type="button" class="step-tab" data-goto="([^"]+)" title="(\d\d) [^"]+">/g)].map(m => m[1]);
  assert.deepEqual(gotos, ws1.missions.map(m => m.id));
  assert.equal((html.match(/data-goto=/g) ?? []).length, ws1.missions.length);
  assert.match(nav, /<span class="step-mark" aria-hidden="true">○<\/span><span class="step-no">01<\/span><span class="step-title">/);
  assert.doesNotMatch(html, /data-lesson-toc|data-toc-count|class="lesson-nav"|class="toc/);
  // 탭 줄 다음에 슬라이드(왼쪽)와 단계 설명(오른쪽)이 같은 줄에 놓입니다.
  assert.match(html, /<\/nav>\s*<div class="lesson-body">\s*<div class="lesson-slides">[\s\S]*?<\/div>\s*<div class="lesson-steps">/);
  assert.match(html, /<a class="lesson-back" href="\/learn\/">← 수업 지도<\/a>/);
  assert.match(html, /<header class="lesson-head">[\s\S]*?data-progress-text>0\/4 완료</);
  assert.doesNotMatch(html, /lesson-dots/);
  const script = await readFile(new URL('../src/learn.js', import.meta.url), 'utf8');
  assert.doesNotMatch(script, /lesson-toc|toc-count/);
});

test('the lesson page has a finish screen that opens once every step is done', async t => {
  const { read } = await build(t);
  const html = await read('/learn/01/');
  const ws1 = defaultContent.workshops[0];
  // 완료 탭은 모든 단계를 끝내기 전에는 숨겨 둡니다.
  assert.match(html, /<li data-finish-tab hidden><button type="button" class="step-tab step-tab-finish" data-finish-open>/);
  const finish = html.match(/<section class="lesson-finish" data-finish tabindex="-1" hidden>[\s\S]*?<\/section>/)[0];
  assert.match(html, /<\/div>\s*<\/div>\s*<section class="lesson-finish"/);
  assert.match(finish, /Workshop 01을 모두 마쳤어요!/);
  assert.equal((finish.match(/class="finish-step"/g) ?? []).length, ws1.missions.length);
  assert.match(finish, /<a class="btn btn-fill" href="\/learn\/">지도로 돌아가기<\/a>/);
  assert.match(finish, /<button type="button" class="btn btn-ghost" data-restart>단계 다시 보기<\/button>/);
  // 다음 회차가 아직 잠겨 있으면 여는 시각을, 열려 있으면 바로가기를 보여줍니다.
  assert.match(finish, /Workshop 02는 11\/2 \(월\) 18:00에 열려요/);
  assert.doesNotMatch(finish, /href="\/learn\/02\/"/);
  const script = await readFile(new URL('../src/learn.js', import.meta.url), 'utf8');
  assert.match(script, /function showFinish\(/);
});

test('only the last step has a finish button; earlier steps save progress with 다음', async t => {
  const { read } = await build(t);
  const html = await read('/learn/01/');
  const ws1 = defaultContent.workshops[0];
  const sections = [...html.matchAll(/<section class="lesson-step"[\s\S]*?<\/section>/g)].map(m => m[0]);
  assert.equal(sections.length, ws1.missions.length);
  sections.forEach((section, i) => {
    const last = i === sections.length - 1;
    assert.equal(/data-done/.test(section.replace(/data-done-status/g, '')), last);
    assert.equal(/data-next/.test(section), !last);
  });
  assert.match(sections.at(-1), /<button type="button" class="btn btn-fill" data-done aria-pressed="false">실습 완료<\/button>/);
  assert.match(sections[0], /<button type="button" class="btn btn-fill" data-next>다음 →<\/button>/);
});

test('the signed-in preview only turns on at localhost', async () => {
  const source = await readFile(new URL('../src/learn.js', import.meta.url), 'utf8');
  assert.match(source, /const preview = location\.hostname === 'localhost' && params\.has\('preview'\);/);
  // 가짜 응답은 preview일 때만 씁니다.
  assert.equal((source.match(/previewApi\(/g) ?? []).length, 2);
  assert.match(source, /if \(preview\) return previewApi\(path\);/);
});

test('home shows the next workshop with a calendar, a map and calendar links instead of every workshop', async t => {
  const { outDir, read } = await build(t);
  const home = await read('/');
  assert.doesNotMatch(home, /<article class="track/, 'all workshop cards live on /workshops/');
  const next = home.match(/<section class="next-ws[\s\S]*?<\/section>/)[0];
  assert.match(next, /Workshop 02 · 고치고, 기록하고, 공개하기/);
  assert.match(next, /<caption>2026년 11월/);
  assert.match(next, /<td data-date="2026-11-02" class="is-event"><span>2<\/span><\/td>/);
  assert.match(next, /data-dday="2026-11-02T18:00:00\+09:00"/);
  // mapImage가 있으면 네이버 지도 그림이 네이버 지도로 이어지고, Google 지도는 넣지 않습니다.
  assert.match(next, /<a class="map-frame map-shot" href="https:\/\/map\.naver\.com\/p\/search\/[^"]+"[^>]*><img src="\/images\/place\/ws-56dong-naver\.jpg"/);
  assert.match(next, /href="https:\/\/map\.kakao\.com\/link\/search\/[^"]+"[^>]*>카카오맵/);
  assert.match(next, /href="https:\/\/www\.google\.com\/maps\/search\/\?api=1&amp;query=[^"]+"[^>]*>Google 지도/);
  assert.doesNotMatch(next, /<iframe/);
  assert.ok(await stat(path.join(outDir, 'images/place/ws-56dong-naver.jpg')), 'the map picture is published');
  assert.match(next, /href="https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE[^"]*dates=20261102T090000Z%2F20261102T100000Z/);
  assert.match(next, /href="\/workshops\/02\/event\.ics" download/);
  assert.match(next, /href="https:\/\/luma\.com\/54mgt7n8"[^>]*>신청하기/);
  assert.match(home, /data-globe/);
  assert.match(home, /<script src="\/home\.js\?v=/);

  const ics = await readFile(path.join(outDir, 'workshops/02/event.ics'), 'utf8');
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /\r\nDTSTART:20261102T090000Z\r\nDTEND:20261102T100000Z\r\n/);
  assert.ok(ics.includes('\r\nSUMMARY:Workshop 2 · 고치고\\, 기록하고\\, 공개하기\r\n'), 'commas in the title are escaped');
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, `ics line too long: ${line}`);
});

test('after the last dated workshop and studio session end, home says the next one is being prepared', async t => {
  const { read } = await build(t, defaultContent, Date.parse('2026-12-21T00:00:00+09:00'));
  const home = await read('/');
  assert.match(home, /다음 워크숍 일정을 준비하고 있어요/);
  assert.doesNotMatch(home, /<iframe|class="cal"/);
});

test('the lesson shows only the current task pages, can switch to the whole lecture, and slides open with their workshop', async t => {
  const { outDir, read } = await build(t);
  const html = await read('/learn/01/');
  const deckId = '1pUcnsVa0Ab_z_ZxbVnO6cCHCIcTYVVvz10C9Tt52xuU';
  const deck = html.match(/<div class="deck" data-deck data-pages="([^"]+)" data-tasks="([^"]+)">/);
  const unescape = text => text.replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  const pages = JSON.parse(unescape(deck[1]));
  const tasks = JSON.parse(unescape(deck[2]));
  assert.equal(pages.length, defaultContent.decks[deckId].pages.length);
  assert.equal(tasks.ws1_task_20261029_open_1, '과제 1');
  assert.equal(tasks.ws1_task_20261029_weather_2, '과제 4 · 날씨');
  assert.match(html, /data-step="open-starter" data-task-slides="ws1_task_20261029_open_1 ws1_task_20261029_open_2"/);
  assert.match(html, /<img data-deck-img src="\/slides\/1pUcnsVa0Ab_z_ZxbVnO6cCHCIcTYVVvz10C9Tt52xuU\/ws1_task_20261029_open_1\.(svg|png)"/);
  assert.match(html, /<span class="deck-count" data-deck-count aria-live="polite">1 \/ 2<\/span>/);
  assert.match(html, /<button type="button" data-deck-mode="task" aria-pressed="true">이 과제만<\/button>/);
  assert.match(html, /<button type="button" data-deck-mode="all" aria-pressed="false">강의 전체<\/button>/);
  // 이미지는 자료가 열린 회차만 사이트에 들어갑니다(Workshop 2는 아직).
  for (const page of pages) assert.ok(await exists(path.join(outDir, page.src)), `${page.src} is copied`);
  assert.equal(await exists(path.join(outDir, 'slides/1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE')), false);
  const opened = await build(t, defaultContent, WS2_OPENS);
  assert.ok(await exists(path.join(opened.outDir, 'slides/1N_guFeYU5IbLcgVMR8LI8MYdEZup9dK0gm32qI8W4kE/ws2_activity_20261019_01.webp')));
});

test('the weather hint opens a screen-by-screen walkthrough with highlighted spots', async t => {
  const { outDir, read } = await build(t);
  for (const page of ['/learn/01/']) {
    const html = await read(page);
    const walk = html.match(/<div class="walk" data-walk="([^"]+)" data-walk-title="기상청 인증키 받기">/);
    assert.ok(walk, `${page} has the walkthrough`);
    const steps = JSON.parse(walk[1].replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&#39;', "'").replaceAll('&amp;', '&'));
    assert.equal(steps.length, 8);
    assert.deepEqual(steps[0].box, [81.34, 8.81, 8.24, 6.5]);
    assert.match(steps[0].text, /<a href="https:\/\/www\.data\.go\.kr\/"/);
    // 신청서는 그림 없이 글로, 그 자리에 보일 문구와 함께 안내합니다.
    assert.equal(steps[4].image, null);
    assert.match(steps[4].blank, /글로 안내/);
    for (const step of steps.filter(s => s.image)) assert.ok(await exists(path.join(outDir, step.image)), `${step.image} exists`);
    assert.match(html, /<button type="button" class="walk-open" data-walk-open hidden>/);
    assert.match(html, /<summary>화면 따라 하기를 글로 보기<\/summary>/);
  }
  const broken = clone(defaultContent);
  const weather = broken.workshops[0].missions.find(m => m.options).options[0];
  weather.walkthrough.steps[0].image = '/images/walk/kma/missing.webp';
  weather.walkthrough.steps[1].box = [90, 10, 20, 5];
  assert.throws(() => validateContent(broken), /missing\.webp"가 public\/에 없어요[\s\S]*box는/);
});
