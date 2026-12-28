const fs=require('fs'),path=require('path'),zlib=require('zlib')
process.chdir(__dirname)
function inlineScript(f){
 let js=fs.readFileSync(f,'utf8'),data=''
 if(f==='mix.js')data='<script id="score" type="application/octet-stream">'+fs.readFileSync('sound/09-00.wav').toString('base64')+'</script>'
 if(f==='actor.js'){
  let gz
  if(fs.existsSync('girl.glb')){
   const model=fs.readFileSync('girl.glb')
   if(model.toString('ascii',0,4)!=='glTF')throw Error('Expected original girl.glb')
   gz=zlib.gzipSync(require('./compact.cjs')(model),{level:5})
  }else if(fs.existsSync(path.join('..','网页版','girl.glb.gz'))){
   gz=fs.readFileSync(path.join('..','网页版','girl.glb.gz'))
  }else throw Error('Missing girl.glb or ../网页版/girl.glb.gz')
  data='<script id="girlGLB" type="application/octet-stream">'+gz.toString('base64')+'</script>'
 }
 return data+'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>'
}
const packed=fs.readFileSync('index.html','utf8').replace('<link rel="stylesheet" href="night.css">','<style>'+fs.readFileSync('night.css','utf8')+'</style>').replace('<link rel="stylesheet" href="touch.css">','<style>'+fs.readFileSync('touch.css','utf8')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>inlineScript(f))
fs.writeFileSync(path.join('..','Slán · 明天九点见.html'),packed)
