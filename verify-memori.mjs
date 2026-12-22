import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:360,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('docs/index.html').href)
 await page.click('#openMemori')
 const frame=page.frames()[1]
 await frame.waitForSelector('#start')
 await frame.evaluate(()=>{
  for(let t=0;t<3;t++){
   for(let gi=0;gi<5;gi++){
    const keys=range(10).map(k=>{
     const q=question(gi,t,k)
     if(q.seconds!==[10,8,6][t]||q.answer.length!==[3+t,3+t,[3,5,8][t],4+2*t,4+2*t][gi]||
        q.choices.length!==[4+2*t,4+2*t,q.side**2,6,10][gi])throw Error('size')
     return JSON.stringify(gi<3?q.answer.sort():q.answer)
    })
    if(new Set(keys).size!==10)throw Error('duplicate '+gi+' '+t)
   }
   $('level').value=t+1
   document.querySelectorAll('[name=mode]')[t%2].checked=true
   $('start').click()
   if(session.length!==25)throw Error('session')
   for(const [i,q] of session.entries()){
    if(q.gi!==Math.floor(i/5))throw Error('order')
    clearTimeout(timeout)
    ask(q)
    if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+q.gi)
    for(const x of q.answer)$('options').children[q.choices.indexOf(x)].click()
    $('next').click()
    if(mode==='learn'){
      if($('prompt').textContent!=='Soal semula'||!$('feedback').textContent.includes('Benar!'))throw Error('feedback')
      $('next').click()
    }
   }
   if(records.filter(r=>r.correct).length!==25)throw Error('score')
   $('back').click()
  }
  $('scope').value=4
  $('level').value=1
  $('start').click()
  if(session.length!==5||ready())throw Error('single')
 })
 await frame.waitForSelector('#options button')

 for(const key of ['Numpad1','Numpad1','Numpad2','Backspace','Numpad3','Numpad0'])await page.keyboard.press(key)
 assert.deepEqual(await frame.evaluate(()=>selected),[1,1,3,0])
 await frame.evaluate(()=>{
   if(session[0].answer.join('')==='1130'){input(null);input(1)}
   $('next').click()
   if(!$('feedback').textContent.includes('Posisi ke-'))throw Error('wrong answer')
 })
 await frame.evaluate(()=>{
   finish()
   for(const gi of range(5)){
     $('scope').value=gi
     $('level').value=gi<2?2:1
     document.querySelector('[value=exam]').checked=true
     start()
     const q=session[0]
     clearTimeout(timeout)
     ask(q)
     const values=q.answer.slice()
     values[0]=q.choices.find(x=>gi<3?!values.includes(x):x!==values[0])
     values.forEach(input)
     advance()
     finish()
     const expected=(values.length-1)/values.length
     if(points(records)!==expected||!$('stats').textContent.includes(formatPoints(expected)+'/1')||
       !$('breakdown').textContent.includes(formatPoints(expected)+'/1 poin')||
       !$('review').textContent.includes(credit(records[0]))||!document.querySelector('.award canvas'))throw Error('partial '+gi)
     $('back').click()
   }
 })
 assert.deepEqual(errors,[])
 console.log('OK: 150 soal, 75 jawaban, timer dan numpad')
}finally{await browser.close()}
