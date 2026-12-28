const fs=require('fs'),path=require('path'),zlib=require('zlib')
process.chdir(__dirname)

const outDir=path.resolve('..','网页版')
const soundDir=path.join(outDir,'sound')
fs.mkdirSync(soundDir,{recursive:true})

// 1. Write compact gzipped girl.glb.gz (streamed cleanly on web/mobile instead of base64)
const outGz=path.join(outDir,'girl.glb.gz')
if(fs.existsSync('girl.glb')){
 const model=fs.readFileSync('girl.glb')
 if(model.toString('ascii',0,4)!=='glTF')throw Error('Expected original girl.glb')
 const compact=require('./compact.cjs')(model)
 const gz=zlib.gzipSync(compact,{level:6})
 fs.writeFileSync(outGz,gz)
}else if(!fs.existsSync(outGz)){
 throw Error('Missing girl.glb or 网页版/girl.glb.gz')
}

// 2. Copy soundtrack WAV
fs.copyFileSync('sound/09-00.wav',path.join(soundDir,'09-00.wav'))

// 3. Build lightweight index.html (bundles CSS & JS only; binary assets fetched on demand)
const html=fs.readFileSync('index.html','utf8')
 .replace('<link rel="stylesheet" href="night.css">','<style>'+fs.readFileSync('night.css','utf8')+'</style>')
 .replace('<link rel="stylesheet" href="touch.css">','<style>'+fs.readFileSync('touch.css','utf8')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{
  const js=fs.readFileSync(f,'utf8')
  return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>'
 })

fs.writeFileSync(path.join(outDir,'index.html'),html)

const stat=p=>`${(fs.statSync(p).size/1024/1024).toFixed(2)} MB`
console.log('Web build complete ->',outDir)
console.log('  index.html  :',stat(path.join(outDir,'index.html')))
console.log('  girl.glb.gz :',stat(path.join(outDir,'girl.glb.gz')))
console.log('  09-00.wav   :',stat(path.join(soundDir,'09-00.wav')))
