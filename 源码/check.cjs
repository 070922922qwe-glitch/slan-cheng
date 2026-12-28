const path=require('path'),fs=require('fs')
const {chromium}=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'))
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-first-run','--allow-file-access-from-files']})
try{
let faults=0
const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>{faults++;console.log('ERROR',e.stack)});page.on('console',m=>{if(m.type()==='error')faults++;if(m.type()!=='warning'||!m.text().includes('deprecated'))console.log(m.text().slice(0,300))})
await page.goto(require('url').pathToFileURL(path.join(__dirname,'..','Slán · 明天九点见.html')).href)
const ev=s=>page.evaluate(s),wait=ms=>page.waitForTimeout(ms)
await wait(340)
if(process.argv.some(a=>/feedback-check|revision-check|expression.cjs|actor-check|试镜|previewScene|figure\.cjs|diagnose|perf\.cjs|inspect|profile|compare/.test(a)))await page.addScriptTag({content:fs.readFileSync('qa-fixtures.js','utf8')})
console.log(await ev('[renderer.info.render.calls,renderer.info.render.triangles,time]'))
const shot=async name=>{await wait(230);await page.screenshot({path:path.join(__dirname,'..','检查',name+'.png'),timeout:15000})}
for(const s of process.argv.slice(2))if(s.startsWith('@'))await shot(s.slice(1));else if(s.startsWith('!'))await require('./'+s.slice(1))(page,shot);else await ev(s)
if(faults)throw Error(faults+' browser errors')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
