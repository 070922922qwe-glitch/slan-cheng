// The offline file embeds a streamlined copy of the original rig.
// This reader only handles the single, non-interleaved skin in girl.glb.
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
const girlHeight=1.67,girlScale=girlHeight/5.189133644104004
let girlAsset
async function readGirl(){
 const packed=$('#girlGLB')
 let buf
 if(packed){
  const src=packed.textContent;packed.remove()
  const slices=[]
  for(let i=0;i<src.length;i+=262144){
   const text=atob(src.slice(i,i+262144)),bytes=new Uint8Array(text.length)
   for(let k=0;k<bytes.length;k++)bytes[k]=text.charCodeAt(k)
   slices.push(bytes)
  }
  buf=await new Response(new Blob(slices).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }else{
  const aside=$('#cover aside'),baseNote=aside?.textContent||'沐橙澄w　　/　　建议佩戴耳机'
  const gunzip=async b=>{
   const head=new Uint8Array(await b.slice(0,2).arrayBuffer())
   return head[0]===0x1f&&head[1]===0x8b?await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await b.arrayBuffer()
  }
  const resGz=await fetch('girl.glb.gz').catch(()=>null)
  if(resGz&&resGz.ok){
   const total=Number(resGz.headers.get('content-length'))||10400000
   if(resGz.body&&aside){
    const reader=resGz.body.getReader(),chunks=[];let loaded=0
    for(;;){
     const {done,value}=await reader.read();if(done)break
     chunks.push(value);loaded+=value.byteLength
     const pct=Math.min(99,Math.round(loaded*100/total))
     aside.textContent=baseNote+'　　·　　载入模型 '+pct+'%'
    }
    aside.textContent=baseNote
    buf=await gunzip(new Blob(chunks))
   }else{
    buf=await gunzip(await resGz.blob())
   }
  }else{
   buf=await (await fetch('girl.glb')).arrayBuffer()
  }
 }
 const dv=new DataView(buf),len=dv.getUint32(12,true),offset=28+len
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)))
 const part=gltf.meshes[0].primitives[0],skin=gltf.skins[0]
 const view=(id,ArrayType=Uint8Array)=>{
  const v=gltf.bufferViews[id]
  if(v.byteStride)throw Error('Unexpected interleaved model')
  return new ArrayType(buf,offset+(v.byteOffset||0),v.byteLength/ArrayType.BYTES_PER_ELEMENT)
 }
 const attr=id=>{
  const a=gltf.accessors[id],type={5121:Uint8Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  return new T.BufferAttribute(view(a.bufferView,type),{VEC2:2,VEC3:3,VEC4:4,SCALAR:1}[a.type])
 }
 const geometry=new T.BufferGeometry()
 for(const [key,name] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}))
  geometry.setAttribute(name,attr(part.attributes[key]))
 geometry.setIndex(attr(part.indices))
 tailorPatient(geometry)
 const expression={value:new T.Vector4(0,0,0,1),mood:{value:new T.Vector4()},seated:{value:0}}
 const ibm=view(gltf.accessors[skin.inverseBindMatrices].bufferView,Float32Array)
 const inverses=skin.joints.map((_,i)=>new T.Matrix4().fromArray(ibm,i*16))
 const img=gltf.images[0],map=new T.Texture(await createImageBitmap(new Blob([view(img.bufferView)],{type:img.mimeType}),{colorSpaceConversion:'none'}))
 map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.needsUpdate=true
 const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:gltf.materials[0].pbrMetallicRoughness.roughnessFactor,metalness:0})
 const grey=material.clone()
 // Compute the local bone transforms once per draw. Each vertex reuses one
 // weighted matrix for its position and normal, with unchanged source weights.
 const palette=renderer.capabilities.maxVertexUniforms>=384?skin.joints.map(()=>new T.Matrix4()):null
 for(const m of [material,grey]){
  m.customProgramCacheKey=()=>m===grey?'girlGrey':'girlColor'
  m.onBeforeCompile=s=>{
   shadePatient(s,m===grey,expression)
   if(!palette)return
   s.uniforms.poseMatrices={value:palette}
   s.vertexShader=s.vertexShader.replace('#include <skinning_pars_vertex>','uniform mat4 poseMatrices[68];')
    .replace('#include <skinbase_vertex>',`
     mat4 pose=skinWeight.x*poseMatrices[int(skinIndex.x)]
      +skinWeight.y*poseMatrices[int(skinIndex.y)]
      +skinWeight.z*poseMatrices[int(skinIndex.z)]
      +skinWeight.w*poseMatrices[int(skinIndex.w)];`)
    .replace('#include <skinnormal_vertex>','objectNormal=mat3(pose)*objectNormal;')
    .replace('#include <skinning_vertex>','transformed=(pose*vec4(transformed,1.0)).xyz;')
  }
 }
 return {expression,geometry,material,grey,inverses,skin,nodes:gltf.nodes,palette}
}
const girlReady=readGirl().then(asset=>girlAsset=asset).catch(e=>{
 console.error('girl.glb',e);$('#cover aside').textContent='角色加载失败，请用新版 Edge 或 Chrome 打开打包后的游戏。';throw e
})
function aoifo(p,x,z,pose='sit',ry=0,pale=false){
 const actor=ref.actor=live(group(p,x,0,z,ry));actor.userData.skeletal=true
 const owner=ref
 const mount=asset=>{if(owner===ref)bindGirl(actor,asset,pose,pale)}
 if(girlAsset)mount(girlAsset);else girlReady.then(mount)
 return actor
}
function bindGirl(g,asset,pose,pale){
 const {geometry,material,grey,inverses,skin,nodes}=asset
 const rig=group(g,0,0,-.046)
 rig.scale.setScalar(girlScale)
 const byName={},bones=nodes.map(n=>{
  const b=new T.Bone();b.name=n.name
  if(n.translation)b.position.fromArray(n.translation)
  if(n.rotation)b.quaternion.fromArray(n.rotation)
  if(n.scale)b.scale.fromArray(n.scale)
  byName[b.name]=b;return b
 })
 for(let i of skin.joints)for(let child of nodes[i].children||[])bones[i].add(bones[child])
 const root=byName['root.x'];rig.add(root)
 const skeleton=track(new T.Skeleton(skin.joints.map(i=>bones[i]),inverses))
 const mesh=new T.SkinnedMesh(geometry,pale?grey:material)
 mesh.boundingSphere=new T.Sphere(V(0,(pose==='low'?1.95:2.58),.21),3.18)
 if(asset.palette)mesh.onBeforeRender=()=>{
  for(let i=0;i<asset.palette.length;i++)
   asset.palette[i].multiplyMatrices(mesh.bindMatrixInverse,skeleton.bones[i].matrixWorld).multiply(inverses[i])
 }
 mesh.name='Aoifo · girl.glb';mesh.bind(skeleton,new T.Matrix4());rig.add(mesh)
 // Work in the source coordinate system so stage and camera transforms never
 // feed back into the inverse kinematics. A detached parent defines bind space.
 const axes=new T.Group()
 axes.add(root);axes.updateMatrixWorld(true)
 const bindQ=new Map(),bindPos=new Map()
 for(const b of skeleton.bones){bindQ.set(b,b.getWorldQuaternion(new T.Quaternion()));bindPos.set(b,b.getWorldPosition(V()))}
 rig.add(root)
 const body=ref.bust=byName['spine_03.x'],neck=byName['neck.x'],head=byName['head.x']
 const sit=pose==='sit',low=pose==='low',lean=pose==='lean',walk=area==='cross',archive=area==='archive'
 const coat=pose==='coat'||archive||walk||area==='museum'
 const dress=wardDress(g,pale,sit,low,coat)
 ref.coat=coat
 const aim=ref.face=group(g,0,1.486,.084)
 const initial=g.rotation.y,down=sit?-.12:low?-.425:0
 const sketch=lean?patientSketch(g):null,spoon=sit&&day===3&&area==='ward'?group(g):null
 if(spoon){
  bar(spoon,metal(steel),[-.052,0,0],[.108,0,0],.0058,.0045,8)
  orb(spoon,metal(steel),.135,0,0,.033,.008,.021,12)
 }
 shade(g,0,low?.1:.035,.79,.68)
 const Q=()=>new T.Quaternion(),rest=b=>bindPos.get(b)
 const stageQ=Q(),invWorld=new T.Matrix4(),tmp=Q(),tmp2=Q(),euler=new T.Euler()
 const place=(bone,delta)=>{
  tmp.setFromRotationMatrix(tmpM.extractRotation(bone.parent.matrixWorld))
  bone.quaternion.copy(tmp.invert()).multiply(stageQ).multiply(delta).multiply(bindQ.get(bone))
  bone.updateWorldMatrix(false,false)
 }
 const tmpM=new T.Matrix4()
 const position=(b,out)=>out.setFromMatrixPosition(b.matrixWorld).applyMatrix4(invWorld)
 const tilt=(b,x,y,z)=>place(b,tmp2.setFromEuler(euler.set(x,y,z,'YXZ')))
 function chain(a,b,c,pole){
  const axis1=rest(b).clone().sub(rest(a)),axis2=rest(c).clone().sub(rest(b))
  const l1=axis1.length()*girlScale,l2=axis2.length()*girlScale
  axis1.normalize();axis2.normalize()
  const from=V(),delta=V(),bend=V(),dir=V(),aQ=Q(),bQ=Q()
  return target=>{
   a.updateWorldMatrix(true,false);position(a,from)
   delta.copy(target).sub(from);const d=T.MathUtils.clamp(delta.length(),Math.abs(l1-l2)+.001,l1+l2-.0002)
   delta.normalize();bend.copy(pole)
   bend.addScaledVector(delta,-bend.dot(delta)).normalize()
   const h=(l1*l1-l2*l2+d*d)/(2*d)
   bend.multiplyScalar(Math.sqrt(Math.max(0,l1*l1-h*h)))
   dir.copy(delta).multiplyScalar(h).add(bend).normalize()
   place(a,aQ.setFromUnitVectors(axis1,dir))
   dir.copy(delta).multiplyScalar(d-h).sub(bend).normalize()
   place(b,bQ.setFromUnitVectors(axis2,dir))
   c.updateWorldMatrix(false,false)
  }
 }
 const limbs=[-1,1].map(s=>{
  const bone=name=>byName[name+(s===1?'.l':'.r')]
  const arm=bone('arm_stretch'),fore=bone('forearm_stretch'),hand=bone('hand'),foot=bone('foot')
  const across=rest(bone('index1')).clone().sub(rest(bone('pinky1'))).normalize().multiplyScalar(-s)
  const fingers=[]
  for(const digit of ['index','middle','ring','pinky'])for(let i=1;i<=3;i++){
   const b=bone(digit+i),axis=across.clone().applyQuaternion(bindQ.get(b).clone().invert())
   fingers.push({b,axis,initial:b.quaternion.clone(),factor:[0,.73,.96,.57][i]*({index:.72,middle:.91,ring:1.06,pinky:1.17})[digit]})
  }
  return {s,arm,fore,shoulder:bone('shoulder'),wrist:V(),direction:V(),roll:Q(),grip:.26,thigh:bone('thigh_stretch'),knee:bone('leg_stretch'),foot,hand,fingers,
   legIK:chain(bone('thigh_stretch'),bone('leg_stretch'),foot,V(.018*s,0,1)),
   armIK:chain(arm,fore,hand,V(.35*s,-.92,-.76)),handDir:rest(bone('middle1')).clone().sub(rest(hand)).normalize(),
   ankle:rest(foot).clone().multiplyScalar(girlScale).add(rig.position)}
 })
 const origin=root.position.clone(),target=V(),other=V(),joint=V(),handQ=Q(),faceWorld=V(),dir=V()
 let coverMouth=0,wipe=0,lookH=0,lookV=0,chestTurn=0,relax=0,guard=0,askLook=0,lipOpen=0,tiltHead=0
 let turn=0,attention=0,gesture=0,shy=0,reveal=0,glassPalm=0
 const gazePoint=V()
 if(area==='ward'&&day>=6)ref.contact=group(g)
 const animateGirl=(t,dt)=>{
  const escaping=area==='ward'&&day===7&&S.spring
  const seconds=escaping?t-(ref.runAt??(arrive-6)):0
  const ease=rate=>dt>0?1-Math.exp(-rate*dt):1
  const rise=smooth(seconds/.76),travel=sat((seconds-.59)/3.18)
  // Ramp speed up at the bed and down at the latch. Footfall phase follows distance.
  const step=travel<.14?travel*travel/.2408:travel>.86?1-(1-travel)**2/.2408:(travel-.07)/.86
  if(escaping){
   g.position.set(-2.34+1.647*step,0,-1.34+.39*rise+5.38*step)
   g.rotation.y=.43-.124*rise-.27*smooth((step-.78)/.22)
   ref.striding=smooth(travel/.16)*smooth((1-travel)/.15)
   ref.stride=step*5.63*pi/.438
   if(step>=1&&!ref.turnedKey){ref.turnedKey=true;sfx('metal');say('「松手！」')}
  }
  const age=t-arrive,breathe=Math.sin(age*1.81+.18*Math.sin(age*.87)),stride=ref.striding||0,k=ref.stride||0
  const speakingNow=speaking==='Aoifo',speech=Math.max(0,t-startedLine)
  const text=talking?.rows[talking.i]?.[1]||'',line=speakingNow?text:''
  const laugh=low&&text.includes('笑得差点'),wiping=sit&&text.includes('蹭了蹭眼睛')
  const chuckle=laugh?smooth(speech/.27)*smooth((2.46-speech)/1.17):0
  coverMouth+=(chuckle-coverMouth)*ease(7.8)
  wipe+=((wiping?smooth(speech/.4)*smooth((2.5-speech)/.82):0)-wipe)*ease(9)
  const tense=area==='ward'&&(day===4&&!S.stopped||day===6||!!S.glass)
  const smile=!pale&&(area==='museum'||laugh||!!line&&(/谢谢|赢了|威廉|两毛|好呀|真好|很讲究|七还是|很像|笑话|两个人都等|自己去买/.test(line)||day===1&&S.moved&&!S.bottle||day===3&&S.d[2]===true||day===6&&S.won&&S.clockTalk&&!S.signed))
  const scared=(S.glass&&!S.glassTouch)||/怕|别走|别按|别看我|不想|别这样|不记得|不要|疼/.test(line)
  relax+=(Number(!!smile&&!scared)-relax)*ease(smile?5:2.2)
  guard+=((scared?1:S.glassTouch?.88:tense?.66:.1)-guard)*ease(4.3)
  askLook+=(Number(/[？?]/.test(line))-askLook)*ease(5)
  const emphasis=speakingNow?Math.sin(sat(speech/.96)*pi)**2:0
  glassPalm+=(Number(!!S.glassTouch)-glassPalm)*(1-Math.exp(-dt*5.3))
  if(lean){
   turn+=(Number(!!S.pushed)-turn)*(1-Math.exp(-dt*3.4));ref.turn=smooth(turn);g.rotation.y=initial+ref.turn*2.54
   const open=S.asked5||ref.showSketch||!talking&&!modal
   reveal+=(Number(!!open)-reveal)*(1-Math.exp(-dt*6))
   sketch.visible=S.d[4]===undefined;sketch.rotation.x=1.369+ref.turn*(.46-2.12*reveal)
   sketch.position.set(0,0,0)
  }
  g.updateWorldMatrix(true,false);g.getWorldQuaternion(stageQ);invWorld.copy(g.matrixWorld).invert()
  if(stride>.41&&!modal){
   const sole=Math.floor((k+.15)/pi)
   if(sole!==ref.footfall){ref.footfall=sole;rustle(escaping?546:875,escaping?.082:.044,.19)}
  }
  const sway=.018*Math.sin(k-.26)*stride+(low?.010:sit?.006:.012)*Math.sin(age*.83+.6)*(1-stride)
  const bow=Math.sin(pi*rise),pulse=.004*breathe+.002*Math.sin(age*.97)
  const pivot=lean?Math.sin(pi*ref.turn):0
  root.position.copy(origin);root.position.y+=(down*(1-rise)-.017*stride*Math.sin(k)**2+.36*pulse-.017*bow)/girlScale
  root.position.x+=sway/girlScale
  root.position.z+=(sit?-.061*(1-rise)+.052*bow:low?-.107:0)/girlScale
  root.updateWorldMatrix(true,false)
  const pitch=(low?.354:sit?.113*(1-rise)+.235*bow:lean?.185-.112*turn:archive?.09:walk?.023:.065)
   +.047*guard-.024*relax+.058*stride+.028*shy-.009*breathe+.018*emphasis+chuckle*(.076+.028*Math.sin(speech*15))
  chestTurn+=((lookH*.19+.16*pivot+.087*stride*Math.cos(k-.25))-chestTurn)*ease(stride?18:4)
  const roll=.013*Math.sin(age*1.13)-.039*shy+.033*stride*Math.sin(k)+.026*gesture
  tilt(byName['spine_01.x'],pitch*.39,chestTurn*.34,roll*.36)
  tilt(byName['spine_02.x'],pitch*.76,chestTurn*.71,roll*.65)
  tilt(body,pitch,chestTurn,roll)
  for(const l of limbs){
   const {s,legIK,foot,ankle}=l
   target.copy(ankle)
   if(sit)target.lerp(joint.set(.069*s,.226+s*.012,.326+s*.025),1-rise)
   if(low)target.set(.102*s,.064,.061+s*.025)
   if(lean)target.y+=.042*Math.sin(pi*sat(2*ref.turn-(s>0?1:0)))
   let footRoll=0
   if(walk||escaping){
    const phase=(k/tau+(s>0?0:.5))%1
    target.z+=.209*(phase<.5?1-4*phase:2*smooth(2*phase-1)-1)*stride
    const swing=Math.max(0,-Math.sin(tau*phase))*stride
    target.y+=(escaping?.113:.076)*swing
    footRoll=.31*swing*Math.sin(tau*(phase-.52))-.11*stride*Math.cos(tau*phase)*smooth(1-phase*6)
   }
   legIK(target)
   l.footPitch=(sit?.29*(1-rise):low?.18:0)+footRoll
   tilt(foot,l.footPitch,s*(low?.23:.07),0)
  }
  const offer=low&&day===1&&S.bottle&&!S.step||sit&&day===6&&S.offerWrist&&(S.d[5]===undefined||t-(ref.heldAt??-10)<3.2)
  gesture+=(Number(!!offer)-gesture)*(1-Math.exp(-dt*5))
  for(const l of limbs){
   const {s,hand,armIK,handDir}=l
   const swing=-s*stride*Math.cos(k-.18),fidget=Math.sin(age*1.42+s*1.1)
   const flex=Math.max(0,swing),brace=escaping?stride:0
   tilt(l.shoulder,pitch,chestTurn-s*(.048+.087*guard+.105*(s===1?gesture:0)+.081*swing),roll+s*(.018*breathe+.040*guard+.024*emphasis))
   target.set(s*(.187+.009*fidget)+sway,.898+.008*breathe+.062*flex+.124*brace,.089+.014*fidget+.163*swing+.095*brace)
   other.set(-.088*s,-1+.53*brace,.098+.46*swing+.74*brace)
   if(sit){
    target.lerp(joint.set(s*.054+.008*fidget,.881+(s===1?.028:0)+pulse+.019*emphasis,.252+.008*fidget+.026*bow),1-rise);other.lerp(joint.set(-.46*s,-.41,1),1-rise)
    if(s===1){
     target.lerp(joint.set(.081,1.102,.47),gesture);other.y+=gesture*.36
     if(S.glass){target.lerp(joint.set(.136,1.181,.61),glassPalm);other.lerp(joint.set(.04,.99,.04),glassPalm)}
     if(escaping){target.lerp(joint.set(.122,1.08,.419),smooth((step-.81)/.19));other.z+=step}
    }
   }
   if(low){
    target.set(s*.084+.009*fidget,.554+(s===1?.055:0)+pulse+.023*emphasis,.257+s*.034+.011*fidget);other.set(-s*.61,-.406,.68)
    if(s===1){target.lerp(joint.set(.093,.806,.511),gesture);target.y+=.059*Math.sin(gesture*pi);other.lerp(joint.set(-.23,.146,.96),gesture)}
   }
   if(s===-1&&(sit||low)&&!archive){
    // Protect the wrist with her other hand as she draws breath.
    const hold=guard*(1-rise)*(1-glassPalm)*(.77+.15*Math.sin(age*1.21))
    target.lerp(joint.set(-.043,low?.663:1.012,low?.266:.224),hold)
    other.lerp(joint.set(.83,.31,.22),hold)
    const lift=coverMouth+wipe
    target.lerp(joint.set(low?-.075:-.084,low?.876:1.213,low?.281:.258),lift)
    target.x+=.021*wipe*Math.sin(speech*9)
    other.lerp(joint.set(low?.82:.49,low?.42:.84,-.16),lift)
   }
   if(lean){
    target.set(.119*s,1.106+.09*turn*reveal,.305-.083*turn);other.set(-s*.225,-.043,1)
   }
   if(area==='museum'){
    target.set(.035*s,1.017+s*.027+pulse,.215+.008*fidget);other.set(-.49*s,-.82,.14)
   }
   if(archive&&s===1){
    const f=smooth(((ref.filmSec||0)-1.746)/.254)
    target.lerp(joint.set(.381,1.166,.106),1-f);other.lerp(joint.set(.955,-.32,.062),1-f)
   }
   if(spoon&&s===1){
    const phase=t-(ref.tapAt??-10),hit=phase>=0&&phase<.47?Math.cos(phase*pi/.25)**6:0
    target.set(.313,1.001+.004*breathe-.059*hit,.229);other.set(.68,-.68,.22)
   }
   if(walk&&s===1){target.set(.275,1.034,.102);other.set(.4,-.28,-.82)}
   const rate=archive||spoon&&s===1||lean?1:ease(stride?32:12)
   l.wrist.lerp(target,rate);armIK(l.wrist)
   l.direction.lerp(other.normalize(),rate).normalize()
   other.copy(l.direction)
   handQ.setFromUnitVectors(handDir,other)
   if(low&&s===1)handQ.premultiply(tmp2.setFromAxisAngle(other,gesture*2.18))
   if(S.glass&&s===1)handQ.premultiply(tmp2.setFromAxisAngle(other,glassPalm*1.56))
   if(s<0)handQ.premultiply(tmp2.setFromAxisAngle(other,-.76*(coverMouth+wipe)))
   if(lean)handQ.premultiply(tmp2.setFromAxisAngle(other,s*.76))
   l.roll.slerp(handQ,rate);place(hand,l.roll)
   other.copy(handDir).applyQuaternion(l.roll)
   let curl=lean?.5:sit?.275:.31
   if(s===1){
    if(spoon||walk||escaping)curl=.86
    if(S.glass)curl*=1-glassPalm
    if(low)curl+=.38*gesture
    if(archive)curl=.385-.222*smooth(((ref.filmSec||0)-1.746)/.254)
   }
   l.grip+=(curl+.045*fidget+.13*guard-.09*emphasis-l.grip)*rate
   for(const {b,initial,axis,factor} of l.fingers)b.quaternion.copy(initial).multiply(tmp2.setFromAxisAngle(axis,Math.max(0,l.grip)*factor))
   position(hand,joint).addScaledVector(other,lean?.062:spoon?.055:walk?.056:.070)
   if(sketch)sketch.position.addScaledVector(joint,.5)
   if(walk&&s===1&&ref.carried){
    const umbrella=ref.carried
    umbrella.position.copy(joint).applyQuaternion(g.quaternion).add(g.position)
    umbrella.rotation.set(-.12-.045*Math.sin(k)*stride,pi,.135+.039*Math.cos(k)*stride)
    umbrella.position.sub(target.set(0,1.026,0).multiplyScalar(.875).applyQuaternion(umbrella.quaternion))
   }
   if(ref.contact&&s===1)ref.contact.position.copy(joint)
   if(escaping&&s===1&&ref.doorKey){
    ref.doorKey.visible=true
    ref.doorKey.position.copy(joint).applyQuaternion(g.quaternion).add(g.position)
    ref.doorKey.rotation.x=-1.47*smooth((step-.9)/.1);ref.doorKey.rotation.z=.781*smooth((step-.946)/.054)
   }
   if(spoon&&s===1){spoon.position.copy(joint);spoon.position.y-=.009;spoon.rotation.set(0,.5,-.48)}
   if(low&&s===1&&ref.offer){
    ref.offer.position.copy(joint).addScaledVector(other,.013)
    ref.offer.position.y-=.036
    ref.offer.position.applyQuaternion(g.quaternion).add(g.position)
    ref.offer.rotation.y=g.rotation.y-.42
   }
  }
  neck.updateWorldMatrix(true,false);head.updateWorldMatrix(false,false)
  position(head,aim.position);aim.position.y+=.098;aim.position.z+=.109
  aim.getWorldPosition(faceWorld);g.getWorldDirection(dir)
  target.copy(cam.position).sub(faceWorld)
  const diff=Math.atan2(target.x,target.z)-Math.atan2(dir.x,dir.z),angle=Math.atan2(Math.sin(diff),Math.cos(diff))
  const wants=area==='roof'&&!!seat||!archive&&!pale&&!escaping&&area!=='roof'&&Math.abs(angle)<1.9&&(speaking==='Aoifo'||area==='ward'&&(S.glass||!!seat||day===1&&S.met||lean&&S.pushed||!low&&target.length()<1.65)||area==='museum'&&target.length()<2.18)
  attention+=(Number(!!wants)-attention)*(1-Math.exp(-dt*(wants?5:3)))
  const away=ref.treatmentAt?smooth((t-ref.treatmentAt-10.22)/.73):0
  const yaw=away?-.65*away:archive?.47:(day===3?.52:low?-.112:0)*(1-attention)+T.MathUtils.clamp(angle,-.78,area==='roof'?.49:.78)*attention
  const gaze=T.MathUtils.clamp(-Math.asin(target.normalize().y),-.59,.39)
  const nod=speaking==='Aoifo'?.037*Math.sin(8*speech)*Math.exp(-2.6*speech):0
  const forthright=area==='ward'&&day===5&&S.pushed
  const avert=!pale&&!archive&&!forthright&&!S.glass&&area!=='museum'&&
   (speaking==='观察员'||(!speakingNow&&Math.sin(age*.88)>.54)||speakingNow&&speech<.27&&tense)
  shy+=(Number(!!avert)-shy)*(1-Math.exp(-dt*(avert?3.6:2.2)))
  const gazeX=(1-attention)*(low?.31:lean?.173:day===3?.248:sit?.141:archive?.19:.049)+attention*(area==='roof'?.226:gaze+.052)+nod+.009*Math.sin(1.12*age)+shy*.187
  const blink=(age+1.95)%4.73,second=(age+1.48)%4.73
  const close=(u,d)=>smooth(u/.097)*smooth((d-u)/(d-.097))
  const eye=Math.max(.97*wipe,chuckle*(.78+.21*Math.cos(speech*9)),close(blink,.286+guard*.11),guard*close(second,.236),scared?.78*close(speech,.39):0)
  const length=T.MathUtils.clamp(line.length*.192,.46,6)
  const phrase=speech/length*line.length
  const pause=/[，。？、！…]/.test(line[Math.floor(phrase)]||'')
  const lip=speakingNow&&!pause?smooth((length-speech)/.24)*(.21+.79*Math.abs(Math.sin(phrase*3.35)*Math.cos(speech*3.1))):0
  lipOpen+=(lip+.47*chuckle+(S.glassTouch&&talking?.i===3?.32*Math.sin(sat(speech/1.1)*pi):0)-lipOpen)*ease(24)
  const intent=(1-.8*wipe)*yaw-.164*shy+.25*pivot+.028*Math.sin(age*1.32)
  lookH+=(intent-lookH)*ease(6.4)
  lookV+=(gazeX+.083*chuckle+.107*wipe+.046*guard-.041*askLook+.054*bow-lookV)*ease(7.3)
  tiltHead+=(-.032+.013*breathe-.067*shy+.079*askLook-.035*relax-.014*Math.sin(k)*stride-tiltHead)*ease(5.5)
  asset.expression.value.set(eye,lipOpen,area==='roof'?.97:.18+.83*guard-1.36*relax,area==='ward'?(day<6?1.19:.91):.78)
  asset.expression.mood.value.set(guard,relax,askLook,T.MathUtils.clamp((intent-lookH)*2.6-.51*shy+.12*Math.sin(age*2.3),-1,1))
  tilt(neck,(pitch+lookV)*.5,lookH*.46,tiltHead*.36)
  tilt(head,lookV,lookH,tiltHead)
  asset.expression.seated.value=low?1:sit?1-rise:0
  dress(limbs,body,neck,position,t,rise)
  gazePoint.set(.008,.069,.161).applyQuaternion(tmp2.setFromEuler(euler.set(lookV,lookH,tiltHead,'YXZ')))
  position(head,aim.position).add(gazePoint)
 }
 updates.push(animateGirl);animateGirl(time,0)
}

