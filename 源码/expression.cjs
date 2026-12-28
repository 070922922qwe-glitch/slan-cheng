module.exports=async(p,shot)=>{
 const ev=s=>p.evaluate(s)
 await ev('girlReady.then(()=>{leaveTitle();quality=2;fit();detached=true})')
 for(const [d,s,n] of [[1,"'她笑得差点没蹲稳。过了一会儿，用指甲碰了碰瓶口。'",'忍笑'],[1,'ao("你刚才是在接我的笑话吗？")','笑话'],[6,"'她拿指背蹭了蹭眼睛。铅笔灰已经洗干净了。'",'拭泪'],[6,'ao("我有点怕。你别走行吗？")','不安']]){
  await ev("previewScene('ward',"+d+");if(day===1){S.met=S.moved=true;cam.position.set(-1.375,1.101,.214)}else cam.position.set(-1.782,1.38,-.248);focusCue('patient');focus=points.find(q=>q.id==='patient');dialogue(["+s+"]);startedLine=time")
  await p.waitForTimeout(860);await shot('夜_'+n)
  if(!await ev('girlAsset.expression.mood.value.toArray().every(Number.isFinite)&&ref.face.matrixWorld.elements.every(Number.isFinite)'))throw Error(n)
  console.log('PASS',n)
  await ev('advance(100)')
 }
}
