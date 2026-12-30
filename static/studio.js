(()=>{
 const find=s=>document.querySelector(s)
 const toggle=find('.navToggle')
 if(toggle)toggle.onclick=()=>{
   const active=toggle.closest('header').classList.toggle('navOpen')
   toggle.setAttribute('aria-expanded',String(active))
 }
 const menu=find('.public header nav')
 if(menu)menu.addEventListener('click',()=>{if(toggle?.getAttribute('aria-expanded')==='true')toggle.click()})
 const filters=find('#filters')
 if(filters){
  const fold=find('#foldFilters'),pane=find('#filterPane')
  for(const label of filters.querySelectorAll('.fastField')){
   const input=label.querySelector('input')
   input.setAttribute('form','filters')
   input.title=label.querySelector('small').textContent
   find('#quickFields').append(label)
  }
  fold.onclick=()=>{
   pane.hidden=!pane.hidden
   fold.setAttribute('aria-expanded',String(!pane.hidden))
  }
  filters.addEventListener('submit',()=>find('#count').scrollIntoView({block:'center'}))
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape')find('#modal.docked[open]')?.close()
  })
 }
 window.lucide?.createIcons()
})()

;(()=>{
 const root=document.querySelector('.public[data-layout="v7"]')
 if(!root)return
 const ar=document.documentElement.lang==='ar',form=root.querySelector('.explorer')
 const progress=document.createElement('div'),top=document.createElement('button')
 progress.className='readProgress';top.className='backTop';top.textContent='↑'
 top.setAttribute('aria-label',ar?'أعلى الصفحة':'Back to top')
 top.onclick=()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});root.querySelector('header button:not(.navToggle)').focus({preventScroll:true})}
 root.append(progress,top)
 const nav=[...root.querySelectorAll('nav a')]
 function position(){
   top.hidden=scrollY<570
   progress.style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%'
   const active=nav.filter(a=>{
     const section=document.getElementById(a.hash.slice(1))
     return section&&!section.hidden&&section.getBoundingClientRect().top<=145
   }).at(-1)
   nav.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 let frame=0
 window.addEventListener('scroll',()=>{
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;position()})
 },{passive:true})
 window.addEventListener('resize',position)
 position()
 if(!form)return
 const refine=root.querySelector('#refine'),chips=document.createElement('div')
 chips.className='chips';form.after(chips)
 refine.onclick=()=>refine.setAttribute('aria-expanded',String(!form.classList.toggle('folded')))
 refine.click()
 function highlight(){
   const terms=form.elements.q.value.trim().slice(0,160).split(/\s+/).filter(Boolean).slice(0,12)
   const pattern=terms.length?new RegExp('('+terms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig'):null
   for(const node of root.querySelectorAll('#results mark')){
     const parent=node.parentNode
     node.replaceWith(node.textContent);parent.normalize()
   }
   if(!pattern)return
   for(const el of root.querySelectorAll('#results article:not([hidden]) :is(b,.entryMeta bdi,li,.synopsis),#bio p')){
     const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[]
     while(walker.nextNode())nodes.push(walker.currentNode)
     for(const node of nodes){
       const bits=node.data.split(pattern)
       if(bits.length>1)node.replaceWith(...bits.map((text,i)=>i%2?Object.assign(document.createElement('mark'),{textContent:text}):text))
     }
   }
 }
 function refresh(){
   chips.replaceChildren()
   for(const key of ['q','scope','org','year']){
     const field=form.elements[key]
     if(!field.value)continue
     const button=document.createElement('button')
     button.textContent=(field.selectedOptions?.[0]?.textContent||field.value)+' ×'
     button.onclick=()=>{field.value='';form.requestSubmit();field.focus()}
     chips.append(button)
   }
   highlight();position()
 }
 let timer
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(refresh,100)}
 form.addEventListener('input',schedule)
 form.addEventListener('submit',schedule)
 document.addEventListener('htmx:afterSettle',refresh)
 root.addEventListener('input',e=>{
   if(e.target.matches('.quickFilter'))e.target.closest('section').classList.toggle('filtered',!!e.target.value||!!chips.childElementCount)
 })
 refresh()
})()

