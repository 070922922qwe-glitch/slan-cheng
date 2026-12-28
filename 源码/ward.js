function ward(){
 let clear=day>=6, dark=day===3||day===5
 setup(clear?0xe9f3ff:dark?0x788ca8:0xc5dce3,0xdde8ff,clear?1.69:dark?.73:.886,clear?2.54:dark?1.48:3.16,[-9,7,-4],8)
 scene.fog.density=clear?.041:.024;bounds=[-3.82,3.82,-4.91,6.7]
 const p=group(scene);floor(p,8.4,10.4)
 box(p,0x536071,0,7.17,0,8.5,.25,10.44)
 for(let s of [-1,1]){
 for(let j=-1;j<=1;j++){
 let z=j*3.46,g=group(p,4.2*s,0,z,-s*pi/2)
 if(s<0){
 lancet(g,2.32,1.17,4.15,1.86,7.1)
 for(let a of [-1,1])box(g,ivory,1.452*a,3.55,-.13,.587,7.1,.26)
 if(!dark)lightShaft(p,-4.056,z,2.28,4.22,5.33)
 }else{
 box(g,0xb6c2cd,0,3.55,-.13,3.5,7.1,.26)
 arch(g,steel,0,4.1,.04,3.28,2.241,.09)
 arch(g,0x89939e,0,4.1,.038,2.99,2.05,.034)
 for(let k of [-1,1])box(g,0x89939e,k*1.49,2.55,.024,.053,3.1,.041)
 }
 panels(g,3.46)
 }
 for(let i=-1.5;i<=1.5;i++){
 let z=i*3.46
 column(p,3.995*s,z,4.05)
 tube(p,steel,[[s*4,4.05,z],[s*3.59,5.19,z],[s*2.26,6.27,z],[0,7.02,z]],.13)
 tube(p,0x9caeb9,[[s*3.95,4.05,z],[s*3.51,5.07,z],[s*2.21,6.16,z],[0,6.95,z]],.061)
 if(i<1.5)for(let d of [0,1])tube(p,0x7d8995,[[s*4,4.05,z+d*3.46],[s*3.06,5.67,z+.48+d*2.5],[s*1.66,6.47,z+1.1+d*1.26],[0,7.04,z+1.73]],.067)
 }
 let g=group(p,s*2.99,0,-5.2);lancet(g,1.65,1.03,4.14,1.76,7.1)
 for(let k of [-1,1])box(g,0xb4bfc6,k*1.013,3.55,-.124,.385,7.1,.25)
 column(p,s*1.97,-5.05,4.17);box(p,slate,s*2.56,3.55,5.2,3.22,7.1,.21)
 }
 box(p,0x83909a,0,3.55,-5.32,3.96,7.1,.25)
 box(p,slate,0,5.01,5.2,2.11,4.19,.21)
 ref.gate=live(group(p,-.9,0,5.2));portal(ref.gate,.9,-.03,pi,'707');portal(ref.gate,.9,.03,0,'707')
 ref.barrier=block(0,5.2,2,.42,.36)
 const openAngle=pi*.979
 ref.gate.rotation.y=S.door&&!S.inside7?openAngle:0
 if(S.door)ref.barrier.z=-50
 updates.push((t,dt)=>{
  if(day===7&&S.door&&!S.inside7&&cam.position.z<3.12){
   S.inside7=true;sfx('metal');say('九点整。门锁从钟楼那边扣上了。')
  }
  const locked=day===7&&S.inside7||S.passingKey
  const target=S.door&&!locked?openAngle:0
  ref.gate.rotation.y+=(target-ref.gate.rotation.y)*(1-Math.exp(-dt*8))
  ref.barrier.z=locked||ref.gate.rotation.y<2.78?5.2:-50
 })
 {for(let s of [-1,1])box(p,iron,s*.93,1.45,5.2,.11,2.9,.31);box(p,steel,0,.011,5.21,1.8,.021,.23)}
 for(let s of [-1,1])block(2.625*s,5.2,3.45,.21,.39)
 let hall=group(p,0,0,6.15);floor(hall,8.4,1.96);box(hall,ivory,0,1.6,1,8.5,3.3,.2);box(hall,slate,0,3.23,0,8.5,.16,2)
 for(let s of [-1,1]){box(hall,slate,4.13*s,1.62,0,.22,3.24,2)
 box(hall,flat(0xe0eeff),s*1.9,3.14,0,2.99,.052,.19)}
 let hd=group(hall,0,0,.89,pi);panels(hd,8.33);sign(hd,'↓    宿 舍',0,1.69,.025,1.02,.29)
 light(hall,0,2.68,0,0xb3dcff,3,5)
 corridorWater(hall)
 for(let i=0;i<2;i++)box(p,steel,(i===0?1:-1)*4.1,1.16,0,.092,.024,10.37)
 skyline(p,16,-6.63);tower(p,-17,1.5,-4,1.02)
 if(dark)rain(p)
 bed(p);machine(p);station(p);garden(p)
 ref.clock=clock(group(p,4.01,0,-.43,-pi/2),0,1.83,0,.33,day===6?13:0)
 let horn=group(p,4.013,2.98,.017,-pi/2);cyl(horn,metal(slate),0,0,.16,.224,.36,.071).rotation.x=pi/2;disc(horn,iron,0,0,.35,.201);ring(horn,metal(steel),0,0,.37,.214,.023)
 if(day<6)light(p,-.517,1.976,.493,day===5?0xffc47e:0xffd7af,day===5?2.32:1.23,4.96)
 if(day===1){aoifo(p,-2.27,-.41,'low',1.04);block(-2.25,-.36,.62,.61)}
 else if(day===5){aoifo(p,-3.52,.09,'lean',-pi/2);block(-3.53,.1,.48,.64)}
 else if(day===2){aoifo(p,-2.88,2.69,'low',-.96);block(-2.88,2.69,.53,.57)}
 else {
 ref.person=live(group(p));aoifo(ref.person,-2.34,-1.34,'sit',.43)
 }
 if(day===7){
 let seat=ref.casing=live(group(p,1.546,0,-3.388,-.401))
 seat.visible=!!S.glass
 const m=track(new T.MeshPhongMaterial({color:0xa2e4ff,transparent:true,opacity:.18,depthWrite:false,specular:0xffffff,side:T.DoubleSide}))
 model(seat,new T.CylinderGeometry(.737,.737,2.29,52,1,true),m,0,1.146,0)
 for(let y of [.029,1.911,2.292])ring(seat,metal(gold),0,y,0,.742,.027,pi/2)
 for(let k of [-1,1])cyl(seat,metal(brass),k*.748,1.146,0,.024,2.29)
 if(S.glass)placePatient()
 const key=ref.doorKey=live(group(p))
 ring(key,metal(gold),0,0,0,.022,.004)
 bar(key,metal(gold),[0,-.02,0],[0,-.121,0],.005)
 box(key,brass,.011,-.106,0,.023,.016,.006)
 key.visible=false
 }
 if(day<=5){
 let pot=group(p,-3.98,1.245,.71);cyl(pot,0x57768b,0,.083,0,.062,.158,.06);cyl(pot,0x80a1ad,0,.175,0,.034,.071)
 box(pot,ivory,.07,.003,.052,.222,.009,.131).rotation.y=-.3;flower(pot,0,.158,0,.664)
 }
 if(day===5){box(p,glaze,-3.93,1.246,.012,.278,.012,.328);for(let i=0;i<4;i++)bar(p,[0xb54653,0x625de0,0xff9b40,0x35978b][i],[-3.88,1.26,-.292-i*.035],[-4.01,1.26,-.306-i*.035],.012)}
 if(day>=2&&day<6||day===7){ref.fish=live(dish(p,-3.49,3.21));ref.fish.visible=day<6||!!S.poured}
 if(clear&&!S.poured)cyl(p,0xa0abb2,-3.49,.007,3.21,.175,.008)
 if(day>2&&day<6&&S.initial[1]===false)for(let k=0;k<29;k++){let a=k*tau/29;box(p,k%2?ink:0xefb240,-3.49+Math.sin(a)*.41,.01,3.21+.41*Math.cos(a),.052,.006,.091).rotation.y=a+pi/2}
 let beam=light(p,-3.4,2.95,-.22,0xc9e4ff,clear?3.5:2.4,7);light(p,2.6,2.23,1.57,0xe1ffce,1.78,4.1)
 for(let s of [-1,1])halo(p,s*2.98,3.76,-5,3.86,0xbddeff,.37)
 for(let z of [-3.41,0,3.41])halo(p,-4.04,3.69,z,4.26,0xb9c9ff,.25)
 for(let s of [-1,1])shade(p,s*4,.021,1.24,17,.006,.46)
 shade(p,0,-4.99,14,2.62,.007,.6)
 wardProps(p);wardActions()
 if(day===7)for(const q of points.filter(q=>['spring','seat','lever','return'].includes(q.id))){
  const {x,y,z}=q.pos
  const lamp=live(halo(p,x,y,z+.23,.45,0xffda8a,.72))
  updates.push(t=>{
   lamp.visible=!!(S.confess&&!S.spring&&!S.glass&&!busy&&assist)
   const size=(q.id==='spring'?.79:.46)*(1+.12*Math.sin(2.6*t+x))
   lamp.scale.set(size,size,1)
  })
 }
}
function bed(p){
 let g=group(p,-2.66,0,-1.87),m=metal(steel)
 block(-2.66,-1.87,2.43,1.19)
 shade(g,0,0,4.44,2.42);shade(g,0,0,3,1.83)
 box(g,slate,0,.462,0,2.31,.086,1.079)
 box(g,ivory,0,.569,0,2.26,.174,1.055)
 bedding(g)
 for(let s of [-1,1]){
 let x=s*1.171,h=s===1?.983:1.338
 for(let i of [-1,1]){
 cyl(g,m,x,h/2,i*.558,.033,h);orb(g,metal(brass),x,h,i*.558,.049)
 orb(g,iron,x,.067,i*.558,.066)
 }
 for(let k=-3;k<=3;k++)cyl(g,steel,x,(h+.504)/2,k*.13,.013,h-.504)
 bar(g,m,[x,h,-.558],[x,h,.558],.033);bar(g,m,[x,.502,-.558],[x,.502,.558],.028)
 }
 if(day===3){
 bar(g,m,[.615,.55,.558],[.615,.86,.558],.018)
 bar(g,m,[.615,.86,.558],[1.17,.86,.558],.018)
 }
 let tag=group(g,1.219,.802,.303,pi/2);ring(tag,brass,0,.129,0,.046,.008);disc(tag,metal(gold),0,.039,0,.073,.017);sign(tag,'37',0,.038,.012,.083,.054,'#c69f58')
 let lamps=group(g,-1.22,1.564,-.039,pi/2)
 box(lamps,iron,0,0,0,1.27,.238,.102)
 for(let i of [-1,1])cyl(lamps,steel,i*.461,-.278,0,.018,.444)
 ref.lamps=[]
 for(let i=0;i<6;i++){
 let x=(i-2.5)*.19
 ring(lamps,metal(brass),x,0,.068,.072,.011)
 const q=live(group(lamps,x,0,.075)),m=lit(0x83909d,0xf3faff,0)
 orb(q,m,0,0,0,.064,.064,.034)
 const l=halo(q,0,0,.049,.51,0xe3f6ff,.72);ref.lamps.push({m,l})
 }
}
function machine(p){
 const g=group(p,0,0,-4.76)
 block(0,-4.754,3.85,1.027);shade(g,0,.41,5.81,3.41)
 box(g,iron,0,1.361,0,3.641,2.722,.831)
 for(let i=0;i<4;i++)box(g,i%2?metal(brass):slate,0,.07+i*.114,0,3.88-i*.074,.107,1.203-i*.07)
 for(let x of [-1.54,-.745,.745,1.54]){
 cyl(g,metal(brass),x,1.791,.392,.154,2.85)
 for(let y of [.48,.627,2.56,2.875,3.14])cyl(g,metal(gold),x,y,.394,.184,.079)
 }
 for(let x of [-1.738,1.738,-.576,.576]){
 for(let i=0;i<12;i++)disc(g,metal(gold),x,.592+i*.161,.426,.019,.021,9)
 }
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){
 let x=s*(1.031+i*.097)
 tube(g,metal(brass),[[s*.8,2.16+i*.115,.505],[x,2.091+i*.075,.505],[x,1.91,.505]],.024)
 }
 for(let j=0;j<5;j++)box(g,metal(brass),s*(.611+j*.216),.879,.421,.046,.719,.032)
 }
 for(let j=-7;j<=7;j++){
 let x=j*.244,h=3.01-Math.abs(j)*.273+.44*Math.cos(j*1.117)
 cyl(g,metal(brass),x,2.746+h*.5,0,.1,h)
 cyl(g,metal(gold),x,2.746+h,0,.113,.09)
 cyl(g,metal(iron),x,2.65+h,0,.101,.036)
 box(g,iron,x,2.836+h*.75,.097,.104,.188,.019)
 }
 for(let j=0;j<3;j++)box(g,j===1?metal(gold):slate,0,2.62+.103*j,0,3.99-j*.083,.097,.937)
 disc(g,metal(brass),0,2.622,.54,.815,.157);disc(g,ink,0,2.622,.643,.712,.081)
 ring(g,metal(gold),0,2.622,.692,.707,.031)
 for(let j=0;j<40;j++){let a=tau*j/40;box(g,brass,Math.sin(a)*.654,2.622+.654*Math.cos(a),.697,.018,j%5?.065:.121,.024).rotation.z=-a}
 let coil=live(group(g,0,2.622,.714),t=>{coil.rotation.z=S.spring?-.35:-Math.sin(t*.64)*.072})
 ref.mainspring=coil;coil.visible=!S.spring;let pts=[];for(let j=0;j<140;j++){let a=j*.264;pts.push([Math.sin(a)*(.045+j*.0038),Math.cos(a)*(.045+j*.0038),0])}
 tube(coil,metal(gold),pts,.022,191);disc(coil,metal(brass),0,0,.012,.093,.08)
 ref.cover=live(group(g,0,2.622,.76))
 disc(ref.cover,flat(0x99dafa,.34),0,0,0,.704,.035);ring(ref.cover,steel,0,0,.031,.725,.045)
 sign(g,'Slán',0,1.62,.457,1.026,.333,'#b69859','#171822')
 box(g,metal(slate),0,1.038,.51,.987,.46,.291);box(g,ink,0,1.088,.673,.754,.089,.04)
 for(let j=0;j<9;j++)box(g,metal(steel),(j-4)*.075,.937,.662,.039,.132,.042)
 let le=live(group(g,-1.143,1.17,.581),t=>le.rotation.x=S.lever?1.1:-.34)
 disc(g,metal(steel),-1.147,1.162,.489,.213,.25)
 bar(le,metal(gold),[0,0,.07],[0,.649,.36],.04);orb(le,metal(gold),0,.649,.36,.092)
 let treatment=live(chair(p,1.546,-3.388,-.401,true));treatment.scale.y=1.25
 if(day===7)updates.push((t,dt)=>{
  const angle=ref.chairAngle??-.401
  treatment.rotation.y+=(angle-treatment.rotation.y)*(1-Math.exp(-dt*5.4))
 })
 block(1.546,-3.388,.797,.793)
 const glass=track(new T.MeshPhongMaterial({color:0xb5ecff,transparent:true,opacity:.29,specular:0xffffff,shininess:85,depthWrite:false}))
 let c=day>=6?flat(0xdffaff):metal(0x7995a6)
 ref.arms=[]
 for(let state of (day===7||day===4?[0,1]:[0])){
 const mount=live(group(g));ref.arms.push(mount)
 mount.visible=state===+(day===7?!!S.confess:day===4&&!!S.stopped)
 for(let s of [-1,1])for(let i=0;i<6;i++){
 let x=s*(.53+i*.504),z=1.385+i*.6,yt=3.044+i*.12-.31*Math.sin(i*1.34)
 let a=[[s*(1.74-i*.24),2.782+i*.334,.14],[s*(1.76+i*.158),4.67+i*.219,.51],[x,4.972+i*.073,z*.69],[x,4.31,z],[x*.911,yt,z+.35]]
 // fan out over the patient and the observer
 if(day===7&&state){
 let aim=s<0?[-2.2,1.35,3.48]:[-1.37,1.31,4.06]
 let d=V(...a[3]).sub(V(...aim)).normalize().multiplyScalar(.91+.12*(i%3))
 a[4]=V(...aim).add(d).toArray();a[4][2]+=(i-2)*.14;yt=a[4][1]
 }else if(day===4&&!state&&s===-1&&i>=3){a[4]=[-1.63+(i-4)*.24,.936,4.39+.12*i];yt=.936}
 tube(mount,glass,a,.081,26,10);tube(mount,c,a,.024,24)
 for(let j of [1,2,3]){let u=a[j],v=V(...a[j+1]).sub(V(...a[j-1])).normalize().multiplyScalar(.057)
 bar(mount,metal(brass),V(...u).sub(v).toArray(),V(...u).add(v).toArray(),.094,.094,12)}
 let b=a[4];cyl(mount,metal(gold),...b,.087,.14,.07);cyl(mount,c,b[0],yt-.17,b[2],.048,.224,.018)
 if(day>=6)halo(mount,b[0],yt-.27,b[2],.63,0xbefaff,.51)
 }
 }
 ref.beacon=light(g,0,2.86,2.11,day===7&&S.confess?0xff3524:0xffc886,day>=6?6:3.24,5)
}
function lamps(){
 let n=S.r.filter(x=>x===false).length
 ref.lamps.forEach(({m,l},i)=>{m.emissiveIntensity=i<n?2:0;l.visible=i<n})
 ref.cover.visible=n>=4
}
function station(p){
 let g=group(p,1.983,0,.459,-.32),m=metal(steel)
 g.scale.x=.91;block(1.98,.46,1.52,1.01,.18);shade(g,0,0,2.79,1.72)
 for(let x of [-.691,.691])for(let z of [-.316,.316]){cyl(g,m,x,.506,z,.021,.87);disc(g,ink,x,.083,z,.075,.044);disc(g,m,x,.084,z+.025,.034,.048)}
 for(let y of [.25,.892]){box(g,m,0,y,0,1.477,.058,.721);box(g,ivory,0,y+.037,0,1.438,.024,.674)}
 let sc=group(g,-.304,.944,0);cyl(sc,metal(brass),0,.034,0,.162,.066,.18)
 cyl(sc,metal(gold),0,.289,0,.022,.534,.041);orb(sc,brass,0,.568,0,.049)
 let beam=live(group(sc,0,.511,0));ref.balance=beam
 bar(beam,metal(gold),[-.31,0,0],[.31,0,0],.019)
 for(let x of [-.285,.285]){
 for(let i=0;i<3;i++)bar(beam,brass,[x,0,0],[x+.127*Math.sin(i*tau/3),-.238,.127*Math.cos(i*tau/3)],.004)
 cyl(beam,metal(gold),x,-.253,0,.154,.041,.074)
 }
 ref.weighed=live(group(beam,-.285,-.232,0));flower(ref.weighed,0,.019,0,.57).rotation.z=1.21;ref.weighed.visible=S.step===2
 box(g,iron,.413,1.081,-.022,.46,.276,.399);box(g,metal(steel),.413,1.232,-.022,.47,.032,.411)
 box(g,0x030508,.413,1.252,-.022,.388,.011,.149)
 for(let i=-4;i<=4;i++)cone(g,steel,.413+i*.041,1.271,-.083,.019,.05,4)
 disc(g,metal(brass),-.304,1.071,.184,.119,.059)
 disc(g,glaze,-.304,1.071,.219,.099,.016)
 for(let i=-6;i<=6;i++)box(g,iron,-.304+.08*Math.sin(i*.299),1.071+.08*Math.cos(i*.299),.231,.004,.018,.004).rotation.z=-i*.299
 let needle=live(group(g,-.304,1.071,.238));box(needle,ink,0,.031,0,.005,.082,.004);disc(needle,iron,0,0,.003,.011,.005)
 let paper=ref.slip=live(group(g,-.304,.93,.362));paper.visible=day===1&&S.step>=2
 ref.printAt=-5;sign(paper,'0.00 g',0,-.061,0,.302,.121,'#f6f4eb','#1a202c')
 paper.rotation.x=-.25
 updates.push(t=>{let dt=t-ref.printAt;needle.rotation.z=-tau*Math.min(1,dt*1.53);paper.scale.y=Math.min(1,Math.max(.001,(dt-.61)*3.1))})
 sign(g,'粉碎',.415,1.102,.183,.217,.073)
 let page=group(p,3.745,0,2.341,-pi/2)
 box(page,slate,0,.558,0,1.631,1.116,.692);box(page,glaze,0,1.114,0,1.682,.068,.742)
 box(page,ink,-.489,1.257,0,.432,.22,.371);box(page,metal(brass),-.489,1.357,.03,.346,.036,.221)
 box(page,ivory,-.47,1.302,.204,.297,.089,.013);book(page,.213,1.152,.04,true)
 sign(page,'707',0,.838,.356,.43,.165)
 block(3.71,2.34,.744,1.72);shade(page,0,.132,2.765,1.311)
 if((day===2&&S.d[1]!==false)||(day>2&&day<6&&S.d[1])){
 let q=ref.mug=live(group(page,.555,1.173,-.075))
 cyl(q,glaze,0,.086,0,.079,.169,.074);ring(q,ivory,.081,.099,0,.044,.011)
 for(let j=0;j<7;j++)disc(q,0xf6b932,.027*Math.sin(j*.897),.086+.027*Math.cos(j*.897),.075,.016,.009,12)
 disc(q,0x954310,0,.086,.078,.021)
 if(day===2){ring(page,0x8c2c32,-.057,1.162,.011,.109,.012,pi/2);disc(page,brass,-.172,1.241,.199,.071)}
 }
 stationDetails(page,g)
}

