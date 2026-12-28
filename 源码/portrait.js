// Measurements are in metres in the source rest pose. Keep the GLB, UVs,
// bind matrices and joint lengths unchanged. No work on posed vertices per frame.
function tailorPatient(geo){
 const a=geo.attributes.position, rest=new Float32Array(a.array.length),hide=new Uint8Array(a.count)
 for(let i=0;i<a.count;i++){
  const x=a.getX(i)*girlScale,y=a.getY(i)*girlScale,z=a.getZ(i)*girlScale
  const w=Math.abs(x),s=Math.sign(x)
  rest[3*i]=x;rest[3*i+1]=y;rest[3*i+2]=z
  let X=x,Y=y,Z=z
  // Keep hair behind the shoulders independent of the garment.
  const hair=y>.802&&z<-.064&&w<.332
  const arm=y>.8&&w>(.148+Math.max(0,1.228-y)*.841)&&!hair
  if(y>1.3){
   let jaw=smooth((y-1.32)/.06)*smooth((1.49-y)/.11)*smooth((z-.101)/.04)
   X-=(x-.008)*jaw*.051
   // Lift the inner ends of the fringe a little so that both pupils read.
   Y+=.012*smooth((z-.175)/.03)*smooth((1.54-y)/.07)*smooth((y-1.379)/.042)
   X*=1-.055*smooth((w-.073)/.102)
  }else if(hair){
   X*=1-.098*smooth((1.344-y)/.19)
   Z-=.027*smooth((1.34-y)/.14)
  }else if(arm){
   const blend=smooth((w-.17)/.115)
   const wrist=.401,dy=y-.986,dx=w-wrist
   const along=dx*.769-dy*.639,cross=dx*.639+dy*.769
   // The closed sleeve replaces the upper arm, including the elbow at full flexion.
   if(along<-.078&&w<.365)hide[i]=1
   // Taper to the wrist. Shorten the long, flat hand around its pivot.
   const strip=.20*blend, tip=smooth((w-.347)/.079)
   X-=s*(.639*cross*strip+.769*along*.22*tip)
   Y-=.769*cross*strip-.639*along*.22*tip
   Z-=(z-.044)*(.185*blend+.036*tip)
  }else if(y<.70){
   const axis=.072+smooth((y-.06)/.34)*.013
   const taper=.21*smooth((y-.062)/.119)
   X=s*(axis+(w-axis)*(1-taper))
   Z-=(z-(.016+.042*smooth((y-.30)/.29)))*taper
   // The slipper encloses the toes and sole.
   const shoe=smooth((.095-y)/.052)
   X-=s*(w-.072)*.19*shoe;Z-=(z-.034)*.15*shoe;Y+=.017*shoe
  }else{
   const fit=smooth((1.3-y)/.098)*smooth((y-.692)/.073)
   X*=1-.21*fit
   Z-=(z-.064)*.37*fit
   if(y<1.258&&y>.669)hide[i]=1
   if(y>1.233&&w<.198&&z>-.054){X*=.9;Y-=.012*smooth((w-.044)/.06)}
  }
  if(y>1.21&&y<1.32&&w>.099&&w<.205&&z>-.047&&z<.127)hide[i]=1
  a.setXYZ(i,X/girlScale,Y/girlScale,Z/girlScale)
 }
 geo.setAttribute('tailorRest',new T.BufferAttribute(rest,3))
 const tri=geo.index.array
 let n=0
 for(let j=0;j<tri.length;j+=3){
  const u=tri[j],v=tri[j+1],w=tri[j+2]
  if(hide[u]&&hide[v]&&hide[w])continue
  tri[n++]=u;tri[n++]=v;tri[n++]=w
 }
 geo.setIndex(new T.BufferAttribute(tri.slice(0,n),1))
}

