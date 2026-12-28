// Architectural and prop details, in scene units (metres).
function glasswork(g,w,bottom,spring,h){
 const width=w*.5,barHeight=spring-bottom
 const lead=metal(0x586978)
 const border=metal(0xa28d64)
 const pane=cache.paneArt??=mapped(texture(512,768,(c,W,H)=>{
  c.clearRect(0,0,W,H)
  const fog=c.createLinearGradient(0,0,0,H)
  fog.addColorStop(0,'#c8edff00');fog.addColorStop(.68,'#c5e6fa19');fog.addColorStop(1,'#ebf5ffe0')
  c.fillStyle=fog;c.fillRect(0,0,W,H)
  for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   const x=64+128*i,y=64+128*j
   c.lineWidth=1.3;c.strokeStyle='#153f4d5a';c.fillStyle=i%2===j%2?'#538fb322':'#fdf2ee25'
   c.beginPath();c.moveTo(x,y-64);c.lineTo(x+64,y);c.lineTo(x,y+64);c.lineTo(x-64,y);c.closePath();c.fill();c.stroke()
   c.fillStyle='#35577789';c.fillRect(x-3,y-3,6,6)
  }
  if(day===3||day===5)for(let j=0;j<340;j++){
   const x=rand()*W,y=rand()*H
   c.strokeStyle='#cfeaff50';c.lineWidth=1+rand()*1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*1.6,y+rand()**6*106+3);c.stroke()
  }
 }),true,true)
 face(g,pane,0,bottom+barHeight/2,-.078,w,barHeight)
 for(const s of [-1,1]){
  const x=s*width*.5
  bar(g,lead,[x,bottom,0],[x,spring+.45*h,0],.014)
  for(let d of [-1,1]){
   tube(g,border,[[x+d*w*.228,spring-.407,.001],[x+d*w*.202,spring-.205,.001],[x+d*w*.141,spring-.117,.001],[x,spring+.132,.001]],.012,12)
  }
  const loop=ring(g,lead,x,spring+.211,.012,w*.058,.014);loop.scale.y=1.374
  orb(g,metal(gold),x,spring+.211,.012,.029,.048,.021)
 }
 const y=spring+h*.575
 ring(g,border,0,y,.018,width*.314,.018)
 for(let i=0;i<8;i++){
  const a=tau*i/8
  let q=group(g,0,y,.012);q.rotation.z=a
  orb(q,flat(i%2?0x9ebed5:0xffdfa0,.49),0,width*.151,0,width*.041,width*.11,.008,12)
  bar(q,lead,[0,width*.304,0],[0,width*.394,0],.014)
 }
 disc(g,border,0,y,.028,.051,.012)
}
function bedsideLamp(g,x,y,z,on){
 const q=group(g,x,y,z),m=metal(brass)
 cyl(q,slate,0,.015,0,.123,.028,.128,24)
 cyl(q,m,0,.043,0,.061,.034,.104)
 cyl(q,m,0,.2,0,.014,.337);orb(q,m,0,.268,0,.038,.062,.038)
 const shade=on?lit(0xf9d69d,0xffb45c,1.04):surface('linen')
 cloth(q,shade,[[.294,.162,.162],[.315,.155,.155],[.485,.094,.094],[.495,.094,.094]],.035,60)
 for(let [h,r] of [[.294,.162],[.31,.157],[.493,.095]])ring(q,m,0,h,0,r,.005,pi/2)
 for(let j=0;j<6;j++){let a=tau*j/6;bar(q,m,[.162*Math.sin(a),.295,.162*Math.cos(a)],[.095*Math.sin(a),.493,.095*Math.cos(a)],.0025)}
 orb(q,m,0,.515,0,.017,.027,.017)
 bar(q,m,[.072,.431,.013],[.072,.168,.013],.0023)
 orb(q,m,.072,.163,.013,.008)
 if(on){halo(q,0,.318,.03,.97,0xffb969,.53);light(q,0,.267,.07,0xffbf77,.84,1.97)}
}
function bedding(g){
 // Rounded cotton pillow with a piped seam, and a quilt draped over both sides.
 const pillow=group(g,-.823,.754,0)
 pillow.rotation.z=-.135
 const cover=track(surface('linen').clone());cover.side=T.DoubleSide
 const clothAt=(a,b)=>{
  const x=Math.cos(a)*Math.cos(b),z=Math.sin(a)*Math.cos(b),y=Math.sin(b)
  const round=t=>Math.sign(t)*Math.pow(Math.abs(t),.54)
  return [.297*round(x),.128*round(y)*(1-.26*Math.exp(-3*(x*x+z*z)))+.005*Math.sin(13*a)*Math.cos(b),.462*round(z)]
 }
 patchMesh(pillow,cover,18,64,(u,v)=>clothAt(u*tau,(v-.5)*pi))
 tube(pillow,ivory,Array.from({length:65},(_,i)=>clothAt(i*pi/32,0)),.005,82)
 const wool=track(surface('wool').clone());wool.side=T.DoubleSide;wool.color.setHex(day>=6?0xdfeaf3:0x9dbbd0)
 function top(u,v){
  let x=-.551+u*1.676,z=v*1.446-.723,edge=Math.max(0,Math.abs(z)-.456)
  let fold=.009*Math.cos(u*26+1.2*Math.sin(v*7))+.004*Math.cos(51*u+v*4)
  let sag=day>=3&&day!==5?.024*Math.exp(-(((x-.31)/.303)**2+((z-.42)/.31)**2)):0
  return [x,.716+fold-sag-.82*edge*edge*4.4+.008*Math.sin(7*z+6*u),Math.sign(z)*(Math.min(Math.abs(z),.456)+.109*Math.tanh(edge*11))]
 }
 patchMesh(g,wool,38,66,top)
 for(let [a,b,m] of [[0,.105,cover],[.105,.109,slate],[.117,.12,slate],[.943,.95,cover],[.961,.965,cover]]){
  patchMesh(g,m,38,6,(u,v)=>{const q=top(a+(b-a)*u,v);q[1]+=.006+Math.sin(u*pi)*.015*(a===0);q[2]*=1.006;return q})
 }
 for(const v of [0,1])tube(g,0x8d999d,Array.from({length:42},(_,i)=>top(i/41,v)),.006,48)
}
function corridorWater(hall){
 const p=group(hall,1.893,0,.418,pi)
 box(p,surface('porcelain'),0,.653,0,.655,1.295,.549)
 for(let y of [.093,.914,1.309])box(p,metal(steel),0,y,0,.706,.038,.599)
 box(p,slate,0,1.69,-.18,.605,.733,.192)
 box(p,ivory,0,2.03,0,.684,.133,.56)
 sign(p,'温 水  /  37°',0,2.03,.288,.514,.096)
 for(let s of [-1,1])cyl(p,metal(brass),s*.21,1.647,-.04,.022,.698)
 tube(p,metal(steel),[[0,1.894,-.065],[0,1.894,.141],[0,1.795,.151]],.028)
 disc(p,lit(0xffca8e,0xffad65,.5),0,1.68,-.071,.046)
 const ready=day===2||day===7||day>=3&&day<=5&&S.reserve
 ref.prepared=live(group(p,0,1.337,.158));ref.prepared.visible=ready&&!S.water
 if(day===7) dish(ref.prepared,0,0,true,0)
 else{
  cyl(ref.prepared,glaze,0,.083,0,.073,.165,.063)
  ring(ref.prepared,steel,0,.168,0,.07,.005,pi/2)
  cyl(ref.prepared,0x92bacc,0,.17,0,.066,.003)
 }
 if(ready){halo(p,0,1.528,.174,.617,0xffdda5,.33);light(p,0,1.677,.212,0xffdf99,.58,1.4)}
 block(1.89,6.6,.72,.7)
}
function circlesOnPaper(p,x,y,z,count){
 for(let i=0;i<count;i++){
  const a=group(p,x-.013*Math.sin(i*3.1),y+i*.003,z+.007*Math.cos(i),-.23+.11*i)
  box(a,ivory,0,0,0,.239,.0029,.236)
  ring(a,0xa2886e,0,.002,0,.078,.0017,pi/2)
 }
}
function roomTraces(p,stand){
 if(day<6){
  bedsideLamp(stand,-.057,.861,-.066,day!==5)
  const slip=group(stand,.135,.868,.075,.42)
  if(day===3){
   halo(slip,0,.05,0,.31,0xffdd8b,.56)
   spot('family',-3.429,.883,-.037,.235,'读亲属核对单',()=>dialogue([
    ['亲属核对单','关系有无变化　　无　√'],
    '九张纸，九个勾。最底下那张已经泛黄了。',
    ao('我姐填的。她下笔重，你摸摸。'),
    '我拿拇指蹭了蹭纸背。九个小尖角，扎在同一个地方。'
   ]))
  }
  printOn(slip,0,0,0,.148,.173,['亲属核对单','关系有无变化','无　 √'])
  if(S.d[0]===false){
   const paper=group(stand,-.163,.873,.16,-.18)
   box(paper,0xd7d2c3,0,0,0,.159,.02,.082)
   box(paper,0x778194,0,.013,0,.042,.008,.087)
  }
 }else{
  if(S.d[1]){
   circlesOnPaper(stand,0,.861,0,6)
   const bin=group(p,-1.383,0,4.386,.206)
   box(bin,steel,0,.025,0,.639,.05,.492)
   for(let s of [-1,1]){
    box(bin,slate,s*.31,.14,0,.03,.274,.493)
    for(let i=0;i<4;i++)box(bin,steel,0,.063+i*.046,s*.226,.612,.022,.023)
   }
   cyl(bin,glaze,0,.169,0,.09,.222,.076)
   ring(bin,ivory,.091,.188,0,.053,.009)
   box(bin,0xc28655,0,.285,0,.049,.013,.18)
   sign(bin,'待 运',0,.119,.245,.228,.088)
   block(-1.38,4.39,.64,.5)
  }
  if(day===6){
   spot('empty',-3.035,1.34,.157,.39,'拨开藤蔓',()=>{
    S.emptyTouch=true;sfx('paper')
    say('手指碰到一块冷玻璃。昨天挂在这里的藤，连根都没留下。')
   })
  }
 }
 if(day>3&&day<6&&S.initial[2]){
  const tool=group(p,-1.831,.734,-1.649,.48)
  box(tool,metal(steel),0,0,0,.167,.02,.029)
  ring(tool,metal(steel),.087,0,0,.027,.009,pi/2,16,pi*1.53)
  ring(tool,metal(steel),-.087,0,0,.022,.008,pi/2)
 }
 if(day===3||day===5||day===1||day===2){
  const dust=track(new T.BufferGeometry()),xyz=[]
  for(let i=0;i<105;i++)xyz.push(-3.88+rand()*3.65,.28+rand()*3.7,rand()*7.4-4.12)
  dust.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const specks=new T.Points(dust,track(new T.PointsMaterial({size:.026,color:day===5?0xffd880:0xffe9ce,opacity:day===5?.9:.58,transparent:true,depthWrite:false,map:radial(),blending:T.AdditiveBlending})))
  p.add(specks)
  updates.push(t=>{specks.position.y=Math.sin(t*.33)*.14;specks.position.z=.07*Math.cos(t*.6)})
 }
}
function stationDetails(page,cart){
 if(day===4){
  // A fold-out serving tray in front of the shredder.
  box(cart,steel,.394,.912,.46,.47,.034,.341)
  const meal=ref.meal=live(group(cart,.394,.933,.45))
  meal.visible=S.d[3]===undefined
  cyl(meal,ivory,0,.014,0,.169,.024,.133)
  if(S.apple){
   for(let i=0;i<5;i++)orb(meal,0xca3b34,.04*Math.cos(i*tau/5),.102,.04*Math.sin(i*tau/5),.063,.083,.063,16)
   orb(meal,0x733529,0,.11,.092,.038,.028,.012)
   bar(meal,iron,[0,.148,0],[.021,.222,0],.008)
  }else{
   box(meal,0xe4b979,0,.044,0,.182,.023,.112)
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)cyl(meal,0x88522f,i*.027,.056,j*.027,.004,.003)
  }
 }
 if(ref.mug){
  const q=ref.mug,repair=live(group(q))
  const seam=[[.016,.003,.074],[-.008,.047,.074],[.011,.079,.077],[.008,.116,.08],[.028,.166,.075]]
  tube(repair,0xb68640,seam,.003,17)
  tube(repair,0xb68640,[seam[2],[-.029,.091,.072],[-.052,.137,.06]],.0025)
  circlesOnPaper(repair,0,-.012,0,Math.max(1,day-1))
  const drop=live(orb(repair,0x70b1c9,.008,.065,.084,.008,.014,.008,10))
  let last=-1
  updates.push(t=>{
   repair.visible=!!S.d[1]
   const cycle=t/5.6
   drop.position.y=.078-.079*Math.pow(cycle%1,5)
   if(repair.visible&&Math.floor(cycle)>last){
    if(last!==-1&&cam.position.distanceTo(V(3.62,1.25,2.88))<2.5)sfx('drip')
    last=Math.floor(cycle)
   }
  })
 }
 // The paper really leaves the reader. Its colour matches the signed report.
 const q=ref.receipt=live(group(page,-.489,1.301,.215))
 sign(q,'缺 乏 有 效 病 征',0,0,.003,.282,.084,'#edc46c','#5c421e')
 q.rotation.x=-.23
 updates.push((t,dt)=>{q.visible=day<7&&!!S.r[day-1];if(q.visible)q.position.y+=(1.238-q.position.y)*Math.min(1,dt*6)})
}

