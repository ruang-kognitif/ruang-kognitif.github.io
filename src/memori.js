const groups=[
 ['Memori verbal','Pilih kembali kata yang muncul.'],
 ['Memori visual','Kenali kembali ikon yang muncul.'],
 ['Memori spasial','Tandai kotak yang tadi menyala.'],
 ['Urutan warna','Tekan warna dari kiri ke kanan, termasuk pengulangan.'],
 ['Urutan angka','Masukkan angka dari kiri ke kanan lewat tombol atau papan ketik.']
]
const audioMode=document.title==='Ruang Suara'
const typeIds=audioMode?[4,1,3,0]:[0,1,2,3,4]
const words='awan meja bulan kertas jeruk laut batu padi kipas sungai daun sabun topi gajah sepatu hujan kunci lampu tanah gelang susu bantal pintu pensil kaca nasi payung kapal kursi bunga roti jam'.split(' ')
const colors=['Merah','Biru','Hijau','Kuning','Ungu','Jingga']
const paint=['#e32f43','#2474ed','#13a565','#ffdb29','#923ddd','#f78215']
// Original line icons on a 48-unit grid.
const icons={
 Rumah:'M4 22L24 5L44 22M9 19V42H19V28H29V42H39V19',
 Mobil:'M5 34V23L11 10H37L43 23V34ZM6 22H42M12 28H16M32 28H36M10 35V39H15V35M33 35V39H38V35',
 Jam:'M24 5A19 19 0 1 0 24.1 5ZM24 13V24L32 29',
 Kamera:'M5 15H14L18 9H30L34 15H43V39H5ZM24 19A8 8 0 1 0 24.1 19Z',
 Payung:'M4 24A20 18 0 0 1 44 24H4M24 24V38A5 5 0 0 1 14 38M24 6V3',
 Bintang:'M24 4L30 17L44 19L34 29L36 43L24 36L12 43L14 29L4 19L18 17Z',
 Cangkir:'M7 13H33V25Q33 36 20 36T7 25ZM33 16H38A6 6 0 0 1 38 28H33M5 41H39M16 4V8M24 4V8',
 Kapal:'M4 30H44L36 41H12ZM23 5V30M23 5L7 24H23M29 12L40 24H29Z',
 Ikan:'M4 24Q19 3 34 21L44 13V35L34 27Q19 45 4 24ZM15 22H16',
 Pohon:'M18 33C0 36 3 17 12 17C11 1 37 1 36 17C47 19 47 36 30 33M24 43V19M16 22L24 29L32 21',
 Tas:'M8 15H40L43 41H5ZM16 20V12A8 8 0 0 1 32 12V20',
 Kunci:'M21 27A12 12 0 1 1 27 21L43 37V43H34V37H28V34ZM14 14H16',
 Buku:'M24 13Q16 7 4 9V36Q16 34 24 40Q32 34 44 36V9Q32 7 24 13V40',
 Musik:'M16 34V10L39 5V29M16 16L39 11M16 34A6 5 0 1 1 4 34A6 5 0 1 1 16 34M39 29A6 5 0 1 1 27 29A6 5 0 1 1 39 29',
 Hati:'M24 42C-17 11 15 -3 24 14C33 -3 65 11 24 42Z',
 Gunung:'M3 39L18 10L28 28L35 16L45 39ZM12 22L17 25L23 20'
}
const range=n=>Array.from({length:n},(_,i)=>i)
function question(gi,t,k){
 // Fixed seed per bank entry. Only sampling and option placement vary by session.
 let seed=(audioMode?56237:12345)+7920*(gi*30+t*10+k)
 const pick=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n)
 const side=[3,5,8][t], seconds=[10,8,6][t]
 const pool=[words,Object.keys(icons),range(side*side),colors,range(10)][gi].slice()
 const draw=()=>pool.splice(pick(pool.length),1)[0]
 const answer=range(gi<2?3+t:gi===2?[3,5,8][t]:4+2*t).map(()=>gi<3?draw():pool[pick(pool.length)])
 const choices=gi<2?[...answer,...range(1+t).map(draw)]:gi===2?range(side*side):pool
 return {gi,k,side,seconds,answer,choices}
}
let timeout,answering=false
function sampleBank(gi){
 if(!audioMode||gi!==1)return shuffle(range(10)).slice(0,5)
 // Include both object prompts in every five-question session.
 const bank=shuffle(range(10))
 const count=2+Math.floor(Math.random()*2)
 return shuffle([...bank.filter(k=>k%2).slice(0,count),...bank.filter(k=>!(k%2)).slice(0,5-count)])
}
function start(){
 stopTimer()
 mode=document.querySelector('input[name=mode]:checked').value
 const tier=Number($('level').value)-1, scope=$('scope').value
 session=(scope==='all'?typeIds:[Number(scope)]).flatMap(gi=>
   sampleBank(gi).map(k=>{
     const q=question(gi,tier,k)
     if(audioMode)prepareSound(q,tier)
     if(gi<2)q.choices=shuffle(q.choices)
     if(gi===4)q.choices=[1,2,3,4,5,6,7,8,9,0]
     return q
   }))
 position=0
 records=[]
 elapsedMs=0
 $('timer').classList.toggle('hidden',mode!=='exam')
 $('quit').textContent=mode==='exam'?'Selesaikan ujian':'Akhiri sesi'
 show('quiz')
 parent.portal.start(mode==='exam')
 render()
 if(mode==='exam'){
   startedAt=performance.now()
   const tick=()=>{$('timer').textContent=clock(performance.now()-startedAt)}
   tick()
   timerHandle=setInterval(tick,250)
 }
}
function item(gi,x){
 if(gi===1)return `<svg viewBox="0 0 48 48" role="img" aria-label="${x}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[x]}"/></svg>`
 if(gi===3)return `<span class="swatch" role="img" aria-label="${x}" title="${x}" style="background:${paint[colors.indexOf(x)]}"></span>`
 return gi===2?'':x
}
function preview(q,values){
 const {gi,side}=q
 if(gi===2)return `<div class="board" style="--n:${side}">${q.choices.map(x=>`<span class="${values.includes(x)?'lit':''}"></span>`).join('')}</div>`
 return `<div class="strip kind${gi}">${values.map(x=>`<span>${item(gi,x)}</span>`).join('')}</div>`
}
function render(){
 clearTimeout(timeout)
 parent.scrollTo(0,0)
 selected=[]
 checked=answering=false
 const q=session[position]
 $('counter').textContent=`Soal ${position+1} dari ${session.length}`
 $('category').textContent=groups[q.gi][0]
 $('bar').style.width=position/session.length*100+'%'
 $('feedback').classList.add('hidden')
 $('options').replaceChildren()
 $('options').className=''
 $('display').innerHTML=audioMode?'':preview(q,q.answer)
 $('next').disabled=true
 $('next').textContent=mode==='exam'?'Kirim jawaban':'Periksa jawaban'
 if(audioMode)return playQuestion(q)
 const end=performance.now()+q.seconds*1000
 function tick(){
   const left=Math.ceil((end-performance.now())/1000)
   if(left<=0)return ask(q)
   $('prompt').textContent=['Ingat kata berikut','Ingat ikon berikut','Ingat kotak berwarna','Ingat warna dari kiri ke kanan','Ingat angka dari kiri ke kanan'][q.gi]+' · '+left+' dtk'
   timeout=setTimeout(tick,1000)
 }
 tick()
}
function ask(q){
 answering=true
 const box=$('options')
 box.className=q.gi===2?'board':'pad kind'+q.gi
 box.style.setProperty('--n',q.side)
 box.replaceChildren(...q.choices.map(x=>{
   const b=document.createElement('button')
   b.className='option'
   b.innerHTML=item(q.gi,x)
   if(q.gi===2)b.setAttribute('aria-label',`Baris ${1+Math.floor(x/q.side)}, kolom ${1+x%q.side}`)
   b.onclick=()=>input(x)
   return b
 }))
 update()
 if(q.gi===4)box.firstElementChild.focus({preventScroll:true})
}
function ready(){return answering&&selected.length===session[position].answer.length}
function input(x){
 if(!answering||checked)return
 const q=session[position]
 if(x===null)selected.pop()
 else if(q.gi<3&&selected.includes(x))selected.splice(selected.indexOf(x),1)
 else if(!ready())selected.push(x)
 update()
}
function update(){
 const q=session[position], n=q.answer.length
 $('prompt').textContent=(audioMode?q.instruction:q.gi<3?'Pilih '+n+' '+['kata','ikon','kotak'][q.gi]+' yang tadi muncul':'Ulangi urutan '+(q.gi===3?'warna':'angka'))+` · ${selected.length}/${n}`
 $('display').innerHTML=''
 if(q.gi<3){
   Array.from($('options').children).forEach((b,i)=>{
     const on=selected.includes(q.choices[i])
     b.setAttribute('aria-pressed',on)
     b.classList.toggle('lit',on)
   })
 }else{
   $('display').innerHTML=preview(q,selected)+'<button class="secondary" id="undo">Hapus terakhir</button>'
   $('undo').disabled=!selected.length
   $('undo').onclick=()=>input(null)
 }
 $('next').disabled=!ready()
}
document.addEventListener('keydown',e=>{
 if(!answering||checked||session[position].gi!==4||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 const digit=/^Numpad[0-9]$/.test(e.code)?e.code.slice(-1):e.key
 if(/^\d$/.test(digit)||e.key==='Backspace'){
   e.preventDefault()
   input(e.key==='Backspace'?null:Number(digit))
 }
})
// 120 habis dibagi semua panjang jawaban, sehingga peringkat seri tetap tepat.
const unitsPerPoint=120
const points=rows=>rows.reduce((sum,r)=>sum+r.units,0)/unitsPerPoint
const formatPoints=n=>n.toLocaleString('id-ID',{maximumFractionDigits:2})
const credit=r=>r.hits+'/'+r.q.answer.length+' poin'
function save(){
 const q=session[position]
 const hits=q.answer.filter((x,i)=>q.gi<3?selected.includes(x):selected[i]===x).length
 const row={q,selected,hits,correct:hits===q.answer.length,units:hits*unitsPerPoint/q.answer.length}
 records.push(row)
 return row
}
function discussion(q,values){
 const {gi,answer,side}=q
 if(gi>=3){
   const differences=answer.flatMap((x,i)=>x===values[i]?[]:[`Posisi ke-${i+1} seharusnya ${x}, kamu memasukkan ${values[i]}.`])
   return differences.length?differences.join(' '):'Semua '+answer.length+' posisi sesuai urutan dari kiri ke kanan.'
 }
 const label=x=>gi===2?'baris '+(1+Math.floor(x/side))+' kolom '+(1+x%side):x
 const missed=answer.filter(x=>!values.includes(x))
 const extra=values.filter(x=>!answer.includes(x))
 const count=answer.length-missed.length
 if(!missed.length)return 'Semua '+count+' '+['kata','ikon','kotak'][gi]+' tepat. Urutan pilihan bebas.'
 return count+' dari '+answer.length+' tepat. Yang terlewat: '+missed.map(label).join(', ')+'. Yang keliru dipilih: '+extra.map(label).join(', ')+'.'
}
function advance(){
 if(!ready())return
 if(!checked){
   const row=save()
   checked=true
   if(mode==='learn'){
     const q=session[position]
     $('prompt').textContent=audioMode?'Yang diperdengarkan':'Soal semula'
     $('display').innerHTML=preview(q,q.spoken||q.answer)
     if(audioMode)showSoundAnswer(q)
     $('options').className=''
     $('options').replaceChildren()
     $('feedback').innerHTML='<b>'+(row.correct?'Benar! ':row.hits?'Sebagian benar. ':'Belum tepat. ')+credit(row)+'</b> '+discussion(q,selected)+'<h3>Jawabanmu</h3>'+preview(q,selected)
     parent.scrollTo(0,0)
     $('feedback').classList.remove('hidden')
     $('next').textContent=position===session.length-1?'Lihat hasil':'Soal berikutnya'
     return
   }
 }
 if(++position===session.length)finish()
 else render()
}
