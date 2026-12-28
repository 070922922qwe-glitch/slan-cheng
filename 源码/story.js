const numeral='〇一二三四五六七'
const reports=[
 ['异常植物可随声音活动','椅脚压痕'],
 ['持续照料已死亡动物','患者自用饮水'],
 ['主动干扰同步','床栏松脱'],
 ['无回报依恋导致过载','仪器空转过热'],
 ['是，患者愿意配合治疗','本人未同意'],
 ['存在抗拒治疗倾向','患者已清楚表达本人意愿，无需补充病征']
]
function fresh(){return {d:[],r:[],initial:[],step:0,door:false,poured:false}}
let S=fresh(),save6,save7
const lights=arr=>arr.filter(x=>x===false).length
const changedDays=()=>Array.from({length:6},(_,i)=>S.d[i]||S.r[i]).filter(Boolean).length
const hiddenOK=()=>S.r[0]&&S.d[2]&&S.d.filter(Boolean).length>=2&&changedDays()>=4
function goal(){
 const cue=storyGoal();if(cue)return cue
 if(S.glass)return ['seat','按 E 隔着玻璃回应她']
 if(S.end)return ['','Slán　　　Tab　打开回忆菜单']
 if(area==='home')return day===7?(S.closed?['exit','把手账留在桌上，出门去 707']:['journal','合上桌上的手账，把它留在家里']):['exit','看看桌上的手账，或转身开门去查房']
 if(area==='after')return S.bowl?['exit','关门，让光落在碟沿']:S.warm?['corner','把水放到厨房墙角']:['sink','走到水槽边，试试水温']
 if(area==='roof')return ['hanky','去她身边坐一会儿']
 if(area==='museum')return ['handle','蹲下看看伞柄上的两道铅笔线']
 if(area==='cross')return ['pool','她差点踩进了水坑']
 if(area==='run')return S.splash?['far','沿通道走到美术馆']:['pool','往前跑，面包店前的水坑还在']
 if(area==='rain')return S.splash?['far','到路尽头回家']:['pool','用鞋尖点水，或绕开它继续走到街口']
 if(!S.door&&cam.position.z>5.15)return ['door',day===1&&!S.knocked?'在 707 门前敲两下':day===7?'敲两下，等她从里面开门':day===2?S.water?'端着温水，打开 707 号病房的门':'可以先去右手边接温水，再开门':'打开 707 号病房的门']
 if(S.done)return ['door',day===6?'去门边，把钥匙交给她':'09:15　回到门边结束查房']
 if(day===7){
 if(S.spring)return ['door','她在门口转动钥匙。去门边松手']
 if(S.confess)return ['','检查主发条、清算椅、回流口或拉杆　·　可退回']
 return ['patient','去她身边坐下，或走向净白机的拉杆']
 }
 if(day===6&&S.heard6&&!S.signed)return ['report','去右墙，让她写下自己的意见，再核对六份日报']
 if(S.d[day-1]!==undefined)return ['report',day===6?'到右墙的记录台核对六张日报':'到右墙的记录台填写日报']
 return [null,[['chair','走近地上的蓝紫花，把椅子挪开'],['scale','拿着她递来的花，走到推车前称重'],['scale','在天平旁夹花，或对准右侧粉碎口']][S.step],
 ['cup','去记录台，清点怀表、项圈和太阳花杯'],
 ['patient',S.oneTap?'对准她，按 E 补上第二下':'走到床边，听她敲两下'],
 S.stopped?['scale','回推车旁，和她分一半']:['lever','去净白机左边按停试抽'],
 ['vine','走到窗前，拨开垂下来的藤蔓'],
 ['patient','走近床沿，伸出左手']][day]
}
function wardActions(){
 lamps()
 const pt=day===1?[-2.216,.754,-.376]:day===2?[-2.831,.797,2.741]:day===5?[-3.567,1.31,.137]:[-2.285,1.097,-1.051]
 spot('patient',...pt,.411,day===7?'坐到她身边':day===3?()=>S.d[2]!==undefined?'Aoifo':S.oneTap?'补上第二下':'听铁勺敲床栏':day===6?()=>S.heard6&&S.signed&&!S.done?'伸出左手':'Aoifo':day===1?()=>S.bottle&&!S.step?'接过她手里的花':'Aoifo':'Aoifo',patient,2.38)
 spot('door',0,1.371,5.171,.844,()=>cam.position.z>5.19&&!S.door?(day===7?'敲两下门':'转动钥匙'):S.done&&day===6?'从小窗递钥匙':S.spring?'松手，和她一起跑':'离开病房',door,2.59)
 spot('back',0,1.594,6.931,.68,'宿舍方向',()=>{if(S.done)door();else say('今天的查房还没结束。')},1.63)
 if(day===2||day===7||day>=3&&day<=5&&S.reserve){
  spot('water',1.907,1.485,6.44,.36,()=>S.water?'供水器':day===7?'找出有四道抓痕的碟子':'拿起温水',()=>{
   if(S.water)return say('搪瓷盘里只剩下一圈水。')
   S.water=true;refreshRoom();sfx('water')
   say(day===7?'碟子洗得很干净。手指摸过鱼头，四道凹痕还在。\n我把碟沿碰了碰手腕。':'手腕贴了贴杯沿。温的。')
  },1.92)
 }
 if(day===1)spot('chair',-1.279,.529,-.199,.47,()=>S.step?'威廉三世':'挪开椅子',()=>{
 if(S.step||S.moved)return say('威廉三世还长在地缝里。')
 S.step=1;setTimeout(()=>renderer.shadowMap.needsUpdate=true,650);sfx('metal');say('花朝椅脚吐了一粒籽。\nAoifo 从口袋里掏出另一朵，递给你。',5);renderer.shadowMap.needsUpdate=true
 for(let i=0;i<2;i++){
 const grain=orb(scene,flat(lilac),-1.576,.34,.135,.013),start=time+.44*i;updates.push(t=>{let a=Math.max(0,(t-start)*2);grain.visible=a<1;grain.position.set(-1.576+.55*a,.326+.26*a-.585*a*a,.135+.113*a)})}
 })
 if(day<6){
 spot('bottle',-3.923,1.437,.712,.284,'轻敲药瓶两下',()=>{sfx('knock');say('「我爸以前来接我放学，在校门外就这样敲车窗。\n两下。我听见就知道他来了。」',6)})
 spot('flower',-1.576,.208,.135,.176,'看地砖缝里的铃兰',()=>say('「嘘——小声点呀，观察员先生。你吓到‘威廉三世’了。」'))
 }
 if(day===2||day===7||day>=3&&day<6)spot('dish',-3.49,.09,3.21,.337,day===7?'把小碟放回原处':'给煤球倒水',()=>{
 if(day===7&&!S.water&&!S.poured)return say('门外的餐具里有一只画着鱼的白碟。')
 S.poured=true;S.everWater=!!S.water||S.everWater
 if(day===7)renew()
 sfx('water');say(day===7?'「那你为什么还要给它倒水？」\n「我不知道。」':S.water?'鱼头朝外。上面有四条细细的抓痕。':'她自己从暖瓶里倒了一点。\n「嗯。它不知道。」')
 })
 spot('tag',-1.45,.849,-1.568,.218,'翻看寄存牌',()=>say('「我有一把伞被城里最大的房子绑架了。」\n「每天两毛，九年了。」',5))
 spot('clock',3.872,1.842,-.431,.395,day===6?'拨回分针':'看墙钟',()=>{
 if(day!==6)return say('每次查房只允许十五分钟。')
 if(S.won)return say('墙钟还停在我们赢的那一分钟。')
 ref.clock.rotation.z+=.93;sfx('tick')
 if(S.rewind){say('「赢了一只。」\n「还有一千四百零六只。」');S.won=true}
 else{S.rewind=true;say('走廊的钟响了。分针跳了回去。');let c=ref.clock;setTimeout(()=>{if(c===ref.clock&&!S.won)c.rotation.z=-13*pi/30},590)}
 })
 spot('scale',day===4?2.182:1.695,day===4?1.002:1.23,day===4?1:.37,[1,4].includes(day)?.366:.231,()=>day===4?'分一半':S.step===2?'处理这朵花':'价值天平',scale)
 spot('shred',2.346,1.231,.556,.211,'无用物粉碎口',()=>{if(day!==1||S.step!==2)return say('金属盖板微微张合。')
 ask('实用价值　0.00 g','请确认处理方式。',[['粉碎',()=>finishFlower(false)],['取回花，夹进手账',()=>finishFlower(true)]])})
 spot('report',3.511,1.156,2.334,.458,()=>S.done?'查看签收记录':day===6?'核对与更正':'日报读卡槽',report)
 if(day===2)spot('cup',3.629,1.264,2.876,.197,'清点三件遗物',cup)
 if(day===5)spot('vine',-3.024,1.394,.101,.445,'拨开藤蔓',drawing)
 spot('spring',0,2.641,-4.027,.679,'主发条',spring,3.06)
 spot('lever',-1.145,1.524,-3.966,.377,day===4?'按停试抽':'常规治疗拉杆',lever)
 spot('seat',1.52,1.001,-3.309,.467,'清算椅',sacrifice)
 spot('return',0,1.079,-4.058,.31,()=>['擦掉回流口的雾','把黄票再塞进去','用铁勺敲第一下','再敲一下'][S.ticket||0],overflow)
 spot('lamps',-3.776,1.584,-1.907,.497,'看六格白灯',()=>say('「四项交叉确认后，移交自动执行。」'))
}
function personal(v,line){
 if(S.d[day-1]!==undefined)return
 S.d[day-1]=v
 if(day===6&&S.signed)S.done=true
 if(day===2||day===4||day===6){renew();if(day!==4)S.wristUntil=time+4.7}
 say(line,5);sfx('paper')
}
function patient(){
 if(S.glass)return sacrifice()
 if(day===7){
 if(S.spring)return say('「松手！」')
 if(S.confess)return say(S.d[2]?'她在床沿敲了两下。':'她把我腕上的线头掖进结里。')
 const formal=!S.r.some(Boolean)&&!S.d.some(Boolean)
 sitAt(-1.673,-.852,1.251);yaw=.95;pitch=.066;look()
 const sitText=formal?'「我能在这儿坐一下吗？」\n她把裙角往自己那边收了收。\n「我今天不太想上班。」\n「第一次吧？」':'她往旁边挪了一点。我在她身边坐下。\n膝盖上忽然很轻。往常这里摊着一本手账。'
 ask('床沿',sitText+'\n\n两人同时出现病征将触发双人锁定。',[['我好像也生病了。',()=>{
  S.confess=true;renew()
  if(S.d[2])sfx('knock')
  dialogue([S.d[2]?'她在床沿敲了两下。我没等到第二下响完，就敲了回去。':'她伸手捻了捻我腕上的线头，把松开的结拉紧。',['净白机','检测到两位患者。双人锁定。'],'六根管子朝向她。另六根慢慢转过来，对准了我。'],stand)
 }],['起身',stand]])
 return}
 if(S.d[day-1]!==undefined){
  const v=S.d[day-1]
  return say(['',v?'「明天翻到这页，轻一点。」':'她把小小的药纸包压平，写上了今天的日期。',v?'「底下多垫一张纸。别让它看见自己漏水。」':'她把食指上的瓷粉擦在裙子上。',v?'她举起铁勺。这次我等她先敲。':'她把铁勺塞回枕头下。',v?'「你那半甜。」':'她用指尖蘸走了最后两粒盐。',v?'她把我的衣袋拍平，退开了一步。':'她把沾了铅灰的拇指藏进手心。','「我今天想去。明天你再问我一次。」'][day])
 }
 if(day===1)return say(S.step?'她用眼睛指了指天平。':S.moved?'「窗台那瓶，别喝。那是它的水。」':'「椅子，往左。再晚要办葬礼啦。」')
 if(day===2)return say('「档案里说，煤球三年前就死了。」\n「嗯。它不知道。」')
 if(day===3){
  if(!S.oneTap){
   ref.tapAt=time;sfx('knock')
   return ask('同步校验','钟楼敲了三下。铁勺碰了两次床栏。\n\n她把勺子举得高高的，盯着我的手。',[
    ['照她的样子，先敲一下',()=>{S.oneTap=true;sfx('tick');say('她没动。还差一下。对准她，按 E 补上。')}],
    ['跟随城市的三拍',()=>{personal(false,'');dialogue(['我按着秒针的步子敲完三下。她把勺子收了起来。','过了一会儿，被子底下传来两声轻响。'])}]])
  }
  sfx('tick');personal(true,'')
  return dialogue(['她越敲越慢。我也慢下来。','这次她把勺子举到一半就停住了。咚。我的指头已经落在桌上。',ao('你刚才急着接我那一下，像只要出门的狗。'),me('那两下是什么意思？'),ao('我在这儿。'),me('我也在。')])
 }
 if(day===4)return say(S.stopped?'她把呕吐袋叠成了巴掌大的方块。':'「今天能不能先别看我？」')
 if(day===5)return drawing()
 if(day===6)ask('借我一只手','红线比蓝线短。她试了两回，终于打成一个歪歪的结。\n\n她没有马上放开。',[
  ['回握',()=>{personal(true,'');ref.heldAt=time;dialogue(['她的心跳快了一拍。我漏了一拍，等她。','下一次，她也等了我。',ao('好了。别再等了。两个人都等，就都不跳了。')],threadHint)}],
  ['收回手',()=>{personal(false,'');dialogue(['我抽回手，自己把那个歪结拉紧。',ao('勒疼了？'),me('没有。')],threadHint)}]])
}
function threadHint(){S.wristUntil=time+4;say('红线短了一截，线头还翘着。按住 R 看看那个结。',5)}
function cup(){
 if(S.d[1]!==undefined)return say(S.d[1]?'接缝渗出一滴水。':'回收箱的盖子有点卡。')
 ask('三块碎瓷','她拿两根手指按着杯壁。\n第三块还在往外滑。',[
  ['按住裂口，一起拼好',()=>{
   personal(true,'')
   dialogue([ao('别动啊。数到十，胶就干了。'),me('五，六，七……'),ao('八九十！'),'我松开手。杯子立住了。她把剩下的温水倒进去。','一颗水珠顺着太阳花的茎爬到了桌上。',ao('七还是短了点。')],()=>{S.wristUntil=time+3.8;sfx('drip');say('右手食指上沾了一点黄釉。\n按住 R，看看手指。',5)})
  }],
  ['扫进回收箱',()=>{
   personal(false,'')
   dialogue(['最后一块卡在盖子底下。她伸手替我把盖子扶住。','我去捡那块瓷片的时候，她还按着手里那两块。'])}]])
}
function scale(){
 if(day===4){
 if(!S.stopped)return say('先按停试抽。')
 if(S.d[3]!==undefined)return say('纸带上没有后来那几句。')
 return ask('分一半','「我也希望过她踩到狗屎。」\n机器只记录了她希望对方过得好。',[['分那颗碰伤的苹果',()=>personal(true,'她用最长的一截果皮卷成玫瑰，别在你胸前。')],['分一片咸饼干',()=>personal(false,'「小的那边有盐。」\n咬一口，确实没盐。')]])}
 if(day!==1||S.step===0)return say('实用价值　／　克')
 if(S.step===1){
 S.step=2;sfx('ring');ref.weighed.visible=true;ref.slip.visible=true;ref.printAt=time
 let start=time,r=ref.balance;updates.push(t=>{let f=t-start;r.rotation.z=Math.sin(f*9)*.26*Math.exp(-f*2.5)})
 return say('建议处理方式　立即粉碎。',2.4)}
 if(S.step===2)return ask('实用价值　0.00 g','她在旁边等着。',[['夹进黑皮手账',()=>finishFlower(true)],['送进右侧粉碎口',()=>finishFlower(false)]])
 say('托盘空了。威廉三世还在。')
}
function finishFlower(v){
 S.step=3;ref.weighed.visible=false
 personal(v,v?'「差点夹到它的脚了。」\n第一页洇开一小块蓝紫色。':'「连个骨灰盒都不送啊。」\n她用药纸包起灰，放进床头抽屉。')
 if(!v)sfx('metal')
}
function drawing(){
 if(S.d[4]!==undefined)return say('窗台上只剩削下来的铅笔屑。')
 const hide=()=>{personal(true,'');dialogue(['我把画对折，放进内袋。铅笔画的那一面贴着衬里。','巡房员走到门口，念了我的工号。我答了声到。','脚步声远了。她指了指我的胸口。',ao('你把自己折到哪儿了？'),me('鼻梁。'),ao('那儿本来就画歪了。')])}
 const handOver=()=>{personal(false,'');sfx('metal');dialogue(['巡房员把画送进粉碎口。两绺纸屑落在她的鞋面上。',ao('唉，我画你的睫毛画了整整十分钟呢。')])}
 const rescue=()=>ask('门口有人','巡房员已经看见了纸角。我往旁边挪了半步。',[['用身体挡住视线，收好画',hide],['交出画',handOver]])
 ask('巡房','画纸背面是一把撑开的旧伞，伞底下空着。\n门外响起翻病历的声音。',[
  ['把画收进制服内袋',hide],['交给巡房员',handOver],['翻看画背面，等巡房员走近',()=>dialogue(['伞下有两双脚，擦得很用力。斜过来看，纸上还凹着四小块。'],rescue)],['限时藏画　15 秒',()=>timedPatrol(hide,handOver,rescue)]])
}
function timedPatrol(hide,handOver,rescue){
 const notices=['请勿将私人物品带离病室。','请将监测仪佩戴在指定位置。','请勿遮挡监测设备。']
 const deadline=performance.now()+15000
 function show(){
  if(performance.now()>=deadline)return rescue()
  sfx('step')
  const text=notices.shift()
  ask('巡房 · 15 秒',text||'门把手转了一下。',[
   text?['关闭通知',show]:['把画收进口袋',hide],
   ['交出画',handOver],['取消计时',drawing]])
  ref.patrol={deadline,rescue}
 }
 show()
}
function report(){
 if(day===7)return say('今天没有手账。')
 if(S.done)return journal()
 if(day===6&&S.signed)return say('她写下的「我想出去」留在第六页。签收章已经干了。')
 if(day===6?!S.heard6:S.d[day-1]===undefined)return say('今天的观察还没有完成。')
 if(day===6&&S.r[5]!==undefined)return review()
 let lines=reports[day-1]
 ask('第'+numeral[day]+'日　日报',day===6?'Aoifo 在意见栏写下「我想出去」。\n这句话将如实保留。':'工作证已插入。\n'+(day===1?'背面夹着六年前的申请回执。「市立钟楼维护员」。\n':'')+'床头每亮一格，机器就多一份确认。',lines.map((s,k)=>[s,()=>{
 S.initial[day-1]=S.r[day-1]=!!k;lamps();sfx('metal')
 if(day===6){S.edits=[];save6=structuredClone(S);return review()}
 S.done=true
 const n=lights(S.r)
 say(k?'读卡槽退回一张黄票。\n「缺乏有效病征。」':n===4?'第四盏白灯亮了。病床那头，玻璃罩落下来，扣住了主发条。':'床头第'+numeral[n]+'盏白灯亮了。',5)
 }]))
}
function review(){
 const count=lights(S.r),locked=count>=4
 const cost=lights(S.initial)>=4&&count<lights(S.initial)
 const a=S.r.map((v,i)=>['第'+numeral[i+1]+'日　'+reports[i][+!!S.initial[i]]+'　·　'+(S.initial[i]?'查看黄票':v?'恢复原报告':'撤回病征'),()=>{
  if(S.initial[i])return ask('第'+numeral[i+1]+'日 · 黄票',reports[i][1]+'\n\n此项未判作病征。',[['回到更正',review]])
  S.r[i]=!v;(S.edits??=[]).push({day:i+1,from:v,to:!v})
  lamps();sfx('metal');review()
 }])
 a.push(['签收',()=>{
  S.cost=cost;S.signed=true;S.done=S.d[5]!==undefined;sfx('metal')
  const end=()=>{if(!S.done)say('她把纸放下，朝我伸出手。')}
  if(cost)return dialogue(['打孔器穿过工作证，也打穿了那张刚获批准的调令。她隔着小洞看了我一眼。',102,103,'她把调令摊在膝盖上，沿着两道折痕慢慢抚平，还给我。'],end)
  end()
 }],['回看原话',()=>journal(true)])
 const changed=count<lights(S.initial)
 ask('签收前更正','Aoifo　「我想出去。」\n'+('●  '.repeat(count)+'○  '.repeat(6-count))+'　'+(locked?'主发条将锁定':'主发条可拆卸')+
 '\n'+(changed?'已撤回 '+(lights(S.initial)-count)+' 项，由观察员承担责任。\n':'')+
 (cost?'签收将注销工作证及钟楼调令。':lights(S.initial)>=4?'保留撤回项将注销工作证及钟楼调令。':'工作证及钟楼调令保留。')+'\n明早由她开门，九点钟楼自动上锁。',a,true)
}
function journal(back=false){
 if(day===1&&area==='home'&&!S.read){focusCue('journal');return say('手账还在桌上。走过去，按 E 拆开公函。')}
 if(day===7&&(area!=='home'||S.closed))return say('手账留在了家里。')
 let log=S.r.map((v,i)=>numeral[i+1]+'　'+(v?'○  ':'●  ')+reports[i][v?1:0]+(v!==S.initial[i]?'　〔已撤〕':'')).join('\n')
 ask('观察手账', '患者 001　/　Aoifo\n老人站稳后，她又多扶了两秒。\n\n'+(log||'今天的日报尚未签收。')+'\n\n'+(S.d[0]?'第一页沾着淡紫色花印。':'')+(S.d[1]?'右手食指沾着黄釉。':'')+(day>=4?'左腕出现一道细纹。':''),[[back?'回到更正':'合上',()=>{if(back)review()}],['翻看页边的小字',()=>marginNotes(back)],['翻看刚才的话',()=>{if(logbook.length)dialogue(logbook.slice(-12));else say('这本手账还没有对白。') }]])
}

