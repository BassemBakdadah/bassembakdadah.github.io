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
