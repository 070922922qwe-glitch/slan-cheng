let keys={},yaw=0,pitch=0,focus=null,modal=false,walker=0,duck=false,zoom=false,seat=null,detached=false,drag=null,busy=false,arrive=0,assist=true,offline=false
let acts=[],hover=0,subtitleUntil=0,homeSave=null,preview=false,mouseLook=false,follow=false

const labels={intro:'白瓷之城',archive:'事故回放',ward:'707 号病房',home:'观察员的家',rain:'面包店前',after:'三年后 · 公寓',run:'紧急出院通道',museum:'美术馆寄存处',cross:'一周后 · 路口',roof:'疗养院屋顶'}
function sfx(type){
 if(!ctx||muted)return
 function hit(f,a,d,delay=0,to=f*.52,wave='sine'){
 const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mix.fx);o.start(t);o.stop(t+d+.01)
 }
 if(type==='drip'){hit(850,.011,.13,0,1331)}
 else if(type==='step'){let f=area==='home'?125:171;hit(f+Math.random()*10,.043,.16);rustle(area==='rain'?1790:690,.105,.18);rustle(1280,.037,.085,.092)}
 else if(type==='knock'){for(let i of [0,.25]){hit(276,.105,.133,i);hit(442,.032,.085,i+.011)}}
 else if(type==='heart'){hit(80,.079,.17,0,44);hit(97,.044,.112,.136,59)}
 else if(type==='tick'){hit(1142,.009,.065);hit(272,.008,.061)}
 else if(type==='ring'){hit(1265,.03,.82,0,1259);hit(2302,.008,.713,0,2303)}
 else if(type==='water'){for(let i=0;i<12;i++)hit(200+Math.random()*240,.011,.15,i*.051,730)}
 else if(type==='paper'){rustle(2310,.068,.21);rustle(3160,.05,.18,.102)}
 else {hit(157,.104,.23);hit(71,.063,.4,.084);hit(872,.034,.123,.167)}
}
function hud(){
 const subtitle={intro:'06 : 00',archive:'2.00 s',home:day===7?'08 : 59':day===1?'08 : 35':'22 : 15',ward:day===7?'09 : 00':S.done?'09 : 15':'09 : 00',after:'09 : 00',roof:'落日未结束',cross:'0.00 s',museum:'寄存牌  37',run:'09 : 01',rain:'12 s'}
 $('#place').innerHTML=labels[area]+'<small>'+(preview?'回忆　':'')+(day<7||['ward','home'].includes(area)?'第'+numeral[day]+'日　':'')+subtitle[area]+'</small>'
 $('#pulse').innerHTML=day===7?'':'<svg width="86" height="24" viewBox="0 0 86 24"><path d="M1 13H24L28 10 31 14 35 12 39 2 43 21 47 11 51 13H59L63 10 68 13H85" fill="none" stroke="currentColor"/></svg> '+[60,60,61,63,74,82,72][day]+' BPM'
 $('#pulse').style.color=day>=4?'#ffcfaa':'#eef1f1'
}
function load(where='ward',n=day,entry='front'){
 area=where;day=n;caseFrame=false;$('#bleach').style.opacity=0;$('#echo').hidden=true;$('#evidence').hidden=true;cam.fov=baseFov();cam.updateProjectionMatrix();replay=0;$('#scrub').hidden=true;prepare();keys={};focus=null;seat=null;duck=zoom=false;busy=false;follow=false;arrive=time;delaySample=24;subtitleUntil=0;$('#sub').textContent='';$('#hint').textContent='';$('#target').hidden=true
 grade.uniforms.flash.value=grade.uniforms.sunset.value=0
 cam.position.set(.12,1.57,4.47);yaw=.028;pitch=.042
 if(area==='ward')ward();else explore()
 if(entry==='hall'){cam.position.set(.06,1.58,6.65);pitch=.16;yaw=0}
 clearFocus();firstPerson();setupStory();look();scene.updateMatrixWorld(true);rigid(scene);renderer.shadowMap.needsUpdate=true;hud()
 const shade=$('#shotFade');shade.classList.remove('reveal');void shade.offsetHeight;shade.classList.add('reveal')
}
function renew(){refreshRoom();hud()}
function sitAt(x,z,h=1.18){if(!seat)seat={v:cam.position.clone(),yaw,pitch,h};cam.position.set(x,h,z);pitch=.018;yaw=0;look()}
function stand(){if(seat){cam.position.copy(seat.v);yaw=seat.yaw;pitch=seat.pitch;seat=null;look()}}
function say(text,duration=4.2){$('#sub').textContent=text;subtitleUntil=time+duration}
function ask(title,body,actions,many=false,location=labels[area]){
 $('#controls').replaceChildren();$('#sheet').classList.remove('library');modal=true;keys={};zoom=false;drag=null;hover=0;acts=actions
 if(document.pointerLockElement)document.exitPointerLock()
 $('#sheet').hidden=false;$('#sheet').classList.toggle('record',/日报|签收|黄票|手账|页边|患者意见|意见栏/.test(title));$('#hud').hidden=true
 $('#sheet').classList.toggle('portrait',!!ref.face&&/^(同步校验|借我一只手|床沿|隔着玻璃|傍晚|清算椅|患者意见)$/.test(title))
 if($('#sheet').classList.contains('portrait')){ref.framing={yaw,pitch,fov:cam.fov}}
 $('article').classList.toggle('many',many);$('header').textContent='S L Á N　 /　'+location+'　　 0'+day
 $('h1').textContent=title;$('p').textContent=body
 let a=$('#actions');a.replaceChildren()
 actions.forEach(([s],i)=>{let b=document.createElement('button'),k=document.createElement('span');k.textContent=i<9?'0'+(i+1):i+1;b.append(k,s);b.onpointerenter=()=>markOption(i);b.onclick=()=>choose(i);a.appendChild(b)})
 $('article').scrollTop=0;markOption(0)
}
function markOption(i){
 hover=i
 if($('article').classList.contains('many')){
  $('header').textContent=i<6?(S.initial[i]?'黄票　'+reports[i][1]:'原报　'+reports[i][0]+'　／　'+(S.r[i]?'已撤回':'已登记')):'S L Á N　 /　 707 号病房　　 06'
 }
 if($('#sheet').classList.contains('library')){
  const note=acts[i]?.[2]
  $('header').textContent=note?'页边　／　'+note:'S L Á N　 /　 观察手账'
 }
 Array.from($('#actions').children).forEach((b,j)=>b.classList.toggle('selected',i===j))
}
function cancelSheet(){
 const heading=$('h1').textContent
 closeSheet()
 if(heading==='第一段　预览')S.lever=false
 if(heading==='床沿')stand()
 if(heading==='巡房'||heading==='门口有人')say('巡房员还在门外。走近她，再决定画的去留。')
}
function closeSheet(lock=true){
 if(ref.framing){({yaw,pitch}=ref.framing);cam.fov=ref.framing.fov;cam.updateProjectionMatrix();delete ref.framing;look()}
 delete ref.patrol;modal=false;$('#sheet').hidden=true;$('#hud').hidden=detached||titleUp||!!talking;acts=[];keys={}
 if(!titleUp&&!talking&&!S.end)query()
 if(lock&&mouseLook)lockMouse()
}
function choose(i){if(!acts[i])return;let fn=acts[i][1];rustle(980,.056,.09);closeSheet(false);fn();if(!modal&&mouseLook&&!talking)lockMouse();hud()}
function lockMouse(){if((typeof touchMode!=='undefined'&&touchMode)||!mouseLook||modal||titleUp||caseFrame||talking||document.pointerLockElement)return;try{canvas.requestPointerLock?.()?.catch(()=>{if(!modal&&!talking&&!titleUp)say('按 E 互动，方向键也能环视。',2)})}catch{mouseLook=false}}
$('footer').onclick=cancelSheet
function look(){pitch=Math.max(-1.472,Math.min(1.472,pitch));cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()}
function move(x,z){const [x1,x2,z1,z2]=bounds
 if(x<x1||x>x2||z<z1||z>z2)return
 if(walls.some(w=>Math.abs(x-w.x)<w.w&&Math.abs(z-w.z)<w.d&&
 (Math.abs(cam.position.x-w.x)>=w.w||Math.abs(cam.position.z-w.z)>=w.d)))return
 cam.position.x=x;cam.position.z=z
}
// Share availability between the reticle, the route marker and keyboard focus.
function available(p){
 if(busy||S.end)return false
 const id=p.id
 if(area==='home')return id!=='journal'||!S.closed
 if(area==='after')return !(id==='sink'&&S.warm||id==='corner'&&S.bowl)
 if(area!=='ward')return !(id==='pool'&&(S.splash||S.pass))
 if(S.glass)return id==='seat'
 if(S.spring)return id==='door'
 switch(id){
 case 'water':return !S.water&&!S.inside7
 case 'back':return !S.inside7
 case 'door':return !S.door||S.done
 case 'empty':return !S.emptyTouch
 case 'chair':return !S.moved&&!S.step
 case 'dish':return !S.poured
 case 'cup':return S.d[1]===undefined
 case 'vine':return S.d[4]===undefined
 case 'lever':return day!==4||!S.stopped
 case 'scale':return day===1?S.step<3:day!==4||S.d[3]===undefined
 case 'shred':return day!==1||S.step<3
 case 'report':return day<7&&(!S.signed||S.done)
 case 'clock':return day!==6||!S.won
 case 'bottle':return day!==1||!S.bottle
 }
 return true
}
function guidePoint(id){
 const target=points.find(q=>q.id===id&&available(q)),v=cam.position
 if(area!=='ward'||!target||v.z<4.68||target.pos.z>=5.2||id==='door')return target
 const side=v.z>5.65&&Math.abs(v.x)>.52
 return {id:'passage',label:side?'走到 707 门前':'穿过 707 房门',pos:V(0,1.56,side?6.04:4.32)}
}
function clearFocus(){
 focus=null;$('#hint').textContent='';$('#aim').hidden=true;$('#target').hidden=true
 $('#goal').textContent='';$('#keys').textContent=''
}
function placeHints(best,p,v){
 const hint=$('#hint'),marker=$('#target'),sub=$('#sub')
 marker.hidden=!p||!assist||best===p
 if(!best&&marker.hidden)return
 let x=0,y=0
 if(!marker.hidden){
 const u=p.pos.clone().project(cam),on=u.z<1&&Math.abs(u.x)<.94&&Math.abs(u.y)<.9
 const side=p.pos.clone().sub(v).applyQuaternion(cam.quaternion.clone().invert())
 const xx=u.z>1?(side.x>=0?.88:-.88):T.MathUtils.clamp(u.x,-.93,.93),yy=u.z>1?0:T.MathUtils.clamp(u.y,-.78,.78)
 x=(1+xx)*innerWidth*.5;y=(1-yy)*innerHeight*.5-(on?(p.id==='patient'?67:36):0)
 const content=(on?'◇ ':u.z>1||Math.abs(u.x)>.94?(xx>0?'→ ':'← '):yy>0?'↑ ':'↓ ')+(typeof p.label==='function'?p.label():p.label)+'　'+p.pos.distanceTo(v).toFixed(1)+' m'
 if(marker.textContent!==content)marker.textContent=content
 }
 const top=$('#place').getBoundingClientRect().bottom+10
 const bottom=Math.min(innerHeight-(typeof touchMode!=='undefined'&&touchMode?156:16),...[sub,$('#goal'),$('#keys')].map(el=>el.offsetHeight?el.offsetTop-9:innerHeight-16))
 const hw=marker.offsetWidth/2,hh=marker.offsetHeight/2,ht=hint.offsetHeight
 const hy=Math.max(top,Math.min(bottom-ht,innerHeight*(best?.id==='scale'?.34:best?.id==='patient'?.66:.57)))
 if(best)hint.style.top=Math.round(hy)+'px'
 if(marker.hidden)return
 x=T.MathUtils.clamp(x,hw+16,innerWidth-hw-16);y=T.MathUtils.clamp(y,top+hh,bottom-hh)
 if(best&&Math.abs(x-innerWidth/2)<hw+hint.offsetWidth/2&&y+hh>hy-6&&y-hh<hy+ht+6){
 y=hy-2*hh-6>=top?hy-hh-6:hy+ht+hh+6
 }
 marker.style.left=T.MathUtils.clamp(Math.round(x),hw+16,innerWidth-hw-16)+'px';marker.style.top=Math.round(y)+'px'
}
function query(){
 if(busy||S.end){clearFocus();return}
 $('#aim').hidden=false
 const dir=cam.getWorldDirection(V()),v=cam.position
 let best=null,score=99
 const tid=goal()[0]
 for(const p of points){
 if(!available(p))continue
 if(area==='ward'&&p.id!=='door'&&(p.pos.z>5.2)!==(v.z>5.2))continue
 let u=p.pos.clone().sub(v)
 // The spring's axle and lower coils count as part of the target.
 if(p.id==='spring'&&dir.y<.98)u.y=T.MathUtils.clamp(v.y+Math.hypot(u.x,u.z)*dir.y/Math.max(.01,Math.hypot(dir.x,dir.z)),1.91,2.641)-v.y
 let d=u.length(),fwd=u.dot(dir)
 if(d>p.range||fwd<.08)continue
 let miss=Math.sqrt(Math.max(0,d*d-fwd*fwd))
 if(miss>p.r+d*.072)continue
 let cost=miss/(p.r+.055)+.105*d-(p.id===tid?.31:0)+(p.id==='window'?.38:p.id==='scale'&&![1,4].includes(day)?.36:0)
 if(cost<score){best=p;score=cost}
 }
 focus=best
 const txt=best?'<kbd>E</kbd> '+(typeof best.label==='function'?best.label():best.label):''
 if($('#hint').innerHTML!==txt)$('#hint').innerHTML=txt
 if($('#aim').className!==(best?'hot':''))$('#aim').className=best?'hot':''
 placeHints(best,guidePoint(tid),v)
}
function motion(dt){
 const l=keys.ArrowLeft?1:0,r=keys.ArrowRight?1:0
 const lr=T.MathUtils.clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+(typeof touchMove!=='undefined'?touchMove.x:0),-1,1)
 const fb=T.MathUtils.clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)+(typeof touchMove!=='undefined'?touchMove.y:0),-1,1)
 const sprint=!!(keys.ShiftLeft||(typeof touchMove!=='undefined'&&touchMove.sprint))
 const p=cam.position
 if(!busy){
 if(l||r||keys.ArrowUp||keys.ArrowDown)follow=false
 yaw+=(l-r)*dt*1.64;pitch+=((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.27
 if(follow){
 let t=guidePoint(goal()[0]);if(t){let u=t.pos.clone().sub(p)
 let dy=Math.atan2(-u.x,-u.z)-yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));let dp=Math.asin(u.normalize().y)-pitch
 yaw+=dy*Math.min(dt*10,1);pitch+=dp*Math.min(dt*10,1);if(t.id!=='passage'&&Math.abs(dy)+Math.abs(dp)<.015)follow=false}else follow=false
 }
 const mag=Math.hypot(lr,fb)
 if(mag>.04&&!S.glass){
 stand()
 const scale=mag>1?1/mag:1
 let step=dt*(duck?1.33:sprint?3.52:2.19)*scale,c=Math.cos(yaw),s=Math.sin(yaw)
 const n=Math.max(1,Math.ceil(dt*3.52/.065))
 for(let i=0;i<n;i++){move(p.x+(c*lr-s*fb)*step/n,p.z);move(p.x,p.z+(-s*lr-c*fb)*step/n)}
 walker+=dt*9.5*Math.min(1,mag)
 if(time-stepTime>(duck?.59:sprint?.32:.48)){stepTime=time;sfx('step')}
 }
 }
 let eye=seat?seat.h:duck?.804:1.574
 p.y+=(eye+(Math.hypot(lr,fb)>.04?.012*Math.sin(walker):0)-p.y)*Math.min(dt*13,1)
 let f=zoom?34:baseFov()
 if(Math.abs(f-cam.fov)>.01){cam.fov+=(f-cam.fov)*Math.min(dt*15,1);cam.updateProjectionMatrix()}
 look()
 if(subtitleUntil&&time>subtitleUntil){$('#sub').textContent='';subtitleUntil=0}
 if(time-beatTime>1&&['ward','home'].includes(area)){sfx('tick');beatTime=time}
 let g=goal()[1];if($('#goal').textContent!==g)$('#goal').textContent=g
 let k=S.end?'':seat?'WASD　起身　 ·　Tab　菜单':time-arrive<14?'WASD 移动　鼠标环视　E 互动　F 目标　Tab 菜单':'F 目标　C 蹲下　J 手账　R 看手　右键近看　Tab 菜单'
 if($('#keys').textContent!==k)$('#keys').textContent=k
 if(!S.end)query()
}
function interact(){
 if(modal||busy||S.end)return
 if(S.glass){sacrifice();return}
 if(detached){detached=false;$('#hud').hidden=false}
 query();if(focus){focus.fn();hud();if(!modal&&!talking)query();return}
 assist=true;follow=true
 if(!goal()[0])say('按 Tab 打开菜单。',2)
}
function animate(t){
 let dt=Math.max(0,Math.min(.25,t*.001-time));time=t*.001;adapt(dt)
 if(!modal&&!talking&&!titleUp&&!caseFrame)motion(dt)
 filmUpdate(dt)
 for(let fn of updates)fn(time,dt)
 if(ref.heldAt!==undefined)heartbeat(time-ref.heldAt)
 if(modal&&ref.patrol){
  const {deadline,rescue}=ref.patrol,seconds=Math.ceil((deadline-performance.now())/1000)
  if(seconds<=0){closeSheet(false);rescue()}else $('h1').textContent='巡房 · '+seconds+' 秒'
 }
 mixLevels();window.syncTouchUI?.();renderFrame();requestAnimationFrame(animate)
}
window.addEventListener('keydown',e=>{
 let k=e.code
 if(e.target.type==='range'&&k.startsWith('Arrow'))return
 if(modal&&k==='Tab'&&$('#controls input')){
  e.preventDefault();const sliders=Array.from(document.querySelectorAll('#controls input:not(:disabled)'))
  sliders[(sliders.indexOf(e.target)+(e.shiftKey?-1:1)+sliders.length)%sliders.length].focus();return
 }
 if(['Enter','Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 sound()
 if(modal){
 if(k==='Escape'||k==='Tab'){cancelSheet();return}
 if(k.startsWith('Digit'))choose(Number(k.slice(-1))-1)
 if(k==='Enter'||k==='Space')choose(hover)
 if(k.startsWith('Arrow')){hover=(hover+acts.length+(k==='ArrowUp'||k==='ArrowLeft'?-1:1))%acts.length;markOption(hover);$('#actions').children[hover].focus()}
 return
 }
 if(titleUp){
 const btns=Array.from(document.querySelectorAll('#cover button:not([hidden])')),i=btns.indexOf(document.activeElement)
 if(k==='Tab'||k.startsWith('Arrow'))btns[(i+btns.length+(k==='ArrowUp'||e.shiftKey?-1:1))%btns.length].focus()
 if(['Enter','Space','KeyE'].includes(k))btns[Math.max(0,i)].click()
 return
 }
 if(talking){if(k==='Escape')advance(100);else if(k==='ArrowLeft')advance(-1);else if(['KeyE','Space','Enter','ArrowRight'].includes(k))advance();return}
 if(busy||caseFrame)return
 keys[k]=true
 if(k==='Tab'||k==='KeyM')atlas()
 if(k==='KeyE'||k==='Space')interact()
 if(k==='KeyJ'&&!S.end&&['home','ward'].includes(area))journal()
 if(k==='KeyC'&&!S.glass){stand();duck=!duck}
 if(k==='KeyH'){assist=!assist;follow=assist;if(!assist)say('已隐藏方向标记。',1)}
 if(k==='KeyF'&&!S.end){assist=true;follow=true}
 if(k==='KeyU'){detached=!detached;$('#hud').hidden=detached}
 if(k==='KeyL'){mouseLook=!document.pointerLockElement;if(mouseLook)lockMouse();else document.exitPointerLock?.()}
 if(k==='Escape'){mouseLook=false;document.exitPointerLock?.();if(!S.glass)stand();detached=false;$('#hud').hidden=false}
 if(k==='KeyV'){quality=(quality+1)%4;fit();say(['自动调节','流畅','均衡','精细'][quality],1.7)}
 if(k==='KeyN'){muted=!muted;saveOptions();say(muted?'已静音':'声音开启',1)}
})
window.addEventListener('keyup',e=>delete keys[e.code])
window.addEventListener('blur',()=>{keys={};drag=null;zoom=false})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(e.pointerType==='touch')return
 if(modal||titleUp)return
 if(talking){if(e.button===0)advance();return}
 if(caseFrame||busy)return
 if(e.button===2){zoom=true;return}
 if(e.button===0){
  if(document.pointerLockElement!==canvas){mouseLook=true;lockMouse();return}
  interact()
 }
}
document.addEventListener('mousemove',e=>{
 if(titleUp||talking||caseFrame||modal||busy||!document.hasFocus())return
 const dx=e.movementX,dy=e.movementY
 if(!dx&&!dy)return
 const speed=(zoom?.00125:.00265)*prefs.speed/100
 yaw-=dx*speed;pitch-=dy*speed;follow=false;look()
})
window.addEventListener('pointerup',e=>{if(e.button===2)zoom=false})
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement&&(modal||titleUp||caseFrame))document.exitPointerLock()
 else mouseLook=document.pointerLockElement===canvas
})
mainTitle();requestAnimationFrame(animate)


// Two traces trade a pause. No timing input or score is involved.
function heartbeat(dt){
 $('#echo').hidden=dt>5.5||detached||modal
 if(dt>5.5){delete ref.heldAt;return}
 const source=[[.26,1.18,2.26,3.16,4.08,4.97],[.14,.91,2.13,3.13,4.03,4.95]]
 source.forEach((beats,i)=>{
  const base=22+i*42
  const beat=beats.findIndex(u=>dt>=u&&dt-u<.14)
  if(beat!==-1&&ref['heard'+i]!==beat){ref['heard'+i]=beat;sfx('heart')}
  let line='M0 '+base
  for(const beat of beats){
   const x=280-(dt-beat)*82
   if(x<12||x>268)continue
   line+=' H'+(x-12)+' l4 -3 4 4 4 -17 4 28 4 -14 4 2'
  }
  $('#pulse'+(i?'B':'A')).setAttribute('d',line+' H280')
 })
}
