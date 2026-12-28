// One continuous audio graph. Only the room filter and bus levels change at cuts.
const prefs={music:65,fx:74,air:52,speed:100,muted:false}
try{
 const old=JSON.parse(localStorage.getItem('slan.options')||'{}')
 for(const k of ['music','fx','air','speed'])if(Number.isFinite(old[k]))prefs[k]=T.MathUtils.clamp(old[k],k==='speed'?25:0,k==='speed'?200:100)
 prefs.muted=old.muted===true
}catch{}
let ctx,mix,muted=prefs.muted,stepTime=0,beatTime=0
function saveOptions(){
 prefs.muted=muted
 try{localStorage.setItem('slan.options',JSON.stringify(prefs))}catch{}
 mixLevels(true)
}
function sound(){
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return
 if(!ctx){
  ctx=new AC()
  const bus=()=>{let g=ctx.createGain();g.gain.value=0;return g}
  mix={master:bus(),fx:bus(),air:bus(),music:bus(),tone:ctx.createBiquadFilter(),wind:ctx.createBiquadFilter(),noise:ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)}
  mix.master.connect(ctx.destination)
  for(let b of [mix.fx,mix.air,mix.music])b.connect(mix.master)
  let a=mix.noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const wind=ctx.createBufferSource();wind.buffer=mix.noise;wind.loop=true
  mix.tone.type='lowpass';mix.tone.Q.value=-3
  mix.wind.type='bandpass';mix.wind.Q.value=.72
  wind.connect(mix.wind).connect(mix.air);wind.start()
  mixLevels(true)
  playSong().catch(()=>say('配乐未能载入，请打开打包后的离线文件。'))
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
async function playSong(){
 const data=$('#score')
 const wav=data?Uint8Array.from(atob(data.textContent),c=>c.charCodeAt(0)).buffer:await (await fetch('sound/09-00.wav')).arrayBuffer()
 data?.remove()
 const track=ctx.createBufferSource();track.buffer=await ctx.decodeAudioData(wav)
 track.loop=true;track.connect(mix.tone).connect(mix.music);track.start(0,5.4);mix.track=track
}
function mixLevels(force=false){
 if(!mix)return
 const dusk=area==='rain'&&S.sunsetSeen&&time-ref.sunAt<12
 const cue=dusk?'dusk':area==='run'?'run':area==='ward'&&day===7?(busy?'white':S.spring?'spring':S.confess?'lock':''):''
 const state=[area,day,!!talking,modal,muted,document.hidden,!!S.glass,cue].join('/')
 if(!force&&mix.state===state)return
 mix.state=state
 const fade=(p,v,d)=>p.setTargetAtTime(v,ctx.currentTime,d)
 const [hz,air,score,cutoff=17400]=({
  dusk:[740,.047,.98,5800],lock:[132,.11,.56,1480],spring:[480,.151,1.03,9800],run:[840,.159,1.12,16200],white:[98,.059,.17,790]
 })[cue]||({ward:day===3||day===5?[1290,.055,.48]:[240,.075,.84],home:[383,.052,.74],rain:[2350,.089,.54],roof:[510,.119,1.18],archive:[184,.094,.18],cross:[640,.101,.97],run:[155,.142,.28],intro:[1550,.068,1.05]})[area]||[284,.058,.96]
 fade(mix.master.gain,muted||document.hidden?0:1,.035)
 fade(mix.fx.gain,prefs.fx/100,.03)
 fade(mix.tone.frequency,cutoff,force?.05:cue==='spring'?.26:.73)
 fade(mix.wind.frequency,hz,.49)
 fade(mix.air.gain,air*prefs.air/100,force?.06:.53)
 fade(mix.music.gain,prefs.music/100*score*(S.glass?.35:talking?.63:modal?.8:1),force?.06:.65)
}
document.addEventListener('visibilitychange',()=>mixLevels())
window.addEventListener('pointerdown',sound,{capture:true})
window.addEventListener('touchstart',sound,{capture:true,passive:true})
function rustle(freq,level,duration,delay=0){
 if(!mix||muted)return
 const n=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),t=ctx.currentTime+delay
 n.buffer=mix.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.2
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 n.connect(f).connect(g).connect(mix.fx);n.start(t,Math.random()*3);n.stop(t+duration+.02)
}
function settings(){
 const touchBtn=typeof setTouchMode==='function'?[[(touchMode?'关闭触控按键':'开启触控按键'),()=>{setTouchMode(!touchMode,true);settings()}]]:[]
 ask('设置','调整立即生效，偏好保存在本机。',[[muted?'开启声音':'静音',()=>{muted=!muted;saveOptions();settings()}],...touchBtn,['返回',()=>{if(!titleUp)atlas()}]])
 for(const [id,name] of [['music','配乐'],['fx','音效'],['air','环境声'],['speed','鼠标灵敏度']]){
  const row=document.createElement('label'),input=document.createElement('input'),value=document.createElement('output')
  input.disabled=muted&&id!=='speed';input.type='range';input.min=id==='speed'?25:0;input.max=id==='speed'?200:100
  input.value=prefs[id];value.textContent=input.value+'%'
  input.setAttribute('aria-label',name)
  input.oninput=()=>{prefs[id]=+input.value;value.textContent=input.value+'%';saveOptions()}
  input.onchange=()=>{if(id==='fx')sfx('knock')}
  row.append(name,input,value);$('#controls').append(row)
 }
}
