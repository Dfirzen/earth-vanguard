const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/js/main.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text())
        .replace('const game = new Game(canvas);', 'const game = new Game(canvas); window.reviewGame = game;')
        .replace('game.update(dt);', 'if (!window.reviewPaused) game.update(dt);') });
    });
    await page.goto('http://127.0.0.1:3000/');
    await page.waitForFunction(() => window.reviewGame?.assetLoader.images.has('boss_iron_wolf'));
    await page.locator('#hangar-btn-launch').click();
    const state = await page.evaluate(async () => {
      window.reviewPaused = true;
      const { Boss } = await import('/js/boss.js');
      const g = window.reviewGame;
      g.boss = new Boss(360, g.currentStageConfig.bossConfig);
      g.boss.y = 140; g.boss.state = 'fighting';
      g.enemies = []; g.bullets = []; g.activeElite = null;
      const sprite = g.assetLoader.get('boss_iron_wolf');
      const pixel = sprite.getContext('2d').getImageData(0, 0, 1, 1).data;
      return { width: sprite.width, height: sprite.height, cornerAlpha: pixel[3], hp: g.boss.hp };
    });
    assert.deepEqual(state, { width: 112, height: 96, cornerAlpha: 0, hp: 140 });
    await page.waitForTimeout(100);
    await page.screenshot({ path: 'docs/asset-previews/iron-wolf-gameplay-v1.png' });
    for (let pattern = 0; pattern < 3; pattern++) {
      await page.evaluate(pattern => {
        const boss = window.reviewGame.boss;
        boss.currentPattern = pattern; boss.attackTimer = 0.025;
        window.reviewGame.render();
      }, pattern);
      await page.screenshot({ path: `docs/asset-previews/iron-wolf-cue-${pattern}-v1.png` });
    }
    await page.route('**/boss-iron-wolf-source-v1.png', route => route.abort());
    for (const time of [0.4, 1.2, 2.1]) {
      await page.evaluate(time => {
        const boss = window.reviewGame.boss;
        boss.state = 'dying'; boss.deathTimer = time;
        window.reviewGame.render();
      }, time);
      await page.screenshot({ path: `docs/asset-previews/iron-wolf-death-${time}-v1.png` });
    }
    await page.reload();
    await page.waitForFunction(() => window.reviewGame?.assetLoader.loaded);
    const fallback = await page.evaluate(() => {
      const loader = window.reviewGame.assetLoader;
      return !loader.images.has('boss_iron_wolf') && !!loader.get('boss_iron_wolf');
    });
    assert.equal(fallback, true);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ state, fallback, errors }));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
