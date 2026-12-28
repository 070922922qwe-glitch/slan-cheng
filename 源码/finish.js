function wildflower(p,x,y,z,k,unused,c){
 const g=group(p,x,y,z);g.scale.setScalar(k)
 bar(g,0x426348,[0,0,0],[.04,.235,0],.007,.004,5)
 let m=cache['bell'+c]??=lit(c,c,.68)
 for(let j=0;j<3;j++){
 let q=cyl(g,m,(j-1)*.038,.211+j*.032,0,.015,.063,.042,6);q.rotation.z=(j-1)*.55
 }
 return g
}


// Procedural material library. Reuse the same diffuse atlases in every chapter.
const atlasCache=new Map()
function surface(kind){
 if(atlasCache.has(kind))return atlasCache.get(kind)
 let old=seed;seed=327;let mark=trash.length
 let tex=texture(512,512,(g,w,h)=>{
 const colors={lime:'#9fa097',porcelain:'#6a8480',iron:'#4c514e',wool:'#838b8d',brass:'#988251',pine:'#5c4738',linen:'#c4c3b4',skin:'#d6b298',tile:'#b5b9ae'}
 g.fillStyle=colors[kind];g.fillRect(0,0,w,h)
 if(kind==='porcelain'||kind==='tile'){
 let n=kind==='tile'?8:6
 for(let j=0;j<n;j++)for(let k=0;k<n;k++){
 let u=512/n,x=k*u,y=j*u
 g.fillStyle='rgba(11,30,30,'+(.01+rand()*.18)+')';g.fillRect(x,y,u,u)
 g.strokeStyle='#172328c7';g.lineWidth=2.8;g.strokeRect(x,y,u,u);g.strokeStyle='#eefffc70';g.lineWidth=1.4;g.strokeRect(x+2,y+2,u-4,u-4)
 if(kind==='tile'){g.fillStyle='#17232b';g.beginPath();g.moveTo(x+7,y);g.lineTo(x,y+7);g.lineTo(x+7,y+14);g.lineTo(x+14,y+7);g.fill()}
 }
 }
 for(let i=0;i<1200;i++){
 let x=rand()*w,y=rand()*h,r=rand()**3*24+1
 g.fillStyle=rand()<.5?'#3130280c':'#fff8e50b';g.beginPath();g.ellipse(x,y,kind==='pine'?r*6:r,kind==='pine'?r*.14:r*.84,0,0,pi*2);g.fill()
 }
 if(['iron','brass','pine','lime'].includes(kind)){
 for(let i=0;i<350;i++){
 let x=rand()*w,y=rand()*h
 g.fillStyle=i%2?'#1a130e35':'#f4e9c524';g.fillRect(x,y,kind==='lime'?rand()*5:26*rand(),kind==='lime'?rand()*48:1.5)
 }
 const grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#180f0745');grad.addColorStop(.1,'#140c0400');grad.addColorStop(.85,'#0b090900');grad.addColorStop(1,'#100e0c66');g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 let a=g.getImageData(0,0,w,h),b=a.data,fabric=kind==='linen'||kind==='wool'
 for(let i=0;i<b.length;i+=4){
 let x=i/4%512,y=i>>11,n=(rand()-.5)*(fabric?51:kind==='skin'?12:39)
 if(fabric)n+=((x%4<2)?-9:4)+(y%5<2?12:-6)
 if(kind==='pine')n+=Math.cos(y*.92+Math.sin(x*.014+y*.057)*4)*11
 b[i]+=n;b[i+1]+=n;b[i+2]+=n
 }
 g.putImageData(a,0,0)
 })
 seed=old;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2
 if(kind==='tile')tex.repeat.set(1.42,1.72)
 const m=mapped(tex);m.side=T.FrontSide;m.shininess=kind==='brass'?32:12;m.specular.setHex(['iron','porcelain','brass'].includes(kind)?0x767665:0x161613)
 trash.length=mark;atlasCache.set(kind,m);return m
}
function printOn(p,x,y,z,w,h,lines,vertical=false){
 const id='leaf'+lines.join(''),text=prints.get(id)
 if(text)return face(p,text,x,y,z,w,h,0,vertical?0:-pi/2)
 let mark=trash.length
 let tex=texture(384,512,(g,w,h)=>{
 g.fillStyle='#dcd8c3';g.fillRect(0,0,w,h);g.strokeStyle='#4c4946';g.strokeRect(18,18,348,476)
 g.fillStyle='#26292b';g.textAlign='center';g.font='bold 35px SimSun';g.fillText(lines[0],192,81,315)
 for(let j=0;j<10;j++){g.strokeStyle='#514e4877';g.strokeRect(33,112+32*j,318,32)}
 g.font='22px SimSun';g.textAlign='left';lines.slice(1).forEach((line,i)=>g.fillText(line,44,137+i*64,280))
 g.translate(284,401);g.rotate(-.17);g.fillStyle='#782b21';g.strokeStyle='#782b21';g.lineWidth=4;g.strokeRect(-50,-32,100,64);g.font='bold 33px SimSun';g.fillText('核准',-35,13)
 })
 let m=mapped(tex);prints.set(id,m);trash.length=mark;return face(p,m,x,y,z,w,h,0,vertical?0:-pi/2)
}
function luminaire(p,x,y,z,w){
 let g=group(p,x,y,z)
 box(g,surface('iron'),0,0,0,w,.103,.244)
 for(let s of [-1,1]){
 bar(g,flat(0xe3ffed),[-w*.465,-.083,s*.063],[w*.465,-.083,s*.063],.026,.026)
 box(g,steel,s*(w*.5-.031),-.054,0,.061,.142,.246)
 }
 halo(g,0,-.081,.03,1.33,0xb6ffd3,.2)
}
function pipes(p,x,z,y,h){
 let g=group(p,x,y,z)
 for(let i=0;i<2;i++){
 let u=i*.154
 cyl(g,surface('iron'),u,h/2,0,.052,h,.052,9)
 for(let k=0;k<h;k+=1.18)cyl(g,metal(steel),u,k+.14,0,.065,.075,.065,10)
 }
}
function radiator(p,x,z,ry=0){
 let g=group(p,x,0,z,ry)
 for(let i=-6;i<=6;i++){
 let x=i*.1
 box(g,0x70766c,x,.559,0,.082,.727,.214)
 box(g,0xaaa999,x,.57,.109,.057,.737,.036)
 }
 for(let j of [.256,.84])bar(g,steel,[-.771,j,0],[.771,j,0],.046)
 ring(g,brass,.72,.867,.051,.073,.017)
 shade(g,0,0,2.31,.874)
}
function drape(p,x,z,len,height,c,ry=0){
 const g=group(p,x,height,z,ry)
 let pos=[],uv=[],ind=[],n=60
 for(let j=0;j<8;j++)for(let i=0;i<=n;i++){
 let u=i/n,v=j/7,f=Math.sin(u*12*pi+Math.cos(7*u)*v)
 pos.push(u*len*(1+v*.166),-v*(height-.18)+.018*f,.066*f+.026*Math.cos(u*34))
 uv.push(u,1-v)
 if(j*i){let k=j*(n+1)+i;ind.push(k-n-2,k-1,k,k,k-n-1,k-n-2)}
 }
 let a=track(new T.BufferGeometry());a.setAttribute('position',new T.Float32BufferAttribute(pos,3));a.setAttribute('uv',new T.Float32BufferAttribute(uv,2));a.setIndex(ind);a.computeVertexNormals()
 let m=track(surface(c).clone());m.side=T.DoubleSide
 model(g,a,m,0,0,0)
 for(let i=0;i<7;i++)ring(g,steel,i*len/6,.035,0,.044,.008,pi/2,10).rotation.y=pi/2
}
function interior(p,t,kit,b,night){
 const num='灰白市第七区'
 ref.letter=live(group(t,.207,.932,.131,-.194))
 printOn(ref.letter,0,0,0,.288,.371,['市立疗养院','观察科　　调派单','患者编号 001','Aoifo　　27','七号楼 707'])
 if(day===1&&!b){
 const key=group(ref.letter,.031,.013,.057,.517)
 ring(key,metal(gold),-.091,0,0,.029,.006,pi/2,20)
 bar(key,metal(brass),[-.066,0,0],[.075,0,0],.005)
 for(let j of [0,1])box(key,metal(gold),.071-.021*j,0,.011,.013,.011,.022)
 }
 ref.letter.visible=day===1&&!S.read&&!b
 if(day===1&&S.read){ref.journal.visible=false;ref.sealed.visible=false}
 for(let j=0;j<3;j++){
 let g=group(t,.783,.878,.031,-.042+j*.064)
 box(g,j===1?0x8f7147:0x484938,0,.038+j*.064,0,.338,.061,.267)
 box(g,0xbaae8b,0,.036+j*.064,.008,.324,.042,.267)
 }
 cyl(t,surface('iron'),.459,.972,-.172,.063,.18)
 for(let i=0;i<5;i++)bar(t,i%2?0x78452b:0xc6ac6f,[.458,.941,-.176],[.418+i*.024,1.137-i*.006,-.181+rand()*.08],.007)
 let wall=group(p,-2.569,0,-.446,pi/2)
 box(wall,surface('pine'),0,1.993,.012,1.342,.943,.089)
 box(wall,0x494136,0,1.994,.065,1.231,.831,.021)
 for(let j=0;j<3;j++){
 printOn(wall,(j-1)*.356,1.982,.087,.325,.481,[['维修科','轮值表','晨间校验','晚间校验'],['市立钟楼','维护员申请','候补','六年'],['作息表','起床','报到','熄灯']][j],true).rotation.z=(j-1)*.097
 disc(wall,brass,(j-1)*.356,2.187,.096,.013)
 }
 let cab=group(p,2.178,0,-2.341,-.238)
 box(cab,surface('iron'),0,1.087,0,.793,2.174,.594)
 box(cab,0x636b62,0,1.11,.31,.716,2.082,.047)
 for(let j=0;j<6;j++)box(cab,iron,0,1.961-j*.046,.337,.412,.017,.011)
 sign(cab,'17',0,1.522,.34,.202,.088);bar(cab,steel,[-.247,1,.368],[-.247,1.237,.368],.016)
 block(2.17,-2.342,.891,.719)
 for(let s of [-1,1])drape(p,s<0?-1.34:.844,-2.932,.451,3.646,'wool')
 bar(p,iron,[-1.42,3.701,-2.93],[1.392,3.701,-2.93],.022)
 pipes(p,-2.423,-2.919,0,3.82);pipes(p,2.413,2.736,0,3.84)
 let shelf=group(kit,0,0,-.026)
 box(shelf,surface('pine'),0,2.589,-.165,2.342,.073,.422)
 for(let i=0;i<5;i++){let x=-.992+i*.181
 cyl(shelf,i%2===0?ivory:0x797863,x,2.768,-.178,.076,.293)
 cyl(shelf,iron,x,2.922,-.178,.081,.034)}
 for(let i=0;i<6;i++)cyl(kit,ivory,.746,1.015+.018*i,.018,.153,.026,.112)
 let mixer=group(kit,0,0,0)
 for(let i of [-1,1]){cyl(mixer,metal(steel),.051+i*.166,1.078,-.29,.025,.16);cyl(mixer,surface('iron'),.05+i*.166,1.158,-.29,.044,.036)}
 if(!b)deskDetails(t)
 if(day===1){light(p,-.711,1.43,-2.052,0xffd893,1.04,3.74)}
 if(!night)luminaire(p,0,3.722,.76,1.65)
 for(let i of [-1,1])shade(p,i*2.537,0,1.232,10.4,.012,.54)
}
function wardProps(p){
 radiator(p,-3.773,-3.76,pi/2);block(-3.77,-3.76,.43,1.438)
 for(let s of [-1,1]){pipes(p,3.61*s,-4.94,0,6.564);pipes(p,3.61*s,4.87,0,6.484)}
 let n=group(p,4.06,0,2.991,-pi/2)
 box(n,0x4d5142,-.334,2.106,0,1.19,1.106,.091)
 printOn(n,-.539,2.103,.053,.601,.846,['观察条例','09:00  入室','09:15  离开','病征达到四项','移交自动执行'],true)
 printOn(n,-.026,2.215,.065,.366,.508,['值日表','第七层','707','请签名'],true).rotation.z=.062
 luminaire(n,-.3,2.83,.14,1.326)
 bar(p,steel,[-4,2.851,-.892],[-1.25,2.851,-.892],.023)
 for(let x of [-3.381,-1.259])bar(p,steel,[x,2.85,-.89],[x,6.46,-.89],.009)
 drape(p,-3.88,-.892,.523,2.781,'linen')
 const pole=group(p,-3.71,0,-2.795)
 cyl(pole,metal(steel),0,1.107,0,.017,2.215)
 bar(pole,steel,[-.226,2.199,0],[.273,2.199,0],.015)
 ring(pole,steel,.155,2.122,0,.092,.009);cyl(pole,0x8b9f9d,.155,1.963,0,.083,.262,.074)
 for(let i=0;i<2;i++)bar(pole,steel,[0,.081,-.209],[0,.081,.209],.019).rotation.z+=i*pi/2
 tube(pole,0x485251,[[.155,1.849,0],[.145,1.32,.039],[.26,.783,.189],[.541,.746,.623]],.008)
 const stand=group(p,-3.564,0,-.112)
 box(stand,surface('iron'),0,.409,0,.573,.812,.51)
 for(let i=0;i<3;i++){box(stand,0x6f7f79,0,.162+i*.251,.263,.535,.232,.043);box(stand,steel,0,.202+i*.251,.31,.182,.028,.041)}
 box(stand,ivory,0,.827,0,.62,.062,.566);block(-3.56,-.112,.531,.527)
 if(day===5){stand.position.z=-3.11;walls.at(-1).z=-3.11}
 roomTraces(p,stand)
 let side=group(p,4.018,0,-2.841,-pi/2)
 for(let j=0;j<3;j++)bar(side,surface('iron'),[-1.551,1.526+.132*j,0],[1.23,1.526+.132*j,0],.034)
 box(side,surface('iron'),-.229,1.744,.096,.915,.833,.215)
 for(let j=0;j<5;j++){box(side,iron,-.507+j*.139,1.76,.228,.065,.281,.083);box(side,ivory,-.507+j*.139,1.779,.278,.053,.094,.043)}
 sign(side,'主 机 回 路',-.221,2.019,.229,.691,.115)
 for(let i of [-1,1]){let g=group(p,2.54*i,0,4.923,pi)
 box(g,0x434538,0,1.947,0,1.025,1.368,.116)
 printOn(g,0,1.943,.064,.93,1.271,i>0?['作息时间','09:00  查房','09:15  结束','未登记物品','一律销毁']:['病室守则','禁止喧哗','禁止饲养动物','禁止栽种植物','请保持微笑'],true)}
 luminaire(p,0,3.15,5.044,1.416)
 let wire=[[4.01,2.4,1.5],[3.91,3.043,-1.61],[3.72,2.95,-3.53],[3.45,4.527,-4.099],[1.581,2.977,-4.326]]
 for(let k=0;k<3;k++)tube(p,iron,wire.map(([x,y,z])=>[x,y-k*.128,z]),.023,33)
 if(day===1){ref.offer=live(group(p,-1.918,.71,-.087));flower(ref.offer,0,0,0,.624).rotation.z=-.28;ref.offer.visible=!!S.bottle&&!S.step}
}

