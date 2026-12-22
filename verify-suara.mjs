import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:360,height:800}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(12000)
 await p.goto(pathToFileURL('docs/index.html').href)
 await p.click('#openSuara')
 const f=p.frames()[1]
 await f.click('#testAudio')
 await f.waitForFunction(()=>!$('testAudio').disabled)
 await f.evaluate(async()=>{
   const check=(x,msg)=>{if(!x)throw Error(msg)}
   check(Object.keys(clips).length===60,'assets')
   for(const x of [...words,...Object.keys(icons),...colors,...range(10)]){
     const b=await loadClip(x)
     check(b.duration>.3&&b.duration<1.5,'duration '+x)
   }
   for(let t=0;t<3;t++)for(const gi of typeIds){
     const bank=range(10).map(k=>{
       const q=question(gi,t,k)
       prepareSound(q,t)
       check(q.remaining===3-t,'quota')
       check(q.answer.length===(gi<2?3+t:4+2*t),'size')
       check(q.instruction.includes('urutan'),'instruction')
       return JSON.stringify(gi<2?q.answer.slice().sort():q.answer)
     })
     check(new Set(bank).size===10,'duplicates '+t+' '+gi)
   }
 })
 await f.selectOption('#level','3')
 await f.click('#start')
 await f.waitForFunction(()=>answering)
 await p.keyboard.press('Numpad2')
 await f.click('#replay')
 assert.equal(await f.locator('#options button').count(),0)
 await f.waitForFunction(()=>answering)
 assert.deepEqual(await f.evaluate(()=>[selected,$('replay').disabled]),[[2],true])
 await f.evaluate(()=>{
   finish()
 })
 for(const gi of [1,3,0]){
   await f.selectOption('#scope',String(gi))
   await f.selectOption('#level','1')
   await f.click('#start')
   await f.waitForFunction(()=>answering)
   await f.evaluate(()=>{
     const q=session[0]
     const attempt=q.answer.slice()
     if(q.gi<2){
       input(attempt[0])
       $('undo').click()
       if(selected.length)throw Error('undo')
       attempt.splice(0,2,attempt[1],attempt[0])
     }
     for(const x of attempt)$('options').children[q.choices.indexOf(x)].click()
     $('next').click()
     if(q.gi<2){
       if(records[0].hits!==1||points(records)!==1/3||!$('feedback').textContent.includes('Posisi ke-2'))throw Error('ordered partial credit')
     }else if(!records[0].correct)throw Error('answer')
     $('quit').click()
     $('back').click()
   })
 }
 await f.evaluate(()=>{
   $('scope').value='all'
   // Simulate playback completion for all questions after the real audio checks.
   playClips=(values,b,label,done)=>{b.disabled=false;done()}
   for(let t=0;t<3;t++){
     $('level').value=t+1
     document.querySelectorAll('[name=mode]')[t%2].checked=true
     start()
     if(session.length!==20)throw Error('size')
     for(const [i,q] of session.entries()){
       if(q.gi!==typeIds[Math.floor(i/5)])throw Error('order')
       if(document.documentElement.scrollWidth>innerWidth)throw Error('layout '+q.gi)
       for(let r=0;r<3-t;r++)$('replay').click()
       if(!$('replay').disabled||q.remaining)throw Error('limit')
       for(const x of q.answer)$('options').children[q.choices.indexOf(x)].click()
       $('next').click()
       if(mode==='learn')$('next').click()
     }
     if(points(records)!==20)throw Error('score')
     if(mode==='exam'&&!document.querySelector('.award'))throw Error('certificate')
     $('back').click()
   }
 })
 assert.deepEqual(errors,[])
 console.log('OK: 60 MP3, 120 soal, replay, numpad, 3 sesi lengkap')
}finally{await browser.close()}
