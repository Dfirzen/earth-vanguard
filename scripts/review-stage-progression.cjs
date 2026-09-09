// Isolated profiles; accelerate only the setup and clock, not victory/persistence handlers.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const dev of [false, true]) {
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
      await page.locator('#hangar-btn-launch').click();
      const result = await page.evaluate(async dev => {
        window.reviewPaused = true;
        const { Bullet } = await import('/js/bullet.js');
        const g = window.reviewGame;
        g.isDevSession = dev;
        g.enemies = []; g.bullets = []; g.activeElite = null;
        g.bossSpawned = true;
        g.bossWarningData.active = true; g.bossWarningData.timer = 0;
        g.update(0.01);
        for (let i = 0; i < 100 && g.boss.state === 'entering'; i++) g.update(0.05);
        const entered = g.boss.state === 'fighting';
        // Automatic fire can land on the entry-completion tick; normalize only test setup.
        g.boss.hp = g.boss.maxHp;
        g.bullets = [];
        const before = g.score;
        let hits = 0;
        while (g.boss.state === 'fighting' && hits < 200) {
          g.bullets = [new Bullet({ x: g.boss.x, y: g.boss.y, damage: 1, isPlayer: true })];
          g.checkCollisions(); hits++;
        }
        const dying = g.boss.state;
        const score = g.score;
        g.bullets = [];
        for (let i = 0; i < 60 && g.state === 'PLAYING'; i++) g.update(0.05);
        const state = g.state;
        for (let i = 0; i < 20; i++) g.update(0.05);
        return { entered, hits, dying, state, unlocked: g.worldManager.getUnlockedStage(1), scoreDelta: score - before, noDuplicate: score === g.score };
      }, dev);
      assert.equal(result.entered, true);
      assert.equal(result.hits, 140);
      assert.equal(result.dying, 'dying');
      assert.equal(result.state, 'STAGE_CLEAR');
      assert.equal(result.unlocked, dev ? 1 : 2);
      assert.equal(result.scoreDelta, 12000); // 140 hits x 50 + 5000 kill bonus: existing scoring.
      assert.equal(result.noDuplicate, true);
      const coins = await page.evaluate(() => window.reviewGame.playerProfile.getData().currency);
      assert.equal(coins, dev ? 0 : 120);
      await page.locator('#screen-stage-clear').waitFor({ state: 'visible' });
      if (!dev) {
        await page.screenshot({ path: 'docs/asset-previews/iron-wolf-stage-clear-v1.png' });
        await page.locator('#btn-next-stage').tap();
        const next = await page.evaluate(() => ({ stage: window.reviewGame.currentStageNumber, state: window.reviewGame.state }));
        assert.deepEqual(next, { stage: 2, state: 'PLAYING' });
      }
      await page.reload();
      await page.waitForFunction(() => !!window.reviewGame);
      const persisted = await page.evaluate(() => window.reviewGame.worldManager.getUnlockedStage(1));
      assert.equal(persisted, dev ? 1 : 2);
      assert.equal(await page.evaluate(() => window.reviewGame.playerProfile.getData().currency), coins);
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ dev, ...result, persisted, errors }));
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
