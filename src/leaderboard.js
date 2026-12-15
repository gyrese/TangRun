import {formatTime} from './level.js';

export function visibleLeaderboardRows(rows){
 return rows.filter(row=>typeof row?.name==='string'&&row.name.trim()&&row.name.trim().toUpperCase()!=='ANONYME').slice(0,10);
}

export function createLeaderboardUI(){
 const $=id=>document.getElementById(id);
 let run=null,lastFinish=null,version=0,atFinish=false;
 const api=async(path,data)=>{
  const response=await fetch(`/api/${path}`,{method:data?'POST':'GET',cache:'no-store',headers:data?{'Content-Type':'application/json'}:undefined,body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(10000)});
  const value=await response.json();if(!response.ok)throw Error(value.error||'Classement indisponible.');return value;
 };
 function render(data){
  const rows=visibleLeaderboardRows(data.top);
  $('leaderboard-rows').replaceChildren();
  for(let i=0;i<10;i++){
   const row=rows[i],tr=document.createElement('tr');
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
   if(current!==version)return;render(result);$('record-form').hidden=true;rank(`TON DERNIER RUN : ${result.rank===1?'1ER':`${result.rank}E`}`);
  }catch(error){if(current===version)$('record-message').textContent=error.message;}
  finally{if(current===version)$('save-record').disabled=false;}
 });
 render({top:[],total:0});refresh();
 return {
  refresh,
  start(eligible){
   version++;atFinish=false;lastFinish=null;$('record-form').hidden=true;$('record-message').textContent='';$('save-record').disabled=false;
   run=eligible?api('runs',{}).catch(()=>null):null;
  },
  async finish(ms,emblems){
   const current=version,pending=run;run=null;if(!pending)return;atFinish=true;
   rank('CLASSEMENT EN COURS…');
   try{
    const session=await pending;if(!session)throw Error('Classement indisponible pour ce run.');
    const result=await api(`runs/${session.id}/finish`,{ms:Math.floor(ms),emblems});if(current!==version)return;
    lastFinish={id:session.id};render(result);rank(result.rank<=10?'TOP 10 · AJOUTE TON PSEUDO':`TON TEMPS : ${result.rank}E`);
    if(result.rank<=10&&atFinish){$('record-form').hidden=false;$('record-name').value='';$('record-name').focus({preventScroll:true});}
   }catch(error){if(current===version)rank(error.message);}
  },
  leaveFinish(){atFinish=false;$('record-form').hidden=true;}
 };
}
