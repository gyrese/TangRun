import {test,expect} from '@playwright/test';
import {GOAL_X} from '../../src/level.js';

for(const [width,height] of [[1366,768],[390,844],[844,390]]){
 test('full campaign from home '+width,async({page})=>{
  await page.setViewportSize({width,height});
  await page.addInitScript(()=>{Element.prototype.requestFullscreen=()=>Promise.resolve();});
  await page.goto('/?stage=coast');
  await expect(page.locator('#boot-screen')).toBeHidden({timeout:20000});
  await expect(page.locator('[data-stage],#stage-picker,#next-stage')).toHaveCount(0);
  await page.locator('#scores').click();
  await expect(page.locator('#leaderboard')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#leaderboard')).toBeHidden();
  await page.locator('#play').click();
  await page.waitForFunction(()=>window.__LTN__.state?.mode==='running');
  expect(await page.evaluate(()=>window.__LTN__.state)).toMatchObject({
   stage:'campaign',zone:0,checkpoint:80,runEnd:GOAL_X
  });
 });
}
