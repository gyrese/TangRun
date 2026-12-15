import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildLevel,GOAL_X,groundAt,heightOn} from '../src/level.js';
import {BAR_FACADE_SCALE} from '../src/bar-arrival.js';
import {VENUE_KEYS} from '../src/scenery.js';
import {overlapsStreet} from '../src/venue-streets.js';

test('Saint-Gilles venues have clear space and complete flat foundations',()=>{
 const level=buildLevel(),assets=JSON.parse(fs.readFileSync(new URL('../assets/manifest-v3.json',import.meta.url)));
 const venues=level.scenery.filter(p=>VENUE_KEYS.includes(p.key)).map(p=>({...p,width:assets.find(a=>a.key===p.key).size[0]*p.scale}));
 assert.equal(venues.length,4);
 venues.push({key:'toiles-noires',x:GOAL_X+70,y:450,width:1673*BAR_FACADE_SCALE});
 for(const p of venues){
  const base=groundAt(level,p.x),left=groundAt(level,p.x-p.width/2),right=groundAt(level,p.x+p.width/2);
  assert.ok(base&&left&&right,`${p.key} needs a complete ground footprint`);
  assert.equal(left.slope,0);assert.equal(right.slope,0);
  assert.equal(base.style,'asphalt');
  assert.equal(heightOn(left,p.x-p.width/2),heightOn(right,p.x+p.width/2));
  assert.equal(p.y,heightOn(base,p.x),`${p.key} anchors exactly to the ground`);
  // Check every terrain piece under the whole image and 40px either side.
  const min=p.x-p.width/2-40,max=p.x+p.width/2+40;
  for(const floor of level.terrain.filter(s=>s.x<max&&s.x+s.w>min)){
   assert.equal(floor.slope,0,`${p.key} overlaps a ramp at ${floor.x}`);
   assert.equal(floor.y,p.y,`${p.key} needs one level foundation`);
  }
 }
 venues.sort((a,b)=>a.x-b.x);
 for(let i=1;i<venues.length;i++){
  const previous=venues[i-1],current=venues[i];
  const clear=current.x-current.width/2-(previous.x+previous.width/2);
  const minimum=previous.key==='le-qg'&&current.key==='etiquette'?900:previous.key==='archive'||current.key==='archive'?1100:1400;
  assert.ok(clear>=minimum,`${previous.key}/${current.key} have only ${clear}px between them`);
 }
});

test('bar streets exclude obstacles, overhead supports, patrols and foreground clutter',()=>{
 const l=buildLevel();
 assert.equal(l.streetSections.length,5);
 const lamps=l.scenery.filter(p=>p.key==='streetlight-led');
 assert.equal(lamps.length,6);
 for(const lamp of lamps){assert.ok(overlapsStreet(lamp.x));assert.equal(groundAt(l,lamp.x).style,'asphalt');}
 for(const p of l.platforms)assert.ok(!overlapsStreet(p.x,p.x+p.w),p.id);
 for(const p of l.movers){const travel=p.motion.axis==='x'?p.motion.amplitude:0;assert.ok(!overlapsStreet(p.x-travel,p.x+p.w+travel),p.id);}
 for(const p of [...l.springs,...l.pads,...l.adventure.monitors,...l.adventure.vents,...l.tokens,...l.checkpoints,...l.signs])assert.ok(!overlapsStreet(p.x-20,p.x+20),`Object at ${p.x}`);
 for(const p of l.adventure.enemies)assert.ok(!overlapsStreet(p.x-p.range-35,p.x+p.range+35),p.id);
 for(const p of l.terrain)assert.equal(p.style==='asphalt',overlapsStreet(p.x+.001,p.x+p.w-.001),`Paving outside bar frontage at ${p.x}`);
 assert.ok(!l.platforms.some(p=>['city','promenade'].includes(p.route)));
});
