// Bespoke articulated miniature, local forward +Z.
function cloth(p,c,rings,pleats=0,n=32){
 const a=[],indices=[],uv=[]
 rings.forEach(([y,rx,rz,z=0],j)=>{
 for(let i=0;i<n;i++){
 let t=i*tau/n,v=1+pleats*Math.cos(t*10+j*.11)*(1-j/rings.length)
 uv.push(i/n,j/(rings.length-1));a.push(Math.sin(t)*rx*v,y,Math.cos(t)*rz*v+z)
 if(j){let u=(j-1)*n+i,q=(j-1)*n+(i+1)%n;indices.push(u,q,u+n,q,q+n,u+n)}
 }})
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals()
 return model(p,geom,c,0,0,0)
}
function flower(p,x,y,z,k=1,alive=false,col=lilac){
 let g=group(p,x,y,z);g.scale.setScalar(k)
 const bell=cache['lily'+col]??=lit(col,0x635897,.25)
 const highlight=cache['rim'+col]??=lit(0xe5d9ff,col,.38)
 tube(g,0x437461,[[0,0,0],[.011,.16,.005],[.034,.251,-.006],[.085,.314,0],[.136,.316,0],[.161,.284,0]],.0045,19)
 for(const s of [-1,1]){
  const m=cache.lilyLeaf??=lit(0x358579,0x164636,.23)
  patchMesh(g,m,12,5,(u,v)=>{
   const side=(u*2-1)*Math.sin(pi*v)
   return [s*(.077*v*v+.021*v+.014*side),.014+.248*v-.09*v**3-.01*Math.abs(side),.036*side+s*.012*v]
  })
 }
 for(let j=0;j<3;j++){
  const x=.161-j*.056,y=.287-j*.041,z=.024*(j%2)
  const h=group(g,x,y,z,(j-1)*.63);h.rotation.z=-.24+j*.31
  if(j>0)tube(g,0x3b6655,[[.017,.25-.023*j,0],[x-.022,y+.015,z],[x,y+.002,z]],.0031,8)
  patchMesh(h,bell,10,32,(u,v)=>{
   const a=tau*u,r=.028*Math.sin(v*2.35)**.67+.011*v**5
   return [r*Math.sin(a),-.056*v+.005*Math.cos(5*a)*v**4,r*Math.cos(a)]
  })
  for(let i=0;i<5;i++){
   const a=(i+.5)*tau/5
   orb(h,highlight,.026*Math.sin(a),-.059,.026*Math.cos(a),.011,.006,.012,8)
   bar(h,0xead79d,[0,-.029,0],[.012*Math.sin(a),-.062,.012*Math.cos(a)],.0016)
  }
  orb(h,flat(0xffcb9b),0,-.063,0,.006)
  if(alive)live(h,t=>{h.scale.x=h.scale.z=.97+.065*Math.sin(t*2-j*.21);h.rotation.z=-.24+j*.31+Math.sin(t*1.73)*.15})
 }
 if(alive)halo(g,.11,.239,.053,.46,col,.42)
 return g
}
function chair(p,x,z,ry=0,medical=false){
 let g=group(p,x,0,z,ry),c=medical?metal(brass):metal(slate)
 for(let a of [-1,1])for(let b of [-1,1]){bar(g,c,[a*.239,.025,b*.229],[a*.205,.5,b*.189],.02,.026)
 orb(g,ink,a*.239,.024,b*.229,.03,.024,.03)}
 box(g,c,0,.476,0,.524,.053,.48);box(g,medical?iron:0x45434a,0,.52,0,.49,.055,.45)
 for(let s of [-1,1]){bar(g,c,[s*.22,.46,-.203],[s*.22,1.018,-.27],.023);orb(g,brass,s*.22,1.031,-.27,.033)
 if(medical){box(g,c,s*.316,.719,0,.08,.064,.53);box(g,iron,s*.31,.549,.182,.051,.32,.05)}}
 box(g,c,0,.962,-.261,.45,.103,.044)
 if(medical){box(g,ink,0,.95,-.27,.447,.79,.094);box(g,c,0,1.31,-.27,.48,.094,.1)}
 else for(let i=-2;i<=2;i++)bar(g,c,[i*.065,.5,-.204],[i*.065,1,-.264],.009)
 shade(g,0,0,1.1,1.1);return g
}
function book(p,x,y,z,open=false){
 let g=group(p,x,y,z,-.132);let w=open?.435:.22
 box(g,ink,0,.01,0,w,.018,.296);box(g,ivory,0,.029,0,w-.01,.023,.276)
 if(!open){box(g,coal,0,.045,0,w,.013,.296);box(g,brass,.062,.053,0,.009,.006,.29)}
 else {for(let j=0;j<11;j++)for(let s of [-1,1])box(g,j===0?iron:steel,s*.108,.042,-.106+j*.021,.168,.001,.002)
 box(g,slate,0,.043,0,.009,.004,.283);if(S.d[0])flowerPrint(g,-.104,.044,.029)}
 return g
}
function dish(p,x,z,fish=true,y=.019){
 let g=group(p,x,y,z)
 cyl(g,glaze,0,.022,0,.171,.045,.12);ring(g,ivory,0,.043,0,.166,.008,pi/2)
 cyl(g,ivory,0,.046,0,.142,.004)
 if(fish){
  orb(g,0x426880,0,.05,0,.03,.002,.065)
  for(let s of [-1,1])orb(g,0x426880,s*.016,.051,-.076,.012,.001,.037).rotation.y=-s*.55
  cyl(g,ivory,-.011,.053,.039,.005,.002)
  for(let j=0;j<4;j++)box(g,0xe0d7c4,.022-j*.011,.054,.037,.003,.002,.044).rotation.y=-.377
 }
 const top=live(group(g,0,.057,0))
 if(fish&&area==='ward'&&z===3.21){ref.fishWater=top;top.visible=!!S.poured}
 cyl(top,flat(0x79b8d5,.32),0,0,0,.144,.001)
 ring(top,flat(0xddf3ff,.57),0,.002,0,.133,.0014,pi/2,36)
 if(fish&&z===3.21)for(let k=0;k<2;k++){
  const wave=live(ring(top,flat(0xd4f2ff,.71),0,.003,0,1,.009,pi/2))
  updates.push(t=>{const dt=t-(ref.pouredAt??-8)-k*.247;wave.visible=dt>0&&dt<1;wave.scale.setScalar(.011+Math.max(0,dt)*.117)})
 }
 return g
}
function umbrella(p,x,y,z,k=1,marks=true){
 let g=group(p,x,y,z);g.scale.setScalar(k)
 cyl(g,iron,0,.51,0,.101,.77,.013);cyl(g,metal(brass),0,.532,0,.015,1.06)
 for(let i=0;i<9;i++){let a=tau*i/9;bar(g,steel,[0,.121,0],[.103*Math.sin(a),.907,.104*Math.cos(a)],.005)}
 tube(g,0x945734,[[0,.88,0],[0,1.16,0],[.069,1.221,0],[.154,1.17,0],[.161,1.117,0]],.022)
 if(marks)for(let i=0;i<2;i++)cyl(g,ink,0,1.033+i*.036,0,.023,.005)
 return g
}


