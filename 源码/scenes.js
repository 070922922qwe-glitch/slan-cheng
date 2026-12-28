// Story presentation. In-world objects gate the next scene, dialogue waits for the reader.
const bookKey='slan.chapters.02'
let daysPlayed={}
let talking=null,titleUp=false,caseFrame=false,replay=0,showScene=true,logbook=[],speaking='',startedLine=0
const ao=t=>['Aoifo',t],me=t=>['观察员',t],note=t=>['手账',t],narrate=t=>['',t]
const order=['','多余的两秒','猫很讲究','十二秒的傍晚','分一半','患者意见','把钟拨回去','明天九点见']
const spread=(i,j)=>Array.from({length:j-i+1},(_,k)=>i+k)
function dialogue(rows,done=()=>{}){
 keys={};drag=null;zoom=false;follow=false;talking={rows:rows.map(a=>typeof a==='number'?spoken[a]:typeof a==='string'?narrate(a):a),i:0,done}
 if(area==='ward'&&ref.face&&['patient','dish','vine','chair','bottle','tag'].includes(focus?.id)&&ref.face.getWorldPosition(V()).distanceTo(cam.position)<2.62)talking.near=true
 $('#hud').hidden=true;$('#speech').hidden=false;$('#sub').textContent='';subtitleUntil=0
 present()
}
function present(){
 const [name,words]=talking.rows[talking.i];speaking=name;startedLine=time
 if(S.glassTouch&&ref.actor){ref.actor.visible=talking.i<5;grade.uniforms.flash.value=talking.i===4?.46:0}
 $('#nameplate').dataset.person=name;$('#nameplate').textContent=name||labels[area];$('#words').textContent=words
 $('#counter').textContent=(talking.i+1)+' / '+talking.rows.length
 if(words.includes('巡房的脚步')){for(let i=0;i<4;i++)rustle(420,.041+.024*i,.24,.42*i)}
 if(name==='Aoifo'&&words.includes('两下')){sfx('knock');if(day===3)ref.tapAt=time}
 if(name==='手账'||name==='检修说明')sfx('paper')
 if(day===5&&area==='ward'&&S.pushed)ref.showSketch=S.asked5||words.includes('巡房的脚步')||words.includes('借一下你的口袋')
}
function advance(step=1){
 if(!talking)return
 let q=talking
 if(step>0){for(let i=q.i;i<Math.min(q.rows.length,q.i+step);i++)logbook.push(q.rows[i]);logbook=logbook.slice(-140)}
 q.i=Math.max(0,q.i+step)
 if(q.i<q.rows.length)return present()
 talking=null;speaking='';$('#speech').hidden=true;$('#evidence').hidden=true;$('#hud').hidden=detached;keys={}
 q.done();hud();if(!talking&&!modal)lockMouse()
}
function chapter(){
 $('#reel').hidden=false;$('#reel').innerHTML='<i></i>第'+numeral[day]+'日　/　'+order[day]
 const mark=ref;setTimeout(()=>{if(ref===mark&&!caseFrame)$('#reel').hidden=true},4000)
}
function bookmark(){
 if(preview||area!=='home')return
 if(!daysPlayed[day])daysPlayed[day]=structuredClone({day,S,logbook,save6,save7})
 try{localStorage.setItem(bookKey,JSON.stringify({day,S,logbook,save6,save7,daysPlayed}))}catch{}
}
function readBookmark(){
 try{let d=JSON.parse(localStorage.getItem(bookKey));if(d&&d.day>=1&&d.day<=7&&d.S?.r)return d}catch{}
 return null
}
function leaveTitle(){
 mouseLook=true;titleUp=false;detached=false;$('#cover').hidden=true;$('#hud').hidden=false;sound();keys={};assist=true
}
function startStory(){
 leaveTitle();S=fresh();logbook=[];daysPlayed={};preview=false;save6=save7=null
 if(area!=='intro')load('intro',1)
 sfx('knock')
 dialogue([
 me('我是疗养院的观察员。今天，白瓷之城九年来第一次有人确诊。'),
 me('患者叫 Aoifo，二十七岁。诊断栏里只写了五个字。'),
 ['初步诊断　／　001','她还能爱人。'],
 me('九年前，市里宣布，爱是一种病。'),
 me('我们排队走进一台叫「净白机」的机器。十二秒后，谁也不会再为另一个人心碎了。'),
 ['市政广播','早上好。本市已连续三千余日无人失恋。'],
 ['市政广播','原婚姻登记处即日起受理雨伞遗失登记。请不要在窗口描述您与雨伞共同度过的时光。'],
 me('我也做过净白。现在我想调去市立钟楼，跟钟打交道。那里坏了什么，都能修。'),
 me('申请交上去六年了。今早，邮差终于送来一封公函，里面还夹着一把钥匙。')],()=>{
 load('home',1);chapter();bookmark();say('信封上没写寄件人。去窗下的书桌拆开看看。',5)
 })
}
function mainTitle(){
 document.exitPointerLock?.();$('#reel').hidden=true;titleUp=true;detached=false;load('intro',1);$('#hud').hidden=true;$('#cover').hidden=false
 const d=readBookmark()
 $('#resume').hidden=!d
 $('#start').textContent=d?'从头开始':'开始故事'
 daysPlayed=d?.daysPlayed|| (d?{[d.day]:structuredClone(d)}:{})
 $('#options').onclick=settings
 if(d){$('#resume').textContent='继续　·　第'+numeral[d.day]+'日';$('#resume').onclick=()=>{
 leaveTitle();preview=false;S=d.S;logbook=d.logbook||[];save6=d.save6;save7=d.save7
 daysPlayed=d.daysPlayed||{[d.day]:structuredClone(d)}
 load('home',d.day);chapter();lockMouse()
 }}
 $('#start').onclick=startStory
 $('#memories').onclick=memories
}