// The source has one baked face and no expression channels. Evaluate the
// eyelids, reflected window light and colour in rest space so they follow the head.
function shadePatient(shader,grey,expression){
 shader.uniforms.seated=expression.seated;shader.uniforms.expression=expression;shader.uniforms.mood=expression.mood
 shader.vertexShader='uniform float seated; attribute vec3 tailorRest; varying vec3 patientP;\n'+shader.vertexShader
  .replace('#include <begin_vertex>',`#include <begin_vertex>
  patientP=tailorRest;
  float tucked=seated*(1.-smoothstep(-.112,-.048,tailorRest.z))
      *smoothstep(.768,.841,tailorRest.y)*(1.-smoothstep(.85,1.19,tailorRest.y))
      *(1.-smoothstep(.245,.332,abs(tailorRest.x)));
  transformed.y+=tucked*.099/${girlScale};
  transformed.z+=tucked*.037/${girlScale};`)
 shader.fragmentShader='varying vec3 patientP; uniform vec4 expression,mood;\n'+shader.fragmentShader
 .replace('#include <map_fragment>',`
  vec3 p=patientP;
  float x=p.x-.008, side=sign(x);
  vec2 e=vec2(abs(x)-.052,p.y-1.452);
  float cheek=1.-smoothstep(.070,.108,abs(x));
  float chin=smoothstep(.113,.148,p.z)*(1.-smoothstep(.173,.191,p.z));
  float skin=cheek*chin*smoothstep(1.337,1.39,p.y)*(1.-smoothstep(1.468,1.496,p.y));
  // Convert small changes in eyelid, iris and brow position into UV offsets
  // on the actual triangles, including mirrored parts of the original atlas.
  vec2 X=dFdx(p.xy),Y=dFdy(p.xy);
  float det=X.x*Y.y-X.y*Y.x;
  float eyes=skin*(1.-smoothstep(.013,.026,length(e)));
  float brow=chin*(1.-smoothstep(.024,.037,abs(e.x)))*smoothstep(.017,.036,e.y)*(1.-smoothstep(.042,.059,e.y));
  float lift=mood.z*.005+mood.x*(.002-.24*e.x)-mood.y*.002;
  vec2 offset=vec2(-.0048*mood.w*eyes,eyes*(e.y*(.31*mood.y+.14*mood.x-.15*mood.z)+.002*mood.x)-brow*lift);
  vec2 grad=vec2(Y.y*offset.x-Y.x*offset.y,X.x*offset.y-X.y*offset.x);
  vec2 shift=(dFdx(vMapUv)*grad.x+dFdy(vMapUv)*grad.y)/(abs(det)<1.e-12?1.:det);
  bool facialFeature=(eyes+brow)>.0001 && p.z>.112 && abs(det)>1.e-11;
  vec2 uv=vMapUv;
  if(facialFeature && length(grad)<abs(det)*12. && dot(shift,shift)<.0001) uv+=shift;
  #if __VERSION__ >= 300
   diffuseColor*=textureGrad(map,uv,dFdx(vMapUv),dFdy(vMapUv));
  #else
   diffuseColor*=texture2D(map,uv);
  #endif
  float hair=smoothstep(1.292,1.381,p.y);
  hair=max(hair,(1.-smoothstep(-.075,-.033,p.z))*smoothstep(.77,.88,p.y));
  
  hair*=1.-skin;
  vec3 linenBlue=mix(vec3(.51,.68,.86),vec3(.80,.91,1.08),smoothstep(1.1,1.62,p.y));
  diffuseColor.rgb*=mix(vec3(1.14,1.035,1.035),linenBlue,hair);
  float calf=1.-smoothstep(.69,.71,p.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.686,.745),calf*.84);
  float under=exp(-dot(vec2(e.x/.031,(e.y+.030)/.014),vec2(e.x/.031,(e.y+.030)/.014)));
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.015,.877,.934),skin*under);
  vec2 glint=(e-vec2(side*(-.005+.0048*mood.w),.006-mood.x*.002))/vec2(.0035,.0031);
  vec2 wet=(e-vec2(.004,-.015)) / vec2(.012,.0015);
  float iris=skin*(1.-smoothstep(.015,.020,length(e)));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,1.11,1.43),iris);
  float lightDot=(1.-smoothstep(.33,1.,dot(glint,glint)))+(.10+mood.x*.72)*exp(-dot(wet,wet));
  diffuseColor.rgb+=skin*lightDot*1.5;
  diffuseColor.rgb+=skin*under*mood.y*vec3(.087,.009,.012);
  float shut=expression.x;
  float radius=length(e/vec2(.036,.027));
  float line=-.004+.004*pow(clamp(abs(e.x)/.028,0.,1.),2.)-.061*e.x;
  float lid=skin*(1.-smoothstep(.94,1.24,radius))*smoothstep(.05,.84,shut);
  float lash=(1.-smoothstep(.0008,.0024,abs(e.y-line)))*(1.-smoothstep(.021,.032,abs(e.x)));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.834,.628,.587),vec3(.066,.047,.066),lash),lid);
  float lip=p.y-1.389+.0064*expression.z*pow(clamp(x/.016,-1.,1.),2.);
  float mouth=length(vec2((x-.002)/(.015+.005*mood.y-.003*mood.z),lip/(.00145+expression.y*.0065+.001*mood.z)));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.272,.070,.087),skin*(1.-smoothstep(.53,1.12,mouth))*.92);
  ${grey?'diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)))*vec3(.93,.96,1.);':''}
 `)
 // Welded triangles can reverse winding in tightly curled strands.
 // Keep both sides of thin locks. Orient lighting by the interpolated normal.
 .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
  if(dot(normal,vViewPosition)<0.) normal=-normal;`)
 .replace('#include <opaque_fragment>',`
  float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  vec3 lightWrap=mix(vec3(.21,.272,.36),vec3(.335,.32,.33),skin);
  outgoingLight=outgoingLight*.86+diffuseColor.rgb*(lightWrap+vec3(.19)*skin)*expression.w;
  outgoingLight+=vec3(.115,.155,.185)*rim*(.24+.65*hair);
  ${grey?'outgoingLight=vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)))*vec3(.94,.97,1.);':''}
  #include <opaque_fragment>`)
}

