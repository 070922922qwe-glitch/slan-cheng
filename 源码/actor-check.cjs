module.exports=async(p,shot)=>{
 const ev=s=>p.evaluate(s)
 const info=await ev(`girlReady.then(a=>[$('#cover aside').textContent,a.skin.joints.length,a.geometry.index.count/3,a.material.map.image.width])`)
 if(!info[0].includes('沐橙澄w')||info[1]!==68||(info[2]<100000||info[2]>=972396)||info[3]!==4096)throw Error(info)
 console.log(info)
 await shot('新版_主界面')
 await ev('leaveTitle();quality=2;fit();detached=true;$("#hud").hidden=true')
 async function test(n,code,name){
 await ev('previewScene("ward",'+n+');'+code)
 await p.waitForTimeout(1160)
 console.log(name,await ev(`(()=>{
 const active=[];scene.traverseVisible(o=>{if(o.isSkinnedMesh)active.push(o)})
 if(active.length!==1||!active[0].skeleton.boneMatrices.every(Number.isFinite))throw Error('骨骼异常')
 const a=active[0],j=['thigh_stretch.l','leg_stretch.l','foot.l','hand.l'].map(n=>ref.actor.worldToLocal(a.skeleton.getBoneByName(n).getWorldPosition(V())).toArray().map(x=>+x.toFixed(2)))
 return [renderer.info.render.triangles,j]})()`))
 await shot('复检_'+name)
 }
 await test(6,'cam.position.set(-1.048,1.08,-1.034);yaw=1.333;pitch=-.21','坐姿侧面')
 await test(1,'cam.position.set(-2.492,.901,.918);yaw=-.16;pitch=-.235;S.met=true','蹲姿侧面')
 await test(1,'cam.position.set(-1.264,1.573,.329);yaw=.94;pitch=-.499;S.met=S.moved=S.bottle=true;showOffer()','递花')
 await test(6,'cam.position.set(-1.633,1.55,.162);yaw=.437;pitch=-.376;S.offerWrist=true;S.d[5]=undefined','伸手')
 await test(7,'cam.position.set(1.164,1.574,-2.264);yaw=-.38;pitch=-.29;S.glass=true;placePatient()','清算椅')
}
