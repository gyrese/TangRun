import {ROLL_DIAMETER} from './runner-body.js';

const frames=48, key='tangue-roll';
const tau=2*Math.PI;

// Bake once per texture manager. Rotate the whole curled silhouette about the body centre.
function bakeRoll(scene){
 const source=scene.textures.get('mascot-extras').getSourceImage();
 const sheet=scene.textures.createCanvas(key,8*64,6*64);
 const c=sheet.context;
 c.imageSmoothingEnabled=false;
 for(let i=0;i<frames;i++){
  const x=i%8*64,y=Math.floor(i/8)*64,angle=tau*i/frames;
  c.save();
  c.translate(x+32,y+32);
  c.rotate(angle);
  c.fillStyle='#201626';
  c.beginPath();c.arc(0,0,20,0,tau);c.fill();
  for(let j=0;j<12;j++){
   c.save();
   c.rotate(j*tau/12+.065*Math.sin(j*2.7));
   const tip=[22,20,20,21,19,22,21,20,22,19,20,21][j];
   const wedge=(color,points)=>{
    c.fillStyle=color;c.beginPath();
    for(const [u,v] of points)c.lineTo(u,v);
    c.closePath();c.fill();
   };
   wedge('#171327',[[-11,-tip+1],[4,-19],[10,-9],[-6,-6]]);
   wedge('#6c3435',[[-8,-tip+3],[3,-17],[8,-9],[-4,-7]]);
   wedge(j===0||j===1?'#ffe09b':j===6?'#ec9d54':'#b76945',[[-8,-tip+3],[2,-17],[5,-13]]);
   wedge('#422334',[[-5,-14],[4,-11],[5,-6]]);
   c.restore();
  }
  // Fold the snout inside the contact radius so it clears the floor.
  c.save();
  c.beginPath();
  c.arc(0,0,22,0,tau);c.clip();
  c.beginPath();
  c.moveTo(-14,-3);c.lineTo(-5,-6);c.lineTo(0,-12);
  c.lineTo(18,-12);c.lineTo(31,-4);c.lineTo(31,11);
  c.lineTo(7,20);c.lineTo(-11,17);c.closePath();c.clip();
  c.drawImage(source,0,0,38,64,-32,-51,44,74);
  c.drawImage(source,38,0,26,64,12,-51,18,74);
  c.restore();
  c.restore();
  sheet.add(i,0,x,y,64,64);
 }
 sheet.refresh();
}

export function drawRoll(scene,p){
 if(!scene.textures.exists(key))bakeRoll(scene);
 // Phaser mirrors the texture after sampling it. Compensate for that mirror.
 const phase=scene.mascot.flipX?4-scene.mascotCycle.phase:scene.mascotCycle.phase;
 const frame=Math.round(phase*frames/4)%frames;
 const tilt=p.grounded||p.loop?p.angle:0;
 const r=ROLL_DIAMETER/2-1;
 scene.mascot.setTexture(key,frame).setOrigin(.5).setScale(1).setRotation(tilt)
  .setPosition(p.x+Math.sin(tilt)*r,p.feet-Math.cos(tilt)*r);
}
