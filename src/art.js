import {GROUND_Y,GOAL_X,WORLD_WIDTH,ZONES,groundAt,heightOn,movingSurfaces} from './level.js';
import {V3_KEYS,drawScenery} from './scenery.js';
import {preloadAnimation} from './living-world.js';
import {character} from './character.js';
import {contactPose,frameBounds} from './runner-pose.js';
import {advanceMascotCycle} from './mascot-animation.js';
import {preloadPropArt,drawLowGate,drawRockRail,basaltTile} from './prop-art.js';
import {prepareLoopArt,loopArtPose} from './loop-art.js';
import {terrainTextureLayout} from './terrain-texture.js';
import {paintPixelRoad} from './road-art.js';

export function preloadArt(scene){
 preloadPropArt(scene);
 preloadAnimation(scene);
 for(const key of ['ledge','bridge','loop','pinnacle'])scene.load.image(`island-${key}`,`/assets/v5/${key}.webp`);
 for(const key of ['ledge','loop','pinnacle'])scene.load.image(`volcano-${key}`,`/assets/v5/${key}-volcano.webp`);
 for(const [key,file]of Object.entries({coast:'v3/coast-wide.webp',qg:'qg-v1.webp',palm:'palm-v1.webp',arcade:'arcade-v1.webp',crate:'crate-v1.webp',planter:'planter-v1.webp',ground:'ground-v1.webp',barLogo:'logo-les-toiles-noires.png'}))scene.load.image(key,`/assets/${file}`);
 scene.load.spritesheet('mascot',character.run,{frameWidth:64,frameHeight:64});
 if(character.runCycle)scene.load.spritesheet('mascot-run-cycle',character.runCycle,{frameWidth:64,frameHeight:64});
 for(const key of V3_KEYS)if(!key.startsWith('snow')&&!scene.textures.exists(key))scene.load.image(key,`/assets/v3/${key}.${key==='streetlight-led'?'png':'webp'}`);
 scene.load.image('etiquette','/assets/v3/etiquette.png');
 scene.load.image('choka-bleu','/assets/v3/choka-bleu.png');
 scene.load.image('le-qg','/assets/v3/le-qg.png');
 scene.load.image('archive','/assets/v3/archive-upper.png');
 scene.load.image('toiles-noires-facade','/assets/v3/toiles-noires.png');
 scene.load.image('snow-bg','/assets/snow/piton-lagons-v2.png');
 scene.load.image('snow-gite','/assets/snow/gite-piton-neiges-large.png');
 scene.load.image('volcano','/assets/v3/volcano.webp');
 scene.load.image('mafate','/assets/v3/mafate-remparts.webp');
 scene.load.image('beam','/assets/v3/beam.webp');
}

export function drawBackdrop(scene){
 const coast=scene.textures.get('coast').getSourceImage(),framed=scene.textures.createCanvas('coast-framed',coast.width,540),c=framed.context;
 c.imageSmoothingEnabled=false;c.drawImage(coast,0,0,coast.width,378);
 c.drawImage(coast,0,510,coast.width,30,0,378,coast.width,162);framed.refresh();
 scene.backgrounds=['snow-bg','volcano','mafate','coast-framed'].map((key,i)=>scene.add.tileSprite(0,0,scene.scale.width,540,key).setOrigin(0).setScrollFactor(0).setDepth(-30+i).setAlpha(i===0?1:0));
 scene.background=scene.backgrounds[0];
 drawSummitShoulder(scene);
 const motes=scene.add.graphics().setScrollFactor(.12).setDepth(-10);
 for(let i=0;i<80;i++){motes.fillStyle(i%3?0xe88b5a:0xffbe77,.25);motes.fillRect((i*379+140)%3000,60+(i*53)%285,i%4?1:2,1);}
}