function openLetter(){
 if(S.read)return journal()
 sfx('paper')
 $('#evidence').innerHTML='<b>市立疗养院　调派单</b>患者　001　／　Aoifo　27 岁<br>地点　疗养院七楼　707 号病房<br>前六天　每天 09:00 至 09:15 查房<br>每次查房结束前，提交一份日报<br>第七天　上午九点，由你启动净白机<i>最后一例</i>'
 $('#evidence').hidden=false
 dialogue([me('钥匙上刻着「707」。我还得在疗养院待上七天。'),me('这份病历是怎么来的？信封里还有一段监控录像。'),['监控记录　／　三天前','北区公墓门口，一位老人险些摔倒。Aoifo 伸手扶住了他。']],()=>caseReview())
}
function caseReview(){
 S.read=true
 load('archive',1);caseFrame=true;replay=0
 if(document.pointerLockElement)document.exitPointerLock()
 let bar=$('#scrub');bar.hidden=false;bar.value=0;ref.seeking=false
 bar.onpointerdown=()=>{ref.seeking=true}
 bar.oninput=()=>{replay=time-Number(bar.value)}
 bar.onpointerup=bar.onpointercancel=()=>{ref.seeking=false;replay=time-Number(bar.value)}
 $('#reel').hidden=false
 dialogue([['第七区监测网','老人已经站稳。按 E 播放，或拖动时间条。留意 Aoifo 放手的时刻。']],()=>{
 $('#hud').hidden=true;replay=time||.001;$('#scrub').value=0;ref.seeking=false
 })
}
function filmUpdate(dtFrame){
 if(modal&&ref.framing&&ref.face){
  const v=ref.face.getWorldPosition(V()).sub(cam.position),e=1-Math.exp(-dtFrame*7)
  const targetX=Math.min(.32,$('article').getBoundingClientRect().left/innerWidth*.51)
  cam.fov+=(T.MathUtils.clamp(45+8/Math.max(.55,v.length()),48,64)-cam.fov)*e
  cam.updateProjectionMatrix()
  const h=Math.tan(cam.fov*pi/360)
  const delta=Math.atan2(-v.x,-v.z)-yaw-Math.atan((1-targetX*2)*h*cam.aspect)
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*e
  pitch+=(Math.atan2(v.y,Math.hypot(v.x,v.z))-.12-pitch)*e;look()
 }
 if(talking?.near&&ref.face&&(speaking==='Aoifo'||focus?.id==='patient'||focus?.id==='vine')){
 const v=ref.face.getWorldPosition(V()).sub(cam.position),delta=Math.atan2(-v.x,-v.z)-yaw
 const e=1-Math.exp(-dtFrame*3.45)
 const desired=T.MathUtils.clamp(31+15/Math.max(.72,v.length()),37,57)
 cam.fov+=(desired-cam.fov)*e;cam.updateProjectionMatrix()
 const dy=Math.atan2(Math.sin(delta),Math.cos(delta))
 if(Math.abs(dy)<1.91){
 yaw+=Math.max(-.58,Math.min(.58,dy))*e
 const dyAngle=Math.asin(v.normalize().y)-(ref.heldAt!==undefined?.218:.108)-pitch
 pitch+=Math.max(-.46,Math.min(.46,dyAngle))*e;look()
 }
 }
 if(talking&&!talking.near&&!caseFrame&&area!=='intro'&&Math.abs(cam.fov-64)>.01){
  cam.fov+=(64-cam.fov)*Math.min(1,dtFrame*5);cam.updateProjectionMatrix()
 }
 if(area==='intro'){
 yaw=.017+.028*Math.sin((time-arrive)*.12);pitch=titleUp?.113:.08+.047*Math.sin(time*.16)
 cam.position.set(.15,titleUp?1.54:1.72,6.52-.41*Math.sin((time-arrive)*.21));look()
 }
 if(!caseFrame)return
 let bar=$('#scrub'),dt=ref.seeking||talking?Number(bar.value):Math.min(2,Math.max(0,time-replay))
 if(!ref.seeking)bar.value=dt
 const stamp=dt.toFixed(2)
 if(ref.stamp!==stamp){ref.stamp=stamp;$('#reel').innerHTML='<i></i>07　北区公墓外　 /　多余接触　'+stamp+' 秒'}
 ref.tipHat(dt)
 ref.filmSec=dt
 if(dt===2&&!talking&&!ref.seeking){caseFrame=false;bar.hidden=true;sfx('metal')
 dialogue([me('他站稳以后，她还扶着他。等他把帽子扶正，才肯松手。'),
 ['监测结果','多余接触时长　2.00 秒。\n已超过本市健康标准。'],
 me('扶人是市民的义务。老人站稳以后，还担心他再摔一跤，才是他们要治的病。'),
 me('接下来的六天，每天早上九点，我要去 707 看她，把这些举动写进日报。'),
 me('第七天，由我亲手启动净白机。那以后，她就会和我一样。')],()=>{
 load('home',1);cam.position.set(.157,1.56,-1.062);pitch=-.337;look()
 S.read=true;ref.journal.visible=false;ref.letter.visible=false;bookmark()
 say('我拿上了手账和钥匙。该出门了。',4)
 })
 }
}
function travel(){
 if(day===1&&!S.read)return say('还没看桌上的调派单。')
 if(day===7&&!S.closed)return say('把黑皮手账留在这里。')
 if(day===4&&S.apple===undefined){
  return ask('食堂分拣带','一颗碰伤的苹果正滚向果酱槽。',[
   ['拿走苹果',()=>{S.apple=true;dialogue([note('减少浪费。'),['食堂广播','本批果酱因短缺一颗苹果，已取消生产。']],travel)}],
   ['让它滚过去',()=>{S.apple=false;travel()}]],false,'食堂分拣带')
 }
 S.door=false;sfx('metal');load('ward',day,'hall')
 if(day===1)return dialogue([me('九点整。铁门上写着「707」。门外的锁孔磨得铮亮。我把钥匙攥在手心。')])
 say(day===7?'我的钥匙，昨天已经给她了。':day===2?'她昨天要了一杯温水。供水器在右手边。':'第七层。查房时间九点到九点十五分。')
}
function enterRoom(){
 if(day===1&&!S.knocked){
 S.knocked=true;sfx('knock')
 return dialogue([ao('门没锁。'),me('我拧了拧门把手。锁着。')])
 }
 S.door=true;renew();if(day===6&&S.unlocked)rustle(426,.112,.47);else sfx(day===7?'knock':'metal')
 if(day===7){dialogue([narrate('里面也敲了两下。门从她那边打开了。'),...(S.d[5]?['她的手先伸出来，把我腕上快散开的线结重新系紧。']:[]),116,117],()=>{if(!S.water)dialogue([ao('本子呢？'),me(S.d.some(Boolean)||S.r.some(Boolean)?'今天我自己记。':'已经归档了。')])});return}
 if(day===3)return dialogue([39,40,'她看着床尾那块铜牌。牌子打了个转，露出背面的「37」。',ao('我姐和我量身高的那把伞，还在里面呢。')],()=>say('床尾挂着寄存牌。床头灯下，压着一叠亲属核对单。',6))
 if(day===6)return dialogue([me('清场小组来过了。'),S.d[1]?'杯子贴了封条，躺在门边的筐里。床头只剩下几张有水印的纸。':'小碟拿走了。墙角那一小圈地砖比别处深。'])
 say(['','她蹲在椅脚边，正盯着一条地砖缝。','墙角有只空碟，碟上画着一条鱼。','','三根吸管压了下来。纸带上那条红线猛地冲到顶。','才走了两步，我腰上的心率仪就响了。'][day],5)
}
function focusCue(id){
 const p=points.find(p=>p.id===id);if(!p)return
 let u=p.pos.clone().sub(cam.position).normalize();yaw=Math.atan2(-u.x,-u.z);pitch=Math.asin(u.y);look()
}
function dayTalk(){
 if(day===1)return dialogue([...spread(5,8)],()=>{S.met=true;say('她朝椅脚那边偏了偏头。')})
 if(day===2)return catWater()
 if(day===3)return dialogue([['退回的短笺','雨停了。你还要我来接吗？\n算了。我已经到楼下了。'],...spread(43,48),'九点十分，读卡槽吐出一张折好的纸。我认得露在外头的申请编号。六年了。',note('市立钟楼维护员调任获批。下周一报到。'),me('我把调令对折两次，夹进证件背面。'),ao('你为什么那么想去钟楼？'),me('一天只要跟钟说话。'),ao('哦。那今天恐怕得委屈你了。')],()=>{S.story3=true;patient()})
 if(day===4)return dialogue([55])
 if(day===5)return fifthDay()
 if(day===6)return dialogue([S.d[4]?'我把画还给她。她用拇指抹平纸上的折痕。我的鼻梁又接上了。':'她拿指背蹭了蹭眼睛。铅笔灰已经洗干净了。',92,93,94,ao(S.unlocked?'我开门看过了。走廊里的灯，原来晚上也这么亮。':S.reply5===1?'你说会想办法。我听见你锁门，还以为你会把钥匙再往回拧一圈。':'你锁完门，为什么还在门外站那么久？'),96,97],()=>{S.heard6=true;say('她抬头看了看墙钟，又看了看记录台上的笔。')})
 if(day===7)return dialogue([123,124,S.d.filter(Boolean).length>=3?'愿望单末尾有一行，划了几遍也没盖住。\n「问他叫什么。」':'愿望单末尾写着「买把新伞，以防万一」。'],()=>{S.list=true;patient()})
}
function catWater(){
 if(S.poured)return say('鱼头朝外。水面上没有动静。')
 S.poured=true;S.everWater=!!S.water||S.everWater;ref.pouredAt=time;refreshRoom();sfx('water')
 if(day===7)return dialogue(spread(118,121))
 if(day!==2)return say(S.water?['','','','我把鱼头转向外面。她用铁勺在杯沿上碰了两下。','我把鱼头转向外面。她把盛过水的杯子接了过去。','我把鱼头转向外面。她用脚尖把碟子推回了墙角。'][day]:'她从暖瓶里给煤球倒了水。')
 dialogue([S.water?'她拿杯沿碰了一下手腕，指了指墙角。':'她从暖瓶里倒了一点，先拿手腕试过水温。',...spread(24,32)],()=>S.cat=true)
}
function fifthDay(){
 if(S.asked5)return drawing()
 S.pushed=true
 const replies=['你可以回去想。我得在这儿想。','你走的时候，能不能先试着别锁门？','嗯。你们连我愿意都替我想好了。']
 const answer=i=>{S.reply5=i;dialogue([ao(replies[i]),86,'巡房的脚步声近了。枕头底下的心率仪还在响。她把画翻过来，纸上是我，两只眼睛颜色不一样。',88],()=>{S.asked5=true;drawing()})}
 const page=S.initial.findIndex(v=>v)
 const seen=page<0?'她翻到第二页，指腹沿着那一行字划过去。':('她抽出第'+numeral[page+1]+'天的黄票，念了一遍上面的字。')
 const line=reports[page<0?1:page][page<0?0:1]
 dialogue(['她把画扣过去。我把心率仪塞到枕头底下，她又压上一个枕头。','我们一块儿低着头，等它闭嘴。又响了一声。',72,73,...(changedDays()===0?[me('后天治疗结束，观察期的事还会保留在记忆里吗？'),75,'我把笔帽按了回去。',me('……每天查房的那十五分钟。'),77]:spread(74,77)),seen,ao(line+'。'),
  page<0?ao('煤球要是认得字，今天又得死一回。'):ao('这几个字，是你替我改的？'),
  '她翻到今天那张问卷。「是否愿意配合治疗」下面，「是」已经打了勾。她拿指甲刮了两下。',78,79,80,changedDays()===0?ao('你刚才问我记不记得查房。我也有件事要问你。'):81,82],()=>ask('患者意见','她把手账推还给我。',[['我不知道。',()=>answer(0)],['我会想办法。',()=>answer(1)],['按规定，治疗对你有好处。',()=>answer(2)]]))
}
function relay(id,fn){let p=points.find(p=>p.id===id);if(!p)return;let original=p.fn;p.fn=()=>fn(original)}
function setupStory(){
 $('#reel').hidden=true
 if(area==='home'){
 relay('exit',()=>travel())
 if(day===1){if(S.read)points=points.filter(q=>q.id!=='journal');else{let q=points.find(q=>q.id==='journal');q.label='拆开调派单';q.fn=openLetter}}
 return
 }
 if(area!=='ward')return
 let q=points.find(q=>q.id==='door')
 q.label=()=>cam.position.z>5.14&&!S.door?(day===7||day===1&&!S.knocked?'敲两下门':day===6&&S.unlocked?'推开门':'转动钥匙'):day===6?'从小窗递钥匙':S.spring?'松手，跑！':'结束查房'
 relay('door',old=>{
 if(cam.position.z>5.14&&!S.door)return enterRoom()
 if(!S.done)return old()
 if(day===1)return dialogue([21,note('房内动物数　0。')],old)
 if(day===6){
  S.passingKey=true
  return dialogue(['我带上门，把钥匙从小窗递进去。她朝那块刻着 Slán 的黄铜铭牌指了指。',...spread(110,114)],()=>{S.passingKey=false;old()})
 }
 old()})
 relay('chair',old=>{
 if(!S.met)return dayTalk()
 if(S.step||S.moved)return old()
 old();S.step=0;S.moved=true;$('#sub').textContent=''
 dialogue([note('患者存在植物拟人化妄想。'),'花朝椅脚吐了一粒籽。我写完最后一个字，它又吐了一粒。',ao('你瞧，威廉三世生气了。')])
 })
 relay('bottle',old=>{
 if(day!==1||!S.moved||S.bottle)return old()
 dialogue(['瓶底下压着北区公墓的访客券。',...spread(9,13),'她笑得差点没蹲稳。过了一会儿，用指甲碰了碰瓶口。',14,15],()=>{S.bottle=true;showOffer();sfx('knock')})})
 relay('patient',old=>{
 if(day===7)return !S.list&&!S.confess?dayTalk():old()
 if(S.d[day-1]!==undefined)return old()
 if(day===1){
 if(S.bottle&&!S.step){S.step=1;showOffer();sfx('paper');return dialogue([ao('这朵给你。'),me('她的手晃了一下。我把掌心抬高了些，接住花梗。威廉三世还长在椅脚边。')])}
 if(!S.met)return dayTalk()
 }
 if(day===2&&!S.cat||day===3&&!S.story3||day===5||day===6&&!S.heard6)return dayTalk()
 if(day===6&&!S.signed)return say('她把笔转了个方向，笔尖朝着自己。\n去右墙的记录台，让她先写。')
 if(day===6&&!S.thread){S.offerWrist=true;return dialogue(['她看见我袖口漏出来的光，在病号服的下摆摸了半天，拆出一红一蓝两根线。',105,106,107],()=>{S.thread=true;old()})}
 return old()})
 relay('dish',old=>{if(day===7&&!S.water)return old();catWater()})
 relay('cup',old=>{if(!S.cat)return say('她还在墙角，手里拿着一只碟子。');if(S.d[1]!==undefined)return old();sfx('metal');dialogue([ao('五点十七。煤球走的时候。'),ao('骗你的，电池没了。我也不记得它几点走的。'),'怀表旁边是只褪色的红项圈。太阳花杯滚下推车，摔成三块。',33],old)})
 relay('lever',old=>{
 if(day===4&&!S.stopped){
 S.stopped=true;S.lever=true;sfx('metal');refreshRoom()
 return dialogue([55,'她偏过脸，喉咙动了两下。一只手捂住嘴，另一只手往我腰间的呕吐袋够。','我把袋子递给她，低头去看纸带。',note('十七岁。单向好感。无回报。'),'灯灭了一瞬。门锁弹开。她用鞋尖抵着门，直到走廊里那辆餐车推过去。','灯亮了。她慢慢把脚收回来。',...spread(56,62)])
 }
 if(day===7&&!S.spring&&!S.glass)return dialogue([128],old)
 old()})
 relay('scale',old=>{
 if(day===4&&S.stopped&&S.d[3]===undefined&&S.apple!==undefined){
 let v=S.apple;return dialogue([...(S.mud?['她发现我右脚鞋面上的泥点，把自己的白鞋凑过来，蹭走了一小块。']:[]),v?'我沿着碰伤的地方削了一圈。她选了小半，咬了一口，又跟我换了。':'她把一片咸饼干掰开，给我大的那半。',ao(v?'反悔了。你那半甜。':'小的那边有盐。'),v?'她把最长的一截苹果皮卷成玫瑰，别在我胸前。':'咬了一口。确实没盐。'],()=>personal(v,'记录台咔哒一响，滚筒里吐出一长截纸。'))
 }old()})
 relay('report',old=>{if(day===6&&S.heard6&&S.r[5]===undefined)return dialogue(['我把笔搁在她面前。她先在第六页签了名字。','她停了一会儿，把意见栏里的横线一路划到纸边。',ao('我想出去。'),me('这四个字，我一个也没改。')],old)
 if(day===4&&S.d[3]!==undefined&&!S.manual)return dialogue([66,67,68,69,70,'我把误印的检修说明卷回滚筒，插进工作证。'],()=>{S.manual=true;old()});old()})
 relay('vine',old=>S.d[4]===undefined?fifthDay():old())
 relay('clock',old=>{old();if(day===6&&S.won&&!S.clockTalk){S.clockTalk=true;dialogue([98,99,100])}})
 relay('seat',old=>{if(S.confess&&!S.spring&&!S.glass){
  ref.chairAngle=Math.atan2(cam.position.x-1.546,cam.position.z+3.388)
  sfx('metal')
  return dialogue(['我踩下底座上的踏板，把清算椅转向自己。','我把手伸进扶手上的皮带，空出另一只手去接她的钥匙。',136,137,138,S.everWater?139:ao('我还想让你以后能喜欢上谁。你这么难相处，还挺让人担心的。')],()=>{delete ref.chairAngle;old()})}old()})
 relay('tag',()=>dialogue([ao('我有一把伞被城里最大的房子绑架了。'),me('赎金呢？'),ao('每天两毛，九年了。'),ao('我和姐姐用伞柄量身高。她量我的时候，老把我头发按扁。'),['亲属住址核对单','姐姐的字。九年来，她在「关系有无变化」这一栏，每次都勾「无」。']]))
}
function showOffer(){if(ref.offer)ref.offer.visible=S.bottle&&!S.step}
function storyGoal(){
 if(area==='home'&&day===1&&!S.read)return ['journal','走到窗下的桌前，低头对准信封，按 E 拆信']
 if(area==='home'&&day===1)return ['exit','转身去身后的铁门，按 E 前往 707']
 if(area!=='ward'||S.done||(!S.door&&cam.position.z>5.14))return null
 if(day===1&&!S.step){
 if(!S.met)return ['patient','到椅脚边和 Aoifo 说话']
 if(S.moved&&!S.bottle)return ['bottle','看看窗台药瓶下面压着的票']
 if(S.bottle)return ['patient','回到她身边，接过另一朵花']
 }
 if(day===4&&S.d[3]!==undefined&&!S.manual)return ['report','到右墙的记录台，看看滚筒里吐出的纸']
 if(day===2&&!S.cat)return ['dish','到墙角看看煤球的碟子']
 if(day===6&&!S.heard6)return ['patient','到床边和她说话']
 if(day===7&&S.water&&!S.poured&&!S.list&&!S.confess)return ['dish','把碟子放回墙角，或直接去她身边']
 if(day===6&&S.heard6&&!S.signed&&!S.rewind)return ['clock','试试把墙钟拨回去，或直接去右墙填表']
 if(day===6&&S.heard6&&!S.signed&&S.rewind&&!S.won)return ['clock','再拨一次，或去右墙填表']
 return null
}