function firstPerson(){
 if(!['ward','home','after'].includes(area))return
 live(cam)
 const sleeve=0x747e91,porcelain=0xe7e7e3
 function held(side){
 let near=live(group(cam)),rig=live(group(near)),h=live(group(rig));h.scale.set(.63,.63,.63)
 h.position.set(side*.244,-.196,-.383)
 bar(h,sleeve,[side*.22,-.306,.31],[side*.065,-.074,.102],.091,.064,22)
 bar(h,0xe7ecf2,[side*.081,-.093,.123],[side*.061,-.068,.086],.074,.069,28)
 bar(h,steel,[side*.081,-.093,.123],[side*.078,-.088,.117],.076,.075,28)
 bar(h,porcelain,[side*.063,-.073,.093],[0,0,0],.047,.044,32)
 orb(h,metal(brass),.088*side,-.052,.122,.012)
 orb(h,porcelain,0,.002,0,.053,.062,.055,28)
 for(let i=0;i<4;i++){
 const y=.05-i*.024,x=-side*[.061,.064,.060,.054][i],r=[.0116,.012,.0112,.0096][i]
 const a=[x*.33,y-.007,-.027],b=[x,y,.003-i*.002]
 const c=[x-side*.002,y-.002,.031-i*.003],d=[x+side*.012,y-.008,.044-i*.004]
 for(const [u,v,k] of [[a,b,1.06],[b,c,1],[c,d,.91]]){
  bar(h,porcelain,u,v,r*k*1.05,r*k,18)
  orb(h,porcelain,...v,r*k,r*k,r*k,18)
 }
 const nail=orb(h,0xd1c9bb,d[0]-.005*side,d[1],d[2]+.008,.0064,.0069,.0018,16)
 nail.rotation.y=-side*.58
 }
 bar(h,porcelain,[.004,.011,.042],[-.031*side,.045,.052],.019,.016,22)
 orb(h,porcelain,-.031*side,.045,.052,.016,.016,.016,18)
 h.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 return {h,rig,near}
 }
 let lift=0
 let {h,rig,near}=held(1),l=held(-1)
 const touch=area==='ward'&&day>=6?observerPalm():null
 let f=live(group(h,-.041,.021,.012,-.3));flower(f,0,0,0,.79);f.rotation.z=.24
 let w=live(group(h,-.087,-.064,-.061));cyl(w,glaze,0,.083,0,.071,.166,.059);ring(w,steel,0,.166,0,.068,.003,pi/2)
 cyl(w,0x698997,0,.167,0,.063,.002)
 let key=live(group(h,-.045,.044,.013));ring(key,metal(gold),0,.05,0,.032,.006);bar(key,metal(gold),[0,.021,0],[0,.169,0],.005)
 box(key,brass,.01,.155,0,.029,.026,.008)
 const crack=lit(0xffdfb1,0xff9952,.72)
 // Lay the hairline fracture on the curved wrist, including two fine branches.
 const axis=V(-.063,-.073,.093),sideways=V(.073,-.063,0).normalize()
 const outward=V().crossVectors(axis,sideways).normalize()
 function fissure(path,r){
  const section=path.map(([u,v])=>axis.clone().multiplyScalar(u)
   .addScaledVector(outward,(.0444+.003*u)*Math.cos(v))
   .addScaledVector(sideways,(.0444+.003*u)*Math.sin(v)).toArray())
  tube(l.h,crack,section,r,24,6)
 }
 fissure([[.27,-.21],[.36,-.14],[.39,-.18],[.45,.02],[.53,-.08],[.555,.04],[.65,.12],[.69,.225],[.78,.08]],.00087)
 fissure([[.45,.02],[.424,.18],[.373,.23],[.327,.47]],.00038)
 fissure([[.53,-.08],[.56,-.21],[.55,-.34],[.63,-.47]],.00042)
 if(day>=6&&area!=='after'){
 let ties=live(group(l.h));updates.push(()=>{ties.visible=day===7||S.d[5]!==undefined})
 let a=V(-.063,-.073,.093).normalize()
 for(let j=-1;j<=1;j++){
 let knot=ring(ties,j===0?0x253f9e:0xbc2034,-.042+a.x*j*.009,-.041+a.y*j*.009,.053+a.z*j*.009,.048,.005)
 knot.quaternion.setFromUnitVectors(V(0,0,1),a)
 }
 tube(ties,0xb42130,[[-.022,-.013,.086],[.021,.007,.09],[.018,.016,.089],[-.022,-.013,.086],[-.013,-.036,.115]],.004)
 tube(ties,0x344699,[[-.023,-.012,.086],[-.045,.02,.071],[-.064,.017,.071],[-.023,-.012,.086],[.002,-.016,.118]],.004)
 }
 if(day>=2){const dot=live(orb(h,lit(0xffb224,0xb96909,.38),-.054,.05,.05,.007,.006,.004,18));updates.push(()=>{dot.visible=!!S.d[1]})}
 cam.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 updates.push((t,dt)=>{
 f.visible=area==='ward'&&day===1&&S.step===1
 w.visible=!!(area==='ward'&&S.water&&!S.poured&&day!==7||area==='after'&&S.warm&&!S.bowl)
 key.visible=!!(area==='ward'&&day<7&&!f.visible&&!w.visible&&(!S.door&&cam.position.z>5.21||S.done&&day===6&&(!talking||S.passingKey)))
 const show=!talking&&!modal&&!!(keys.KeyR||t<(S.wristUntil||0))
 lift+=(Number(show)-lift)*(1-Math.exp(-dt*8))
 // Compress the camera-space arm along all axes near solid geometry.
 // Its perspective silhouette stays the same while the fingertips move clear.
 const clearance=area==='ward'&&cam.position.z>3.65?.47:.72
 near.scale.setScalar(clearance);l.near.scale.setScalar(clearance)
 const both=day>=4&&(f.visible||w.visible||key.visible||S.d[1])
 h.position.set(.244-(both?.144:.193)*lift,-.196+.135*lift,-.383+.009*lift)
 l.h.position.set(-.244+(both?.08:.138)*lift,-.196+.069*lift,-.383+.016*lift)
 h.rotation.set(-.15*lift,-.21*lift,-.34*lift)
 l.h.rotation.set(-.07*lift,.16*lift,.46*lift)
 h.scale.setScalar(.63+(both?.19:.39)*lift);l.h.scale.setScalar(.63+(both?.19:.36)*lift)
 rig.visible=!zoom&&!!(f.visible||w.visible||key.visible||lift>.025&&area!=='after'&&(day<4||S.d[1]))
 l.rig.visible=!zoom&&area!=='after'&&day>=4&&!S.glass&&(lift>.025||area==='home'&&t-arrive<5||day===7&&!!seat)
 if(touch&&touch(t)||busy)l.rig.visible=rig.visible=false
 rig.position.y=l.rig.position.y=Math.sin(t*2.11)*.002+Math.sin(walker)*.003
 l.rig.position.x=.072-.055*lift;l.rig.position.y+=.084-.018*lift
 crack.emissiveIntensity=(.22+.19*Math.min(4,changedDays()))*(1+.26*Math.sin(t*5))
 })
}


