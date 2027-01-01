// npm run smoke
// Opens the built game in Chromium, plays a moment of every place on the menu, and fails on any page error. Pictures go to out/.
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), out = path.join(root, 'out');
(async () => {
  fs.mkdirSync(out, {recursive: true});
  const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']});
  const page = await browser.newPage({viewport: {width: 390, height: 760}, hasTouch: true}), errors = [];
  page.setDefaultTimeout(60000);
  page.on('pageerror', e => errors.push(String(e.stack).slice(0, 500)));
  await page.route('**/three.min.js', r => r.fulfill({body: fs.readFileSync(require.resolve('three/build/three.min.js'), 'utf8'), contentType: 'application/javascript'}));
  await page.addInitScript(() => { globalThis.__shots = 1 });
  await page.goto('file://' + root + '/six-pedals.html');
  await page.waitForFunction('window.__six');
  const places = await page.locator('#fields button').count();
  for (let i = 0; i < places; i++) {
    await page.locator('#fields button').nth(i).click();
    await page.click('#bGo');
    await page.waitForTimeout(2000);
    await page.screenshot({path: `${out}/place${i}.png`});
    await page.evaluate(() => document.querySelector('#bMenu').click());
    await page.waitForTimeout(300);
  }
  await browser.close();
  console.log(`${places} places, ${errors.length} page errors`);
  if (errors.length || !places) { console.log(errors.join('\n')); process.exit(1) }
})().catch(e => { console.log(String(e).slice(0, 600)); process.exit(1) });
