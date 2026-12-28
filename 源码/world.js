'use strict';
const T=THREE, $=s=>document.querySelector(s), pi=Math.PI, tau=pi*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
document.body.prepend(renderer.domElement)
const canvas=renderer.domElement, cam=new T.PerspectiveCamera(64,1,.035,125)
cam.rotation.order='YXZ'
let quality=0,autoWidth=matchMedia('(pointer:coarse)').matches?864:1152,frames=0,period=0,delaySample=24
const sizes=[0,864,1280,1600]
const baseFov=()=>cam.aspect<1?T.MathUtils.clamp(64+(1-cam.aspect)*24,64,76):64
function fit(){
 let w=sizes[quality]||autoWidth
 renderer.setPixelRatio(Math.min(devicePixelRatio,w/innerWidth,.638*w/innerHeight))
 renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight
 if(typeof talking==='undefined'||!talking?.near)cam.fov=(typeof zoom!=='undefined'&&zoom)?34:baseFov()
 cam.updateProjectionMatrix()
 frames=period=0;delaySample=20
}
function adapt(dt){
 if(quality||modal||document.hidden)return
 if(delaySample>0){delaySample--;return}
 period+=dt;frames++
 if(period<1.7)return
 let rate=frames/period;frames=period=0
 if(rate<46&&autoWidth>704){autoWidth-=112;fit()}
 else if(rate>80&&autoWidth<1264){autoWidth+=112;fit()}
}
onresize=fit;fit()
let scene, walls, points, updates, bounds, trash=[], cache, seed, time=0, area='ward', day=1, ref, sun,sky,guide=true
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const ivory=0xe5e5de, glaze=0xf4f4ed, slate=0x364352, iron=0x202937, coal=0x101725, brass=0xa78250, gold=0xd2b276, steel=0x798796, ink=0x0d1522, lilac=0x8b65ff
function track(o){trash.push(o);return o}
function material(c,spec=0x24282d,shin=26){if(c?.isMaterial)return c
 let id=c+':'+spec+':'+shin
 return cache[id]??=track(new T.MeshPhongMaterial({color:c,specular:spec,shininess:shin}))
}
function flat(c,o=1){let id='f'+c+':'+o;return cache[id]??=track(new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1,side:T.DoubleSide}))}
function metal(c){if(c===brass)return surface('brass');return material(c,0x949490,58)}
function lit(c,e,v=.7){return track(new T.MeshPhongMaterial({color:c,emissive:e,emissiveIntensity:v,specular:0x999999,shininess:52,side:T.DoubleSide}))}
function texture(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 const t=track(new T.CanvasTexture(a));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function mapped(t,basic=false,alpha=false){let opts={map:t,transparent:alpha,depthWrite:!alpha,side:T.DoubleSide}
 return track(basic?new T.MeshBasicMaterial(opts):new T.MeshPhongMaterial({...opts,shininess:22,specular:0x242729}))}
function paintFloor(style,w,d){
 const keep=style+w+'/'+d;if(floors.has(keep))return floors.get(keep);let mark=trash.length
 const tile=style==='tile',wood=style==='wood'
 let t=texture(1024,1024,(g,W,H)=>{
 g.fillStyle=tile?'#717984':wood?'#343238':'#565863';g.fillRect(0,0,W,H)
 let h=tile?128:wood?64:85.33,b=tile?128:wood?512:170.66
 for(let y=0;y<1024;y+=h)for(let x=((y/h%2<.5||tile)?0:-b*.5);x<1024;x+=b){
 let f=(tile?219:wood?94:133)+Math.floor(rand()*(tile?17:27))
 g.fillStyle='rgb('+f+','+(f+(tile?4:-2))+','+(f+(wood?-7:4))+')';g.fillRect(x+1,y+1,b-2,h-2)
 g.strokeStyle='#ffffff66';g.lineWidth=1.2;g.strokeRect(x+2,y+2,b-4,h-4)
 if(tile){g.fillStyle='#364050';g.save();g.translate(x,y);g.rotate(pi/4);g.fillRect(-8,-8,16,16);g.restore()}
 if(wood)for(let i=0;i<80;i++){g.fillStyle='rgba(30,25,22,'+rand()*.2+')';g.fillRect(x+rand()*b,y+rand()*h,rand()*160,rand()*2)}
 }
 let im=g.getImageData(0,0,1024,1024),data=im.data
 for(let i=0;i<data.length;i+=4){let n=(rand()-.5)*(tile?11:21);data[i]+=n;data[i+1]+=n;data[i+2]+=n}g.putImageData(im,0,0)
 })
 t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(w/5.6,d/5.6)
 const m=mapped(t);m.shininess=43;m.specular.setHex(tile?0x666972:0x282828);floors.set(keep,m);trash.length=mark;return m
}
const floors=new Map()
function insert(parent,o,x=0,y=0,z=0){o.position.set(x,y,z);(parent||scene).add(o);return o}
function group(p,x,y,z,ry=0){let o=insert(p,new T.Group(),x,y,z);o.rotation.y=ry;return o}
function live(o,fn){o.userData.live=true;if(fn)updates.push(fn);return o}
function model(p,geo,c,x,y,z,shadow=true){
 const o=insert(p,new T.Mesh(track(geo),material(c)),x,y,z)
 o.castShadow=shadow&&!o.material.transparent;o.receiveShadow=shadow;return o
}
function box(p,c,x,y,z,w,h,d,shadow=true){
 if((h>1.45||w>2)&&[ivory,0xb6c2cd,0xa6abb3,0x83909a].includes(c))c=surface('lime')
 if([0x80909e,0x8b9bad].includes(c))c=surface('wool')
 if(c===iron&&Math.max(w,h,d)>1.3)c=surface('iron')
 return model(p,new T.BoxGeometry(w,h,d),c,x,y,z,shadow)}
function orb(p,c,x,y,z,w,h=w,d=w,n=11){const o=model(p,new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.62))),c,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,r,h,r2=r,n=14){return model(p,new T.CylinderGeometry(r,r2,h,n),c,x,y,z)}
function cone(p,c,x,y,z,r,h,n=16){return cyl(p,c,x,y,z,0,h,r,n)}
function ring(p,c,x,y,z,r,b=.015,rot=0,n=28,arc=tau){let m=model(p,new T.TorusGeometry(r,b,5,n,arc),c,x,y,z);m.rotation.x=rot;return m}
function disc(p,c,x,y,z,r,h=.04,n=24){let m=cyl(p,c,x,y,z,r,h,r,n);m.rotation.x=pi/2;return m}
function bar(p,c,a,b,r,r2=r,n=9){let u=V(...a),v=V(...b),k=v.clone().sub(u),m=cyl(p,c,...u.lerp(v,.5).toArray(),r2,k.length(),r,n);m.quaternion.setFromUnitVectors(V(0,1,0),k.normalize());return m}
function tube(p,c,coords,r=.02,segments=16,n=5){return model(p,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(a=>V(...a))),segments,r,n,false),c,0,0,0)}
function face(p,c,x,y,z,w,h,ry=0,rx=0){let m=model(p,new T.PlaneGeometry(w,h),c,x,y,z,false);m.rotation.order='YXZ';m.rotation.set(rx,ry,0);return m}
function sign(p,s,x,y,z,w,h,bg='#d9dbd1',fg='#131a26',font='Georgia'){
 const code=[s,w,h,bg,fg,font].join('|');if(prints.has(code))return face(p,prints.get(code),x,y,z,w,h)
 let mark=trash.length
 const m=mapped(texture(512,Math.max(64,Math.round(h*512/w)),(g,a,b)=>{
 g.fillStyle=bg;g.fillRect(0,0,a,b);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,a-14,b-14)
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+b*.62+'px '+font+',SimSun';g.fillText(s,a/2,b*.54,a*.9)
 }))
 prints.set(code,m);trash.length=mark;return face(p,m,x,y,z,w,h)
}
const prints=new Map()
function radial(){return cache.rad??=texture(128,128,(g,w,h)=>{let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#ffffff79');gr.addColorStop(1,'#ffffff00');g.fillStyle=gr;g.fillRect(0,0,w,h)})}
function shade(p,x,z,w,d,y=.007,a=.65){const mat=cache['ao'+a]??=track(new T.MeshBasicMaterial({map:radial(),color:0x04091a,depthWrite:false,transparent:true,opacity:a}))
 return face(p,mat,x,y,z,w,d,0,-pi/2)}
function halo(p,x,y,z,s,c=0xbfe7ff,a=.42){
 const m=cache['hl'+c+':'+a]??=track(new T.SpriteMaterial({map:radial(),color:c,blending:T.AdditiveBlending,transparent:true,opacity:a,depthWrite:false}))
 const o=insert(p,new T.Sprite(m),x,y,z);o.scale.set(s,s,1);return o
}
function light(p,x,y,z,c,i,d){return insert(p,new T.PointLight(c,i,d,1.65),x,y,z)}
function rigid(root){
 if(root.userData.skeletal)return
 // Bake the static meshes under each moving pivot into a few draw calls.
 const batches=new Map();root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),dynamic=[]
 function collect(o){
 if(o!==root&&o.userData.live){dynamic.push(o);return}
 if(o.isMesh&&!o.material.transparent){
 const m=o.material,paint=m.isMeshPhongMaterial&&!m.map&&!m.emissive.getHex()&&m.side===T.FrontSide&&!m.vertexColors
 let k=(paint?'v'+m.shininess+':'+m.specular.getHex():m.uuid)+o.castShadow+o.receiveShadow
 if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o)}
 for(const child of o.children)collect(child)
 }
 collect(root)
 for(const [key,list] of batches){
 if(list.length<2)continue
 let nv=0,ni=0
 for(let o of list){let g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),ind=nv>65534?new Uint32Array(ni):new Uint16Array(ni)
 const color=key[0]==='v'?new Float32Array(nv*3):null
 nv=ni=0
 for(let o of list){
 let g=o.geometry;g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));let a=g.attributes
 if(color){const c=o.material.color;for(let j=0;j<a.position.count;j++)c.toArray(color,(nv+j)*3)}
 pos.set(a.position.array,nv*3);nor.set(a.normal.array,nv*3);if(a.uv)uv.set(a.uv.array,nv*2)
 let n=g.index?g.index.count:a.position.count;for(let j=0;j<n;j++)ind[ni++]=nv+(g.index?g.index.array[j]:j)
 nv+=a.position.count;o.removeFromParent();g.dispose()
 }
 let g=track(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ind,1))
 let mat=list[0].material
 if(color){g.setAttribute('color',new T.BufferAttribute(color,3));mat=cache[key]??=track(new T.MeshPhongMaterial({specular:mat.specular,shininess:mat.shininess,vertexColors:true}))}
 const m=new T.Mesh(g,mat);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;root.add(m)
 }
 dynamic.forEach(rigid)
}
function floor(p,w,d,style='tile',y=0){let o=face(p,paintFloor(style,w,d),0,y,0,w,d,0,-pi/2);o.receiveShadow=true}
function block(x,z,w,d,pad=.208){const q={x,z,w:w/2+pad,d:d/2+pad};walls.push(q);return q}
function spot(id,x,y,z,r,label,fn,range=2.15){let q={id,pos:V(x,y,z),r,label,fn,range};points.push(q);return q}
function setup(bg,tint,ambient,key,dir=[-9,7,-4],size=9){
 const warm=area==='roof'||area==='rain',inside=area==='ward'||area==='home'||area==='after'
 const dusk=new T.Color(bg).multiply(warm?new T.Color(.85,.77,.74):new T.Color(.36,.45,.63))
 scene.background=dusk;scene.fog=new T.FogExp2(dusk,area==='roof'?.032:.049)
 ambient*=warm?.71:inside?.46:.52
 key*=warm?.88:inside?.63:.68
 sky=new T.HemisphereLight(tint,0x424d68,ambient);scene.add(sky)
 sun=insert(scene,new T.DirectionalLight(area==='roof'?0xffbb88:0xfff5df,key),...dir)
 const sm=matchMedia('(pointer:coarse)').matches?1024:1536
 sun.castShadow=true;sun.shadow.mapSize.set(sm,sm)
 Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:44});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00033;sun.shadow.normalBias=.019;sun.shadow.radius=2
}
function prepare(){if(sun?.shadow.map)sun.shadow.map.dispose();trash.forEach(o=>o.dispose());trash=[];cache={};seed=707;ref={};points=[];updates=[];walls=[];scene=new T.Scene();scene.add(cam);cam.clear();renderer.shadowMap.needsUpdate=true}


