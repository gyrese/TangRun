import {downloadScore} from './score-card.js';
import {formatTime} from './level.js';

export function visibleLeaderboardRows(rows){
 return rows.filter(row=>typeof row?.name==='string'&&row.name.trim()&&row.name.trim().toUpperCase()!=='ANONYME').slice(0,10);
}

export function createLeaderboardUI(){
 const $=id=>document.getElementById(id);
 let run=null,lastFinish=null,version=0,atFinish=false;
 const save=$('download-score'),cover=new Image();
 let score=null;
 save.onclick=()=>{if(score)downloadScore(score,cover);};
 function resetScore(){save.hidden=true;score=null;}
 const api=async(path,data)=>{
  const response=await fetch(`/api/${path}`,{method:data?'POST':'GET',cache:'no-store',headers:data?{'Content-Type':'application/json'}:undefined,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(10000)});
  const value=await response.json();if(!response.ok)throw Error(value.error||'Classement indisponible.');return value;
 };
 function render(data,highlight){
  const rows=visibleLeaderboardRows(data.top);
  $('leaderboard-rows').replaceChildren();
  for(let i=0;i<10;i++){
   const row=rows[i],tr=document.createElement('tr');
   tr.classList.toggle('empty-place',!row);
   if(row&&highlight===i+1)tr.setAttribute('aria-current','true');
   for(const value of [String(i+1).padStart(2,'0'),row?.name??'—',row?.emblems??'—',row?formatTime(row.ms):'— — : — —']){const td=document.createElement('td');td.textContent=value;tr.append(td);}
   $('leaderboard-rows').append(tr);
  }
  $('leaderboard-status').textContent=rows.length?'':'À toi de signer le premier chrono.';
  $('leaderboard-status').hidden=!!rows.length;
 }
 async function refresh(){try{render(await api('leaderboard'));}catch{$('leaderboard-status').hidden=false;$('leaderboard-status').textContent='Classement indisponible. Réessaie dans un instant.';}}
 function rank(value){$('last-run-rank').hidden=false;$('last-run-rank').textContent=value;}
 $('record-form').addEventListener('submit',async event=>{
  event.preventDefault();if(!lastFinish||!$('record-form').reportValidity())return;
  const current=version,id=lastFinish.id;$('save-record').disabled=true;$('record-message').textContent='Enregistrement…';
  try{
   const result=await api(`runs/${id}/name`,{name:$('record-name').value});
   if(current!==version||!atFinish)return;
   const row=result.top[result.rank-1];
   score={...score,...row,rank:result.rank,date:new Date()};
   render(result,result.rank);$('record-form').hidden=true;rank(`Ton classement · ${result.rank===1?'1ER':`${result.rank}E`}`);
  }catch(error){if(current===version)$('record-message').textContent=error.message;}
  finally{if(current===version)$('save-record').disabled=false;}
 });
 render({top:[],total:0});refresh();
 return {
  refresh,
  start(eligible){
   resetScore();version++;atFinish=false;lastFinish=null;$('record-form').hidden=true;$('record-message').textContent='';$('save-record').disabled=false;
   run=eligible?api('runs',{}).catch(()=>null):null;
  },
  async finish(ms,emblems){
   const current=version,pending=run;run=null;atFinish=true;
   cover.src='/assets/tangrun-social-cover.jpg';
   score={ms:Math.floor(ms),emblems,date:new Date()};
   save.hidden=false;save.disabled=!!pending;
   if(!pending)return;
   rank('CLASSEMENT EN COURS…');
   try{
    const session=await pending;if(!session)throw Error('Classement indisponible pour ce run.');
    const result=await api(`runs/${session.id}/finish`,{ms:Math.floor(ms),emblems});if(current!==version)return;
    if(!atFinish)return;score.rank=result.rank;lastFinish={id:session.id};render(result);rank(result.rank<=10?`Place provisoire · ${result.rank===1?'1er':result.rank+'e'}`:`Ta place · ${result.rank}e`);
    if(result.rank<=10&&atFinish){$('record-form').hidden=false;$('record-name').value='';if(matchMedia('(pointer: fine)').matches)$('record-name').focus({preventScroll:true});}
   }catch(error){if(current===version&&atFinish)rank(error.message);}
   finally{if(current===version)save.disabled=false;}
  },
  leaveFinish(){resetScore();atFinish=false;$('record-form').hidden=true;}
 };
}
