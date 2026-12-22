const clips=/*CLIPS*/
groups[4]=['Urutan angka','Masukkan angka sesuai urutan yang didengar. Gunakan pinpad atau papan ketik.']
groups[1]=['Objek','Pilih ikon yang disebut atau tidak disebut, sesuai instruksi. Urutan bebas.']
groups[3]=['Urutan warna','Tekan warna sesuai urutan yang didengar. Warna bisa berulang.']
groups[0]=['Verbal','Pilih kata yang disebut. Urutan bebas.']
$('totalCount').textContent='20'
$('scope').options[0].textContent='Semua tipe · 20 soal'
$('sessionHint').textContent='Setiap tipe berisi 5 dari 10 soal. Setelah pemutaran pertama, kamu bisa mengulang 3 kali di tingkat dasar, 2 kali di menengah, dan 1 kali di lanjutan. Putar ulang tidak mengurangi nilai.'
$('start').insertAdjacentHTML('beforebegin','<button class="secondary" id="testAudio">Tes suara</button>')
$('display').insertAdjacentHTML('beforebegin','<button class="secondary" id="replay"></button>')
$('testAudio').onclick=()=>playClips([1,2,3],$('testAudio'),'Tes suara')
function prepareSound(q,tier){
 q.spoken=q.answer
 q.excluded=q.gi===1&&q.k%2===1
 if(q.excluded)q.answer=q.choices.filter(x=>!q.spoken.includes(x))
 q.instruction=q.gi===1?'Pilih '+q.answer.length+' ikon yang '+(q.excluded?'TIDAK ':'')+'disebut':
    q.gi===0?'Pilih '+q.answer.length+' kata yang disebut':'Ulangi urutan '+(q.gi===4?'angka':'warna')
 q.remaining=3-tier
 q.heard=false
}
let context, generation=0, sources=[], activeButton, idleText
const buffers=new Map()
function stopSound(){
 generation++
 for(const source of sources){source.onended=null;source.stop()}
 sources=[]
 if(activeButton){
   activeButton.disabled=false
   activeButton.textContent=idleText
   activeButton=null
 }
}
window.addEventListener('pagehide',stopSound)
async function loadClip(value){
 const key=String(value).toLowerCase()
 if(!buffers.has(key)){
   const data=Uint8Array.from(atob(clips[key]),c=>c.charCodeAt(0))
   buffers.set(key,await context.decodeAudioData(data.buffer))
 }
 return buffers.get(key)
}
async function playClips(values,button,label,done){
 stopSound()
 const token=generation
 activeButton=button
 idleText=label
 button.disabled=true
 button.textContent='Menyiapkan audio…'
 try{
   context??=new AudioContext()
   await context.resume()
   const sequence=await Promise.all(values.map(loadClip))
   if(token!==generation)return
   let at=context.currentTime+0.15
   button.textContent='Memutar audio…'
   for(const buffer of sequence){
     const source=context.createBufferSource()
     source.buffer=buffer
     source.connect(context.destination)
     source.start(at)
     sources.push(source)
     at+=Math.max(buffer.duration+0.12,typeof values[0]==='number'?1:1.3)
   }
   sources.at(-1).onended=()=>{
     if(token!==generation)return
     sources=[]
     activeButton=null
     button.disabled=false
     button.textContent=label
     done?.()
   }
 }catch(error){
   if(token!==generation)return
   stopSound()
   button.textContent='Audio gagal · Coba lagi'
   console.error(error)
 }
}
function playQuestion(q){
 if(q.heard&&!q.remaining)return
 const button=$('replay')
 answering=false
 $('next').disabled=true
 $('options').replaceChildren()
 $('display').replaceChildren()
 $('prompt').textContent=q.instruction
 button.onclick=()=>playQuestion(q)
 playClips(q.spoken,button,'Putar soal',()=>{
   if(q.heard)q.remaining--
   q.heard=true
   button.textContent=q.remaining?'Putar ulang ('+q.remaining+')':'Kesempatan putar ulang habis'
   button.disabled=!q.remaining
   ask(q)
 })
}
function showSoundAnswer(q){
 const button=$('replay')
 button.disabled=false
 button.textContent='Dengarkan kembali'
 button.onclick=()=>playClips(q.spoken,button,'Dengarkan kembali')
 if(q.excluded)$('display').insertAdjacentHTML('beforeend','<b>Ikon yang tidak disebut</b>'+preview(q,q.answer))
}
function soundReview(q){
 return '<p>'+q.instruction+'</p><button class="secondary" data-record="'+records.findIndex(r=>r.q===q)+'">Dengarkan kembali</button>'+preview(q,q.spoken)
}
$('review').addEventListener('click',e=>{
 const button=e.target.closest('[data-record]')
 if(button)playClips(records[button.dataset.record].q.spoken,button,'Dengarkan kembali')
})
$('back').addEventListener('click',stopSound)
