const codeLabels={site:['الموقع الشخصي','Website'],card:['حفظ جهة الاتصال','Save contact'],wa:['واتساب','WhatsApp'],li:['لينكدإن','LinkedIn'],pdf:['السيرة الذاتية PDF','CV PDF']}
function codeTargets(base,lang,pdf,contact,wa,li){
 const out={}
 if(/^https:\/\//.test(base)){
   out.site=base+(lang==='en'?'en.html':'')
   if(contact)out.card=base+'contact-'+lang+'.vcf'
   if(pdf)out.pdf=base+'cv-'+lang+'.pdf'
 }
 if(contact&&/^https:\/\/wa\.me\/\d{7,15}$/.test(wa))out.wa=wa
 if(contact&&/^https:\/\/(?:[\w-]+\.)?linkedin\.com\/\S+$/i.test(li))out.li=new URL(li).href
 return out
}
function makeCode(url){
 const q=qrcode(0,'M')
 q.addData(url);q.make()
 return q
}
const csrf=document.querySelector('meta[name=csrf]')?.content
const frozenHome=document.querySelector('meta[name=static-home]')
function changeTheme(){
 document.body.classList.toggle('night')
 localStorage.theme=document.body.classList.contains('night')?'dark':'light'
}
function metric(event){
 if(frozenHome)return
 fetch('/hit',{method:'POST',headers:{'X-CSRFToken':csrf,event},keepalive:true})
}
async function copyField(button){
 let text=button.parentElement.querySelector('bdi').textContent
 try{await navigator.clipboard.writeText(text);button.textContent='✓';setTimeout(()=>{button.innerHTML='<i data-lucide="copy"></i>';lucide.createIcons()},1500)}
 catch{prompt('Copy',text)}
}
function enhance(){
 const root=document.querySelector('main.public')
 if(root){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   const nodes=[]
   while(walker.nextNode()){
     const node=walker.currentNode
     if(!node.parentElement.closest('select,textarea,.techToken')&&/[+#]/.test(node.data))nodes.push(node)
   }
   for(const node of nodes){
     const parts=node.data.split(/([A-Za-z][A-Za-z0-9.]*(?:\+{1,2}|#))/g)
     if(parts.length>1)node.replaceWith(...parts.map((text,i)=>{
       if(i%2===0)return text
       const token=document.createElement('bdi')
       token.dir='ltr';token.className='techToken';token.textContent=text
       return token
     }))
   }
 }
 window.lucide?.createIcons()
 let qr=document.querySelector('#qr')
 if(qr){
   const lang=document.documentElement.lang
   const targets=codeTargets(qr.dataset.base,lang,qr.dataset.pdf==='yes',true,
     document.querySelector('#contact .channel.wa a')?.href,document.querySelector('#contact .channel.in a')?.href)
   const key=qr.dataset.kind
   if(Object.hasOwn(targets,key)&&targets[key]){
     const q=makeCode(targets[key])
     qr.innerHTML=q.createImgTag(4,16)
     qr.querySelector('img').alt='QR · '+targets[key]
     const label=document.createElement('div')
     label.textContent=codeLabels[key][lang==='en'?1:0]
     qr.append(label)
   }else qr.remove()
 }
 let toggle=document.querySelector('#language')
 if(toggle&&!frozenHome){
 let url=new URL(location.href)
 url.searchParams.set('lang',document.documentElement.lang==='ar'?'en':'ar')
 toggle.href=url.href
 }
}
if(document.querySelector('main.public')){
 if(window.top===window)metric('visit')
 if(localStorage.theme==='dark')document.body.classList.add('night')
 let main=document.querySelector('main.public'),color=main.style.getPropertyValue('--accent').trim()
 let lum=color.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 main.style.setProperty('--ink-on-accent',lum>.179?'black':'white')
 enhance()
 document.addEventListener('htmx:afterSettle',enhance)
 document.addEventListener('htmx:pushedIntoHistory',enhance)
 if(frozenHome&&location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 if(!frozenHome&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js')
}
function narrowEntries(field){
 const section=field.closest('section')
 const terms=field.value.trim().toLowerCase().split(/\s+/)
 let count=0
 for(const item of section.querySelectorAll('.grid>article')){
   const text=item.textContent.toLowerCase()
   item.hidden=!terms.every(term=>text.includes(term))
   if(!item.hidden)count++
 }
 section.querySelector('.total').textContent=count
}

document.addEventListener('click',event=>{
 const button=event.target.closest('button.expand,#showPassword')
 if(!button)return
 if(button.id==='showPassword'){
  const field=button.previousElementSibling
  const visible=field.type==='password'
  field.type=visible?'text':'password'
  button.textContent=visible?'إخفاء':'إظهار'
  button.setAttribute('aria-pressed',String(visible))
 }else{
  const open=button.closest('section').classList.toggle('open')
  button.setAttribute('aria-expanded',String(open))
  button.firstElementChild.hidden=open
  button.lastElementChild.hidden=!open
 }
})
