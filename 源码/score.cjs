// Render the game mix at 24 kHz. Keep Sound's 48 kHz stereo master intact.
const fs=require('fs'),wav=fs.readFileSync('sound/music-63s-c1630285db4f.wav')
if(wav.length!==12096044||wav.readUInt32LE(24)!==48000)throw Error('Unexpected master')
const sr=24000,n=(wav.length-44)/8,fade=sr*3
const mono=i=>(wav.readInt16LE(44+i*4)+wav.readInt16LE(46+i*4))/2
let peak=0,rms=0
const source=Float32Array.from({length:n},(_,i)=>{
 const a=2*i
 let z=(mono(Math.max(0,a-1))+3*mono(a)+3*mono(a+1)+mono(Math.min(n*2-1,a+2)))/8
 peak=Math.max(peak,Math.abs(z));rms+=z*z;return z
})
const loop=Float32Array.from({length:n-fade},(_,i)=>{
 if(i<n-2*fade)return source[i+fade]
 const j=i-(n-2*fade),angle=j/((fade-1)*2)*Math.PI
 return source[i+fade]*Math.cos(angle)+source[j]*Math.sin(angle)
})
function render(a){
 let b=Buffer.alloc(44+a.length*2);wav.copy(b,0,0,44)
 b.writeUInt32LE(b.length-8,4);b.writeUInt32LE(b.length-44,40);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32)
 a.forEach((v,i)=>b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(v))),44+i*2))
 return b
}
if(process.argv[2]){
 const a=process.argv[2]==='loop'?loop:source,i=+process.argv[3]*sr
 process.stdout.write(render(Float32Array.from({length:sr*10},(_,j)=>a[(i+j)%a.length])).toString('base64'))
}else{
 fs.writeFileSync('sound/09-00.wav',render(loop))
 console.log({peak,rms:Math.sqrt(rms/n),seam:loop[0]-loop.at(-1)})
}
