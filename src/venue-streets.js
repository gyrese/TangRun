import {VENUE_BASELINES} from './venue-footing.js';
// Clear street frontage, including room to approach and leave each venue.
export const VENUE_STREETS=[
 {key:'choka-bleu',left:25200,right:25900},
 {key:'le-qg',left:27350,right:28100},
 {key:'etiquette',left:28700,right:29650},
 {key:'archive',left:30700,right:31750},
 {key:'toiles-noires',left:32600,right:33600},
];
export const overlapsStreet=(left,right=left)=>VENUE_STREETS.some(s=>left<s.right&&right>s.left);

export function applyStreetSurfaces(terrain){
 const boundaries=VENUE_STREETS.flatMap(s=>[s.left,s.right]);
 const pieces=terrain.flatMap(p=>{
  const cuts=[p.x,...boundaries.filter(x=>x>p.x&&x<p.x+p.w),p.x+p.w].sort((a,b)=>a-b);
  return cuts.slice(0,-1).map((x,i)=>{
   const end=cuts[i+1],y=p.y+(x-p.x)*p.slope,y2=p.y+(end-p.x)*p.slope;
   return{...p,id:i?`${p.id}-street-${i}`:p.id,x,w:end-x,y,y2,h:900-Math.min(y,y2),...(overlapsStreet(x+.001,end-.001)?{style:'asphalt'}:{})};
  });
 });
 terrain.splice(0,terrain.length,...pieces);
}

export function clearVenueStreets(level,adventure){
 level.streetSections=VENUE_STREETS.map(s=>({...s}));
 for(const item of level.scenery)if(VENUE_BASELINES[item.key]!==undefined){
  const floor=level.terrain.find(p=>item.x>=p.x&&item.x<=p.x+p.w);
  item.y=floor.y+(item.x-floor.x)*floor.slope;
 }
 for(const [i,[x,flipX]]of [[25820,true],[27420,false],[29500,true],[30890,false],[31560,true],[32730,false]].entries()){
  const ground=level.terrain.find(p=>x>=p.x&&x<=p.x+p.w);
  level.scenery.push({id:`streetlight-${i}`,key:'streetlight-led',x,y:ground.y+(x-ground.x)*ground.slope+4,scale:.12,flipX,anchor:'absolute',authored:true});
 }
 // The elevated city route and its supports cross the facades. The ground
 // route remains continuous; the lagoon's separate loop/port route is kept.
 level.platforms=level.platforms.filter(p=>!['city','promenade'].includes(p.route)&&!overlapsStreet(p.x,p.x+p.w));
 level.movers=level.movers.filter(p=>{
  const travel=p.motion?.axis==='x'?p.motion.amplitude:0;
  return !overlapsStreet(p.x-travel,p.x+p.w+travel);
 });
 const surfaces=new Set([...level.terrain,...level.platforms].map(p=>p.id));
 for(const key of ['springs','pads'])level[key]=level[key].filter(p=>p.x!==29880&&!overlapsStreet(p.x-35,p.x+35)&&(!p.surface||surfaces.has(p.surface)));
 level.checkpoints=level.checkpoints.filter(p=>!overlapsStreet(p.x-35,p.x+35));
 adventure.enemies=adventure.enemies.filter(p=>!overlapsStreet(p.x-p.range-35,p.x+p.range+35)&&(!p.surfaceId||surfaces.has(p.surfaceId)));
 adventure.vents=adventure.vents.filter(p=>p.x<25200&&!overlapsStreet(p.x-70,p.x+70));
 adventure.monitors=adventure.monitors.filter(p=>!overlapsStreet(p.x-35,p.x+35));
 const vacoa=adventure.landmarks.find(p=>p.key==='vacoa');
 if(vacoa){const floor=level.terrain.find(p=>26380>=p.x&&26380<=p.x+p.w);Object.assign(vacoa,{x:26380,y:floor.y+(26380-floor.x)*floor.slope,scale:.3,authored:true});}
 const pirogue=adventure.landmarks.find(p=>p.key==='pirogue');
 if(pirogue)Object.assign(pirogue,{x:26620,y:600,scale:.5});
 adventure.landmarks=adventure.landmarks.filter(p=>!overlapsStreet(p.x-120,p.x+120));
 // Move the former rooftop reward onto the unobstructed ground between bars.
 const relic=adventure.relics.find(p=>p.id==='relic-10');
 if(relic){relic.x=30300;relic.y=365;}
}