const fragments=[
  ['花灰用药纸包起来，写上日期。','夹进第一页。下端再留两毫米，免得夹到它的脚。'],
  ['回收箱的盖子有点卡。她帮我扶住了。','七秒不够。明天换张吸水纸。'],
  ['校验通过。被子里还有两声，没写。','两下。我在这儿。'],
  ['咸饼干，大的那边没有盐。','她吃了甜的那一半。下次也挑碰伤的。'],
  ['十分钟。她说，光画睫毛就用了十分钟。','画折在鼻梁上了。明早还她。'],
  ['她松了手。我自己把线结拉紧。','我等了她一拍。她也等了我。']
 ]
function marginNotes(back){
 const bits=S.d.map((v,i)=>numeral[i+1]+'　'+fragments[i][+v])
 if(S.r[5]!==undefined)bits.push('意见栏　「我想出去。」')
 if(S.cost)bits.push('打孔处　市立钟楼维护科')
 ask('页边的小字',bits.join('\n\n')||'第一张纸上只有一行铅笔字。\n\n九点十五分，离开。',[['翻回日报',()=>journal(back)]])
}
function tomorrow(){
 Object.assign(S,{door:false,step:0,water:false,lever:false,wristUntil:0,poured:false,done:false,splash:false,closed:false})
 load('home',day+1);chapter();bookmark()
 if(day===4)say('深夜。白瓷的左腕上，第一次出现一道透光的细纹。\n按住 R，看看左腕。',6)
 if(day===5)say(S.apple?'明日菜单上，我把「苹果」两个字圈了起来。':'本来想给她留半块饼干。摸摸衣袋，只摸到几粒盐。')
 if(day===7){save7=structuredClone(S);bookmark()}
}
function door(){
 if(cam.position.z>5.14&&!S.door){
 S.door=true;sfx(day===7?'knock':'metal');renew()
 say(day===7?'两声回敲。她从里面开了门。\n「早。」':day===3?'「今日试行十二秒日落，请有需要的市民提前至窗边等候。」':'「早上好。本市已连续三千余日无人失恋。」');return
 }
 if(S.spring){sfx('metal');S.door=true;load('run',7);return dialogue(['发条撞了回去。她拧开门，拽着我的袖子往前跑。','整条街的人同时侧身，给我们让出一条笔直的路。',131])}
 if(day===7)return say('九点整。门锁落下。')
 if(!S.done)return say('查房还没有结束。')
 sfx('metal')
 if(day===2)return ask('明天还需要温水吗？',S.water?'护士接过空杯，在杯底写下「707」。':'护士端起那杯凉透了的水。',[['需要',()=>{S.reserve=true;tomorrow()}],['不用',tomorrow]])
 if(day===3)return load('rain',3)
 if(day===5)return ask('09:15','今天没人和你说明天见。',[['拔出钥匙，不锁',()=>{S.unlocked=true;dialogue(['门把手从里面轻轻转了一下。巡房员在门口换了只脚站。'],tomorrow)}],['锁门',()=>dialogue(['钥匙转了两圈。我没走。里面一直没有声音。'],tomorrow)]])
 tomorrow()
 say(day===2?'门关上了。\n「明天能给我带点温水吗？给猫的。」':day===7?'「明天见。」\n上锁声从里面传来。':'你回到了宿舍。')
}
function spring(){
 if(S.glass)return sacrifice()
 if(day!==7||!S.confess)return say('四格白灯亮起，钟楼将锁住主发条。')
 if(S.spring)return say('她在门边等你。')
 if(lights(S.r)>=4)return say('玻璃罩没有松动。钟楼已经接管主发条。')
 ask('主发条','你得按住弹簧。她会用自己的钥匙打开门。',[['拆下主发条',()=>{S.spring=true;ref.runAt=time;ref.mainspring.visible=false;sfx('metal');say('「松手！」\n她在门边等你。')}],['退回',()=>{}]])
}
function lever(){
 if(S.glass)return sacrifice()
 if(day===4)return say('三根吸管已经收回去。纸带卡在滚筒里。')
 if(S.spring)return say('「松手！」');if(day!==7)return say('常规净白　／　最终签收后开放。')
 S.lever=true;ask('第一段　预览','她自己把手放在感应区。\n继续拉到底，你们将永久失去爱人的能力。',[['拉到底，执行常规净白',()=>{busy=true;clearFocus();sfx('metal');let finished=false,t0=ref.treatmentAt=time
 stand();cam.position.set(-1.392,1.406,.15);yaw=.653;pitch=-.129;look()
 say('「还要多久？」\n「十二秒。」',5)
 updates.push(t=>{if(finished)return;let dt=t-t0;if(dt>5)$('#sub').textContent='';grade.uniforms.flash.value=smooth((dt-10.97)/1.03)*.84+sat(dt/11)*.16;$('#bleach').style.opacity=sat(dt/10.8);if(S.sunsetSeen)grade.uniforms.sunset.value=Math.min(.71,dt/10);if(dt>=12){
  finished=true
  $('#bleach').style.opacity=.46;grade.uniforms.flash.value=.23;grade.uniforms.sunset.value=0
  dialogue([146],()=>load('cross',7))
 }})
 }],['松开，退回',()=>S.lever=false]])
}
function sacrifice(){
 if(S.glass)return glassChoice()
 if(S.spring)return say('「松手！」')
 if(day!==7||!S.confess)return say('双人锁定后可选择单席清算。')
 ask('清算椅','她把钥匙抛给我，自己坐了上去。\n\n把手柄交给她，Aoifo 将消失。你会忘记她，仍能爱人。',[['把手柄交给她',()=>{
  S.glass=true;renew();sitAt(1.164,-2.264,1.352);yaw=-.306;pitch=-.08;look()
  glassChoice()
 }],['退回',()=>{}]])
}
function glassChoice(){
 ask('隔着玻璃','开关按到一半，她停住了。\n「我有点怕。你别走行吗？」',[
  ['把手贴在玻璃上',()=>after(false)],['在玻璃上敲两下',()=>after(true)]])
}
function after(knock){
 S.glassTouch=true
 if(knock)sfx('knock')
 dialogue([knock?'我敲了两下。她把手贴到第二下响起的地方。':'我把手贴上去。她的掌心比我的低了一点。','我把手往下挪了挪。她也往下挪。','这一次我没动。','她用另一只手按下开关。嘴唇动了一下，没有声音。',narrate('Slán.'),['净白机','辛苦了。']],()=>{
  S.glass=false;S.glassTouch=false;load('after',7);say('三年后。走到门口，我又折回厨房。')
 })
}
function routine(line){ask('明日例行事项',line+'\n是否保留为明日例行事项？',[['保留',()=>{S.routine=true;say('明早九点，多了一个小勾。')}],['取消',()=>say('勾消失了。水还在。')]])}
function overflow(){
 if(S.glass)return sacrifice()
 if(S.spring)return say('「松手！」');if(day!==7||!S.confess)return say('检修时请勿将零克物品投入回流口。')
 if(!hiddenOK())return say(!S.r[0]?'槽口空着。花的重量那一栏，没有黄票副联。':!S.d[2]?'我按钟楼的三拍敲了敲。里面没有回音。':S.d.filter(Boolean).length<2?'只有床栏上那两声。再听，还是那两声。':'几张薄薄的纸抵在齿轮上，还差一点才够得着。')
 if(!S.ticket){S.ticket=1;sfx('paper');return dialogue(['擦掉雾气，里面卡着那张 0.00 g 的黄票副联。',note('本意见未被采纳。实用价值　0.00 g。'),'我把票塞进回流口。它给我吐了回来。'])}
 if(S.ticket===1){S.ticket++;return say('再塞。它又吐。她递来铁勺。')}
 if(S.ticket++===2){sfx('tick');return say('第一下。')}
 sfx('knock');load('roof',7)
 dialogue(['机器从里面回敲了两下。',ao('……里面有人？'),'一只湿手套掉在我脚边。接着是两千多顶帽子。','美术馆的画一幅接一幅自己转过来。','街上有人停下来系鞋带。另一个人走出去几步，回头等他。',['市政广播','各位市民，今日上班时间延后至……'],['市政广播','……不好意思，我妈妈打电话来了。'],'我们爬到屋顶的时候，手表上的十二秒已经过了很久。'])
}
function sunset(){
 if(S.sunsetSeen)return;S.sunsetSeen=true
 const start=ref.sunAt=time;sfx('ring');say('第一声预告铃。十二秒后，街灯准时接班。')
 updates.push(t=>{grade.uniforms.sunset.value=Math.min(1,(t-start)*1.51,Math.max(0,12-(t-start))*2)})
}
const endings=['museum','after','cross','roof'],endingKey='slan.endings.01'
const collected=new Set()
function readEndings(){
 try{for(const id of JSON.parse(localStorage.getItem(endingKey)||'[]'))if(endings.includes(id))collected.add(id)}catch{}
}
function finishEnding(){
 S.end=true;clearFocus();readEndings();collected.add(area)
 try{localStorage.setItem(endingKey,JSON.stringify([...collected]))}catch{}
}
function epilogue(line){finishEnding();ask('Slán',line,[['多留一会儿',()=>{}],['回忆',memories]])}
function remember(){return {s:structuredClone(S),area,day,v:cam.position.toArray(),yaw,pitch,save6,save7,logbook,duck,seat,assist,detached}}
function restore(r){S=structuredClone(r.s);save6=r.save6;save7=r.save7;load(r.area,r.day);cam.position.fromArray(r.v);pitch=r.pitch;yaw=r.yaw;logbook=r.logbook;seat=r.seat;duck=r.duck;assist=r.assist;detached=r.detached;$('#hud').hidden=detached;look()}

