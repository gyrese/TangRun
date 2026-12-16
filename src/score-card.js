import {formatTime} from './level.js';

export function downloadScore({ms,emblems,rank,name,date},cover){
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=1200;
 const ctx=canvas.getContext('2d');
 const label=(value,x,y,size,color='#fff3cf',width=1080)=>{
  ctx.font='900 '+size+'px Arial, sans-serif';
  ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(value,x,y,width);
 };
 ctx.fillStyle='#071e32';ctx.fillRect(0,0,1200,1200);
 if(cover.naturalWidth)ctx.drawImage(cover,0,0,1200,630);
 else label('TangRun',600,350,160,'#ffda80');
 ctx.fillStyle='#ffda80';ctx.fillRect(0,630,1200,8);
 label(name||'COURSE SOLO',600,722,64);
 label(formatTime(ms),600,858,138,'#ffda80');
 label(name?'RANG À L’ENREGISTREMENT':rank?'RANG PROVISOIRE':'CLASSEMENT',320,935,30,'#80e3d1',540);
 label('EMBLÈMES',880,935,30,'#80e3d1');
 label(rank?(rank===1?'1er':rank+'e'):'Non classé',320,1025,76);
 label(String(emblems),880,1025,76);
 const stamp=date.toLocaleString('fr-FR',{timeZone:'Indian/Reunion',dateStyle:'short',timeStyle:'short'});
 label('LES TOILES NOIRES   •   '+stamp+'   •   La Réunion',600,1140,34);
 const preview=document.createElement('dialog');
 preview.style.cssText='width:min(86vw,58vh,520px);padding:10px;background:#071e32;border:2px solid #ffda80;color:white;text-align:center';
 const image=new Image();
 image.alt='Score TangRun '+formatTime(ms);
 image.style.width='100%';
 image.src=canvas.toDataURL('image/png');
 const hint=document.createElement('p');
 hint.style.font='14px Arial';
 hint.textContent='Appui long ou clic droit sur l’image pour l’enregistrer.';
 const close=document.createElement('button');
 close.textContent='FERMER';
 close.className='secondary-button';
 close.onclick=()=>preview.close();
 preview.onclose=()=>preview.remove();
 preview.append(image,hint,close);
 document.body.append(preview);
 preview.showModal();
 const link=document.createElement('a');
 link.download='TangRun-'+ms+'ms.png';
 link.href=image.src;
 document.body.append(link);link.click();link.remove();
}
