import {ROLL_DIAMETER} from './runner-body.js';
// Drive the stride by distance travelled, not wall-clock speed buckets. The
// four-phase contract maps evenly to both eight- and sixteen-frame sheets.
export function advanceMascotCycle(previous, runner, time, identity=runner) {
 const speed=Math.abs(runner.loop?.entry??runner.vx);
 const mode=runner.loop||runner.sliding&&speed>12?'roll':runner.grounded&&speed>20?'run':'still';
 const sameRunner=previous?.runner===identity;
 const dt=sameRunner?Math.max(0,Math.min(100,time-previous.time))/1000:0;
 const continuing=sameRunner&&previous.mode===mode;
 let distance=speed*dt;
 if(Number.isFinite(runner.x)&&Number.isFinite(previous?.x)){
  const dx=runner.x-previous.x,dy=(runner.loop||runner.grounded&&previous.grounded)?runner.feet-previous.feet:0;
  distance=Math.hypot(dx,Number.isFinite(dy)?dy:0);
  // Respawns and test teleports reset the cycle rather than spinning the feet.
  if(distance>120)distance=0;
 }
 // Use the circumference of the curled body. Keep loop spin continuous across the apex.
 const rolling=mode==='roll';
 const direction=rolling&&!runner.loop&&runner.vx<0?-1:1;
 const stride=rolling?Math.PI*ROLL_DIAMETER:144;
 // Keep the poses readable at boost speed while retaining distance-driven steps.
 const advance=continuing&&dt>0?direction*Math.min(distance*4/stride,(rolling?16:13)*dt):0;
 return {runner:identity,time,mode,x:runner.x,feet:runner.feet,grounded:runner.grounded,
  phase:mode==='still'?0:((continuing?previous.phase:0)+advance+4)%4};
}
