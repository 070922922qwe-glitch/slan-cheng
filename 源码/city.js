function explore(){
 if(area==='archive')return accident()
 if(area==='home'||area==='after')return home()
 if(area==='museum')return museum()
 if(area==='roof')return rooftop()
 street()
}
function home(){
 let b=area==='after',night=!b&&day!==7&&day!==1
 setup(night?0x132038:0xc2d7de,night?0xbad7ff:0xfff2e0,night?.54:.89,night?.63:2.084,[-3,6,-10],6)
 scene.fog.density=.039
 let p=group(scene);bounds=[-2.3,2.3,-2.83,2.82];cam.position.set(.28,1.57,2.436);pitch=-.058
 floor(p,5.2,6.2);box(p,ivory,0,3.99,0,5.4,.17,6.48);box(p,ivory,0,1.99,3.22,5.22,4,.25)
 let win=group(p,0,0,-3.1);lancet(win,2.09,1.09,2.62,1.081,4)
 for(let s of [-1,1]){
 box(p,ivory,s*1.834,2,-3.197,1.583,4,.21);box(p,ivory,s*2.7,2,0,.21,4,6.62)
 let side=group(p,s*2.6,0,0,-s*pi/2);panels(side,6.21)
 box(side,0xb9c2ca,0,3.68,.03,6.42,.081,.127);box(side,steel,0,3.61,.03,6.33,.025,.089)
 }
 panels(win,5.24);portal(p,0,3.05,pi,b?'03':'17')
 let t=group(p,0,0,-2.64);block(0,-2.69,2.221,.82);shade(t,0,.1,3.16,1.61)
 box(t,0x435165,0,.835,0,2.23,.083,.871)
 for(let s of [-1,1]){
 box(t,ivory,s*.841,.399,0,.478,.799,.763)
 for(let i=0;i<3;i++){box(t,0xb5bdc5,s*.841,.674-i*.247,.388,.421,.204,.03);box(t,steel,s*.841,.698-i*.247,.43,.181,.032,.061)}}
 if(!b){
 ref.journal=live(book(t,.176,.879,.16,!S.closed));ref.sealed=live(book(t,.176,.879,.16,false));ref.sealed.visible=false
 for(let j=0;j<3;j++)box(t,ivory,-.34,.879+j*.01,.098,.247,.008,.317).rotation.y=j*.102
 bar(t,ink,[-.378,.925,.27],[-.29,.925,.03],.011)
 }else{disc(t,brass,.101,.978,.183,.044)}
 cyl(t,metal(iron),-.814,.919,.02,.142,.076)
 bar(t,steel,[-.814,.94,.02],[-.958,1.42,.03],.023);bar(t,steel,[-.958,1.42,.03],[-.534,1.55,0],.026)
 cyl(t,metal(slate),-.534,1.471,0,.083,.16,.172);cyl(t,flat(0xe5f7ff),-.534,1.391,0,.166,.016)
 if(day!==5||b){light(t,-.424,1.207,.176,0xc2deff,1.44,2.45);halo(t,-.54,1.395,.021,.664)}
 chair(p,-.471,-1.743,2.921);block(-.471,-1.743,.563,.58)
 let bed=group(p,-1.991,0,-.669)
 box(bed,slate,0,.291,0,1.146,.583,2.58)
 box(bed,glaze,0,.625,0,1.131,.157,2.551);orb(bed,glaze,0,.759,-.923,.486,.128,.281)
 box(bed,0x8b9bad,0,.735,.345,1.15,.107,1.94)
 for(let j of [-1,1])box(bed,ivory,0,.79,-.444+.02*j,1.15,.009,.016)
 shade(bed,0,0,2.4,4.06);block(-1.991,-.669,1.19,2.62)
 let kit=group(p,2.202,0,.167,-pi/2);box(kit,steel,0,.452,0,2.49,.904,.78);box(kit,glaze,0,.93,0,2.56,.115,.854)
 for(let i=-2;i<=2;i++){box(kit,ivory,i*.486,.488,.398,.455,.778,.033);box(kit,steel,i*.486,.724,.422,.136,.026,.035)}
 box(kit,steel,.047,.991,0,.719,.018,.552);box(kit,0x485160,.047,1.002,0,.611,.011,.471)
 tube(kit,metal(steel),[[.047,.99,-.313],[.047,1.33,-.313],[.047,1.41,-.061],[.047,1.31,0]],.023)
 box(kit,slate,0,1.915,-.298,.916,.982,.113);box(kit,0x9baebd,0,1.915,-.23,.851,.925,.031)
 cyl(kit,ivory,-.752,1.128,.041,.139,.315,.166);ring(kit,steel,-.751,1.318,.041,.091,.022)
 block(2.206,.167,.847,2.56)
 skyline(p,15,-5);tower(p,.441,2.968,-12.23,1.07)
 if(night){rain(p,360);scene.fog.density=.073}
 clock(group(p,2.541,0,-1.751,-pi/2),0,1.938,0,.282,day===7?59:day===1?35:15,day===7||day===1?8:10)
 interior(p,t,kit,b,night)
 if(b){
 ref.bowl=live(dish(p,1.912,1.963,false));ref.bowl.visible=!!S.bowl;ref.dry=live(dish(kit,.847,0,false,.984));ref.dry.visible=!S.bowl
 spot('sink',1.91,1.161,.253,.424,'试腕温，兑一点凉水',()=>{S.warm=true;say('没有登记宠物。');sfx('water')})
 spot('corner',1.91,.102,1.962,.444,'把白碟放到墙角',()=>{if(!S.warm)return say('先试试水温。');S.bowl=true;ref.bowl.visible=true;ref.dry.visible=false
 ask('例行事项','检测到重复性无效行为。请说明用途。',[['给宠物喝',()=>routine('未登记宠物。')],['还有一件工作没做完',()=>routine('今日尚未上班。')],['我不知道',()=>routine('只听见打字声。')]])})
 spot('exit',0,1.35,2.89,.841,'关门',()=>S.bowl?epilogue('光落到碟沿。水留在原地。'):say('手里好像少了什么。'))
 }else{
 spot('journal',.173,.954,-2.529,.43,day===7?'合上手账，留在桌上':'翻开黑皮手账',()=>{if(day===7){S.closed=true;ref.journal.visible=false;ref.sealed.visible=true;say('封面留着压痕。今天我自己记。');sfx('paper')}else journal()})
 spot('sink',1.881,1.271,.249,.524,'洗手',()=>{sfx('water');say(day>=4?'左腕内侧透出一线暖光。':S.d[1]?'太阳花的黄釉还在。':day<=2?'水流过手背，摸上去像一块冷瓷。':'手指很干净。我把同一根手指翻过去看了一遍。')})
 spot('window',0,1.929,-3,.791,'看市立钟楼',()=>say(S.cost?'灯还亮着。调令上的报到日期正好被打掉了。':day>3?'调令对折两次，夹在证件后面。':'钟楼维护员。六年前递交的申请。'),2.75)
 spot('exit',0,1.331,2.886,.84,'去七楼',()=>{if(day===7&&!S.closed)return say('先去桌前，把手账留在家里。');S.door=false;load('ward',day,'hall');say(day===7?'里面答了两声。':'七楼　／　今日查房时间 09:00 — 09:15')})
 spot('bed',-1.927,.827,-.304,.624,'看一眼床铺',()=>say(day===7?'一夜没合眼。':'被角严格压在床沿以内。'))
 }
}
function museum(){
 setup(0xbcced9,0xffe6c4,1.21,2.63,[-4,6,-7],8);bounds=[-3.67,3.67,-3.69,4.79]
 const p=group(scene);floor(p,8,10,'wood');cam.position.set(.061,1.58,4.34);pitch=-.04
 box(p,0xa6abb3,0,2.713,5,8,5.42,.21);box(p,slate,0,5.47,0,8,.21,10)
 for(let s of [-1,1]){box(p,ivory,s*4.1,2.731,0,.22,5.47,10);box(p,slate,s*2.64,2.75,-5,2.81,5.5,.24)
 for(let j=-1;j<=1;j++){
 let g=group(p,s*3.738,0,j*2.922,-s*pi/2)
 box(g,iron,0,1.914,0,2.84,3.827,.362)
 for(let k=0;k<3;k++)for(let l=0;l<4;l++){
 box(g,0x727986,(l-1.5)*.703,.681+1.22*k,.202,.666,1.173,.071)
 box(g,brass,(l-1.5)*.703,.878+1.22*k,.252,.194,.064,.034)
 disc(g,ink,(l-1.5)*.703+.225,.653+1.22*k,.257,.038)}
 arch(g,brass,0,3.866,.184,2.683,1.429,.055)
 }}
 lancet(group(p,0,0,-5),2.62,.99,3.333,1.75,5.4);skyline(p)
 box(p,0x444459,0,.525,-2.31,3.83,1.05,.827);box(p,0x928369,0,1.077,-2.311,4.009,.09,.928)
 block(0,-2.31,4.1,.94);sign(p,'市 立 美 术 馆   /   寄 存 处',0,2.822,-2.332,3.833,.392)
 for(let s of [-1,1])cyl(p,iron,s*1.322,4.141,-2.332,.013,2.34)
 museumDetails(p)
 aoifo(p,-.917,-.846,'stand',.977);block(-.91,-.84,.477,.488)
 ref.umbrella=live(umbrella(p,-.242,.013,-1.139,1.242));light(p,-.12,1.75,-.614,0xffcf8d,1.582,3.3)
 spot('handle',-.228,1.27,-1.13,.334,'沿伞柄看两道铅笔线',()=>{ask('寄存了九年','木柄上有两道铅笔线。她用指甲沿着高的那一道，来回划了两遍。\n\nAoifo　「……我姐高。」',[['她量的时候穿鞋了吗？',()=>{ref.umbrella.visible=false;epilogue('她慢慢转过脸来。\n「对啊。」\n\n门房追出来还寄存牌的时候，街上只剩下一串湿脚印。')}]])})
}
function rooftop(){
 setup(0xff7050,0xffc9ad,1.39,3.42,[-8,5,-9],9);bounds=[-4.81,4.81,-2.54,4.19]
 let p=group(scene);cam.position.set(1.196,1.6,2.84);yaw=.242
 const dome=model(p,new T.SphereGeometry(83,40,21),mapped(texture(16,1024,(g,w,h)=>{let gr=g.createLinearGradient(0,0,0,h);for(let [k,c]of [[0,'#10132f'],[.31,'#49204f'],[.425,'#de4d57'],[.487,'#ffb469'],[.53,'#ff6d56'],[1,'#602237']])gr.addColorStop(k,c);g.fillStyle=gr;g.fillRect(0,0,w,h)}),true),0,0,0,false);dome.material.fog=false
 let sunM=flat(0xffecb3);sunM.fog=false;orb(p,sunM,-5,5,-39,2.71,2.71,2.71,40)
 halo(p,-4,5,-34,17,0xffae38,.87)
 floor(p,10.42,9.08,'stone')
 for(let s of [-1,1]){box(p,iron,s*5.149,.354,0,.22,.708,9.044);box(p,slate,0,.319,s*4.411,10.4,.638,.243)}
 box(p,iron,0,.352,-3.181,10.326,.704,.44)
 aoifo(p,1.046,-3.363,'sit',pi+.56);skyline(p,12,-5.2,true);tower(p,9,-.61,-19,1.257)
 for(let i=0;i<27;i++){let g=live(group(p,rand()*22-11,rand()*9+1,-6-rand()*11))
 let x=g.position.x,y=g.position.y;updates.push(t=>{g.position.x=x+Math.sin(t*.31+i)*1.41;g.position.y=y+Math.sin(t*.57+i)*.645;g.rotation.z=.32*Math.sin(t+i)})
 cyl(g,[0x78334b,0x5f3f71,0x245065,0xaf5841][i%4],0,0,0,.113,.174,.141);cyl(g,iron,0,-.071,0,.221,.028)}
 spot('hanky',1.01,1.091,-3.31,.54,'在她身边坐下',()=>{sitAt(.101,-3.37,1.213);yaw=-1.54;pitch=.018;look();ask('傍晚','我坐到她身边。她低着头，眼泪一滴一滴掉在鞋尖上。\n\n「我想我爸了。」',[['把手帕递过去',()=>{say('「嗯。」\n等她哭完，天还没黑。',7);finishEnding()}]])})
}
function street(){
 const p=group(scene),run=area==='run',eve=area==='rain'
 setup(area==='intro'?0x718384:eve?0x778699:0xd8dde0,0xe1eeff,area==='intro'?.71:eve?1:1.6,area==='intro'?1.772:eve?1.51:2.932,[6,12,-4],13);bounds=[-4.43,4.43,-9,8.43]
 cam.position.set(.32,1.57,5.783);pitch=-.075
 let rd=group(p);rd.scale.z=2.5;floor(rd,14,19,'stone');skyline(p,20,-2);tower(p,0,4.2,-18,1.83)
 for(let s of [-1,1]){
 for(let i=-4;i<=4;i++){
 let b=group(p,5.717*s,0,4.283*i,-s*pi/2)
 let h=7.866+rand()*3.5;box(b,ivory,0,h/2,-1.315,4.269,h,3.024)
 cone(b,slate,0,h+1.49,-1.431,3.01,3.054,4).rotation.y=pi/4
 for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
 let y=.443+2.74*j;box(b,slate,k*1.303,y+.864,.227,.812,1.729,.071)
 box(b,ivory,k*1.303,y+.865,.273,.041,1.735,.06);arch(b,steel,k*1.303,y+1.687,.242,.861,.753,.055)
 }
 column(b,-2.09,.21,6.15)
 }
 for(let j=0;j<9;j++){
 let g=live(group(p,s*(1.836+j%2*.797),0,6-j*1.91,s>0?0:pi)),idx=j*1.995
 let legs=citizen(g)
 if(eve){cyl(g,flat(0xb2cae0,.37),0,2.036,0,.056,.249,.696);bar(g,steel,[.21,.9,.13],[.21,2.112,.13],.012)}
 shade(g,0,0,.911,.653)
 updates.push(t=>{if(!run){g.position.z=s*((idx+t*1.14)%18-9);const phase=(t*1.14+idx)/1.024;g.position.y=-.046+.008*Math.cos(tau*phase*2);g.rotation.z=.016*Math.sin(tau*phase);legs[0].stride(phase);legs[1].stride(phase+.5)}
 else g.rotation.y=-s*1.57})
 }
 }
 for(let i=-5;i<=5;i++)box(p,ivory,i*.794,.009,-1.519,.429,.012,2.631)
 eveningStreet(p,eve,run)
 sign(p,'面 包 店',-5.23,2.668,.238,2.533,.486).rotation.y=pi/2
 orb(p,metal(0x647995),.031,.021,.162,.863,.013,.544,32)
 let ripple=live(ring(p,flat(0xbdd8df,.71),0,.042,.152,1,.013,pi/2));updates.push(t=>{ripple.visible=!!S.splash;ripple.scale.setScalar(.04+(t%1.61)*.312)})
 if(eve||area==='intro')rain(p,960)
 if(run){
 for(let i=0;i<31;i++)flower(p,(rand()-.5)*2.64,.024,rand()*14.5-8,.65+rand()*.34,false,[lilac,0xff7176,0xeec345][i%3])
 sign(p,'原 市 立 美 术 馆',0,2.723,-7.266,3.051,.452)
 for(let s of [-1,1])cyl(p,iron,1.45*s,1.324,-7.266,.051,2.648)
 }else if(!eve&&area!=='intro'){
 let pass=live(group(p,.616,0,-.426));aoifo(pass,0,0,'coat',pi,true);ref.carried=live(umbrella(pass,.289,.025,.011,.875,false))
 updates.push((t,dt)=>{if(S.pass){ref.striding=Math.min(1,(ref.striding||0)+dt*3.6,smooth((-12.98-pass.position.z)/-.67));pass.position.z=Math.max(-13,pass.position.z-dt*1.24*ref.striding);ref.stride=(-pass.position.z-.426)*pi/.448}})
 sign(p,'★  祝 贺 ！ 全 人 类 已 达 成 100% 情 绪 健 康 ！  ★',0,3.237,-3.98,9.72,.694,'#eeeeea','#353947')
 }
 spot('pool',.031,.142,.162,.896,run?'跳进水坑':eve?'用鞋尖点一下水':'扶住她',()=>{S.splash=true;sfx('water')
 if(eve){S.mud=true;sunset()}else if(run){
   dialogue([S.mud?'面包店的招牌倒映在水里。这回我先踩了下去。':'她拉着我的手，数到二就跳了。我还在等三。',
   ['市政广播','请二位保持匀速逃离。前方路滑。请二位保持匀速逃离。'],
   ...(S.cost?['我在钟楼下面停了一下。她也停下来，松开手，又倒回来牵住了我。','钟敲了九下半。我们等着。过了好一会儿，剩下那半下才掉下来。']:[])])
  }
 else {
  if(S.pass)return
  dialogue([147,'她站稳了。我松开手。'],()=>{
   S.pass=true;finishEnding();sfx('tick')
   dialogue([148,149,'她把伞换到另一只手上。木柄上干干净净，一道铅笔线也没有。'])
  })
 }},2.583)
 if(eve)updates.push(()=>{if(cam.position.z<-.921&&!S.sunsetSeen)sunset()})
 if(run||eve)spot('far',0,1.251,-7.257,1.438,run?'去寄存处':'回宿舍',()=>run?load('museum',7):tomorrow())
}

