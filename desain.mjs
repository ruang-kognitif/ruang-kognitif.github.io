import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const question=Function(readFileSync('src/gambar.js','utf8')+';return question')()
const seen=new Set()
for(const [gi,type] of ['deret','matriks','analogi','klasifikasi'].entries()){
 for(const [t,level] of ['dasar','menengah','lanjutan'].entries()){
  const dir='desain-gambar/'+type+'/'+level
  mkdirSync(dir,{recursive:true})
  for(let k=0;k<10;k++){
   const q=question(gi,t,k)
   assert.equal(new Set(q.choices).size,4)
   assert(q.choices.includes(q.answer))
   const cols=[4,3,2,0][gi]
   const cells=q.prompt.match(/<svg.*?<\/svg>/g)||[]
   const key=q.prompt+q.choices.slice().sort().join('')
   assert(!seen.has(key))
   seen.add(key)
   const box=(svg,x,y,size)=>`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="14" fill="white" stroke="#c7cfe4"/>`+(svg?svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${size}" height="${size}" `):label('?',x+size/2,y+size/2+9))
   const label=(s,x,y)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial" font-size="22" fill="#172546">${s}</text>`
   let art=label(type.toUpperCase()+' · '+level+' · '+(k+1),400,42)+label(q.prompt.split('<')[0],400,85)
   if(cols){
    const size=cols===3?118:156,step=size+(cols===2?52:12)
    for(let i=0;i<=cells.length;i++){
     const y=118+(i/cols|0)*(size+10)+(cols===4?98:0)
     art+=box(cells[i],400-size/2+(i%cols-(cols-1)/2)*step,y,size)
     if(cols===2&&i%2)art+=label('→',400,y+85)
    }
   }else art+=label('Bandingkan arah panah, posisi titik, bentuk dan jumlah simbol.',400,300)
   const options=q.choices.slice()
   options.sort((a,b)=>a.localeCompare(b))
   options.forEach((s,i)=>art+=box(s,62+i*174,528,154)+label('ABCD'[i],139+i*174,713))
   art+=label('↑ → ↓ ←    /    ○ □ △ ◇    /    1 2 3 4    ·    Urutan berulang',400,768)
   writeFileSync(dir+'/'+String(k+1).padStart(2,'0')+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800" color="#172546"><rect width="800" height="800" fill="#f2f5ff"/>${art}</svg>`)
  }
 }
}
console.log(seen.size)
