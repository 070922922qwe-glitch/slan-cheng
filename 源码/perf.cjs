module.exports=async page=>{
 await page.setViewportSize({width:2560,height:1440})
 const log=await page.evaluate(async()=>{
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),out=[ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'no info']
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 if(typeof playTest==='function')playTest()
 async function sample(day){
 if(day!==1) {S=fresh();load('ward',day)}
 for(let i=0;i<32;i++)await frame()
 let a=[],t=await frame()
 for(let i=0;i<144;i++){yaw=.025+.38*Math.sin(i*.124);let s=await frame();a.push(s-t);t=s}
 a.sort((a,b)=>a-b)
 function ms(f){const t=performance.now();f();return (performance.now()-t).toFixed(1)}
 let stat={day,quality,w:canvas.width,h:canvas.height,FPS:(144000/a.reduce((a,b)=>a+b,0)).toFixed(1),med:a[72].toFixed(1),p95:a[136].toFixed(1),max:a[143].toFixed(1),renew:ms(renew),calls:renderer.info.render.calls}
 out.push(stat)
 }
 await sample(1);await sample(5);quality=3;fit();await sample(5)
 return out
 })
 console.log(JSON.stringify(log))
}