function drawSummitShoulder(scene){
 const start=groundAt(scene.level,80);
 if(!start)return;
 const left=start.x-590,top=heightOn(start,80)-155;
 const key='snow-summit-shoulder';
 if(!scene.textures.exists(key)){
  const width=720,height=540;
  const texture=scene.textures.createCanvas(key,width,height),ctx=texture.context;
  const ridge=[[0,156],[47,142],[83,143],[112,117],[151,109],[187,77],
   [228,70],[253,48],[274,50],[300,22],[334,17],[356,28],[380,24],
   [410,51],[433,51],[462,82],[497,87],[519,109],[543,116],[564,139],
   [577,149],[590,155],[630,155],[676,165],[720,188]];
  const traceRidge=()=>{
   ctx.beginPath();
   ctx.moveTo(...ridge[0]);
   for(const [x,y] of ridge.slice(1))ctx.lineTo(x,y);
  };
  traceRidge();
  ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();
  ctx.save();ctx.clip();
  ctx.fillStyle='#1e2d42';ctx.fillRect(0,0,width,height);
  const basalt=ctx.createPattern(basaltTile(scene),'repeat');
  basalt.setTransform(new DOMMatrix().translate(-left%340,-top%700));
  ctx.globalAlpha=.28;ctx.fillStyle=basalt;ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=.24;ctx.fillStyle='#2a3d58';ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=1;
  const faces=[
   ['#92abc044',[[112,117],[228,70],[274,50],[217,157],[184,287],[99,420],[153,245]]],
   ['#101d3177',[[274,50],[334,17],[324,128],[284,208],[268,342],[192,540],[220,326],[254,228]]],
   ['#819db83b',[[334,17],[410,51],[370,153],[391,215],[336,358],[300,382],[331,249],[312,197]]],
   ['#12223888',[[410,51],[497,87],[476,173],[447,229],[461,285],[393,459],[414,289],[401,214]]],
   ['#7895b339',[[519,109],[543,116],[564,139],[538,235],[550,295],[506,413],[508,283]]],
  ];
  for(const [color,points] of faces){
   ctx.beginPath();ctx.moveTo(...points[0]);
   for(const [x,y] of points.slice(1))ctx.lineTo(x,y);
   ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  ctx.lineJoin='bevel';
  ctx.save();ctx.translate(0,5);
  traceRidge();ctx.strokeStyle='#93b4d8';ctx.lineWidth=10;ctx.stroke();
  ctx.restore();ctx.translate(0,1.5);
  traceRidge();ctx.strokeStyle='#f0f6ff';ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
  texture.refresh();
 }
 scene.add.image(left,top,key).setOrigin(0).setDepth(3);
 const signKey='snow-summit-sign';
 if(!scene.textures.exists(signKey)){
  const sign=scene.textures.createCanvas(signKey,102,33),ctx=sign.context;
  ctx.fillStyle='#201d20';ctx.fillRect(2,3,100,30);
  const planks=['#54382d','#664133','#52362d'];
  for(const [row,color] of planks.entries()){
   const y=row*10;
   ctx.fillStyle=color;ctx.fillRect(0,y,100,9);
   ctx.fillStyle='#805a43';ctx.fillRect(1,y,98,1);
   ctx.fillStyle='#382923';ctx.fillRect(2,y+4,2,2);ctx.fillRect(95,y+4,2,2);
  }
  ctx.fillStyle='#f6ead7';
  ctx.font='bold 8px monospace';ctx.textAlign='center';
  ctx.fillText('PITON DES NEIGES',50,8);
  ctx.fillText('ALT. 3070 m',50,18);
  ctx.fillRect(30,24,40,2);
  ctx.fillRect(29,23,2,4);ctx.fillRect(31,22,2,1);ctx.fillRect(31,27,2,1);
  sign.refresh();
 }
 scene.add.image(start.x-120,top+157,signKey).setOrigin(0).setDepth(3.1);
}

export function drawPlatformArt(scene,p){
 if(p.kind==='beam'){
  drawLowGate(scene,p);return;
 }
 if(p.kind==='crate'){
  scene.crateArt??=new Map();
  const img=scene.add.image(p.x+p.w/2,p.y+p.h/2,'crate').setDisplaySize(p.w,p.h).setDepth(5);
  scene.crateArt.set(p.id,img);return;
 }
 if(p.kind==='ground'){
  const {top:minY,bottom,height:h}=terrainTextureLayout(p),key=`terrain-art-${p.id}`;
  const leftEdge=scene.level.gaps.some(([,b])=>Math.abs(b-p.x)<1),rightEdge=scene.level.gaps.some(([a])=>Math.abs(a-p.x-p.w)<1);
  const pad=18,t=scene.textures.createCanvas(key,Math.ceil(p.w)+1+pad*2,h),c=t.context; c.translate(pad,0);
  const isSnow=p.x<ZONES[1].x,isVolcano=p.x>=ZONES[1].x&&p.x<ZONES[2].x,isMafate=p.x>=ZONES[2].x&&p.x<ZONES[3].x;
  if(minY+h<bottom){
   scene.add.rectangle(p.x,minY+h-1,p.w+1,bottom-minY-h+1,isSnow?0x1e2d42:isVolcano?0x202b2e:isMafate?0x1e2e24:0x1e2c32).setOrigin(0).setDepth(4);
  }
  const asphalt=p.style==='asphalt';
  const basalt=basaltTile(scene,isVolcano);
  const isRiver=isMafate&&Math.min(p.y,p.y2)>=640&&(scene.level.rivers||[]).some(([a,b])=>p.x>=a-1&&p.x+p.w<=b+1);
  c.imageSmoothingEnabled=false;c.beginPath();c.moveTo(0,p.y-minY);c.lineTo(p.w,p.y2-minY);
  if(rightEdge){c.quadraticCurveTo(p.w+14,p.y2-minY+3,p.w+14,p.y2-minY+24);for(let y=40;y<h;y+=12)c.lineTo(p.w+10+4*Math.sin(y*.08)+2*Math.sin(y*.21),y);}
  c.lineTo(p.w+(rightEdge?12:0),h);c.lineTo(leftEdge?-12:0,h);
  if(leftEdge){for(let y=h-12;y>24;y-=12)c.lineTo(-10-4*Math.sin(y*.08)-2*Math.sin(y*.21),y);c.quadraticCurveTo(-14,p.y-minY+3,0,p.y-minY);}
  c.closePath();c.save();c.clip();
  c.fillStyle=isSnow?'#1e2d42':isVolcano?'#202b2e':isMafate?'#1e2e24':'#1e2c32';c.fillRect(-pad,0,p.w+1+pad*2,h);
  if(basalt){const pattern=c.createPattern(basalt,'repeat');pattern.setTransform(new DOMMatrix().translate(-p.x%340,-minY%700));c.fillStyle=pattern;c.globalAlpha=isSnow?.28:isVolcano?.32:.22;c.fillRect(-pad,0,p.w+1+pad*2,h);c.globalAlpha=1;}
  c.fillStyle=isSnow?'#2a3d58':isVolcano?'#2b161b':isMafate?'#183b2e':'#14282b';c.globalAlpha=.24;c.fillRect(-pad,0,p.w+1+pad*2,h);c.globalAlpha=1;
  if(asphalt){
   paintPixelRoad(c,p,minY);
   c.restore();t.refresh();scene.add.image(p.x-pad,minY,key).setOrigin(0).setDepth(4);return;
  }
  if(isRiver){
   // Rivière des Galets: a shallow water film over a pebble bed.
   c.strokeStyle='#6f736c';c.lineWidth=16;c.beginPath();c.moveTo(0,p.y-minY+9);c.lineTo(p.w,p.y2-minY+9);c.stroke();
   for(let x=0;x<p.w;x+=5){const n=Math.floor(p.x+x),y=p.y+(x/p.w)*(p.y2-p.y)-minY+6+(n*7)%10;c.fillStyle=['#9a9a8e','#b8b5a6','#5d6159','#8c8f86'][n%4];c.fillRect(x,y,3+n%3,2);}
   c.strokeStyle='#3d8aa0';c.lineWidth=5;c.beginPath();c.moveTo(0,p.y-minY+2.5);c.lineTo(p.w,p.y2-minY+2.5);c.stroke();
   c.strokeStyle='#c8f2ed';c.lineWidth=1;c.beginPath();c.moveTo(0,p.y-minY+.5);c.lineTo(p.w,p.y2-minY+.5);c.stroke();c.restore();t.refresh();
   scene.add.image(p.x-pad,minY,key).setOrigin(0).setDepth(4);return;
  }
  c.strokeStyle=isSnow?'#93b4d8':isVolcano?'#804c42':isMafate?'#58764d':'#6b7357';c.lineWidth=10;c.beginPath();c.moveTo(0,p.y-minY+5);c.lineTo(p.w,p.y2-minY+5);c.stroke();
  c.strokeStyle=isSnow?'#f0f6ff':isVolcano?'#99775c':isMafate?'#96ba6e':'#c2ab78';c.lineWidth=3;c.beginPath();c.moveTo(0,p.y-minY+1.5);c.lineTo(p.w,p.y2-minY+1.5);c.stroke();c.restore();t.refresh();
  scene.add.image(p.x-pad,minY,key).setOrigin(0).setDepth(4);return;
 }
 const bridge=p.style==='ropebridge'||p.style==='comics'||p.style==='gameshop';
 const route=scene.level.platforms.filter(q=>q.kind==='roof'&&q.route===p.route);
 const index=route.indexOf(p),first=index===0,last=index===route.length-1;
 const fixedSupports=Array.isArray(p.editorSupports);
 if(fixedSupports)for(const side of p.editorSupports){const x=side==='left'?p.x+8:side==='right'?p.x+p.w-8:p.x+p.w/2;drawRockSupport(scene,x,(p.rail&&side==='right'?p.y2:p.y)+(p.rail?10:4));}
 if(p.rail){
  drawRockRail(scene,p);
  const previous=route[index-1],next=route[index+1];
  const supportInterval=p.style==='basalt'?(!previous||Math.floor(previous.x/720)!==Math.floor(p.x/720)):index%6===0;
  if(!fixedSupports&&(!previous||previous.x+previous.w<p.x-1||supportInterval))drawRockSupport(scene,p.x+12,p.y+10);
  if(!fixedSupports&&(!next||next.x>p.x+p.w+1))drawRockSupport(scene,p.x+p.w-12,p.y2+10);
  return;
 }
 if(bridge){
  if(!fixedSupports&&first)drawRockSupport(scene,p.x+8,p.y+4);
  if(!fixedSupports&&last)drawRockSupport(scene,p.x+p.w-8,p.y+4);
  const scale=p.w/683;
  scene.add.image(p.x,p.y-128*scale,'island-bridge').setOrigin(0).setScale(scale).setDepth(2);
 }else{
  if(!fixedSupports&&(first||last||index%3===0))drawRockSupport(scene,p.x+p.w/2,p.y+4);
  const scale=p.w/779,tex=p.x>=ZONES[1].x&&p.x<ZONES[2].x&&scene.textures.exists('volcano-ledge')?'volcano-ledge':'island-ledge';
  scene.add.image(p.x,p.y-27*scale,tex).setOrigin(0).setScale(scale).setDepth(3);
 }
}

function drawRockSupport(scene,x,y){
 const floor=groundAt(scene.level,x);if(!floor)return;
 const bottom=heightOn(floor,x),h=Math.max(24,bottom-y);
 const key=`support-${Math.round(x)}-${Math.round(y)}`;
 if(scene.textures.exists(key))scene.textures.remove(key);
 const width=132,t=scene.textures.createCanvas(key,width,Math.ceil(h)),c=t.context;
 const volcanic=x>=ZONES[1].x&&x<ZONES[2].x;
 const source=scene.textures.get(volcanic?'volcano-pinnacle':'island-pinnacle').getSourceImage();
 c.imageSmoothingEnabled=false;
 // Overlap complete rock silhouettes. Variable widths, offsets and orientation
 // produce a buttress of rounded boulders instead of a stretched rectangular crop.
 const step=104,count=Math.ceil(h/step),phase=Math.abs(Math.floor(x/31));
 for(let i=count-1;i>=0;i--){
  const y0=i*step-22,w=86+12*Math.sin(phase+i*2.3)+(i===count-1?12:0);
  const rockHeight=source.height*w/source.width;
  const offset=5*Math.sin(phase*.7+i*1.9),flip=(phase+i)%2===0;
  c.save();c.translate(width/2+offset,y0);
  if(flip)c.scale(-1,1);
  c.drawImage(source,-w/2,0,w,rockHeight);
  c.restore();
 }
 t.refresh();scene.add.image(x-width/2,y,key).setOrigin(0).setDepth(1);
}

export function drawStreet(scene){drawScenery(scene,scene.level);}

export function updateMascot(scene){
 const p=scene.renderRunner??scene.runner;
 if(!p.loop&&Math.abs(p.vx)>5)scene.mascot.setFlipX(p.vx<0);
 scene.mascotCycle=advanceMascotCycle(scene.mascotCycle,p,scene.visualClock,scene.runner);
 const cycleFrame=Math.floor(scene.mascotCycle.phase);
 if(p.loop){
  scene.mascot.setTexture('mascot-extras',scene.reducedMotion?cycleFrame:0);
  placeMascotOnSurface(scene,p);
  return;
 }
 const visualTime=scene.visualClock;
 const idle=p.grounded&&Math.abs(p.vx)<20;
 if(p.sliding){
  scene.mascot.setTexture('mascot-extras',scene.reducedMotion?cycleFrame:0);
 }else{
  const landing=p.grounded&&visualTime-(scene.landedAt??-1000)<120;
  const special=scene.mode==='finished'?7:landing?6:idle?(visualTime%3800>3620?5:4):null;
  if(special!==null)scene.mascot.setTexture('mascot-extras',special);
  else if(!p.grounded&&character.airFrames)scene.mascot.setTexture('mascot',1+Number(p.vy>=-140)+Number(p.vy>=100)+Number(p.vy>=330));
  else if(p.grounded&&character.runCycle)scene.mascot.setTexture('mascot-run-cycle',Math.floor(scene.mascotCycle.phase*character.runFrames/4));
  else scene.mascot.setTexture('mascot',!p.grounded?5:1+cycleFrame);

 }
 placeMascotOnSurface(scene,p);
}

function placeMascotOnSurface(scene,p){
 const sprite=scene.mascot,frame=sprite.frame,key=`${sprite.texture.key}:${frame.name}`;
 scene.mascotBounds??=new Map();
 if(!scene.mascotBounds.has(key)){
  const canvas=document.createElement('canvas');canvas.width=frame.cutWidth;canvas.height=frame.cutHeight;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.drawImage(frame.source.image,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,0,0,canvas.width,canvas.height);
  scene.mascotBounds.set(key,frameBounds(c.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height));
 }
 // A run sheet has a shared ground line: anchoring each airborne shoe to the
 // floor cancels its flight and makes the torso jump between differently bent legs.
 const bounds=scene.mascotBounds.get(key);
 const baseline=sprite.texture.key==='mascot-run-cycle'||(sprite.texture.key==='mascot'&&character.airFrames)
  ?character.runBaseline:null;
 const contactBounds=baseline?{...bounds,bottom:baseline}:bounds;
 const pose=contactPose(p,contactBounds,frame.cutHeight);
 if((p.loop||p.sliding)&&!scene.reducedMotion){
  // Rotate around the visible ball, preserving the contact point on slopes.
  const radius=(bounds.bottom-bounds.top)*pose.scale/2;
  pose.originY=(bounds.top+bounds.bottom)/(2*frame.cutHeight);
  pose.x+=Math.sin(pose.rotation)*radius;
  pose.y-=Math.cos(pose.rotation)*radius;
  // Linger in profile, then tuck through the inverted part of the roll.
  const spin=scene.mascotCycle.phase*Math.PI/2;
  pose.rotation+=spin-.72*Math.sin(spin);
 }
 sprite.setOrigin(.5,pose.originY).setScale(pose.scale).setRotation(pose.rotation).setPosition(pose.x,pose.y);
}

export function drawCourseMechanisms(scene){
 scene.movingArt=new Map();
 for(const p of movingSurfaces(scene.level,0)){
  const g=scene.add.container(p.x+p.w/2,p.y).setDepth(5);
  if(p.x>=ZONES[3].x&&scene.textures.exists('footbridge')){
   g.add(scene.add.image(-p.w/2,-16,'footbridge').setOrigin(0).setDisplaySize(p.w,52));
  }else if(p.x>=ZONES[2].x&&scene.textures.exists('ropebridge')){
   g.add(scene.add.image(-p.w/2,-24,'ropebridge').setOrigin(0).setDisplaySize(p.w,54));
  }else{
   const scale=p.w/779,tex=p.x>=ZONES[1].x&&p.x<ZONES[2].x&&scene.textures.exists('volcano-ledge')?'volcano-ledge':'island-ledge';
   g.add(scene.add.image(-p.w/2,-27*scale,tex).setOrigin(0).setScale(scale));
  }
  scene.movingArt.set(p.id,g);
 }
 for(const l of scene.level.loops){
  const tex=l.x>=ZONES[1].x&&l.x<ZONES[2].x&&scene.textures.exists('volcano-loop')?'volcano-loop':'island-loop';
  const pose=loopArtPose(l);
  scene.add.image(pose.x,pose.y,prepareLoopArt(scene,tex)).setOrigin(pose.originX,pose.originY).setScale(pose.scale).setDepth(2);
 }
}

export function updateCourseMechanisms(scene){
 const time=scene.renderRunner?.simTime??scene.runner?.simTime??scene.clock/1000;
 for(const p of movingSurfaces(scene.level,time)){
  const g=scene.movingArt.get(p.id);if(g)g.setPosition(p.x+p.w/2,p.y);
 }
}
