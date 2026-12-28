// Mobile touch controls & responsive interaction glue.
// Desktop behavior stays unchanged unless a touch pointer is detected.
const touchMove={x:0,y:0,sprint:false}
let touchMode=matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).has('touch')
let touchHand=false
let touchForced=null

function setTouchMode(on,manual=false){
 if(manual)touchForced=!!on
 touchMode=!!on
 document.body.classList.toggle('touch',touchMode)
 const cont=$('#talkCont')
 if(cont)cont.textContent=touchMode?'轻触继续':'点击 / E 继续'
}
setTouchMode(touchMode)

;(function setupTouchControls(){
 const ui=$('#touchUI'),pad=$('#pad'),knob=$('#knob'),btnAct=$('#btnAct')
 const btnGoal=$('#btnGoal'),btnJournal=$('#btnJournal'),btnDuck=$('#btnDuck'),btnHand=$('#btnHand'),btnZoom=$('#btnZoom'),btnMenu=$('#btnMenu')
 const speechEl=$('#speech'),prevBtn=$('#talkPrev'),skipBtn=$('#talkSkip'),hintEl=$('#hint')

 // Detect touch vs desktop dynamically for hybrid devices (e.g. tablets/2-in-1s)
 window.addEventListener('pointerdown',e=>{
  if(touchForced!==null)return
  if(e.pointerType==='touch'){sound();if(!touchMode)setTouchMode(true)}
  else if(e.pointerType==='mouse'&&touchMode&&!matchMedia('(pointer:coarse)').matches){setTouchMode(false)}
 },{capture:true,passive:true})

 // Clickable/tappable dialogue navigation for both mobile and desktop
 if(speechEl){
  speechEl.addEventListener('click',e=>{
   if(!talking)return
   if(e.target.closest('.talk-btn'))return
   sound();advance(1)
  })
 }
 if(prevBtn)prevBtn.addEventListener('click',e=>{e.stopPropagation();sound();if(talking)advance(-1)})
 if(skipBtn)skipBtn.addEventListener('click',e=>{e.stopPropagation();sound();if(talking)advance(100)})
 if(hintEl)hintEl.addEventListener('click',e=>{if(!touchMode)return;e.stopPropagation();sound();interact()})

 // Virtual joystick (multi-touch via pointerId)
 let joyId=null,joyCx=0,joyCy=0,joyR=40
 function resetJoy(){
  joyId=null;touchMove.x=touchMove.y=0;touchMove.sprint=false
  if(knob)knob.style.transform='translate3d(0,0,0)'
  if(pad)pad.classList.remove('active')
 }
 function updateJoy(cx,cy){
  const dx=cx-joyCx,dy=cy-joyCy,dist=Math.hypot(dx,dy)
  const clamped=Math.min(dist,joyR),ang=Math.atan2(dy,dx)
  const nx=dist>4?(Math.cos(ang)*clamped)/joyR:0
  const ny=dist>4?(-Math.sin(ang)*clamped)/joyR:0
  touchMove.x=nx;touchMove.y=ny;touchMove.sprint=dist>joyR*.88
  if(knob)knob.style.transform=`translate3d(${(Math.cos(ang)*clamped).toFixed(1)}px,${(Math.sin(ang)*clamped).toFixed(1)}px,0)`
 }
 if(pad){
  pad.addEventListener('pointerdown',e=>{
   if(joyId!==null)return
   e.preventDefault();e.stopPropagation();sound()
   joyId=e.pointerId;pad.setPointerCapture?.(e.pointerId)
   const r=pad.getBoundingClientRect()
   joyCx=r.left+r.width/2;joyCy=r.top+r.height/2;joyR=Math.max(30,r.width*.36)
   pad.classList.add('active');updateJoy(e.clientX,e.clientY)
  })
  pad.addEventListener('pointermove',e=>{if(e.pointerId===joyId){e.preventDefault();updateJoy(e.clientX,e.clientY)}})
  pad.addEventListener('pointerup',e=>{if(e.pointerId===joyId)resetJoy()})
  pad.addEventListener('pointercancel',e=>{if(e.pointerId===joyId)resetJoy()})
 }

 // Touch-drag camera look + tap-to-interact on canvas
 let lookId=null,lx=0,ly=0,sx=0,sy=0,st=0,moved=false
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return
  sound()
  if(modal||titleUp)return
  if(talking){advance(1);return}
  if(caseFrame){
   if(!ref.seeking&&replay===0){replay=time||.001}
   return
  }
  if(busy||lookId!==null)return
  lookId=e.pointerId;lx=sx=e.clientX;ly=sy=e.clientY;st=performance.now();moved=false
  canvas.setPointerCapture?.(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'||e.pointerId!==lookId)return
  if(modal||titleUp||talking||caseFrame||busy)return
  e.preventDefault()
  const dx=e.clientX-lx,dy=e.clientY-ly
  lx=e.clientX;ly=e.clientY
  if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)moved=true
  const sens=(zoom?.0024:.0049)*prefs.speed/100
  yaw-=dx*sens;pitch-=dy*sens;follow=false;look()
 })
 function endLook(e){
  if(e.pointerId!==lookId)return
  lookId=null
  if(!moved&&performance.now()-st<320&&!modal&&!titleUp&&!talking&&!caseFrame&&!busy){
   query()
   if(focus||S.glass)interact()
  }
 }
 canvas.addEventListener('pointerup',endLook)
 canvas.addEventListener('pointercancel',e=>{if(e.pointerId===lookId)lookId=null})
 window.addEventListener('blur',()=>{resetJoy();lookId=null})

 // Touch action & utility buttons
 if(btnAct)btnAct.addEventListener('click',e=>{e.stopPropagation();sound();interact()})
 if(btnGoal)btnGoal.addEventListener('click',e=>{e.stopPropagation();sound();if(!S.end){assist=true;follow=true}})
 if(btnJournal)btnJournal.addEventListener('click',e=>{e.stopPropagation();sound();if(!S.end&&['home','ward'].includes(area))journal()})
 if(btnDuck)btnDuck.addEventListener('click',e=>{e.stopPropagation();sound();if(!S.glass){stand();duck=!duck}})
 if(btnHand)btnHand.addEventListener('click',e=>{
  e.stopPropagation();sound()
  touchHand=!touchHand
  if(touchHand)keys.KeyR=true;else delete keys.KeyR
 })
 if(btnZoom)btnZoom.addEventListener('click',e=>{e.stopPropagation();sound();zoom=!zoom})
 if(btnMenu)btnMenu.addEventListener('click',e=>{e.stopPropagation();sound();atlas()})

 // Keep touch UI visibility & labels synced each animation frame
 window.syncTouchUI=function(){
  if(!ui)return
  const show=touchMode&&!titleUp&&!modal&&!talking&&!caseFrame&&!busy&&!detached
  ui.hidden=!show
  if(!show){
   if(joyId!==null)resetJoy()
   if(touchHand&&(modal||talking||titleUp)){touchHand=false;delete keys.KeyR}
   return
  }
  const canExplore=!S.end&&!S.glass
  if(pad)pad.hidden=!canExplore
  if(btnAct){
   const label=S.glass?'隔着玻璃回应':focus?(typeof focus.label==='function'?focus.label():focus.label):''
   btnAct.hidden=S.end
   btnAct.classList.toggle('hot',!!label)
   btnAct.textContent=label||'互动'
  }
  if(btnGoal)btnGoal.hidden=S.end||!goal()[0]
  if(btnJournal)btnJournal.hidden=S.end||!['home','ward'].includes(area)||(day===7&&S.closed)
  if(btnDuck){btnDuck.hidden=!canExplore;btnDuck.classList.toggle('on',duck)}
  if(btnHand){btnHand.hidden=S.end||!['home','ward'].includes(area)||!!S.glass;btnHand.classList.toggle('on',touchHand)}
  if(btnZoom){btnZoom.hidden=S.end;btnZoom.classList.toggle('on',zoom)}
 }
})()
