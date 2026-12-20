import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server=createServer((req,res)=>{
 const file=req.url.slice(1)||'index.html'
 if(!['index.html','logo.svg','favicon.svg'].includes(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',file.endsWith('svg')?'image/svg+xml':'text/html; charset=utf-8')
 res.end(readFileSync('docs/'+file))
}).listen(0,'127.0.0.1')
await new Promise(r=>server.once('listening',r))
const b=await chromium.launch({channel:'chrome'})
const errors=[]
try{
const p=await b.newPage({viewport:{width:390,height:844}})
p.setDefaultTimeout(3200)
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port
async function open(key){
 await p.goto(url)
 await p.click('#open'+key)
 const d=key==='Logic'?p:p.frames()[1]
 await d.waitForSelector(key==='Logic'?'#startQuiz':'#start')
 for(let i=0;i<2;i++){
 await p.click('#theme')
 if(key==='Digit')assert.equal(await d.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),await p.locator('#embeddedFrame').evaluate(el=>getComputedStyle(el).colorScheme))
 assert.equal(await d.locator('html').getAttribute('data-theme'),await p.locator('html').getAttribute('data-theme'))
 }
 for(const a of new Set([d,p]))assert.ok(await a.evaluate(()=>document.body.scrollWidth<=innerWidth+1),key+' overflow')
 await p.click('#focusToggle');await p.click('#focusToggle')
 return d
}
async function save(d,selector){
 const [download]=await Promise.all([p.waitForEvent('download'),d.click(selector)])
 assert.equal(await download.failure(),null)
 console.log(download.suggestedFilename())
}
for(const key of ['Verbal','Numerik','Logic','Digit']){
 const d=await open(key)
 if(key==='Digit'){
 await d.click('#start')
 const colors=()=>d.evaluate(()=>['.tile','.answer','.key'].map(selector=>getComputedStyle(document.querySelector(selector)).backgroundColor))
 const transparent=async()=>assert.deepEqual(await d.locator('.playfield').evaluate(el=>{
   const style=getComputedStyle(el)
   return [style.backgroundColor,style.boxShadow,style.borderWidth]
 }),['rgba(0, 0, 0, 0)','none','0px'])
 await transparent()
 const before=await colors()
 await p.click('#theme')
 await d.waitForFunction(old=>['.tile','.answer','.key'].every((sel,i)=>getComputedStyle(document.querySelector(sel)).backgroundColor!==old[i]),before)
 await transparent()
 await p.click('#theme')
 await d.waitForFunction(old=>['.tile','.answer','.key'].every((sel,i)=>getComputedStyle(document.querySelector(sel)).backgroundColor===old[i]),before)
 await d.evaluate(()=>{answer(2);finish()})
 await d.fill('#participant','Peserta')
 await save(d,'#downloadCertificate')
 continue
 }
 const logic=key==='Logic'
 assert.equal(await p.locator('.view-title:visible .app-icon svg').count(),1)
 if(logic)await d.click('[data-level=lanjutan]')
 else await d.selectOption('#level','3')
 const start=logic?'#startQuiz':'#start'
 if(logic)await d.selectOption('#typeGrid',{index:1})
 else await d.selectOption('#scope',{index:1})
 for(const exam of [false,true]){
 await d.locator('input[type=radio]').nth(Number(exam)).check({force:true})
 await d.click(start)
 assert.equal(await p.locator('html.focused').count(),Number(exam))
 if(exam){await p.click('#focusToggle');await p.click('#theme');await p.click('#focusToggle')}
 if(exam){await p.click('#focusToggle');await p.click('#focusToggle')}
 for(let i=0;i<5;i++){
 await d.locator('.option').first().click()
 if(logic)await d.click('#continue')
 else{
 await d.click('#next')
 if(!exam)await d.click('#next')
 }
 }
 await d.waitForSelector('#results')
 assert.equal(await d.locator('.award:visible').count(),Number(exam&&key!=='Numerik'))
 if(exam&&key!=='Numerik'){
 await d.fill('.award input','Peserta')
 assert.equal(await d.locator('.award canvas').evaluate(c=>c.clientWidth<=c.parentElement.clientWidth),true)
 await save(d,'.award [data-icon=save]')
 }
 if(!exam)await d.click(logic?'#again':'#back')
 }
}
assert.deepEqual(errors,[])
}finally{await b.close();server.close()}

