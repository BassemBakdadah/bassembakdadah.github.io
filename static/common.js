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
 if(qr){let q=qrcode(0,'M');q.addData(frozenHome?new URL(frozenHome.content,location.href).href:location.origin+'/?lang='+document.documentElement.lang);q.make();qr.innerHTML=q.createImgTag(4,16)}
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