function patientSketch(g){
 const sheet=live(group(g))
 let art=mapped(texture(320,420,(c,w,h)=>{
 c.fillStyle='#e0d7b9';c.fillRect(0,0,w,h)
 c.lineCap='round';c.lineWidth=4;c.strokeStyle='#393d48'
 const arc=(x,y,r,a=0,b=tau)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
 const stroke=(...p)=>{c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.stroke()}
 c.save();c.translate(161,188);c.scale(.793,1);arc(0,0,106);c.restore()
 stroke(47,114,265,111,229,71,92,63,47,114)
 stroke(71,112,243,136);stroke(160,179,149,212,168,210);stroke(137,246,176,241)
 for(let i of [-1,1]){
 c.strokeStyle='#413d44';stroke(160+i*19,160,160+i*53,148)
 c.strokeStyle=i<0?'#39849b':'#b78249';arc(160+i*35,183,12);arc(160+i*35,183,6)
 c.strokeStyle='#4a4451';stroke(160+i*16,171,160+i*39,168,160+i*54,172)
 for(let j=0;j<5;j++)stroke(160+i*(24+j*6),170,160+i*(27+j*6),163)
 stroke(160+i*46,280,160+i*121,334,160+i*139,376)
 stroke(160+i*41,285,160,341)
 }
 c.strokeStyle='#873f41';c.lineWidth=3;arc(263,375,19)
 }),true)
 art.side=T.FrontSide
 const back=mapped(texture(320,420,(c,w,h)=>{
  c.fillStyle='#e3dbc5';c.fillRect(0,0,w,h)
  c.strokeStyle='#514752';c.lineWidth=3;c.lineCap='round'
  c.beginPath();c.moveTo(29,187);c.bezierCurveTo(59,24,254,24,291,187)
  for(let i=0;i<5;i++)c.quadraticCurveTo(265-i*52.4,158,291-(i+1)*52.4,187)
  c.moveTo(160,49);c.lineTo(160,267);c.bezierCurveTo(160,301,196,307,198,277)
  c.moveTo(160,64);c.quadraticCurveTo(111,87,82,187);c.moveTo(160,64);c.quadraticCurveTo(207,87,239,187)
  c.stroke();c.lineWidth=1.5;c.strokeStyle='#5b635b60'
  for(let i=0;i<34;i++){c.beginPath();c.moveTo(10+(31*i)%295,20+(i*9)%147);c.lineTo((31*i)%295,48+(i*9)%147);c.stroke()}
 }),true)
 back.side=T.FrontSide
 face(sheet,art,0,0,.0004,.22,.283)
 face(sheet,back,0,0,-.0004,.22,.283,pi)
 return sheet
}
