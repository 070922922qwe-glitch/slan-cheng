// Sculpted, painted jointed figure, about 1.68 m standing. Forward is local +Z.
function patchMesh(parent,mat,rows,cols,point,uvs=null){
 const vert=[],uv=[],index=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 const u=i/cols,v=j/rows,at=point(u,v)
 vert.push(...at);uv.push(...(uvs?uvs(...at):[u,v]))
 if(i&&j){let t=j*(cols+1)+i;index.push(t-cols-2,t-cols-1,t,t-cols-2,t,t-1)}
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vert,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
 return model(parent,geo,mat,0,0,0)
}
function paintFace(pale){
 const tag=pale?'coldMaskBlue':'warmMaskBlue'
 if(atlasCache.has(tag))return atlasCache.get(tag)
 let mark=trash.length
 const tex=texture(512,512,(g,W,H)=>{
 // Luminous porcelain-alabaster anime skin
 g.fillStyle=pale?'#e9ebe8':'#fff3ec';g.fillRect(0,0,512,512)
 const blush=(x,y,r,c)=>{let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}
 // Soft airy rosy blush right under the eyes/cheeks (ethereal anime style)
 for(let s of [-1,1]){
 blush(256+s*112,306,64,pale?'#9ea6ac18':'#f59aa444')
 blush(256+s*108,298,34,pale?'#9ea6ac10':'#f78f9c32')
 // Very faint upper-lid lavender-pink tint
 blush(256+s*94,258,36,pale?'#90969c18':'#d998a422')
 }
 // Soft nose & chin glow
 blush(256,300,22,pale?'#ffffff10':'#ffd8dc24')
 blush(256,386,32,pale?'#ffffff16':'#fff9f524')
 // Subtle silky anime texture
 for(let j=0;j<1400;j++){g.fillStyle=rand()<.5?'#ffe6e008':'#ffffff0c';g.fillRect(rand()*W,rand()*H,1.5,1.5)}
 })
 const mat=mapped(tex)
 mat.emissive.setHex(pale?0x22272a:0x594744)
 mat.specular.setHex(0x181515);mat.shininess=8
 trash.length=mark;atlasCache.set(tag,mat);return mat
}
function mask(p,pale,mini=false){
 let skin=paintFace(pale)
 const q=(a,b,x,y,w,h)=>Math.exp(-(((a-x)/w)**2+((b-y)/h)**2))
 // Delicate anime head: smooth rounded forehead, soft cheeks, gentle small anime chin, minimal tiny nose
 patchMesh(p,skin,mini?16:52,mini?22:64,(u,v)=>{
 const a=u*tau,b=(v-.5)*pi,sy=Math.sin(b),cs=Math.cos(b)
 const jawTaper=1+Math.min(0,sy+.14)*.275
 let y=.108*sy
 let x=.085*cs*Math.sin(a)*jawTaper
 let z=.089*cs*Math.cos(a)-.005
 if(Math.cos(a)>0){
 const f=Math.abs(x),m=Math.cos(a)**.55
 z+=m*(
 .010*q(f,y,0,-.066,.054,.046)
 +.0075*q(f,y,.043,-.028,.028,.025)
 -.0055*q(f,y,.033,-.008,.025,.017)
 +.0055*q(f,y,0,-.034,.0075,.0085)
 +.010*q(f,y,0,-.084,.026,.020)
 )
 }
 return [x,y,z]
 },(x,y)=>[.5+x/.202,.5+y/.244])

 const lash=0x29212b
 const browCol=pale?0x7b8691:0x7ea0c2
 const lipTop=pale?0x9c9292:0xdc8c92
 const lipBot=pale?0xb8aeae:0xeeaab0

 for(let s of [-1,1]){
 // Large, ethereal glowing crimson-red anime eyes (cool pale grey-blue when pale)
 let eye=live(group(p,s*.032,-.011,.0745,s*.34))
 eye.rotation.z=.035*s;eye.scale.set(.946,.86,1)
 // Crisp snow-white sclera
 orb(eye,material(0xfff6ee),0,0,0,.0215,.0134,.0064,18)
 // Deep crimson outer ring
 let irisOuter=pale?lit(0x637078,0x3c464d,.35):lit(0x431a27,0x441019,.16)
 orb(eye,irisOuter,0,-.0004,.0050,.0118,.0124,.0034,18)
 // Luminous scarlet-ruby main iris
 let irisMid=pale?lit(0x88969e,0x5a6870,.35):lit(0xa44149,0x99202c,.22)
 orb(eye,irisMid,0,-.0010,.0059,.0102,.0106,.0028,16)
 // Glowing coral-red lower iris crescent
 if(!pale){
 let irisGlow=lit(0xe6886d,0x8e402a,.32)
 orb(eye,irisGlow,0,-.0046,.0067,.0074,.0050,.0020,14)
 }
 // Deep pupil
 orb(eye,0x1a0609,0,-.0002,.0082,.0058,.0077,.0018,12)
 // Dazzling dual white anime catchlights
 orb(eye,flat(0xffffff),-.0046,.0048,.0101,.0028)
 orb(eye,flat(0xffffff),.0040,-.0040,.0087,.0013)

 // Crisp, sleek black anime upper eyelashes with subtle outer wing
 tube(eye,lash,[
 [-.0212*s,-.0010,.0008],
 [-.0095*s,.0098,.0055],
 [.0050*s,.0114,.0064],
 [.0180*s,.0070,.0026],
 [.0245*s,.0086,-.0012]
 ],.00185,14,6)
 // Delicate lower lash line
 tube(eye,pale?0x7b787d:0x5e343c,[
 [-.0155*s,-.0055,.0014],
 [.001*s,-.0108,.0048],
 [.0165*s,-.0052,.0014]
 ],.00058,10,5)

 // Thin, delicate pale-blue anime eyebrows (soft & calm)
 let brow=live(group(p,s*.033,.014,.080,s*.29))
 tube(brow,browCol,[
 [-s*.016,.0004,.0045],
 [0,.0034,.0036],
 [s*.014,.0024,.0004],
 [s*.021,-.0010,-.0028]
 ],.00105,10,5)

 updates.push(t=>{
 const age=t-arrive, blink=(age+2.54)%5.17
 const shut=blink<.072?blink/.072:blink<.232?1-(blink-.072)/.16:0
 eye.scale.y=.875*(1-.982*shut)
 brow.rotation.z=s*(-.033+(speaking==='Aoifo'?.042*Math.exp(-3*(t-startedLine)):0))
 })

 // Small delicate ears tucked under the bob
 orb(p,pale?0xe2e2dc:0xfbe3d8,s*.080,-.016,-.008,.009,.018,.011,10)
 }

 // Tiny, delicate rose-nude anime mouth cleanly on surface
 let mouth=live(group(p,0,-.056,.0805))
 orb(mouth,0x7e4548,0,-.00036,.001,.009,.00087,.001,10)
 let smile=day>=5&&!['museum','run','roof'].includes(area)?.0006:.0026
 tube(mouth,lipTop,[
 [-.0098,smile,-.0014],
 [-.0038,.0010,.0010],
 [0,.0005,.0015],
 [.0038,.0010,.0010],
 [.0098,smile,-.0014]
 ],.00095,12,6)
 tube(mouth,lipBot,[
 [-.0068,-.0012,-.0006],
 [0,-.0024,.0016],
 [.0068,-.0012,-.0006]
 ],.00110,10,6)
 updates.push(t=>{
 const d=t-startedLine
 mouth.scale.y=speaking==='Aoifo'&&d<2.54?1+.69*Math.max(0,Math.sin(d*19)+.42*Math.cos(d*9))*Math.min(1,(2.54-d)*4):1
 })
}
function puppetHand(p,x,y,z,rot=-.38,side=1,skin=0xffefe6,grip=false){
 let h=group(p,x,y,z);h.rotation.x=rot
 orb(h,skin,0,-.028,0,.024,.036,.014,12)
 for(let i=0;i<4;i++){
 let fx=(i-1.5)*.0110*side,l=[.056,.064,.060,.047][i]
 if(grip){
 bar(h,skin,[fx,-.042,0],[fx,-.057,.017],.007,.006,7)
 bar(h,skin,[fx,-.057,.017],[fx,-.042,.029],.006,.005,7)
 bar(h,skin,[fx,-.042,.029],[fx,-.032,.022],.005,.004,7)
 continue
 }
 bar(h,skin,[fx,-.046,.002],[fx*1.05,-.046-l*.55,.006],.0058,.0048,7)
 bar(h,skin,[fx*1.05,-.046-l*.55,.006],[fx*1.01,-.046-l,.014],.0046,.0034,7)
 }
 if(grip)bar(h,skin,[-.018,-.026,.009],[.011,-.035,.027],.01,.007,8)
 else bar(h,skin,[-side*.015,-.012,0],[-side*.034,-.056,.017],.0088,.0050,8)
 return h
}
function citizen(p,old=false){
 const arms={},wool=old?surface('pine'):0x303a40
 const head=group(p,0,1.624,0)
 // Cast mask with narrow jaw and painted eyelids.
 cloth(head,0xddd9cc,[[-.124,.029,.033,.033],[-.104,.051,.065,.021],[-.052,.081,.081,.013],[.017,.088,.096],[.089,.074,.075],[.117,.033,.035]],0,14)
 cyl(p,0x9b9b8e,0,1.499,0,.054,.184,.057,8)
 for(let i of [-1,1]){
 let eye=group(head,i*.036,-.017,.088,i*.32)
 orb(eye,0x131b1e,0,0,0,.016,.005,.005,8)
 if(old)ring(eye,brass,0,-.006,.008,.026,.0022,0,12)
 }
 bar(head,0xc2b9a3,[0,-.009,.09],[0,-.052,.11],.005,.011)
 box(head,0x504845,0,-.081,.092,.034,.002,.002)
 const hat=old?ref.hat=live(group(head)):head
 cyl(hat,iron,0,.077,0,.143,.017,.143,17)
 cyl(hat,wool,0,.139,0,.085,.123,.108,13);cyl(hat,ink,0,.104,0,.108,.032,.109,13)
 cloth(p,wool,[[.608,.192,.142],[.739,.178,.133],[1.025,.146,.123],[1.219,.16,.137],[1.384,.199,.129],[1.438,.171,.094],[1.492,.067,.058]],.02,16)
 for(let s of [-1,1]){
 if(old){
  orb(p,wool,s*.161,1.382,.001,.073,.064,.078,20)
  const lapel=orb(p,0x706c67,s*.041,1.358,.119,.031,.119,.017,18)
  lapel.rotation.set(-.26,0,-s*.41)
 }else bar(p,0x92948d,[s*.085,1.451,.083],[0,1.241,.143],.019,.007,6)
 if(old&&s===1){
 const upper=live(cyl(p,wool,0,0,0,.05,1,.067,10)),lower=live(cyl(p,wool,0,0,0,.038,1,.052,10))
 const elbow=live(orb(p,wool,0,0,0,.052)),hand=live(puppetHand(p,0,0,0,-2.82,1,0xcec3a8))
 const shoulder=V(.163,1.383,.003),up=V(0,1,0)
 function limb(o,a,b){
 const r=b.clone().sub(a)
 o.position.copy(a).lerp(b,.5);o.scale.y=r.length();o.quaternion.setFromUnitVectors(up,r.normalize())
 }
 ref.tipHat=dt=>{
 const ease=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
 const lift=ease(dt/.67),tip=ease((dt-.65)/.51),drop=ease((dt-1.25)/.72)
 ref.hat.rotation.z=-.2*(1-tip)
 const wrist=hand.position.set(.342-.177*lift,.142*lift+1.422+.024*tip,.184-.113*lift)
 wrist.lerp(V(.246,.838,.079),drop)
 wrist.z+=Math.sin(drop*pi)*.3
 hand.rotation.set(-3.06+drop*2.967,0,.443*lift*(1-drop),'ZXY')
 const dir=wrist.clone().sub(shoulder),d=dir.length();dir.normalize()
 const perp=V(1,-.23,.4);perp.addScaledVector(dir,-perp.dot(dir)).normalize()
 const joint=elbow.position.copy(shoulder).lerp(wrist,.5).addScaledVector(perp,Math.sqrt(Math.max(0,.29**2-(d*.5)**2)))
 limb(upper,shoulder,joint);limb(lower,joint,wrist)
 }
 ref.tipHat(0)
 }else{
 const arm=arms[s]=live(group(p,s*.163,1.383,.003))
 bar(arm,wool,[0,0,0],[s*.064,-.293,.002],.066,.051,old?16:8)
 if(old)orb(arm,wool,s*.064,-.293,.002,.053,.055,.056,16)
 const elbow=arm.elbow=live(group(arm,s*.064,-.293,.002))
 bar(elbow,wool,[0,.034,.013],[-s*.006,-.227,.036],.053,.042,8)
 orb(elbow,0xd5cebf,-s*.006,-.268,.036,.031,.065,.023,8)
 }}
 for(let j=0;j<4;j++)disc(p,0x94886f,0,1.166-j*.117,.136,.01,.007,6)
 const legs=[]
 for(let s of [-1,1]){
 let a=live(group(p,s*.09,.821,0));legs.push(a)
 bar(a,0x222a30,[0,0,0],[0,-.38,0],.08,.062,8)
 let knee=live(group(a,0,-.377,0))
 bar(knee,0x222a30,[0,.016,0],[0,-.378,0],.064,.051,8)
 let foot=live(group(knee,0,-.378,0))
 orb(foot,ink,0,0,.039,.064,.067,.133,9)
 a.stride=phase=>{
 const u=phase-Math.floor(phase),swing=smooth(2*u-1)
 let x=.256*(u<.5?1-4*u:2*swing-1),lift=.056*Math.max(0,-Math.sin(tau*u))
 let r=Math.hypot(.708-lift,x),half=Math.acos(T.MathUtils.clamp(r/.756,-1,1))
 if(arms[s]&&!(s===1&&area==='rain')){
  arms[s].rotation.x=.235*Math.cos(tau*u-.19)
  arms[s].elbow.rotation.x=-.078+.073*Math.cos(tau*u-.56)
 }
 a.rotation.x=-Math.atan2(x,.708-lift)-half
 knee.rotation.x=half*2;foot.rotation.x=-a.rotation.x-knee.rotation.x
 }
 }
 return legs
}
function accident(){
 setup(0x839392,0xf1e8d2,1.62,1.97,[-3,7,5],6);bounds=[-2,2,-3,3]
 const p=group(scene);floor(p,19,17,'stone')
 skyline(p,11,-2);tower(p,-4,1,-11,.854)
 for(let j=-18;j<=18;j++){
 const u=j*.284
 cyl(p,iron,u,1.27,-2.113,.018,2.26,.02,7);cone(p,iron,u,2.467,-2.113,.041,.168,6)
 if(j%5===0){box(p,0x5d6360,u,1.113,-4.551,.602,2.205,.173);disc(p,0x5d6360,u,2.167,-4.551,.301,.173)}
 }
 for(let y of [.29,1.93])box(p,iron,0,y,-2.111,12,.045,.062)
 box(p,slate,0,.173,-2.099,12,.323,.225);sign(p,'北 区 公 墓',-2.024,1.294,-2.057,1.108,.376)
 let man=group(p,.29,0,-.11,-.038);citizen(man,true)
 aoifo(p,-.336,0,'coat',.394)
 shade(p,0,0,2.4,1.64)
 cam.position.set(.09,1.421,1.243);yaw=.06;pitch=-.072;look()
}