;(()=>{
 const bar=document.querySelector('.viewModes')
 if(!bar)return
 bar.hidden=false
 const modes=['brief','recruiter','full']
 let mode=Math.max(0,modes.indexOf(new URL(location.href).searchParams.get('view')))
 function render(){
   const full=mode===2
   const searching=[...document.querySelectorAll('.explorer input:not([type=hidden]),.explorer select,.quickFilter')].some(x=>x.value)
   for(const a of document.querySelectorAll('#language,#viewLink')){
     const url=new URL(a.id==='language'?a.href:location.href)
     url.searchParams.set('view',modes[mode])
     a.href=url.href
   }
   document.querySelectorAll('#results section').forEach(s=>{
     const omit=mode===1&&!searching&&s.matches('.courses,.online,.events,.workshops,.custom')
     s.classList.toggle('briefHidden',omit)
     for(const a of document.querySelectorAll('a[href="#'+CSS.escape(s.id)+'"]'))a.classList.toggle('briefHidden',omit)

     const btn=s.querySelector('.expand')
     if(btn&&!s.classList.contains('filtered')&&s.classList.contains('open')!==full)btn.click()
     for(const detail of s.querySelectorAll('details.jobDetails'))detail.open=full
   })
   ;[...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
 }
 ;[...bar.children].forEach((b,i)=>b.onclick=()=>{mode=i;render();if(location.protocol.startsWith("http"))history.replaceState(null,"",document.querySelector("#viewLink").href)})
 render()
 document.addEventListener('htmx:afterSettle',render)
 document.addEventListener('input',e=>{if(e.target.closest('.explorer,.quickFilter'))queueMicrotask(render)})
 function showEntry(){
   const item=document.getElementById(location.hash.slice(1))
   if(!item?.matches('article[id^=item]'))return
   const section=item.closest('section')
   section?.classList.remove('briefHidden')
   if(item.hasAttribute('data-fold')&&!section?.classList.contains('open'))section?.querySelector('.expand')?.click()
   const detail=item.querySelector('.jobDetails')
   if(detail)detail.open=true
   requestAnimationFrame(()=>item.scrollIntoView({block:'center'}))
 }
 window.addEventListener('hashchange',showEntry)
 showEntry()
})()

// Only compute durations from complete, unambiguous dates.
;(()=>{
 const ar=document.documentElement.lang==='ar'
 const months='january february march april may june july august september october november december'.split(' ')
 function parse(value){
   if(/^\d{4}-\d{2}-\d{2}$/.test(value.trim())){
     const iso=new Date(value.trim())
     if(!isNaN(iso)&&iso.toISOString().startsWith(value.trim()))return iso.getTime()
     return
   }
   const m=value.trim().toLowerCase().match(/^(\d{1,2})\s+([a-z]+)\s+((?:19|20)\d\d)$/)
   if(!m||!months.includes(m[2]))return
   const d=new Date(Date.UTC(+m[3],months.indexOf(m[2]),+m[1]))
   if(d.getUTCDate()===+m[1])return d.getTime()
 }
 const describe=days=>{
   const m=Math.floor(days/30.4375)
   return (ar?'تقريباً ':'About ')+(m>=12?Math.floor(m/12)+(ar?' سنة':' yr')+' ':'')+(m%12?m%12+(ar?' شهر':' mo'):m?'':Math.round(days)+(ar?' يوم':' days'))
 }
 function sync(){
   for(const section of document.querySelectorAll('#results .work')){
     const periods=[]
     section.querySelectorAll('.periodNote').forEach(x=>x.remove())
     for(const row of section.querySelectorAll('[data-period]')){
       if(row.hidden)continue
       const [a,b]=row.dataset.period.split(/\s*[–—]\s*|\s+-\s+/)
       const start=parse(a),end=b&&!/^(current|present)$/i.test(b)?parse(b):b||row.querySelector('.currentJob')?Date.now():null
       if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end>Date.now())continue
       periods.push([start,end+86400000])
       const note=document.createElement('small')
       note.className='periodNote';note.textContent=describe((end-start)/86400000+1)
       row.querySelector('.entryMeta')?.after(note)
     }
     if(periods.length>1){
       let last=0,total=0
       for(const [a,b] of periods.sort((a,b)=>a[0]-b[0])){total+=Math.max(0,b-Math.max(last,a));last=Math.max(last,b)}
       const note=document.createElement('p')
       note.className='periodNote';note.textContent=(ar?'الفترات المكتملة دون تكرار التداخل · ':'Dated roles, excluding overlaps · ')+describe(total/86400000)
       section.querySelector('h2').after(note)
     }
   }
 }
 sync()
 document.addEventListener('htmx:afterSettle',sync)
 document.querySelector('.explorer')?.addEventListener('input',()=>queueMicrotask(sync))
 document.querySelector('.explorer')?.addEventListener('submit',()=>queueMicrotask(sync))
})()

;(()=>{
 const a=document.querySelector('#viewLink')
 if(!a)return
 const label=a.textContent,ar=document.documentElement.lang==='ar'
 let reset
 a.onclick=async e=>{
  e.preventDefault()
  const url=new URL(location.href)
  url.searchParams.set('view',new URL(a.href).searchParams.get('view'))
  if(url.protocol==='file:'){
   const canonical=document.querySelector('link[rel=canonical]')?.href
   if(canonical?.startsWith('https:')){const dest=new URL(canonical);dest.search=url.search;a.href=dest.href}
   else return
  }else a.href=url.href
  try{
   await navigator.clipboard.writeText(a.href)
   a.textContent=ar?'تم نسخ الرابط ✓':'Link copied ✓'
   clearTimeout(reset);reset=setTimeout(()=>a.textContent=label,2300)
  }catch{window.prompt(label,a.href)}
 }
})()

document.addEventListener('click',async event=>{
 const btn=event.target.closest('button.entryCopy')
 if(!btn)return
 const lang=document.documentElement.lang
 const home=document.querySelector('meta[name=static-home]')?.content
 const base=document.querySelector('main.public')?.dataset.siteBase
 const link=new URL(home||(base?base+(lang==='en'?'en.html':''):'/?lang='+lang),location.href)
 if(link.protocol==='file:')return alert(lang==='ar'?'افتح النسخة المنشورة للمشاركة':'Open the published site to share.')
 link.hash=btn.dataset.copyId
 const label=btn.textContent
 try{
   await navigator.clipboard.writeText(link.href)
   btn.textContent=lang==='ar'?'تم النسخ ✓':'Copied ✓'
   setTimeout(()=>btn.textContent=label,1800)
 }catch{prompt(label,link.href)}
})
