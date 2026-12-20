import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:360,height:800}})
p.on('pageerror',e=>console.error(e.message))
p.setDefaultTimeout(3000)
await p.goto(pathToFileURL('docs/index.html').href)
await p.click('#openGambar')
const f=p.frames()[1]
await f.waitForSelector('#start')
console.log(await f.evaluate(()=>{
 for(let level of [1,2,3]){
 document.querySelector('#level').value=level
 start()
 assertSession()
 for(let g=0;g<4;g++)if(new Set(session.filter(q=>q.gi===g).map(q=>q.k)).size!==5)throw Error("sampling")
 const top=()=>document.querySelector("#options").getBoundingClientRect().top+scrollY
 const y=top()
 for(let i=0;i<20;i++){
 if(Math.abs(top()-y)>1)throw Error("layout "+top()+" "+y)
 const q=session[i]
 if(document.body.scrollWidth>innerWidth)throw Error('overflow '+innerWidth+' '+document.body.scrollWidth)
 document.querySelectorAll('.option')[q.choices.indexOf(q.answer)].click()
 advance();advance()
 }
 if(!document.querySelector('#stats').innerText.includes('20/20'))throw Error('score')
 show('home')
 }
 function assertSession(){if(session.length!==20||session.some(q=>new Set(q.choices).size!==4))throw Error('bank')}
 document.querySelector('[value=exam]').checked=true
 document.querySelector("#scope").value="3"
 start()
 if(session.length!==5)throw Error("scope")
 for(const q of session){document.querySelectorAll(".option")[q.choices.indexOf(q.answer)].click();advance()}
 if(!document.querySelector("#stats").innerText.includes("5/5"))throw Error("exam")
 return document.querySelector('#stats').innerText
}))
assert.equal(await f.locator('.award').count(),1)
}finally{await b.close()}

