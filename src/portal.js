(()=>{
const $=id=>document.getElementById(id), root=document.documentElement, frame=$('embeddedFrame')
const paths={
 suara:'M3 10V14M7 6V18M12 3V21M17 7V17M21 10V14',
 memori:'M12 5C9 0 4 3 5 7C1 8 1 15 5 16C4 21 10 23 12 19C14 23 20 21 19 16C23 15 23 8 19 7C20 3 15 0 12 5V19M5 7Q9 7 8 11M19 7Q15 7 16 11M5 16L8 14M19 16L16 14',
 gambar:'M3 4H21V20H3ZM3 17L9 11L14 16L17 13L21 17M16 8A1 1 0 1 1 14 8A1 1 0 1 1 16 8',
 verbal:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 numerik:'M4 8H20M4 16H20M10 3L7 21M17 3L14 21',
 digit:'M14 2L4 14H11L10 22L20 9H13Z',
 logic:'M9 3H15V9H9ZM3 16H9V22H3ZM15 16H21V22H15ZM12 9V12H6V16M12 12H18V16',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 14 11L12 13V14M12 17V17.2',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
 moon:'M21 14A10 10 0 0 1 10 3A9 9 0 1 0 21 14Z',
 back:'M20 12H4M11 5L4 12L11 19',next:'M4 12H20M13 5L20 12L13 19',
 start:'M6 3V21L21 12Z',quit:'M5 5H19V19H5Z',close:'M5 5L19 19M19 5L5 19',
 print:'M6 8V3H18V8M6 17H3V8H21V17H18M6 14H18V22H6Z',
 save:'M12 2V16M6 10L12 16L18 10M3 17V21H21V17',
 hide:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 show:'M3 3H21V21H3ZM3 9H21M9 9V21',chart:'M4 20V12M12 20V4M20 20V8',
 again:'M4 10A9 9 0 1 1 5 17M4 3V10H11',check:'M3 12L9 18L21 5'
}
const svg=k=>'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const iconCSS=Object.keys(paths).map(k=>'button[data-icon="'+k+'"]{--glyph:url("data:image/svg+xml,'+encodeURIComponent(svg(k))+'")}').join('')+
'button[data-icon]::before{content:"";display:inline-block;width:1.1em;height:1.1em;vertical-align:-.19em;margin-right:.45em;background:currentColor;mask:var(--glyph) center/contain no-repeat}button:focus-visible{outline:3px solid #ef9e21;outline-offset:3px}'
function decorate(d){
 const style=d.createElement('style');style.textContent=iconCSS;d.head.append(style)
 const icons={help:'help',embedBack:'back',backHome:'back',logicHome:'back',startQuiz:'start',start:'start',restart:'again',again:'again',resultHome:'back',back:'back',quit:'quit',next:'next',continue:'next',toggleChart:'chart',downloadCertificate:'save',printCertificate:'print',bars:'chart',lines:'chart'}
 function update(){for(const b of d.querySelectorAll('button:not([data-icon])')){
 if(b.matches('.option,.app-card,.key'))continue
 b.dataset.icon=icons[b.id]||(b.closest('dialog')?'close':b.classList.contains('level')?'chart':'check')
 }}
 update();new MutationObserver(update).observe(d.body,{childList:true,subtree:true})
}
const cards={}
for(const [i,k] of ['verbal','numerik','digit','logic','gambar','memori','suara'].entries()){
 const b=document.querySelectorAll('.app-card')[i];cards[k]=b
 b.querySelector('.app-icon').innerHTML=svg(k)
}
let resize
function focus(on){
 root.classList.toggle('focused',on)
 $('focusToggle').textContent=on?'Tampilkan panel':'Sembunyikan panel'
 $('focusToggle').dataset.icon=on?'show':'hide'
 $('focusToggle').setAttribute('aria-pressed',String(on))
 frame.contentDocument?.documentElement?.classList.toggle('focused',on)
 window.scrollTo(0,0)
}
$('focusToggle').onclick=()=>focus(!root.classList.contains('focused'))
function sync(){
 const d=frame.contentDocument
 if(!d)return
 d.documentElement.dataset.theme=root.dataset.theme
 frame.contentWindow.refreshTheme?.()
}
function theme(t){
 root.dataset.theme=t
 $('theme').textContent=t==='dark'?'Mode terang':'Mode gelap'
 $('theme').dataset.icon=t==='dark'?'sun':'moon'
 sync()
 try{localStorage.setItem('rk-theme',t)}catch{}
}
let initial='dark'
try{initial=localStorage.getItem('rk-theme')||localStorage.getItem('digit-terakhir-theme')||initial}catch{}
theme(initial)
$('theme').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark')
$('brandHome').addEventListener('click',e=>{e.preventDefault();showHome();portal.leave()})
frame.addEventListener('load',()=>{
 resize?.disconnect()
 const d=frame.contentDocument
 if(!d?.querySelector('main'))return
 decorate(d);sync()
 const st=d.createElement('style')
 st.textContent='@media screen{html,body{background:transparent!important;min-height:0!important;margin:0;overflow:hidden}main{padding:0!important;display:flow-root} .panel{box-shadow:none} .focused #types,.focused .footer,.focused .hint,.focused footer,.focused.busy .control .field,.focused.busy #start,.focused.busy #status{display:none} .focused.busy .control{padding:8px;justify-content:center} .focused.busy .timebox{margin:0} .quizactions{flex-wrap:wrap} .quiztop{flex-wrap:wrap} button{overflow-wrap:anywhere} }'
 if(d.querySelector('#scope'))st.textContent+=document.querySelector('#award-style').textContent;
 d.head.append(st)
 resize=new ResizeObserver(()=>{frame.style.height=Math.ceil(d.body.getBoundingClientRect().height+2)+'px'})
 resize.observe(d.body)
})
function logo(c,x,y,size){c.drawImage(document.querySelector('#brandHome img'),x,y,size,size)}
function certificate(d,title,score,total,value='',unit='jawaban benar'){
 d.querySelector('.award')?.remove()
 const el=d.createElement('section')
 el.className='award'
 el.innerHTML='<h2>Sertifikat hasil ujian</h2><label>Nama peserta <input maxlength="48" placeholder="Tulis nama lengkap" required></label><canvas width="1600" height="1100" role="img" aria-label="Sertifikat hasil ujian"></canvas><div><button data-icon="save">Unduh PNG</button> <button data-icon="print">Cetak</button></div>'
 d.getElementById('stats')?.after(el)
 if(!el.isConnected)d.querySelector('.result-hero').after(el)
 const input=el.querySelector('input'),canvas=el.querySelector('canvas'),c=canvas.getContext('2d')
 const date=new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})
 const level=d.querySelector('#level')?.selectedOptions[0].textContent.split(' · ')[0]||d.querySelector('.level.selected strong').textContent
 input.value=value
 function draw(){
 const text=(t,y,font,color='#162044')=>{c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(t,800,y,1370)}
 c.fillStyle='#fafaff';c.fillRect(0,0,1600,1100)
 for(const [inset,color,width] of [[24,'#4236b8',14],[52,'#d1a751',3]]){
 c.strokeStyle=color;c.lineWidth=width;c.strokeRect(inset,inset,1600-inset*2,1100-inset*2)}
 logo(c,744,98,112);text('RUANG KOGNITIF',265,'bold 32px Arial','#4236b8')
 text('Sertifikat Hasil Ujian',400,'bold 88px Georgia')
 text('Diberikan kepada',488,'36px Arial')
 text(input.value.trim()||'Nama peserta',606,'italic bold 80px Georgia','#4236b8')
 text(title+'   •   '+level,723,'bold 42px Arial')
 text(score.toLocaleString('id-ID',{maximumFractionDigits:2})+' dari '+total+' '+unit+'   •   '+Math.round(score/total*100)+'% akurasi',824,'bold 44px Arial','#08665d')
 text(date,964,'34px Georgia')
 }
 input.oninput=draw;draw()
 const [save,print]=el.querySelectorAll('button')
 input.addEventListener("input",()=>input.setCustomValidity(""));
 function valid(){input.setCustomValidity(input.value.trim()?'':'Isi nama peserta terlebih dahulu.');return input.reportValidity()}
 save.onclick=()=>{if(valid()){const a=d.createElement('a');a.download='Sertifikat-'+title+'.png';a.href=canvas.toDataURL();a.click()}}
 print.onclick=()=>{if(valid())d.defaultView.print()}
 el.scrollIntoView({block:'start'})
}
window.portal={logo,certificate,
 enter(k){
 focus(false)
 const title=$(k==='logic'?'logicView':'embeddedView').querySelector('.view-title')
 const card=cards[k]
 title.querySelector('h1').textContent=card.querySelector('h3').textContent
 title.querySelector('p').textContent=k==='digit'?'Jumlahkan dua angka, lalu tekan digit terakhir hasilnya.':card.querySelector('p').textContent
 title.querySelector('.app-icon')?.remove()
 const icon=card.querySelector('.app-icon').cloneNode(true)
 icon.style.setProperty('--accent',getComputedStyle(card).getPropertyValue('--accent'))
 title.querySelector('h1').prepend(icon)
 $('focusRow').hidden=false
 },
 leave(){focus(false);$('focusRow').hidden=true},
 start(exam){frame.contentDocument.documentElement.classList.add('busy');if(exam)focus(true);window.scrollTo(0,0)},
 end(){frame.contentDocument.documentElement.classList.remove('busy');focus(false)}
}
decorate(document)
})()
