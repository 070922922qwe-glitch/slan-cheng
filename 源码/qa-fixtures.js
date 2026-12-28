function previewScene(where,n){
 if(!preview)homeSave=remember()
 preview=true;S=fresh();save6=save7=null
 const d='001101',r='110110'
 for(let j=0;j<n-1;j++){S.d.push(d[j]==='1');S.r.push(r[j]==='1')}
 S.initial=S.r.slice();if(n===4&&where==='ward')S.apple=true;if(n===1&&where==='ward')S.read=true;S.door=where==='ward'&&n!==7
 if(where==='ward'&&n===7)S.closed=true
 load(where,n,where==='ward'&&n===7?'hall':'front')
 if(n===7&&where==='ward')say('预览记录允许检查四条路线。门由她从里面打开。')
}
function playTest(){leaveTitle();preview=false;S=fresh();load('ward',1)}
