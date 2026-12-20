const groups=[
 ['Deret gambar','Tentukan gambar berikutnya dalam deret.'],
 ['Matriks gambar','Lengkapi kotak kosong dengan membaca baris dan kolom.'],
 ['Analogi gambar','Terapkan perubahan pada pasangan atas ke pasangan bawah.'],
 ['Klasifikasi gambar','Pilih satu gambar yang berbeda dari tiga lainnya.']
]
const mod=n=>(n%4+4)%4
const shapes=['<circle r="11"/>','<rect x="-10" y="-10" width="20" height="20"/>','<path d="M0 -13L13 10H-13Z"/>','<path d="M0 -13L12 0L0 13L-12 0Z"/>']
const names=['lingkaran','persegi','segitiga','belah ketupat']
const dirs=['atas','kanan','bawah','kiri']
function tile([a,p,s,n]){
 const count=mod(n)+1
 const icons=Array.from({length:count},(_,i)=>{
   const x=count===1?0:count===3&&i===2?0:i%2?13:-13
   const y=count<3?0:i<2?-13:13
   return '<g transform="translate('+x+' '+y+')">'+shapes[mod(s)]+'</g>'
 }).join('')
 return '<svg viewBox="-50 -50 100 100" role="img" aria-label="Panah ke '+dirs[mod(a)]+', titik di '+dirs[mod(p)]+', '+count+' '+names[mod(s)]+'"><circle r="33" fill="none" stroke="currentColor" opacity=".22" stroke-width="2"/><g fill="currentColor">'+icons+'</g><circle transform="rotate('+90*mod(p)+')" cy="-33" r="5" fill="var(--dot,#cc2662)"/><path transform="rotate('+90*mod(a)+')" d="M-10 -39L0 -47L10 -39" stroke="currentColor" stroke-linejoin="round" stroke-width="4" fill="none"/></svg>'
}

const field=['arah panah','posisi titik','bentuk','jumlah simbol']
function change(v){
 return v.map((d,i)=>!d?'':i<2?field[i]+' berputar '+(d===2?'180°':d===1?'90° searah jarum jam':'90° berlawanan arah jarum jam'):
 field[i]+' maju '+d+' langkah dalam siklus '+(i===2?names.join(' → '):'1 → 2 → 3 → 4')).filter(Boolean).join(', ')
}
function question(gi,t,k){
 let seed=1000*gi+100*t+k+71
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>30)
 let prompt=groups[gi][1],explanation,answer,choices
 const base=[rand(),rand(),rand(),rand()]
 const box=x=>'<div class="cell">'+(x?tile(x):'?')+'</div>'
 const grid=(cols,items)=>'<div class="fig f'+cols+'">'+items.map(box).join('')+'</div>'
 if(gi===3){
   prompt+=`<div class="guide">Bandingkan arah panah, posisi titik, bentuk, dan jumlah simbol.<br><br>Urutan atribut<br>0 · ↑ &nbsp; ○ &nbsp; 1 simbol<br>1 · → &nbsp; □ &nbsp; 2 simbol<br>2 · ↓ &nbsp; △ &nbsp; 3 simbol<br>3 · ← &nbsp; ◇ &nbsp; 4 simbol</div>`
   const [u,v]=[[0,1],[0,2],[1,3],[0,3],[1,2],[2,3],[0,1],[0,2],[1,3],[2,3]][k]
   const w=[0,1,2,3].find(i=>i!==u&&i!==v)
   const sign=k<6?1:-1
   const offset=mod(k+base[v])
   const bad=rand()
   const items=Array.from({length:4},(_,i)=>{
     const x=base.slice()
     x[u]=mod(base[u]+i)
     if(t===2)x[w]=mod(base[w]+[0,2,1,3][i])
     x[v]=mod(offset+(t||k>=6?sign*x[u]:0)+(t===2?x[w]:0)+(bad===i?1:0))
     return x
   })
   const labels=[dirs,dirs,names,['1','2','3','4']]
   if(!t&&k<6)explanation='Pada tiga gambar, '+field[v]+' sama ('+labels[v][offset]+').'
   else {
     const rule=field[v]+' = '+(sign<0?'−':'')+field[u]+(t===2?' + '+field[w]:'')+' + '+offset
     explanation='Tiga gambar mengikuti aturan '+rule+'. Beri nomor 0–3 sesuai urutan di atas. Gunakan sisa pembagian 4 (misalnya −1 menjadi 3).'
   }
   answer=tile(items[bad]);choices=items.map(tile)
 }else{
   const axes=Array.from({length:4},(_,i)=>mod(i+k))
   const dx=[0,0,0,0],dy=[0,0,0,0]
   dx[axes[0]]=k<4?1:k<8?3:2
   if(t)dx[axes[1]]=k<4?3:1
   if(t===2)dx[axes[2]]=k%2?2:1
   dy[axes[1]]=1
   if(t)dy[axes[2]]=1
   if(t===2)dy[axes[0]]=3
   const at=(x,y=0)=>base.map((b,i)=>mod(b+x*dx[i]+y*dy[i]))
   let end
   if(gi===0){
     prompt+=grid(4,[at(0),at(1),at(2),null])
     end=at(3);explanation='Setiap langkah, '+change(dx)+'.'
   }else if(gi===1){
     prompt+=grid(3,Array.from({length:8},(_,i)=>at(i%3,Math.floor(i/3))).concat(null))
     end=at(2,2);explanation='Ke kanan, '+change(dx)+'. Ke bawah, '+change(dy)+'.'
   }else{
     prompt+=grid(2,[at(0),at(1),at(0,1),null])
     end=at(1,1);explanation='Dari kiri ke kanan, '+change(dx)+'. Atribut lainnya tetap.'
   }
   answer=tile(end)
   choices=[answer,...[0,1,2].map(j=>{
     const v=end.slice()
     if(!t)v[axes[0]]=mod(v[axes[0]]+j+1)
     else for(let h=0;h<=t;h++){
       if(t===1?j===h||j===2:j!==h){
         const axis=axes[h]
         v[axis]=mod(v[axis]-dx[axis])
       }
     }
     return tile(v)
   })]
 }
 return {gi,k,prompt,answer,choices,explanation}
}


