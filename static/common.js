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
 decorateContacts(document.documentElement.lang==='en')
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

// Only unambiguous international prefixes are labelled automatically.
function contactRegion(number){
 const codes={"1":"","7":"","20":"EG","27":"ZA","30":"GR","31":"NL","32":"BE","33":"FR","34":"ES","36":"HU","39":"","40":"RO","41":"CH","43":"AT","44":"","45":"DK","46":"SE","47":"","48":"PL","49":"DE","51":"PE","52":"MX","53":"CU","54":"AR","55":"BR","56":"CL","57":"CO","58":"VE","60":"MY","61":"","62":"ID","63":"PH","64":"NZ","65":"SG","66":"TH","81":"JP","82":"KR","84":"VN","86":"CN","90":"TR","91":"IN","92":"PK","93":"AF","94":"LK","95":"MM","98":"IR","211":"SS","212":"","213":"DZ","216":"TN","218":"LY","220":"GM","221":"SN","222":"MR","223":"ML","224":"GN","225":"CI","226":"BF","227":"NE","228":"TG","229":"BJ","230":"MU","231":"LR","232":"SL","233":"GH","234":"NG","235":"TD","236":"CF","237":"CM","238":"CV","239":"ST","240":"GQ","241":"GA","242":"CG","243":"CD","244":"AO","245":"GW","246":"IO","247":"AC","248":"SC","249":"SD","250":"RW","251":"ET","252":"SO","253":"DJ","254":"KE","255":"TZ","256":"UG","257":"BI","258":"MZ","260":"ZM","261":"MG","262":"","263":"ZW","264":"NA","265":"MW","266":"LS","267":"BW","268":"SZ","269":"KM","290":"","291":"ER","297":"AW","298":"FO","299":"GL","350":"GI","351":"PT","352":"LU","353":"IE","354":"IS","355":"AL","356":"MT","357":"CY","358":"","359":"BG","370":"LT","371":"LV","372":"EE","373":"MD","374":"AM","375":"BY","376":"AD","377":"MC","378":"SM","380":"UA","381":"RS","382":"ME","383":"XK","385":"HR","386":"SI","387":"BA","389":"MK","420":"CZ","421":"SK","423":"LI","500":"FK","501":"BZ","502":"GT","503":"SV","504":"HN","505":"NI","506":"CR","507":"PA","508":"PM","509":"HT","590":"","591":"BO","592":"GY","593":"EC","594":"GF","595":"PY","596":"MQ","597":"SR","598":"UY","599":"","670":"TL","672":"NF","673":"BN","674":"NR","675":"PG","676":"TO","677":"SB","678":"VU","679":"FJ","680":"PW","681":"WF","682":"CK","683":"NU","685":"WS","686":"KI","687":"NC","688":"TV","689":"PF","690":"TK","691":"FM","692":"MH","850":"KP","852":"HK","853":"MO","855":"KH","856":"LA","880":"BD","886":"TW","960":"MV","961":"LB","962":"JO","963":"SY","964":"IQ","965":"KW","966":"SA","967":"YE","968":"OM","970":"PS","971":"AE","972":"IL","973":"BH","974":"QA","975":"BT","976":"MN","977":"NP","992":"TJ","993":"TM","994":"AZ","995":"GE","996":"KG","998":"UZ"}
 const digits=number.replace(/\D/g,'')
 if(!number.startsWith('+'))return ''
 return codes[digits.slice(0,3)]||codes[digits.slice(0,2)]||codes[digits[0]]||''
}
function decorateContacts(english){
 const text=(ar,en)=>english?en:ar
 const titles={phone:text('الاتصال الهاتفي','Phone'),wa:text('واتساب','WhatsApp'),mail:text('البريد الإلكتروني','Email'),globe:text('المواقع الإلكترونية','Websites'),link:text('الروابط','Links'),in:text('لينكدإن','LinkedIn')}
 const actions={phone:text('اتصل','Call'),wa:text('افتح محادثة واتساب','Chat on WhatsApp'),mail:text('أرسل بريداً','Send email')}
 for(const group of document.querySelectorAll('#contact .contactGroup:not([data-ready])')){
  const rows=[...group.querySelectorAll('.channel')]
  const kind=Object.keys(titles).find(k=>rows[0]?.classList.contains(k))
  if(!kind)continue
  const phone=kind==='phone'||kind==='wa'
  group.dataset.ready=kind
  const heading=document.createElement('h3')
  heading.append(rows[0].querySelector('a span'),titles[kind])
  group.prepend(heading)
  rows.forEach((row,i)=>{
   const a=row.querySelector('a'),value=a.querySelector('bdi'),label=a.querySelector('b'),copy=row.querySelector('button')
   a.querySelector('span')?.remove()
   const num=value.textContent.trim(),digits=num.replace(/\D/g,'')
   if(phone){
    const code=contactRegion(num)
    if(/^966\d{9}$/.test(digits))value.textContent=digits.replace(/^966(\d{2})(\d{3})(\d{4})$/,'+966 $1 $2 $3')
    if(/^967\d{9}$/.test(digits))value.textContent=digits.replace(/^967(\d{3})(\d{3})(\d{3})$/,'+967 $1 $2 $3')
    if(code){
     const full=new Intl.DisplayNames([english?'en':'ar'],{type:'region'}).of(code)
     const name=code==='SA'&&!english?'السعودية':full
     const custom=label.textContent.split(' · ').filter(t=>![full,name,'هاتف','الهاتف','هاتف إضافي','اتصال هاتفي','واتساب','Phone','Call','WhatsApp',titles[kind]].includes(t))
     label.textContent=[name,...custom].join(' · ')
     const flag=document.createElement('i')
     flag.setAttribute('aria-hidden','true')
     flag.textContent=Array.from(code,c=>String.fromCodePoint(127397+c.charCodeAt(0))).join('')
     label.prepend(flag)
    }
    if(i===0){
     const badge=document.createElement('em')
     badge.textContent=text('أساسي','Primary')
     label.append(badge)
    }
   }
   const action=actions[kind]||text('فتح','Open')
   a.title=action+' · '+value.textContent
   a.setAttribute('aria-label',action+' · '+label.innerText+' · '+value.textContent)
   copy.title=text('نسخ','Copy')+' · '+value.textContent
   copy.setAttribute('aria-label',copy.title)
  })
 }
}
