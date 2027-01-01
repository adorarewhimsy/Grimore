// Draws the launcher icon from the same emblem the app uses.
const { launch } = require('./harness.js'); const path = require('path');
(async () => {
  const { browser, page } = await launch({ width: 432, height: 432 });
  const res = path.join(__dirname, '../app/res');
  const shot = async (file, size, art, bg) => {
    await page.evaluate(([art, bg]) => { document.documentElement.style.background = bg; document.body.style.background = bg; document.body.innerHTML = `<div style="position:fixed;inset:0;display:grid;place-items:center">${EMBLEM(art)}</div>`; }, [art, bg]);
    await page.screenshot({ path: path.join(res, file), omitBackground: bg === 'transparent', scale: 'css' });
  };
  await shot('drawable-xxxhdpi/ic_front.png', 432, 232, 'transparent');
  await shot('mipmap-xxxhdpi/ic_launcher.png', 432, 380, '#0c1230');
  await browser.close();
})();