// Project both palms to the same sightline. The observer's hand is on the
// near side of the glass, in camera space just like the first-person forearms.
function observerPalm(){
 const q=live(group(cam));q.visible=false
 const shell=0xe9e7df,joint=0x9c9a90,brim=metal(0xa08250)
 orb(q,shell,0,0,0,.046,.059,.021,24)
 const fingers=[]
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.0201,len=[.057,.076,.084,.076][i],r=[.0087,.0098,.01,.0095][i]
  const knuckle=live(group(q,x,.031-.005*Math.abs(2-i),-.001))
  knuckle.rotation.z=(1.7-i)*.087
  const joints=[knuckle];fingers.push(joints)
  orb(knuckle,joint,0,.002,0,r*.891)
  let segment=knuckle
  for(const ratio of [.45,.29,.26]){
   const d=len*ratio
   bar(segment,shell,[0,0,0],[0,d,0],r,.9*r,12)
   orb(segment,shell,0,d,0,r*.91,r*.88,r*.914,12)
   if(ratio!==.26){
    cyl(segment,joint,0,d,0,r*.94,.0018)
    segment=live(group(segment,0,d,0));joints.push(segment)
   }
  }
 }
 bar(q,shell,[.026,-.027,0],[.059,.008,0],.017,.012)
 bar(q,shell,[.059,.008,0],[.072,.036,-.005],.012,.01)
 orb(q,shell,.072,.036,-.005,.009)
 orb(q,joint,0,-.047,0,.029,.026,.021)
 bar(q,shell,[0,-.047,0],[-.031,-.183,.027],.029,.046)
 bar(q,0x627381,[-.023,-.149,.019],[-.175,-.91,.206],.057,.121,22)
 bar(q,ivory,[-.018,-.13,.017],[-.023,-.158,.023],.059,.062,24)
 bar(q,brim,[-.019,-.141,.02],[-.02,-.144,.021],.063,.063,24)
 for(let i=0;i<3;i++)ring(q,i===1?0x284879:0xb2424d,-.01,-.083-.005*i,.009,.037,.003,pi/2)
 tube(q,0xab4042,[[-.013,-.085,.047],[-.028,-.066,.044],[-.036,-.076,.04],[0,-.09,.044],[.017,-.074,.041],[.015,-.066,.046],[-.013,-.085,.047],[-.006,-.118,.056]],.0029)
 const spot=V()
 return t=>{
  const glass=!!S.glassTouch,hold=day===6&&ref.heldAt!==undefined&&t-ref.heldAt<3.2
  q.visible=!!(ref.contact&&(hold||glass&&ref.actor.visible))
  if(!q.visible)return false
  const k=glass?smooth((t-(ref.reach??=t))/.72):smooth((t-ref.heldAt)/.69)*smooth((3.2-t+ref.heldAt)/.54)
  ref.contact.getWorldPosition(spot);cam.worldToLocal(spot)
  if(spot.z>-.13){q.visible=false;return false}
  const size=.368/Math.max(.51,-spot.z)
  q.position.copy(spot).multiplyScalar(size)
  const align=glass?.064-.052*smooth((talking?.i>=3?(talking.i>3?1:t-startedLine):0)/.46):.054
  q.position.x-=size*(align+.114*(1-k))
  q.position.y-=size*((hold?.017:.037)+.225*(1-k))
  q.position.z=-.334
  q.rotation.set((hold?-.58:-.04)-.21*(1-k),.18+.063*(1-k),(hold?-.88:-.08)+.15*(1-k))
  q.scale.setScalar(size*.934)
  for(let i=0;i<4;i++){
   const grip=hold?smooth((k-.48-.048*i)/.36):0
   const angles=[-.19*(1-k)-.054-.38*grip,-.17*(1-k)-.54*grip,-.095*(1-k)-.33*grip]
   for(let j=0;j<3;j++)fingers[i][j].rotation.x=angles[j]*(1.13-i*.065)
  }
  return true
 }
}
