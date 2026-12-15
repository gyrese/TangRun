// Pixel coordinates refer to archive-upper.png (2172 × 724).
// These accents stay inside the glazing; the upper frontage remains anonymous.
export function createArchiveLife(scene,sprite){
 const art=scene.add.graphics();
 updateArchiveLife({sprite,lifeArt:art},0,true);
 return art;
}

export function updateArchiveLife(item,time,reducedMotion=false){
 const {sprite,lifeArt:art}=item;if(!art||!sprite.active)return;
 art.setVisible(sprite.visible).setAlpha(sprite.alpha).setDepth(sprite.depth+.01);
 art.setPosition(sprite.x-sprite.displayOriginX*sprite.scaleX,sprite.y-sprite.displayOriginY*sprite.scaleY);
 art.setScale(sprite.scaleX,sprite.scaleY).setRotation(sprite.rotation);
 art.clear();if(!sprite.visible)return;
 const t=reducedMotion?0:time/1000;
 const pulse=reducedMotion?.5:.5+.5*Math.sin(t*.85);
 // A soft, steady neon tube: gentle breathing, never a full on/off flash.
 art.fillStyle(0x230b20,.48).fillRect(240,319,1690,15);
 art.fillStyle(0xff4776,.035+pulse*.025).fillRect(238,311,1694,32);
 art.fillStyle(0xff7796,.13+pulse*.08).fillRect(242,324,1686,4);
 const bays=[314,505,697,888,1080,1270];
 for(const [i,x]of bays.entries()){
  const shimmer=.025+.018*(.5+.5*Math.sin(t*.7+i));
  art.fillStyle(i<4?0xe63365:0xf17d45,shimmer).fillRect(x,440,166,240);
 }
 art.fillStyle(0xff8fb2,.08+pulse*.035).fillRect(1554,443,110,105);
}
