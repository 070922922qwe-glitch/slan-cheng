// Produce a game-only GLB. Keep the source file and bones untouched.
// Only weld nearby vertices within one UV island and on the same surface.
// The XOR of the other endpoints is zero on a closed triangle fan. Lock
// boundary vertices on both sides of the texture seams to prevent cracks.
module.exports=function gameMesh(buf){
 const jsonLen=buf.readUInt32LE(12)
 const g=JSON.parse(buf.toString('utf8',20,20+jsonLen))
 const views=g.bufferViews.map(v=>buf.subarray(28+jsonLen+(v.byteOffset||0),28+jsonLen+(v.byteOffset||0)+v.byteLength))
 const array=(i,C=Float32Array)=>new C(views[i].buffer,views[i].byteOffset,views[i].length/C.BYTES_PER_ELEMENT)
 const p=array(0),n=array(1),uv=array(2),index=array(5,Uint32Array),count=p.length/3
 const boundary=new Uint32Array(count),map=new Uint32Array(count),used=new Uint32Array(count)
 const scale=1.67/5.189133644104004
 for(let i=0;i<index.length;i+=3){
  const a=index[i],b=index[i+1],c=index[i+2]
  boundary[a]^=b^c;boundary[b]^=a^c;boundary[c]^=a^b
 }
 let next=0
 const voxels=new Map()
 for(let i=0;i<count;i++){
  const x=p[i*3]*scale,y=p[i*3+1]*scale,z=p[i*3+2]*scale
  // Retain the face, bangs and fingers for close conversations.
  const fine=(y>1.35&&y<1.52&&z>.112&&Math.abs(x)<.114)||Math.abs(x)>.39
  const cell=fine?.0023:.0059
  const key=(Math.floor(x/cell)+320)*2097152+Math.floor(y/cell)*1024+Math.floor(z/cell)+(fine?2**31:0)
  const id=boundary[i]?undefined:voxels.get(key)
  if(id!==undefined){
   const j=used[id]
   if(Math.abs(uv[j*2]-uv[i*2])+Math.abs(uv[j*2+1]-uv[i*2+1])<.012&&
    n[i*3]*n[j*3]+n[i*3+1]*n[j*3+1]+n[i*3+2]*n[j*3+2]>.92){
    map[i]=id;continue
   }
  }
  if(!boundary[i])voxels.set(key,next)
  used[next]=i;map[i]=next++
 }
 const tri=new Uint32Array(index.length)
 let k=0
 for(let i=0;i<index.length;i+=3){
  const a=map[index[i]],b=map[index[i+1]],c=map[index[i+2]]
  if(a===b||a===c||b===c)continue
  tri[k++]=a;tri[k++]=b;tri[k++]=c
 }
 for(let i=0;i<5;i++){
  const stride=views[i].length/count
  if(!Number.isInteger(stride))throw Error('Unexpected GLB layout')
  const raw=Buffer.alloc(stride*next)
  for(let j=0;j<next;j++)views[i].copy(raw,j*stride,used[j]*stride,used[j]*stride+stride)
  g.accessors[i].count=next;views[i]=raw
 }
 const xyz=array(0),pos=g.accessors[0]
 for(let a=0;a<3;a++){
  let min=Infinity,max=-Infinity
  for(let i=a;i<xyz.length;i+=3){min=Math.min(min,xyz[i]);max=Math.max(max,xyz[i])}
  pos.min[a]=min;pos.max[a]=max
 }
 g.accessors[5].count=k;views[5]=Buffer.from(tri.buffer,0,k*4)
 let size=0,parts=[]
 views.forEach((v,i)=>{
  g.bufferViews[i].byteOffset=size;g.bufferViews[i].byteLength=v.length
  const pad=(4-v.length%4)%4
  parts.push(v,Buffer.alloc(pad));size+=v.length+pad
 })
 g.buffers[0].byteLength=size
 const json=Buffer.from(JSON.stringify(g)),pad=Buffer.alloc((4-json.length%4)%4,32)
 const header=Buffer.from(buf.subarray(0,20)),bin=Buffer.alloc(8)
 header.writeUInt32LE(28+json.length+pad.length+size,8)
 header.writeUInt32LE(json.length+pad.length,12)
 bin.writeUInt32LE(size);bin.write('BIN',4)
 console.log('GLB:',count,'→',next,'vertices,',index.length/3,'→',k/3,'triangles before tailoring')
 return Buffer.concat([header,json,pad,bin,...parts])
}
