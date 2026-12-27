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
 window.addEventListener('scroll',position,{passive:true})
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