function replayDay(d){
 const r=structuredClone(daysPlayed[d])
 if(!r)return
 if(titleUp){homeSave=null;leaveTitle()}
 else if(!preview)homeSave=remember()
 preview=true;detached=false;$('#hud').hidden=false
 S=r.S;save6=r.save6;save7=r.save7;logbook=r.logbook||[]
 load('home',r.day);chapter()
 say('回忆中　·　不会改写原周目')
}
function memories(){
 const list=[]
 for(let d=1;d<=7;d++)if(daysPlayed[d]?.S){
  const sign=daysPlayed[d+1]?.S?.d?.[d-1]
  const note=sign===undefined?'':fragments[d-1]?.[+sign]
  list.push(['第'+numeral[d]+'日　'+order[d],()=>replayDay(d),note])
 }
 const count=list.length
 const info=count?'已收藏　0'+count+' / 07　　从当日家中重温。\n回忆中的选择不会写入原周目。':'还没有留下回忆。\n第一次回到家时，会收下第一日的故事。'
 ask('回忆',info,[...list,['返回',()=>{if(!titleUp)atlas()}]])
 readEndings()
 const progress=document.createElement('div')
 progress.id='endings'
 progress.textContent='结局　'+endings.map(id=>collected.has(id)?'◆':'◇').join('　')
 progress.setAttribute('aria-label','已看过 '+collected.size+' 个结局，共四个')
 $('#controls').append(progress)
 $('#sheet').classList.add('library');markOption(0)
}
function atlas(){
 const a=[['继续游戏',()=>{}],['回忆',memories],['设置',settings]]
 if(preview&&homeSave)a.push(['返回原进度',()=>{const r=homeSave;preview=false;homeSave=null;restore(r)}])
 a.push(['返回标题',()=>{preview=false;homeSave=null;mainTitle()}])
 ask(preview?'回忆中':order[day],(typeof touchMode!=='undefined'&&touchMode)?'左下摇杆移动　右侧滑动环视　轻触或右下按钮互动\n右上快捷栏：目标 · 手账 · 蹲下 · 看手 · 近看 · 菜单':'WASD 移动　鼠标环视　右键近看　C 蹲下\nE 互动　F 看向目标　H 指引　L 锁定鼠标\nJ 手账　按住 R 看手　U 隐藏界面　N 静音　V 画质',a)
}
