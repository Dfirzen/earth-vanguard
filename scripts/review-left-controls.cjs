const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    for (const [width,height,mobile] of [[390,844,true],[320,568,true],[844,390,true],[1280,900,false]]) {
      const context = await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
      const page = await context.newPage();
      const errors=[]; page.on('pageerror', e=>errors.push(e.message));
      await page.route('**/js/main.js', async route=>{
        const response=await route.fetch();
        await route.fulfill({response,body:(await response.text()).replace('const game = new Game(canvas);','const game = new Game(canvas); window.reviewGame = game;')});
      });
      await page.goto('http://127.0.0.1:3000/');
      assert.equal(await page.locator('#touch-skill-controls').isVisible(),false);
      await page.locator('#hangar-btn-launch').click();
      if (mobile) {
        const rects=await page.locator('.touch-skill-btn').evaluateAll(buttons=>buttons.map(b=>{
          const r=b.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};
        }));
        const canvas=await page.locator('#game-canvas').boundingBox();
        for(let i=0;i<3;i++) {
          const r=rects[i];
          assert.equal(r.x,rects[0].x);
          assert.ok(r.x>=canvas.x && r.x+r.width<canvas.x+canvas.width/2);
          assert.ok(r.y>=canvas.y && r.y+r.height<=canvas.y+canvas.height);
          assert.ok(r.width>=44 && r.height>=44);
          if(i) assert.ok(r.y>=rects[i-1].y+rects[i-1].height+7);
        }
        // Ability taps must not move the ship's input target.
        const before=await page.evaluate(()=>({x:reviewGame.input.targetX,y:reviewGame.input.targetY}));
        for(const key of ['q','w','e']) {
          await page.locator(`[data-skill="${key}"]`).tap();
          await page.waitForFunction(key=>reviewGame.player.skills[key].cooldown>0,key);
        }
        assert.deepEqual(await page.evaluate(()=>({x:reviewGame.input.targetX,y:reviewGame.input.targetY})),before);
        if(width===390) await page.screenshot({path:'docs/asset-previews/mobile-left-controls-v1.png'});
      } else assert.equal(await page.locator('#touch-skill-controls').isVisible(),false);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({width,height,mobile,passed:true}));
      await context.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
