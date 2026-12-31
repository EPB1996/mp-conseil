// Visual check for scroll-driven motion (not a test): scrolls a page with the
// mouse wheel in small steps and saves a screenshot at each stop, so the
// frames between sections can be looked at.
//
// Run through a Playwright session that calls this function with `page`,
// with the dev server running (npm run dev). Edit the settings below as needed.
async (page) => {
  const url = 'http://localhost:4321/themes/connected-network/de/';
  const out = '/private/tmp/claude-501/s/074369822831/scratchpad/film';
  const size = { width: 1890, height: 950 };
  const step = 150; // pixels between frames
  const from = 1200;
  const to = 4400;
  const settle = 350; // ms after each step: mid-motion, not fully at rest

  await page.setViewportSize(size);
  await page.goto(url);
  await page.waitForTimeout(2500); // logo arrival
  await page.mouse.move(size.width / 2, size.height / 2);
  const frames = [];
  let y = 0;
  const wheelTo = async (target) => {
    while (y < target) {
      const delta = Math.min(50, target - y);
      await page.mouse.wheel(0, delta);
      y += delta;
      await page.waitForTimeout(16);
    }
  };
  await wheelTo(from);
  for (let stop = from; stop <= to; stop += step) {
    await wheelTo(stop);
    await page.waitForTimeout(settle);
    const actual = await page.evaluate(() => Math.round(window.scrollY));
    const shot = await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css' });
    frames.push({ y: actual, data: shot.toString('base64') });
    if (actual < stop - 5) break; // end of page
  }
  // Contact sheets: six frames each, two across, labelled with the scroll position.
  const sheet = await page.context().newPage();
  const files = [];
  for (let i = 0; i < frames.length; i += 6) {
    const cells = frames
      .slice(i, i + 6)
      .map((f) => `<figure><img src="data:image/jpeg;base64,${f.data}"><figcaption>scrollY ${f.y}</figcaption></figure>`)
      .join('');
    await sheet.setViewportSize({ width: 1840, height: 1000 });
    await sheet.setContent(
      `<style>body{margin:0;background:#222;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px}figure{margin:0;position:relative}img{width:100%;display:block}figcaption{position:absolute;left:6px;bottom:6px;background:#000;color:#fff;font:14px sans-serif;padding:2px 6px}</style>${cells}`,
    );
    const file = `${out}/sheet-${String(i / 6 + 1).padStart(2, '0')}.jpg`;
    await sheet.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true, scale: 'css' });
    files.push(file);
  }
  await sheet.close();
  return files;
}
