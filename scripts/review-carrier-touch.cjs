// Isolated browser review. Only the served response is instrumented; production is unchanged.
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
      const body = (await response.text()).replace('const game = new Game(canvas);', 'const game = new Game(canvas); window.reviewGame = game;')
        .replace('game.update(dt);', 'if (!window.reviewPaused) game.update(dt);');
      await route.fulfill({ response, body });
    });
    await page.goto('http://127.0.0.1:3000/');
    await page.locator('#hangar-btn-launch').click();
    const setup = await page.evaluate(async () => {
      window.reviewPaused = true;
      const { Enemy } = await import('/js/enemy.js');
      const { Bullet } = await import('/js/bullet.js');
      const g = window.reviewGame;
      g.enemies = []; g.bullets = []; g.powerups = []; g.boss = null; g.activeElite = null;
      g.player.power = 1; g.player.x = 180; g.player.y = 530;
      g.input.targetX = 180; g.input.targetY = 530;
      const carrier = new Enemy({ x: 180, y: 350, type: 'powerup_carrier' });
      g.enemies.push(carrier); g.powerupCarrierSpawned = true; g.powerupKills = 10;
      const before = g.score;
      let hits = 0;
      while (carrier.active && hits < 20) {
        g.bullets = [new Bullet({ x: carrier.x, y: carrier.y, damage: 1, isPlayer: true })];
        g.checkCollisions(); hits++;
      }
      window.reviewPickup = g.powerups[0];
      window.reviewScore = g.score;
      return { hits, dead: !carrier.active, drops: g.powerups.length, reset: !g.powerupCarrierSpawned && g.powerupKills === 0, score: g.score - before };
    });
    assert.equal(setup.dead, true); assert.equal(setup.drops, 1); assert.equal(setup.reset, true);
    for (let step = 0; step < 30; step++) {
      const position = await page.evaluate(() => {
        const g = window.reviewGame, p = window.reviewPickup, r = g.canvas.getBoundingClientRect();
        return { x: r.left + p.x / g.canvas.width * r.width, y: r.top + (p.y + g.input.touchOffsetY) / g.canvas.height * r.height };
      });
      await page.touchscreen.tap(position.x, position.y);
      const collected = await page.evaluate(() => {
        const g = window.reviewGame;
        g.player.update(1/60, g.input, g.bullets, g.particleSystem, g.enemies, null, g.audio);
        window.reviewPickup.update(1/60);
        g.checkCollisions();
        return !window.reviewPickup.active;
      });
      if (collected) break;
    }
    const result = await page.evaluate(() => {
      const g = window.reviewGame;
      const score = g.score;
      g.checkCollisions();
      return { collected: !window.reviewPickup.active, power: g.player.power, score: g.score - window.reviewScore, noDuplicate: score === g.score };
    });
    assert.deepEqual(result, { collected: true, power: 2, score: 250, noDuplicate: true });
    const collisionDrop = await page.evaluate(async () => {
      const { Enemy } = await import('/js/enemy.js');
      const g = window.reviewGame;
      g.bullets = []; g.powerups = [];
      const e = new Enemy({ x: g.player.x, y: g.player.y, type: 'powerup_carrier' });
      g.enemies = [e]; g.checkCollisions();
      return { dead: !e.active, drops: g.powerups.length };
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(collisionDrop, { dead: true, drops: 1 });
    console.log(JSON.stringify({ setup, touchCollection: result, bodyCollision: collisionDrop, errors }, null, 2));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
