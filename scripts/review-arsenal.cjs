const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    for(const width of [320,390,1280]) {
      const context=await browser.newContext({viewport:{width,height:width===1280?900:844},isMobile:width<600,hasTouch:width<600});
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto('http://127.0.0.1:3000/');
      await page.locator('#hangar-btn-shop').waitFor();
      const before=await page.evaluate(()=>JSON.stringify(localStorage));
      await page.locator('#hangar-btn-shop').click();
      assert.equal(await page.locator('#arsenal-balance').textContent(),'◆ 0');
      assert.equal(await page.locator('#arsenal-bars .filled').count(),0);
      for(let i=0;i<4;i++) {
        await page.locator('#arsenal-modules button').nth(i).click();
        assert.equal(await page.locator('#arsenal-bars i').count(),15);
        assert.equal(await page.locator('.arsenal-buy').isDisabled(),true);
        assert.equal(await page.locator('#arsenal-level').textContent(),'NV 0 GLOBAL');
      }
      await page.locator('#arsenal-modules button').first().click();
      assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before);
      assert.equal(await page.locator('#screen-shop').evaluate(el=>el.scrollWidth>el.clientWidth),false);
      if(width===390) await page.screenshot({path:'docs/asset-previews/arsenal-prototype-v1.png'});
      await page.locator('#btn-shop-back').click();
      await page.locator('#hangar-btn-shop').waitFor({state:'visible'});
      assert.equal(await page.locator('#hangar-btn-shop').isVisible(),true);
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({width,passed:true,profileUnchanged:true}));
      await context.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
