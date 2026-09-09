// Controlled best-case integration, not a manual playtest or difficulty benchmark.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/js/main.js',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('const game = new Game(canvas);','const game = new Game(canvas); window.reviewGame = game;').replace('game.update(dt);','if (!window.reviewPaused) game.update(dt);')});
  });
  await page.goto('http://127.0.0.1:3000/');
  await page.locator('#hangar-btn-launch').click();
  const run=await page.evaluate(()=>{
   window.reviewPaused=true;
   const g=window.reviewGame;
   // Keep genuine spawn/update/score/reward paths. Guarantee survival and hit/collection.
   g.player.isInvincibleDev=true;
   let ticks=0;
   while(g.state==='PLAYING' && ticks<18000){
    g.update(1/60);
    const target=g.enemies.find(e=>e.active) || (g.boss?.state==='fighting'?g.boss:null);
    for(const b of g.bullets) if(b.active && b.isPlayer && target){b.x=target.x;b.y=target.y;}
    for(const p of g.powerups) if(p.active){p.x=g.player.x;p.y=g.player.y;}
    g.checkCollisions();ticks++;
   }
   return {state:g.state,seconds:ticks/60,score:g.score,coins:g.playerProfile.getData().currency,level:g.player.primaryUpgradeLevel};
  });
  assert.equal(run.state,'STAGE_CLEAR');assert.ok(run.coins>=120);
  await page.evaluate(()=>{window.reviewPaused=false;});
  await page.locator('#screen-stage-clear').waitFor({state:'visible'});
  await page.locator('#btn-stageclear-menu').tap();
  await page.locator('#hangar-btn-shop').click();
  await page.locator('#arsenal-modules button').nth(3).tap();
  await page.locator('.arsenal-buy').tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'3,2 segundos');
  await page.locator('#btn-shop-back').click();
  await page.locator('#hangar-btn-launch').click();
  assert.equal(await page.evaluate(()=>reviewGame.player.skills.w.activeDuration),3.2);
  const reward=await page.evaluate(()=>{
   const g=reviewGame, before=g.playerProfile.getData().currency;
   g.addScore(250);g.triggerGameOver();g.settleAttemptCoins('screen-gameover');
   return {before,after:g.playerProfile.getData().currency};
  });
  assert.equal(reward.before,run.coins-120);
  assert.equal(reward.after,reward.before+2);
  await page.reload();await page.locator('#hangar-btn-shop').click();
  const final=await page.evaluate(()=>({coins:reviewGame.playerProfile.getData().currency,shield:reviewGame.playerProfile.getGlobalUpgrades().shield}));
  assert.equal(final.coins,reward.after);assert.equal(final.shield,1);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({controlledRun:run,purchase:120,gameOverReward:2,final,errors},null,2));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
