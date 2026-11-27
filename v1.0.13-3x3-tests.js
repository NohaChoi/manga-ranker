const { chromium } = require('playwright'); const assert = require('assert');
const file = 'file://' + process.argv[2], SP = process.argv[3];
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [vw, tag] of [[1100, 'desk'], [390, 'phone']]) {
    const pg = await b.newPage({ viewport: { width: vw, height: 900 } }); pg.on('pageerror', e => errs.push(tag + ': ' + e));
    await pg.route(/^https?:/, r => r.abort());
    await pg.goto(file); await pg.waitForFunction('window.APP_READY');
    await pg.evaluate(() => {
      S.viewer = { id: 1, name: 'tester', mediaListOptions: { scoreFormat: 'POINT_10' } }; S.lastSync = Date.now(); S.items = {}; S.events = []; S.raw = [];
      const cv = document.createElement('canvas'); cv.width = 46; cv.height = 69; const x = cv.getContext('2d');
      const names = ['Vagabond', 'Berserk', 'Monster', 'Pluto', 'Blue Period', 'Oyasumi Punpun', 'Vinland Saga', 'Mushishi', 'Dorohedoro', 'Witch Hat Atelier', 'Frieren: Beyond Journey’s End', 'Chainsaw Man'];
      names.forEach((n, i) => { x.fillStyle = `hsl(${i * 30},60%,45%)`; x.fillRect(0, 0, 46, 69); x.fillStyle = '#fff'; x.font = '20px sans-serif'; x.fillText(String(i + 1), 12, 40);
        S.items[i + 1] = { id: String(i + 1), title: n, status: i === 11 ? 'PLANNING' : 'COMPLETED', progress: 50, score: 10 - i * 0.5, baseScore: 10 - i * 0.5, addedAt: 1, genres: [], tags: [], format: 'MANGA', cover: cv.toDataURL() }; });
      S.settings.prior = true; recompute(); go('ranking');
    });
    await pg.screenshot({ path: `${SP}/rank-${tag}.png` });
    await pg.click('#btn-3x3');
    const st = await pg.evaluate(() => ({ ids: G3.ids, label: $('g3-label').textContent, res: $('g3-res').textContent }));
    console.log(tag, JSON.stringify(st).slice(0, 300));
    assert.deepStrictEqual(st.ids, ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    // swap squares 1 and 9
    await pg.click('.g3-cell[data-i="0"]'); await pg.click('.g3-cell[data-i="8"]');
    // replace square 2 with a Planning title via search
    await pg.click('.g3-cell[data-i="1"]'); await pg.fill('#g3-q', 'chainsaw'); await pg.click('#g3-res [data-id="12"]');
    // empty square 5
    await pg.click('.g3-cell[data-i="4"]'); await pg.click('#g3-empty');
    await pg.check('#g3-titles'); await pg.check('#g3-head'); await pg.fill('#g3-text', 'My favourite manga');
    const st2 = await pg.evaluate(() => ({ ids: G3.ids, saved: store.get('grid3'), opt: store.get('grid3opt') }));
    console.log(JSON.stringify(st2));
    assert.deepStrictEqual(st2.ids, ['9', '12', '3', '4', null, '6', '7', '8', '1']); assert.deepStrictEqual(st2.saved, st2.ids);
    await pg.screenshot({ path: `${SP}/g3-${tag}.png`, fullPage: false });
    await pg.click('#g3-make'); await pg.waitForSelector('.share-prev');
    const dims = await pg.evaluate(async () => { const im = document.querySelector('.share-prev'); await im.decode(); return [im.naturalWidth, im.naturalHeight]; });
    console.log('image', dims);
    if (tag === 'desk') { const src = await pg.evaluate(() => document.querySelector('.share-prev').src); require('fs').writeFileSync(`${SP}/out3x3.png`, Buffer.from(src.split(',')[1], 'base64')); }
    await pg.click('#img-back'); assert.strictEqual(await pg.evaluate(() => G3.ids.join()), '9,12,3,4,,6,7,8,1');
    await pg.close();
  }
  console.log('errors', errs); assert(!errs.length); console.log('PASS'); await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
