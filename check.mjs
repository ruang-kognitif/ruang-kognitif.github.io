import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
try {
const p=await browser.newPage({viewport:{width:390,height:844}})
p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e.message))
for(const key of ['Verbal','Numerik','Digit','Logic']){
await p.goto(process.argv[2] || pathToFileURL('docs/index.html').href)
await p.click('#help')
await p.click('dialog button')
await p.click('#open'+key)
if(key==='Logic'){await p.click('#startQuiz');await p.keyboard.press('a');console.log('Jawaban terkunci',await p.locator('.option:disabled').count())}
else console.log(key,(await p.frames()[1].locator('body').innerText()).slice(0,45))
}
} finally {await browser.close()}

