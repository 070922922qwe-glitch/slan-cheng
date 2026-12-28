module.exports=async(p,shot)=>{
 const capture=shot;shot=n=>capture('复检_'+n)
 const ev=s=>p.evaluate(s),wait=n=>p.waitForTimeout(n),key=k=>p.keyboard.press(k)
 const assert=(v,m)=>{if(!v)throw new Error(m)}
 await p.locator('#start').click();await wait(808);await shot('新版开场')
 for(let i=0;i<9;i++)await key('e')
 await wait(970);await shot('家中第一步')
 await p.keyboard.down('w')
 try {await p.waitForFunction('cam.position.z<-.93',null,{timeout:5000})}finally{await p.keyboard.up('w')}
 const focus=async(id)=>{await key('f');await p.waitForFunction(q=>eval("focus?.id")===q,id,{timeout:4600});await wait(434);await key('e')}
 await focus('journal');await wait(280);await shot('调派单')
 await key('Escape');await wait(756)
 await p.locator('#scrub').evaluate(s=>{s.value=1.16;s.dispatchEvent(new Event('input'))})
 await wait(455);await shot('多余的两秒')
 assert(await ev('!!caseFrame && Math.abs(ref.filmSec-1.16)<.02'),'seek')
 await key('e');await p.waitForFunction('!!talking&&!caseFrame',null,{timeout:5200})
 await key('Escape')
 assert(await ev('!!S.read&&area==="home"&&readBookmark()?.S.read'),'save')
 await p.reload()
 await p.locator('#resume').click()
 assert(await ev('!titleUp&&day===1&&area==="home"&&S.read&&goal()[0]==="exit"'),'resume')
 await key('f');await wait(920);await key('e');await key('Escape')
 await wait(850)
 assert(await ev('area==="ward"&&!S.door'),'hall')
 await key('e');await key('Escape');await key('e')
 assert(await ev('S.knocked&&S.door'),'door')
 await p.keyboard.down('w');await p.waitForFunction('cam.position.z<3.26');await p.keyboard.up('w')
 await key('f');await wait(820);await shot('病房入门')
 console.log("PASS intro, walk to desk, E, scrub, replay, resume, exit, hall, knock, unlock and walk into ward")
 console.log('routes',await ev(`(()=>{
 let a=0,h=0,both=0
 for(let n=0;n<4096;n++){S.d=Array.from({length:6},(_,i)=>!!(n>>i&1));S.r=Array.from({length:6},(_,i)=>!!(n>>(i+6)&1));if(lights(S.r)<4)a++;if(hiddenOK()){h++;if(lights(S.r)>=4)both++}}
 return [a,h,both]
 })()`))
}
