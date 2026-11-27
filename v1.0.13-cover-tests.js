const { chromium } = require('playwright'); const assert = require('assert');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  const GOOD = 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/b113340-NEW.jpg', BAD = 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/b113340-OLD.jpg';
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABQAAAAeCAIAAACjcKk8AAAAHklEQVR4nGN4JiJCNmIY1TyqeVTzqOZRzaOah7NmAEdueO9kYcZfAAAAAElFTkSuQmCC', 'base64');
  let gql = 0;
  await pg.route(/^https?:/, r => { const u = r.request().url();
    if (u === GOOD || u === GOOD.replace('/medium/', '/large/')) return u === GOOD ? r.fulfill({ status: 200, contentType: 'image/png', body: png, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '{}', headers: { 'access-control-allow-origin': '*' } });
    if (/graphql/.test(u)) { gql++; const q = JSON.parse(r.request().postData()); if (/id_in/.test(q.query)) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ data: { Page: { media: q.variables.ids.map(id => ({ id, coverImage: { large: id === 113340 ? GOOD : 'x', color: '#e4bba1' } })) } } }) }); }
    if (/s4\.anilist/.test(u)) return r.fulfill({ status: 404, body: 'nope', headers: { 'access-control-allow-origin': '*' } });
    return r.abort(); });
  await pg.goto('file://' + process.argv[2]); await pg.waitForFunction('window.APP_READY');
  await pg.evaluate((BAD) => {
    S.viewer = { id: 1, name: 't', mediaListOptions: { scoreFormat: 'POINT_10' } }; S.lastSync = Date.now(); S.items = {}; S.events = []; S.raw = [];
    for (let i = 1; i <= 9; i++) S.items[i] = { id: String(i), title: 'T' + i, status: 'COMPLETED', progress: 50, score: 7, baseScore: 7, addedAt: 1, genres: [], tags: [], format: 'MANGA', cover: '' };
    S.items[113340] = { id: '113340', title: "Death's Game", status: 'COMPLETED', progress: 50, score: 9, baseScore: 9, addedAt: 1, genres: [], tags: [], format: 'MANGA', cover: BAD };
    S.settings.prior = true; recompute(); go('ranking');
  }, BAD);
  await pg.waitForFunction(g => S.items[113340].cover === g, GOOD, { timeout: 8000 });
  await pg.waitForTimeout(300);
  const r = await pg.evaluate(() => ({ shown: [...document.querySelectorAll('#board img')].map(i => i.src).filter(s => /NEW/.test(s)).length, saved: store.get('items')[113340].cover }));
  console.log(JSON.stringify(r), 'graphql calls', gql);
  assert(r.shown === 1 && /NEW/.test(r.saved));
  // 3x3 image of a title whose cover breaks: looked up, then drawn with the real cover
  await pg.evaluate(BAD => { S.items[113340].cover = BAD; COVFIX.tried.clear(); coverCache.clear(); }, BAD);
  const drawn = await pg.evaluate(async () => { const c = await img3x3(['113340', null, null, null, null, null, null, null, null], { titles: false, head: false }); const p = c.getContext('2d').getImageData(150, 200, 1, 1).data; return [...p]; });
  console.log('pixel', drawn); assert(drawn[0] > 200 && drawn[1] < 50, 'real (red test) cover drawn, not the color tile');
  console.log('errors', errs); assert(!errs.length); console.log('PASS'); await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
