// Discrete pixels, stable in world coordinates across terrain seams.
export function paintPixelRoad(c,p,minY){
 const yAt=x=>Math.floor(p.y+x*p.slope-minY);
 const grain=['#363b40','#24292f','#41464a'];
 for(let x=0;x<p.w;x++){
  const world=Math.floor(p.x+x),y=yAt(x);
  c.fillStyle='#2d3238';c.fillRect(x,y,1,26);
  // Thin stone sidewalk edge, followed by the granular asphalt surface.
  c.fillStyle=world%28===0?'#373e43':'#666e70';c.fillRect(x,y,1,2);
  c.fillStyle='#20272c';c.fillRect(x,y+2,1,1);
  for(let dy=4;dy<23;dy++){
   const hash=((world*73856093)^(dy*19349663))>>>0;
   if(hash%9<2){c.fillStyle=grain[hash%3];c.fillRect(x,y+dy,1,1);}
  }
  // A worn, muted lane dash, with small breaks rather than a bright solid bar.
  if(world%96<24&&world%7!==0){c.fillStyle=world%3?'#96968a':'#777c76';c.fillRect(x,y+12,1,1);}
  c.fillStyle=world%22<2?'#252c32':world%44<22?'#4b5358':'#454d52';c.fillRect(x,y+24,1,4);
  c.fillStyle='#20282d';c.fillRect(x,y+28,1,2);
 }
}
