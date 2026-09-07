// Run with NODE_PATH pointing to a Playwright installation; Vite must be running.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const output = 'docs/baseline-captures/gate-2026-09-05';
  fs.mkdirSync(output, { recursive: true });
  const results = [];
  try {
    for (const [name, viewport, mobile] of [['desktop', {width:1280,height:900},false],['mobile',{width:390,height:844},true]]) {
      const context = await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile});
      const page = await context.newPage();
      const errors=[];page.on('pageerror', e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:3000/');
      await page.waitForTimeout(500);
      await page.screenshot({path:`${output}/${name}-hangar.png`});
      await page.locator('#hangar-btn-launch').click();
      await page.waitForTimeout(3500);
      if(mobile) await page.touchscreen.tap(160,500);
      await page.screenshot({path:`${output}/${name}-combat.png`});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
      assert.equal(overflow,false);
      assert.deepEqual(errors,[]);
      await page.goto('http://127.0.0.1:3000/docs/visual-gate.html');
      await page.waitForFunction(()=>document.querySelector('output').textContent.includes('s'));
      await page.locator('#pause').click();
      await page.locator('#time').fill('0.05');
      await page.screenshot({path:`${output}/${name}-controlled.png`,fullPage:true});
      for (const time of ['0', '0.1', '0.2', '0.3']) {
        await page.locator('#time').fill(time);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await page.screenshot({path:`${output}/${name}-vanguard-${time}.png`,fullPage:true});
      }
      const collection = await page.evaluate(async()=>{
        const {Game}=await import('/js/game.js');
        const {Player}=await import('/js/player.js');
        const {PowerUp}=await import('/js/powerup.js');
        const {ParticleSystem}=await import('/js/particle.js');
        const player=new Player(360,640);player.x=180;player.y=500;player.power=1;
        const bounds=player.getBounds();
        const pickup=new PowerUp(bounds.x+bounds.width+9.1,500);
        const state={player,bullets:[],enemies:[],powerups:[pickup],activeElite:null,boss:null,
          particleSystem:new ParticleSystem(),audio:new Proxy({}, {get:()=>()=>{}}),
          checkAABB:Game.prototype.checkAABB,score:0,addScore(n){this.score+=n;}};
        Game.prototype.checkCollisions.call(state);
        const outside=pickup.active&&player.power===1;
        pickup.x-=0.2;
        Game.prototype.checkCollisions.call(state);
        return {outside,collected:!pickup.active,power:player.power,score:state.score};
      });
      assert.deepEqual(collection,{outside:true,collected:true,power:2,score:250});
      assert.deepEqual(errors,[]);
      results.push({name,viewport,overflow,errors,collection});
      await context.close();
    }
    fs.writeFileSync(`${output}/results.json`,JSON.stringify(results,null,2));
    console.log(JSON.stringify(results,null,2));
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