// Small closed rings swept along a changing path. +Z is the front of the dress.
// The torso and hem are a single surface so the waist never opens on a deep bend.
function wardDress(g,pale,seated,low,coat){
 const dye=coat?0x403633:pale?0x9aa3ae:0x80a9bd
 const stitch=coat?0x211f2a:pale?0x586676:0x315471
 const white=coat?(pale?0x69727a:0x754a43):0xf4f0df
 const fabric=track(surface('linen').clone());fabric.side=T.DoubleSide
 fabric.color.setHex(coat?(pale?0x526071:0x414a5b):pale?0xb8c2c8:0x95cee1);fabric.emissive.setHex(coat?0x0b1019:pale?0x17191d:0x122536)
 const trim=lit(white,coat?0x331916:0xc5d3eb,.19), tape=lit(stitch,stitch,.24)
 function loft(n,rows,color){
  const a=new Float32Array(n*rows*3),uv=[],ix=[]
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   let u=j*n+i,v=j*n+(i+1)%n
   if(j)ix.push(u-n,v-n,u,v-n,v,u)
   uv.push(i/n,j/(rows-1))
  }
  const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage)
  geo.setIndex(ix);geo.setAttribute('position',xyz);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  let mesh=model(g,geo,color,0,0,0,false);mesh.frustumCulled=false
  const previous=new Float32Array(a.length)
  let last=-1
  const trig=Array.from({length:n},(_,i)=>[i*tau/n,Math.sin(i*tau/n),Math.cos(i*tau/n)])
  return at=>{
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=trig[i];at(j,a[0],a[1],a[2],xyz,i+j*n)
   }
   xyz.needsUpdate=true
   let dirty=time-last>.34
   // Compare four points around each ring to the last normal update.
   for(let i=0;!dirty&&i<a.length;i+=3*n/4){
    dirty=Math.abs(a[i]-previous[i])+Math.abs(a[i+1]-previous[i+1])+Math.abs(a[i+2]-previous[i+2])>.003
   }
   if(dirty){geo.computeVertexNormals();previous.set(a);last=time}
  }
 }
 const body=loft(52,15,fabric),collar=loft(32,5,trim),braid=loft(32,2,tape)
 const edge=loft(52,2,trim),pinstripe=loft(52,2,tape)
 const buttons=[0,1,2].map(()=>orb(g,metal(coat?0xb29568:0xc3bda1),0,0,0,coat?.012:.0085,coat?.012:.0085,.005))
 const bow=group(g)
 for(const s of [-1,1]){
  tube(bow,tape,[[0,0,0],[.027*s,.011,0],[.035*s,.003,0],[.025*s,-.009,0],[0,0,0]],.004)
  tube(bow,tape,[[0,0,0],[.009*s,-.021,.005],[.021*s,-.048,.011]],.0045)
 }
 orb(bow,metal(brass),0,0,.004,.007)
 const tag=group(g)
 if(coat){
  bow.visible=false
  // Folded wool collar, brass clasp and scarf tails.
  for(const s of [-1,1]){
   const fold=orb(tag,trim,s*.044,.031,-.041,.041,.09,.026,20)
   fold.rotation.set(-.54,.32*s,-.59*s)
   const tie=orb(tag,trim,s*.034,-.05,.003,.031,.092,.014,18)
   tie.rotation.set(-.19,0,.18*s)
  }
  orb(tag,metal(brass),0,.01,.022,.018,.019,.01)
 }else{
  tag.name='patient-001'
  box(tag,trim,0,0,0,.068,.035,.004)
  sign(tag,'0 0 1',0,0,.003,.061,.026,'#eee9d9','#345569')
 }
 let sit=seated
 const sleeves=[-1,1].map(s=>{
  const tube=loft(20,11,fabric),cuff=loft(20,4,trim),bias=loft(20,2,tape)
  const shoe=group(g)
  orb(shoe,stitch,0,-.016,.068,.049,.024,.123,20)
  orb(shoe,coat?dye:pale?0xd2d1c6:0xd4dcd6,0,.005,.104,.051,.033,.089,20)
  orb(shoe,dye,0,.012,.056,.05,.039,.035,16)
  orb(shoe,dye,0,.007,-.012,.043,.033,.044,16)
  const a=V(),b=V(),c=V(),mid=V(),dir=V(),across=V(),out=V(),up=V(0,0,1)
  return (l,pos)=>{
   pos(l.arm,a);pos(l.fore,b);pos(l.hand,c)
   const band=(u,sn,cs,r,xyz,i)=>{
    if(u<=1)mid.lerpVectors(a,b,u);else mid.lerpVectors(b,c,u-1)
    const blend=smooth((u-.73)/.54)
    dir.subVectors(b,a).normalize().lerp(out.subVectors(c,b).normalize(),blend).normalize()
    across.crossVectors(dir,up)
    if(across.lengthSq()<.005)across.set(1,0,0)
    across.normalize();out.crossVectors(dir,across)
    mid.addScaledVector(across,sn*r).addScaledVector(out,cs*r)
    xyz.setXYZ(i,mid.x,mid.y,mid.z)
   }
   const coords=[-.21,-.14,-.035,.14,.34,.59,.84,1,1.29,1.48,coat?1.67:1.56]
   const radii=[.03,.057,.069,.066,.061,.054,.051,.052,.048,.048,.043]
   tube((j,t,sn,cs,xyz,i)=>band(coords[j],sn,cs,radii[j]+(coat?.007:0)+.002*Math.cos(7*t+j*.4),xyz,i))
   cuff((j,t,sn,cs,xyz,i)=>band((coat?1.59:1.46)+Math.min(j,2)*.092,sn,cs,[.056,.053,.046,.015][j],xyz,i))
   bias((j,t,sn,cs,xyz,i)=>band((coat?1.68:1.56)+j*.024,sn,cs,.054,xyz,i))
   pos(l.foot,shoe.position)
   shoe.rotation.set(l.footPitch,s*(low?.23:.07),0)
  }
 })
 const hip=V(),chest=V(),neck=V(),knee=V(),tmp=V()
 return (limbs,spine,base,pos,t,rise)=>{
  sit=seated&&rise<.5
  sleeves.forEach((fit,i)=>fit(limbs[i],pos))
  pos(spine,chest);pos(base,neck)
  pos(limbs[0].thigh,hip).lerp(pos(limbs[1].thigh,tmp),.5)
  pos(limbs[0].knee,knee).lerp(pos(limbs[1].knee,tmp),.5)
  const y=hip.y,z=hip.z,cy=chest.y,cz=chest.z,ny=neck.y,nz=neck.z
  // [height, half-width, rear, front, fluting, front lift]
  const kz=knee.z,ky=knee.y
  const seatedShape=[
   [ky-.113,.201,z-.073,kz+.094,.012,0],
   [ky-.092,.199,z-.076,kz+.096,.012,0],
   [ky-.019,.19,z-.096,kz+.102,.009,.013],
   [ky+.052,.186,z-.109,kz+.094,.006,.016],
   [y-.041,.184,z-.12,kz+.07,.004,ky+.134-y],
   [y+.028,.173,z-.115,kz+.006,.004,ky+.08-y],
   [y+.071,.157,z-.108,z+.204,.005,-.01]
  ],standingShape=[
   [ky-.12,.215,z-.176,z+.146,.014,0],
   [ky-.094,.21,z-.172,z+.147,.014,0],
   [ky+.006,.205,z-.165,z+.142,.013,0],
   [ky+.11,.199,z-.16,z+.14,.011,0],
   [y-.103,.184,z-.147,z+.128,.01,0],
   [y-.026,.17,z-.139,z+.122,.008,0],
   [y+.038,.158,z-.132,z+.12,.007,0]
  ]
  const fold=low?1:seated?1-smooth(rise):0
  const H=standingShape.map((r,i)=>r.map((v,j)=>T.MathUtils.lerp(v,seatedShape[i][j],fold)))
  H.push([y+.102,.147,z-.115,z+.115,.005,0],
   [cy-.148,.135,cz-.069,cz+.165,.004,0],
   [cy-.075,.14,cz-.064,cz+.178,.003,0],
   [cy-.018,.146,cz-.065,cz+.165,.002,0],
   [cy+.032,.151,cz-.068,cz+.141,.001,0],
   [cy+.071,.143,cz-.063,cz+.111,0,-.013],
   [ny-.033,.106,nz-.047,nz+.102,0,-.033],
   [ny-.007,.047,nz-.029,nz+.065,0,-.037])
  if(coat)H.forEach((row,i)=>{row[1]+=.009;row[4]*=.37;if(i<3)row[0]-=(3-i)*.016})
  const flutter=(ref.striding||0)*.084*Math.cos((ref.stride||0)-.3)
  const center=h=>T.MathUtils.lerp(hip.x,chest.x,smooth((h-y)/(cy-y)))
  function row(q,t,sn,cs,xyz,i,d=0,extra=0){
   const [h,w,back,front,pleat,rise]=q
   const wav=pleat*(Math.cos(t*12+.31*h)+.32*Math.sin(t*7+h*2))+extra
   xyz.setXYZ(i,center(h)+sn*(w+wav),h+d+rise*Math.max(0,cs)+pleat*.4*Math.cos(t*6),back+(front-back)*(.5+.5*cs)+cs*wav+sn*flutter*smooth((.78-h)/.37))
  }
  body((j,...a)=>row(H[j],...a))
  edge((j,...a)=>row(H[0],...a,.003+.012*j,.006))
  pinstripe((j,...a)=>row(H[1],...a,.001+.005*j,.007))
  const frill=(j,t,sn,cs,xyz,i,offset=0)=>{
   const f=j*.75,k=Math.floor(f),A=H[14-k],B=H[13-k],mix=i=>T.MathUtils.lerp(A[i],B[i],f-k)
   const wave=.005*Math.cos(t*6)*j*.25, r=.006+offset
   const Y=mix(0)+mix(5)*Math.max(0,cs)+.004+wave
   xyz.setXYZ(i,neck.x+sn*(mix(1)+r),Y,mix(2)+(mix(3)-mix(2))*(.5+.5*cs)+cs*r)
  }
  collar(frill);braid((j,...a)=>frill(3.58+.32*j,...a,.003))
  bow.position.set(chest.x,cy+.034,cz+.156)
  buttons.forEach((b,i)=>b.position.set(center(H[10-i][0]),H[10-i][0],H[10-i][3]+.005))
  if(coat)tag.position.set(chest.x,cy+.038,cz+.164)
  else{tag.position.set(chest.x+.068,cy-.062,cz+.163);tag.rotation.set(.18,.48,-.04)}
 }
}
