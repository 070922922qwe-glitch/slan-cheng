module.exports=async(p,shot)=>{
 const ev=code=>p.evaluate(code)
 await ev(`girlReady.then(()=>{
 leaveTitle();quality=2;fit();preview=true
 window.tap=id=>{const a=points.find(q=>q.id===id);if(!a)throw Error(id);focus=a;a.fn()}
 window.skipText=()=>{for(let i=0;i<10&&talking;i++)advance(100)}
 window.ensure=(value,name)=>{if(!value)throw Error(name)}
 window.pose=(x,y,z,a,b)=>{cam.position.set(x,y,z);yaw=a;pitch=b;look();busy=true}
 window.showDay=n=>{previewScene('ward',n);$('#hud').hidden=true}
 })`)
 const photo=async(name,wait=800)=>{await p.waitForTimeout(wait);await shot('复检_'+name)}
 await ev(`showDay(2);tap('dish');skipText();ensure(S.cat&&!S.everWater,'未带水');tap('cup');skipText();choose(1);skipText();ensure(S.d[1]===false&&!ref.mug.visible,'回收杯')
 S.reserve=true;tomorrow();ensure(!S.water,'预约不自动领水');travel();ensure(ref.prepared.visible,'未放温水');tap('water');ensure(S.water&&!ref.prepared.visible,'未领温水');tap('door');skipText();tap('dish');ensure(S.everWater,'未倒水')
 previewScene('home',4);travel();choose(1);ensure(!S.apple&&ref.meal.visible,'饼干');tap('door');tap('lever');skipText();tap('scale');skipText();ensure(S.d[3]===false&&!ref.meal.visible,'饼干消失')
 showDay(5);pose(-2.026,1.544,.66,1.15,-.13);tap('vine');skipText();choose(1);skipText();choose(3)
 ensure(ref.patrol&&S.d[4]===undefined,'限时巡房');ref.patrol.deadline=performance.now()-1`)
 await p.waitForFunction('modal&&!ref.patrol')
 await ev(`ensure($('h1').textContent==='门口有人','巡房补救');choose(0);skipText();ensure(S.d[4]===true,'超时救画')
 showDay(6);S.r=S.initial=[false,false,false,false,true];S.r=S.r.slice();S.heard6=true;tap('report');skipText();choose(0);choose(0);choose(0);choose(0);choose(1);ensure(S.edits.length===4&&lights(S.r)===3,'撤回恢复');pose(2.43,1.53,2.2,-1.52,-.28)`)
 await photo('更正')
 await ev(`choose(6);skipText();ensure(S.signed&&S.cost&&!S.done,'注销');pose(-1.65,1.46,-.054,.52,-.26);tap('patient');skipText();choose(0)`)
 await photo('回握',2450)
 await ev(`skipText();ensure(S.done&&S.d[5],'回握')
 showDay(6);S.initial=[false,false,true,true,true];S.r=S.initial.slice();S.heard6=true;tap('report');skipText();choose(1);choose(0);choose(6);skipText();ensure(!S.cost,'不收代价');tap('patient');skipText();choose(1);skipText();ensure(S.done&&S.d[5]===false,'收回')
 window.finalDay=(d,r)=>{showDay(7);S.d=[...d].map(i=>i==='1');S.r=[...r].map(i=>i==='1');S.initial=S.r.slice();S.door=true;S.confess=true;renew();lamps()}
 finalDay('001101','100000');ensure(hiddenOK()&&ref.cover.visible,'隐藏路线');tap('spring');ensure(!modal&&!S.spring,'发条锁定')
 finalDay('000000','000000');S.confess=false;tap('lever');skipText();ensure(modal,'直达常规');cancelSheet();ensure(!S.lever,'退回拉杆');tap('patient');skipText();ensure($('p').textContent.includes('不太想上班'),'全守规路线');choose(0);skipText();tap('seat');skipText();choose(1);ensure(!S.glass&&S.confess,'退回座椅');tap('seat');skipText();choose(0);choose(1)`)
 await photo('隔着玻璃')
 await ev(`skipText();ensure(area==='after','三年后');finalDay('010110','011001');tap('spring');choose(0);pose(.028,1.54,.33,-3.02,-.13);ref.runAt=time-4.4`)
 await photo('开门')
 await ev(`ensure(ref.doorKey.visible&&ref.turnedKey,'跑到门口');showDay(1);S.met=S.moved=S.bottle=true;showOffer();pose(-1.179,1.25,.34,.958,-.302);cam.fov=40;cam.updateProjectionMatrix()`)
 await photo('给你')
 await ev(`showDay(5);pose(-2.05,1.526,.747,1.127,-.09);tap('vine');for(let j=0;j<5;j++)advance()`)
 await photo('窗边对白',1400)
 await ev(`skipText();choose(0);skipText();choose(1);skipText();ensure(S.d[4]===false,'交画')
 S=fresh();preview=false;daysPlayed={};load('home',1);bookmark();S.d=[true];S.r=[false];tomorrow()
 const original=localStorage.getItem(bookKey);replayDay(1);tomorrow();ensure(original===localStorage.getItem(bookKey),'重玩覆盖存档');preview=false;restore(homeSave);ensure(day===2&&S.d[0]===true,'返回原进度')`)
 console.log('PASS water, cup, cracker, patrol rescue and surrender, review, hand, locked spring, formal confession, B retreat, break out, isolated chapter replay')
}
