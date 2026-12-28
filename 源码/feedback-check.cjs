module.exports=async(p,shot)=>{
 const ev=s=>p.evaluate(s),wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k)
 const photo=async n=>{await p.waitForFunction('getComputedStyle($("#shotFade")).opacity==="0"');await wait(690);await shot('新版_'+n)}
 await ev(`girlReady.then(()=>{
 leaveTitle();quality=2;fit();mouseLook=false
 window.test=(ok,msg)=>{if(!ok)throw Error(msg)}
 window.getSpot=id=>points.find(q=>q.id===id)
 window.tap=id=>{focus=getSpot(id);focus.fn()}
 window.drain=()=>{for(let i=0;i<8&&talking;i++)advance(100)}
 window.at=(x,z,id)=>{cam.position.set(x,1.574,z);focusCue(id);query()}
 previewScene("home",1);at(.42,-1.58,"journal")
 test(focus?.id==="journal","journal")
 })`)
 await p.mouse.click(640,360)
 await ev('test(!talking&&!S.read,"first click must only lock");console.log("locked",document.pointerLockElement===canvas)')
 if(await ev('document.pointerLockElement===canvas'))await p.mouse.click(640,360);else await key('e')
 await ev('test(!!talking,"unlock E");talking=null;$("#speech").hidden=true;$("#hud").hidden=false;document.exitPointerLock?.();mouseLook=false;S=fresh();load("ward",2,"hall")')
 await wait(980);await photo("走廊")
 await ev(`keys={KeyW:true,ShiftLeft:true};for(let i=0;i<4;i++)motion(.24);keys={}
 test(cam.position.z>5.75,"door collision");cam.position.set(1.03,1.574,6.46)
 tap("water");test(!available(getSpot("water"))&&goal()[1].includes("端着"),"water")
 tap("door");test(guidePoint(goal()[0]).id==="passage","guide");follow=true`)
 await wait(900)
 await ev(`keys={KeyW:true};for(let j=0;j<95&&cam.position.z>4.50;j++)motion(.035);keys={}
 test(cam.position.z<4.62,"F blocked by door "+cam.position.toArray());for(let j=0;j<12;j++)motion(.05)
 test(guidePoint(goal()[0]).id==="dish"&&!follow,"F not acquired")
 S.d[1]=true;S.poured=true;keys.KeyR=true;test(!available(getSpot("cup")),"cup")`)
 await photo("黄釉")
 await ev('previewScene("ward",6);S.d[1]=true;S.d[5]=true;S.done=true;S.signed=true;keys.KeyR=true')
 await photo("线结")
 await ev('previewScene("home",4);keys.KeyR=true');await photo('裂纹')
 await ev('previewScene("home",4);travel();test($("header").textContent.includes("食堂分拣带"),"canteen");choose(0);drain();tap("door");tap("lever");test(talking.rows[1][1].includes("呕吐袋"),"bag");drain();at(1.47,1.86,"scale")')
 await photo("配餐")
 await ev('test(focus?.id==="scale"&&ref.meal.getWorldPosition(V()).distanceTo(focus.pos)<.14,"tray");tap("scale");drain();test(!available(getSpot("scale")),"meal done");tap("report");test(talking.rows.at(-1)[1].includes("卷回"),"manual");drain();cancelSheet()')
 for(const [width,height] of [[978,972],[640,480]]){
  await p.setViewportSize({width,height})
  await ev(`previewScene("ward",6);S.heard6=S.signed=true;cam.position.set(2.42,1.57,2.26);yaw=-1.58;pitch=0;look();say("第一行，第二行。\\n在这里留下一点空白。");motion(.016)
   for(let r of [-1,1]){
    yaw=r*1.62;look();query();let rect=$("#target").getBoundingClientRect()
    test(rect.width&&rect.x>=15.9&&rect.right<=innerWidth-15.9,"marker bounds "+rect.x+" "+rect.right)
    test(rect.top>$("#place").getBoundingClientRect().bottom&&rect.bottom<$("#sub").getBoundingClientRect().top,"safe areas")
   }
   at(-1.66,-.07,"patient");motion(.016)
   test($("#hint").getBoundingClientRect().bottom<$("#sub").getBoundingClientRect().top,"hint/sub")
   tap("patient");drain()`)
  await photo("近景"+width)
  await ev('test(ref.face.getWorldPosition(V()).project(cam).x<-.27,"face covered");cancelSheet()')
 }
 await p.setViewportSize({width:1280,height:720})
 await ev('previewScene("home",7);tap("journal");test(!available(getSpot("journal"))&&goal()[0]==="exit","closed");previewScene("rain",3);tap("pool");mixLevels();test(mix.state.endsWith("dusk")&&!available(getSpot("pool")),"dusk");ref.sunAt=time-13;mixLevels();test(!mix.state.endsWith("dusk"),"sun release");previewScene("ward",5);cam.position.set(0,1.574,4);yaw=pitch=0;keys={KeyW:true};motion(.2);keys={};test(Math.abs(cam.position.z-3.562)<.001,"speed at 5 FPS")')
 await ev('previewScene("ward",3);test(getSpot("family"),"family");tap("family");drain();at(-1.84,.02,"patient");tap("patient");drain()')
 await photo("铁勺")
 await ev('cancelSheet();previewScene("ward",5);S.d.fill(false);S.r.fill(false);tap("vine");test(talking.rows.some(r=>r[1].includes("观察期")),"formal");drain();cancelSheet();previewScene("ward",6);S.unlocked=true;S.door=false;load("ward",6,"hall");test(getSpot("door").label()==="推开门","door label")')
 await ev('previewScene("ward",7);S.door=true;S.inside7=true;S.confess=true;load("ward",7);at(0,-2.42,"spring");pitch=0;look();query();test(focus?.id==="spring","spring");mixLevels();test(mix.state.endsWith("lock"),"mix")')
 await photo("发条")
 await ev(`tap("seat");test(talking.rows[0][1].includes("转向自己"),"chair");drain();cancelSheet()
 S.r[0]=true;S.initial[0]=false;S.d[2]=true;S.r[2]=true;S.r[3]=true;S.r[4]=true
 const labels=new Set();for(let j=0;j<4;j++){labels.add(getSpot("return").label());tap("return");drain()}
 test(labels.size===4&&area==="roof","4 stages");at(.864,-2.11,"hanky");interact()`)
 await photo("屋顶")
 await ev('choose(0);interact();test(!modal&&S.end&&!focus&&$("#aim").hidden,"end");previewScene("cross",7);cam.position.set(.12,1.58,1.25);yaw=-.22;pitch=-.28;look()')
 await photo("路口")
 await ev('test(ref.coat&&!ref.actor.getObjectByName("patient-001"),"coat");tap("pool");drain();test(!available(getSpot("pool")),"pool");memories();test($("#endings").textContent.split("◆").length===3,"endings")')
 await photo("结局")
 await ev('cancelSheet();settings();choose(0);test(document.querySelectorAll("#controls input:disabled").length===3,"mute")')
 await photo("静音")
 await p.reload()
 await p.locator('#memories').click()
 if(!await ev('collected.size===2'))throw Error('ending storage')
 console.log('PASS feedback regression')
}