function littleLeaf(p,c,x,y,z,w,h,d){
 const leaf=patchMesh(p,c,w>.07?10:5,w>.07?7:3,(u,v)=>{
  const a=(u*2-1)*Math.pow(Math.sin(v*pi),.65)
  return [a,.41*Math.abs(a)-.39*Math.cos(v*pi)+.13*Math.sin(v*tau),2*v-1]
 })
 leaf.position.set(x,y,z);leaf.scale.set(w,h,d);return leaf
}
function garden(p){
 if(day===1){
 let ch=live(chair(p,-1.29,-.27,.17)),cl=block(-1.29,-.27,.56,.58)
 updates.push((t,dt)=>{let x=S.step||S.moved?-.67:-1.29;ch.position.x+=(x-ch.position.x)*Math.min(1,dt*6);cl.x=ch.position.x})
 }
 if(day>=6)return
 let f=flower(p,-1.576,.015,.135,1.12,true)
 light(p,-1.576,.275,.135,0x8353ff,.276,1.92)
 if(day===1)return
 for(let i=0;i<45;i++){let x=rand()*1.04-2.33,z=rand()*.54-.277;orb(p,0x288980,x,.032,z,.043,.055,.061,7)}
 if(day===2)return
 for(let i=0;i<7;i++){let h=.06+rand()*.087,z=.15*i-.66
  if(day===5&&Math.abs(z)<.37)continue
  cyl(p,0x569181,-3.98,1.241+h*.5,z,.005,h)
  for(let s of [-1,1])orb(p,0x548a7e,-3.98+s*.027,1.24+h*.6,z,.039,.012,.014).rotation.z=s*.65
  orb(p,lit(0x95b9cc,0x7adef6,.23),-3.98,1.244+h,z,.02,.034,.02)
 }
 if(day===3)return
 let lush=day===5
 let leaf=lit(lush?0x327155:0x528b85,0x104834,.27)
 for(let j=0;j<(lush?22:5);j++){
 let wall=j%4===0,a=j*.546,coords=[]
 for(let i=0;i<16;i++){
 let t=i/15,x,z,y
 if(wall){x=-3.74+.162*Math.sin(t*9+j);z=(lush?(j-12)/4:-1.74)+.23*Math.sin(t*7+j);y=t*(lush?5.32:1.52)}
 else{x=Math.sin(a)*(3.22-t*2.47)+.34*Math.sin(t*7);z=Math.cos(a)*3.91*(1-t*.71);y=.044+.033*Math.sin(t*27+j)
 if(!lush){x=-1.46-(j%2)*2.272+.09*Math.sin(t*18);z=-1.35+.063*Math.cos(t*18);y=t*.828}}
 coords.push([x,y,z])
 let l=littleLeaf(p,leaf,x,y+.039,z,.051,.026,.158);l.rotation.set(.45,rand()*pi,.31)
 if(lush&&i%7===0)wildflower(p,x,y,z,.74+rand()*.54,false,[0xeb6175,0x699aff,0xffbe46,lilac][(j+i)%4]).rotation.y=rand()*pi
 }
 tube(p,leaf,coords,.02,15,4)
 }
 if(lush){
 ref.vine=live(group(p,-3.244,0,.163))
 for(let i=-3;i<=3;i++){
 let a=[]
 for(let j=0;j<13;j++){
 let v=[.118*Math.sin(j*.635+i)-.79*smooth(1-j/4),4.8-j*.33,.223*i+.13*Math.sin(j*.74+i*2.33)];a.push(v)
 let petal=littleLeaf(ref.vine,leaf,...v,.085,.042,.139);petal.rotation.set(j*.52,.63,j*.843)
 if(j%4===0)wildflower(ref.vine,...v,.5,false,i%2?0x5b81ff:0xe8719d).rotation.z=2.33}
 tube(ref.vine,leaf,a,.015,18,6)}
 if(S.pushed)ref.vine.position.z=1.37
 updates.push((t,dt)=>{if(S.pushed)ref.vine.position.z+=(1.37-ref.vine.position.z)*(1-Math.exp(-dt*6))})
 for(let k=0;k<22;k++){let m=halo(p,rand()*6-3,rand()*3+.25,rand()*6-3,.106,0xffda7a,.91),y=m.position.y;updates.push(t=>m.position.y=y+.17*Math.sin(t+k))}
 light(p,-2.67,1.51,.021,0x857be7,1.37,4.2)
 }
}


function placePatient(){
 ref.person.position.set(2.12,-.027,-.755);ref.person.rotation.y=-.835
 ref.casing.visible=true
}
function refreshRoom(){
 if(!ref.gate)return
 if(S.inside7)ref.barrier.z=5.2
 if(ref.meal)ref.meal.visible=S.d[3]===undefined
 if(ref.mug)ref.mug.visible=S.d[1]!==false
 if(ref.fish)ref.fish.visible=day!==7||!!S.poured
 if(ref.arms.length===2){
 let n=day===7?+!!S.confess:+!!S.stopped
 ref.arms[0].visible=!n;ref.arms[1].visible=!!n
 if(S.confess)ref.beacon.color.setHex(S.glass?0xffdcca:0xfe3b23)
 }
 if(S.glass)placePatient()
 if(ref.fishWater)ref.fishWater.visible=!!S.poured
 if(ref.prepared&&S.water)ref.prepared.visible=false
 renderer.shadowMap.needsUpdate=true
}
