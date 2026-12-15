import {test,expect} from '@playwright/test';

test('the arcade tangue uses eight stride poses and four airborne poses',async({page})=>{
 const errors=[],missing=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().includes('/assets/')&&r.status()>=400)missing.push(r.url());});
 await page.goto('/?perso=tangue');await page.waitForFunction(()=>window.__LTN__?.game.scene.getScene('run')?.mascot);await expect(page.locator('#play')).toBeEnabled();
 const result=await page.evaluate(()=>{
  const scene=window.__LTN__.game.scene.getScene('run'),p=scene.runner;
  p.grounded=true;p.sliding=false;p.vx=240;
  const frames=[];
  for(let i=0;i<8;i++){
   scene.mascotCycle={runner:p,time:scene.visualClock,mode:'run',phase:i/2};
   scene.syncPlayer(1);
   frames.push({texture:scene.mascot.texture.key,frame:scene.mascot.frame.name,x:scene.mascot.x,y:scene.mascot.y,originY:scene.mascot.originY});
  }
  p.vx=-240;scene.syncPlayer(1);const facingLeft=scene.mascot.flipX;
  p.vx=240;scene.syncPlayer(1);const facingRight=!scene.mascot.flipX;
  p.grounded=false;
  const jump=[-350,0,200,400].map(vy=>{
   p.vy=vy;scene.syncPlayer(1);
   return {texture:scene.mascot.texture.key,frame:Number(scene.mascot.frame.name),originY:scene.mascot.originY};
  });
  return {frames,facingLeft,facingRight,jump};
 });
 expect(result.frames.map(f=>Number(f.frame))).toEqual(Array.from({length:8},(_,i)=>i));
 expect(result.frames.every(f=>f.originY===62/64)).toBe(true);
 expect(result.frames.every(f=>f.texture==='mascot-run-cycle')).toBe(true);
 expect(new Set(result.frames.map(f=>`${f.x},${f.y}`)).size).toBe(1);
 expect(result.jump.map(f=>f.frame)).toEqual([1,2,3,4]);
 expect(result.jump.every(f=>f.texture==='mascot'&&f.originY===62/64)).toBe(true);
 expect(result.facingLeft&&result.facingRight).toBe(true);
 expect(errors).toEqual([]);expect(missing).toEqual([]);
});
