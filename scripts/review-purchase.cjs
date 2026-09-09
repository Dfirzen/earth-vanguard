const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/js/main.js',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:(await response.text()).replace('const game = new Game(canvas);','const game = new Game(canvas); window.reviewGame = game;')});
  });
  await page.goto('http://127.0.0.1:3000/');
  await page.evaluate(async()=>{const {PlayerProfile}=await import('/js/progression/playerProfile.js');new PlayerProfile().creditAttempt('browser-fixture',100000);});
  await page.reload();
  await page.locator('#hangar-btn-shop').click();
  await page.locator('.arsenal-buy').tap();
  assert.equal(await page.locator('#arsenal-level').textContent(),'NV 1 GLOBAL');
  assert.equal(await page.locator('#arsenal-balance').textContent(),'◆ 820');
  await page.locator('#arsenal-modules button').nth(2).tap();
  await page.locator('.arsenal-buy').tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'2,52 / míssil');
  await page.locator('#arsenal-modules button').nth(3).tap();
  await page.locator('.arsenal-buy').tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'3,2 segundos');
  await page.locator('#arsenal-modules button').nth(1).tap();
  await page.locator('.arsenal-buy').tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'2,52 / 5,04');
  await page.locator('#btn-shop-back').click();
  await page.locator('#hangar-btn-launch').click();
  assert.equal(await page.evaluate(()=>window.reviewGame.player.primaryUpgradeLevel),1);
  assert.equal(await page.evaluate(()=>window.reviewGame.player.empUpgradeLevel),1);
  const emp=await page.evaluate(()=>{
   let damage=0;
   window.reviewGame.player.triggerEMP([],window.reviewGame.particleSystem,[{active:true,takeDamage(n){damage=n;}}],null);
   return damage;
  });
  assert.equal(emp,2.52);
  assert.equal(await page.evaluate(()=>window.reviewGame.player.missileUpgradeLevel),1);
  assert.equal(await page.evaluate(()=>window.reviewGame.player.skills.w.activeDuration),3.2);
  await page.locator('[data-skill="w"]').tap();
  await page.waitForFunction(()=>window.reviewGame.player.skills.w.activeTimer>0);
  const shield=await page.evaluate(()=>({active:window.reviewGame.player.skills.w.activeTimer,cooldown:window.reviewGame.player.skills.w.maxCooldown}));
  assert.ok(shield.active>0 && shield.active<=3.2);
  assert.equal(shield.cooldown,15);
  const missiles=await page.evaluate(()=>{
   const shots=[];window.reviewGame.player.triggerMissileSalvo(shots,{spawnFloatingText(){}});
   return shots.map(b=>b.damage);
  });
  assert.deepEqual(missiles,[2.52,2.52,2.52,2.52]);
  const shot=await page.evaluate(async()=>{
   const {getShipWeaponHandler}=await import('/js/ships/weaponRegistry.js');
   const p=window.reviewGame.player,base=[],actual=[];
   getShipWeaponHandler(p.shipConfig.id)(p,base,p.getBulletSpeedMultiplier(),p.power,p.isOverdrive());
   p.fireAutoWeapon(actual);
   return {base:base[0].damage,actual:actual[0].damage};
  });
  assert.equal(shot.actual,shot.base*0.84);
  assert.equal(await page.locator('#arsenal-bars .filled').count(),1);
  await page.reload();await page.locator('#hangar-btn-shop').click();
  assert.equal(await page.locator('#arsenal-level').textContent(),'NV 1 GLOBAL');
  assert.equal(await page.locator('#arsenal-balance').textContent(),'◆ 310');
  await page.locator('#arsenal-modules button').nth(2).tap();
  assert.equal(await page.locator('#arsenal-level').textContent(),'NV 1 GLOBAL');
  await page.locator('#arsenal-modules button').nth(3).tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'3,2 segundos');
  assert.deepEqual(errors,[]);
  await page.locator('#arsenal-modules button').nth(1).tap();
  assert.equal(await page.locator('#arsenal-current').textContent(),'2,52 / 5,04');
  console.log('Purchase, balance, bar and persistence verified in isolated mobile context');
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