// All windows are pierced masonry. Local +Z points into the room.
function arch(p,c,x,y,z,w,h,b=.035){
 for(let s of [-1,1])tube(p,c,[[x+s*w/2,y,z],[x+s*w*.469,y+h*.36,z],[x+s*w*.32,y+h*.73,z],[x,y+h,z]],b,16)
}
function lancet(p,w,bottom,spring,h,top,glass=true){
 const a=w/2
 box(p,ivory,0,bottom/2,-.12,w,bottom,.24)
 box(p,ivory,0,(top+spring+h)/2,-.12,w,top-spring-h+.01,.24)
 for(let s of [-1,1]){
 const sh=new T.Shape();sh.moveTo(s*a,0);sh.bezierCurveTo(s*a,h*.48,s*a*.77,h*.75,0,h);sh.lineTo(s*a,h);sh.closePath()
 model(p,new T.ExtrudeGeometry(sh,{depth:.21,bevelEnabled:false}),ivory,0,spring,-.21)
 box(p,slate,s*a,(spring+bottom)/2,.02,.09,spring-bottom,.15)
 box(p,steel,s*(a-.055),(spring+bottom)/2,.045,.045,spring-bottom,.1)
 }
 arch(p,slate,0,spring,.03,w,h,.064);arch(p,steel,0,spring,.06,w-.12,h-.09,.028)
 box(p,ivory,0,bottom,.05,w+.2,.13,.39);box(p,steel,0,bottom-.1,.02,w+.11,.06,.3)
 if(!glass)return
 glasswork(p,w,bottom,spring,h)
 box(p,iron,0,(spring+bottom)/2,-.012,.052,spring-bottom,.075)
 for(let s of [-1,1]){
 arch(p,iron,s*a*.5,spring,-.015,a,h*.47,.027)
 box(p,slate,s*a*.5,(spring+bottom)/2,-.05,.018,spring-bottom,.03)
 }
 ring(p,iron,0,spring+h*.575,-.02,a*.29,.028)
 for(let k=0;k<4;k++)ring(p,slate,Math.cos(k*pi/2)*a*.14,spring+h*.575+Math.sin(k*pi/2)*a*.14,-.015,a*.123,.012,0,16)
 for(let y=bottom+.54;y<spring+.28;y+=.57)box(p,iron,0,y,-.055,w,.019,.025)
 face(p,flat(0xc2e6fc,.088),0,(spring+h+bottom)/2,-.1,w,spring+h-bottom)
}
function column(p,x,z,h){
 cyl(p,ivory,x,h/2,z,.145,h,.185,12)
 for(let i of [-1,1])cyl(p,0xbac2c6,x+.128*i,h*.5,z+.09,.055,h,.065,10)
 for(let [y,w,b,c] of [[.23,.24,.46,slate],[.49,.245,.052,steel],[1.06,.21,.04,slate],[h-.24,.2,.06,slate],[h-.11,.23,.16,0xbdc7ce],[h,.29,.085,steel]])cyl(p,c,x,y,z,w,b,w,12)
}
function panels(p,w){
 box(p,surface('porcelain'),0,.51,.026,w,1.02,.088)
 for(let [y,h,c] of [[.07,.14,slate],[.18,.035,ivory],[.91,.026,ivory],[1.02,.068,slate],[1.101,.024,steel]])box(p,c,0,y,.07,w,h,.082)
  for(let y of [.34,.63])box(p,0x4d625e,0,y,.074,w,.009,.01)
}
function clock(p,x,y,z,r,hand=0,hour=9){
 let g=group(p,x,y,z)
 disc(g,metal(iron),0,0,0,r*1.15,r*.27);disc(g,ivory,0,0,r*.15,r,.03);ring(g,metal(brass),0,0,r*.2,r,.035*r)
 for(let i=0;i<60;i++){const a=i*pi/30,b=i%5===0
 box(g,iron,Math.sin(a)*r*.84,Math.cos(a)*r*.84,r*.2+.012,(b?.036:.012)*r,(b?.195:.056)*r,.012).rotation.z=-a}
 function needle(a,l,d){let n=live(group(g,0,0,r*.24+d));box(n,ink,0,l*r*.38,0,.041*r,l*r,.012);n.rotation.z=-a;return n}
 needle((hour+hand/60)*pi/6,.62,0);disc(g,brass,0,0,r*.31,.075*r)
 return needle(hand*pi/30,.86,.018)
}
function portal(p,x,z,ry,name){
 const g=group(p,x,0,z,ry)
 box(g,slate,0,1.45,0,1.79,2.9,.14);box(g,0x65717e,0,1.4,.08,1.5,2.8,.08)
 for(let s of [-1,1]){
 box(g,iron,s*.84,1.48,.14,.095,2.96,.15)
 for(let i=0;i<12;i++)disc(g,metal(steel),s*.84,i*.245+.14,.223,.025,.02,9)
 }
 box(g,iron,0,.71,.13,1.28,1.11,.03);box(g,0x556473,0,.71,.154,1.21,1.04,.02)
 box(g,iron,0,1.76,.14,.98,.62,.06);box(g,flat(0xb4c5c9),0,1.76,.177,.88,.48,.03)
 for(let i=-3;i<=3;i++)box(g,steel,i*.113,1.76,.2,.02,.5,.035)
 sign(g,name,0,2.43,.148,.84,.34,'#172231','#e8e7dd')
 disc(g,metal(brass),.56,1.23,.154,.092,.08);bar(g,metal(gold),[.54,1.23,.28],[.28,1.23,.28],.029)
 disc(g,ink,.56,1.04,.162,.052,.055)
 shade(g,0,.03,2.55,1.02)
}
function lightShaft(p,x,z,w,height,length){
 const g=group(p,x,0,z)
 const tex=cache.rays??=mapped(texture(256,256,(c,w,h)=>{
 for(let i=0;i<256;i++){let r=c.createLinearGradient(0,0,0,256),a=Math.sin(i*pi/256)*(.08+rand()*.035)*(i%64<4?.28:1)
 r.addColorStop(0,'rgba(198,224,255,'+a+')');r.addColorStop(1,'rgba(198,224,255,0)');c.fillStyle=r;c.fillRect(i,0,1,256)}
 }),true,true)
 tex.blending=T.AdditiveBlending
 const m=face(g,tex,length/2,height/2,length*.44/2,w,Math.hypot(length*1.09,height))
 m.rotation.set(-Math.atan2(length*1.09,height),-pi/2-.414,0,'YXZ')
}
function skyline(p,dist=14,low=-11,roof=false){
 const silhouettes=[0x536176,0x384357,0x697388,0x465063]
 for(let i=0;i<38;i++){let a=(i+rand()*.3)*tau/38,d=dist+rand()*9,w=1.55+rand()*2.15,y=low+rand()*7
 let g=group(p,Math.cos(a)*d,0,Math.sin(a)*d,-a-pi/2)
 const c=silhouettes[i%4];box(g,c,0,y-8,0,w,16,w,false)
 let h=1.2+rand()*3
 cone(g,0x23324a,0,y+h/2,0,w*.758,h,4).rotation.y=pi/4
 if(i%3===1){cyl(g,0x233044,0,y+h,0,.035,1.7);box(g,iron,w*.31,y+.52,0,.27,1.65,.3,false)}
 for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)box(g,rand()>.72?flat(roof?0xffbd74:0xbfcbd4):iron,k*w*.256,y-.58-j*1.19,w*.502,.19,.65,.044,false)
 }
}
function tower(p,x,y,z,k=1){
 const g=group(p,x,y,z);g.scale.setScalar(k)
 box(g,0x68788a,0,-8,0,2.8,19,2.8);box(g,slate,0,1.52,0,3,.27,3)
 for(let i=0;i<4;i++){let f=group(g,0,0,0,i*pi/2);clock(f,0,.1,1.47,1.02)
 for(let j=-1;j<=1;j++)box(f,iron,j*.5,-3.43,1.414,.25,3.9,.05)
 box(f,steel,1.36,-6.7,1.36,.22,17.9,.22);cone(f,iron,1.36,2.63,1.36,.21,1.82,6)}
 cone(g,iron,0,4.3,0,2,5.45,4).rotation.y=pi/4;cyl(g,iron,0,6.89,0,.043,1.5)
}
function rain(p,count=540){
 let pts=[];for(let i=0;i<count;i++){let a=rand()*tau,r=7+rand()*8,x=Math.cos(a)*r,y=rand()*22-9,z=Math.sin(a)*r;pts.push(x,y,z,x,y+.33,z)}
 const g=track(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const o=new T.LineSegments(g,track(new T.LineBasicMaterial({color:0xd5efff,transparent:true,opacity:.44})));p.add(o);updates.push(t=>o.position.y=-(t*7%5))
}


// The colour pass is fused into a cheap CSS overlay. No per-pixel depth sampling.
const grade={uniforms:{wash:{value:0},flash:{value:0},sunset:{value:0}}}
let lastGrade=''
function renderFrame(){
 const a=grade.uniforms,previewWash=area==='ward'&&day===4&&!S.stopped
 const key=[previewWash,a.flash.value,a.sunset.value].join(',')
 if(lastGrade!==key){
 lastGrade=key
 $('#wash').style.opacity=previewWash?'1':'0'
 $('#flash').style.opacity=a.flash.value
 $('#sundown').style.opacity=a.sunset.value*.56
 }
 renderer.render(scene,cam)
}