function flowerPrint(p,x,y,z){
 const m=material([0x8a66ce,0x9079ba,0x9c88be,0xa494bc,0xb0a4bd,0xbbadc0,0xc0b8c5][Math.min(6,day-1)])
 const q=group(p,x,y,z,-.51)
 bar(q,m,[0,0,.061],[0,0,-.071],.0016)
 orb(q,m,-.011,0,.017,.009,.0015,.04).rotation.y=.45
 for(let i=0;i<3;i++){
  const f=group(q,.019,.001,-.061+i*.024,.47)
  orb(f,m,0,0,0,.013,.001,.009)
  bar(f,m,[-.019,0,-.008],[0,0,0],.0015)
 }
}
function deskDetails(t){
 const tray=group(t,-.331,.925,.092,.14)
 for(let i=0;i<S.r.length;i++)if(S.r[i]&&i<day-1){
  let q=group(tray,-.086+.023*i,i*.002,-.022,i*.098-.18)
  box(q,0xdeba6c,0,0,0,.108,.002,.188)
  for(let j=0;j<5;j++)box(q,0x866139,0,.0013,-.057+j*.022,.082,.0008,.0022)
  box(q,0x914332,.017,.0014,.045,.041,.0008,.021)
 }
 if(day>3){
  const permit=group(t,.45,.885,.207,.27)
  printOn(permit,0,0,0,.174,.238,['市立钟楼','人事调任通知','维护科','下周一报到'])
  box(permit,0xb6a887,0,.001,0,.171,.001,.002)
  if(S.cost)for(let i=-1;i<=1;i++)cyl(permit,ink,i*.027,.003,.055,.009,.002)
 }
 if(day===7&&S.d[0])flowerPrint(ref.sealed,-.016,.054,.023)
}
function eveningStreet(p,eve,run){
 const litStreet=area==='intro'||eve
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const q=group(p,4.128*s,0,6.314-4.28*i)
  cyl(q,iron,0,.25,0,.098,.5,.154)
  cyl(q,iron,0,1.49,0,.046,2.31,.073)
  for(let y of [.466,.55,2.37,2.56])cyl(q,brass,0,y,0,.077,.038)
  cyl(q,iron,0,2.628,0,.197,.12,.069,6)
  const b=litStreet?lit(0xffe6b7,0xffcd87,1.01):glaze
  cyl(q,b,0,2.871,0,.18,.418,.145,6)
  for(let j=0;j<6;j++){let a=j*tau/6;bar(q,iron,[.145*Math.sin(a),2.666,.145*Math.cos(a)],[.18*Math.sin(a),3.086,.18*Math.cos(a)],.012)}
  cone(q,iron,0,3.179,0,.244,.243,6);orb(q,brass,0,3.327,0,.045)
  if(litStreet){halo(q,0,2.84,.01,1.68,0xffb377,.44);halo(q,0,.049,0,2.48,0xffbd68,.14)}
 }
 const shop=group(p,-5.363,0,.02,pi/2)
 for(let j=0;j<14;j++){
  const x=(j-6.5)*.246,c=j%2?0xb8a58b:0x744135
  box(shop,c,x,2.221,.314,.246,.058,.734).rotation.x=.32
  box(shop,c,x,2.008,.644,.246,.216,.036)
  disc(shop,c,x,1.898,.645,.123,.034,15)
 }
 box(shop,0x44352d,0,.869,.063,3.584,1.67,.131)
 for(let j=-2;j<=2;j++){
  box(shop,lit(0xb88b4a,0xffaf45,.46),j*.647,1.06,.139,.589,1.14,.012)
  for(let k=0;k<3;k++){
   box(shop,0x635046,j*.647,.59+k*.345,.215,.608,.026,.145)
   for(let l=-1;l<=1;l++)orb(shop,0xd69a57,j*.647+l*.184,.657+k*.345,.236,.084,.061,.071)
  }
 }
 if(litStreet)light(shop,0,1.6,.416,0xffbe74,2.44,4.12)
 for(const s of [-1,1]){
  box(p,slate,3.474*s,.021,0,.119,.042,35)
  for(let i=0;i<18;i++)box(p,0x959693,3.352*s,.011,i*1.44-12,.061,.008,1.35)
 }
 if(eve){
  const wink=halo(p,4.756,5.27,-6.28,1.24,0xffebb9,.94)
  updates.push(t=>{
   const dt=t-(ref.sunAt??-20)
   wink.visible=(dt>2.15&&dt<2.39)||(dt>2.65&&dt<2.89)
   if(dt>=0&&dt<12){
    const k=Math.min(1,dt*1.4,(12-dt)*2)
    scene.background.setHex(0x778699).lerp(new T.Color(0xff9667),k)
    scene.fog.color.copy(scene.background)
    sun.color.setHex(0xfff5df).lerp(new T.Color(0xff9065),k)
   }else{scene.background.setHex(0x778699);scene.fog.color.copy(scene.background);sun.color.setHex(0xfff5df)}
  })
 }
}
function museumDetails(p){
 const wood=surface('pine')
 for(let i=-4;i<=4;i++){
  const q=group(p,i*.413,.101,-1.874)
  box(q,wood,0,.414,0,.398,.836,.061)
  for(let s of [-1,1])box(q,brass,s*.157,.421,.04,.009,.648,.014)
  for(let y of [.098,.744])box(q,brass,0,y,.04,.32,.009,.014)
  disc(q,metal(brass),0,.43,.046,.053,.023,8)
 }
 for(let s of [-1,1])bedsideLamp(p,s*1.56,1.124,-2.28,true)
 const bell=group(p,.576,1.124,-2.093)
 cyl(bell,wood,0,.019,0,.102,.038)
 orb(bell,metal(gold),0,.054,0,.089,.069,.089)
 cyl(bell,brass,0,.124,0,.026,.019)
 for(let s of [-1,1])for(let k=0;k<3;k++){
  const q=group(p,s*3.468,0,2.925*k-2.922,-s*pi/2)
  for(let i=0;i<4;i++)sign(q,String((s>0?37:1)+k*12+i),(i-1.5)*.703,.877,0,.184,.071,'#d2ac71','#433424')
 }
 light(p,.721,2.273,1.23,0xffe0ae,2.71,5.61)
}
