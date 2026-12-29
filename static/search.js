(()=>{
 const form=document.querySelector('.explorer')
 if(!form)return
 const fields=form.elements,params=new URLSearchParams(location.search)
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[ً-ْـ]/g,'')
 const output=document.createElement('output')
 output.setAttribute('role','status')
 form.after(output)
 const names=['q','year','scope','org']
 for(const name of names)if(params.has(name))fields[name].value=params.get(name)
 const language=document.querySelector('#language')
 function filter(){
  const {q,year,scope,org}=Object.fromEntries(new FormData(form))
  const terms=norm(q.slice(0,160)).trim().split(/\s+/).filter(Boolean).slice(0,12).map(t=>t.replace(/^(?:وال|بال|كال|لل|ال)(?=[ء-ي]{3,})/,''))
  const active=!!(q||year||scope||org)
  let total=0
  for(const section of document.querySelectorAll('#results>section')){
   const items=section.querySelectorAll('article[data-search]')
   if(!items.length){
    section.hidden=!!(year||scope||org)||!terms.every(t=>norm(section.dataset.search??section.textContent).includes(t))
    if(!section.hidden)total++
    continue
   }
   const quick=section.querySelector('.quickFilter')
   const local=norm(quick?.value||'').trim().split(/\s+/)
   let count=0
   for(const item of items){
    const d=item.dataset,text=norm(d.search)
    const show=(!scope||section.id==='g'+scope)&&(!org||d.org===org)&&(!year||d.years.split(' ').includes(year))&&terms.every(t=>text.includes(t))

    item.hidden=!show||!local.every(t=>text.includes(t))
    if(!item.hidden){count++;total++}
   }
   section.hidden=!!(scope&&section.id!=='g'+scope)||(!count&&!quick?.value)
   section.classList.toggle('filtered',active||!!quick?.value)
   section.querySelector('.total').textContent=count
  }
  output.textContent=active?(document.documentElement.lang==='ar'?'عدد النتائج · ':'Results · ')+total:''
  const url=new URL(language.href)
  for(const key of names)if(fields[key].value)url.searchParams.set(key,fields[key].value);else url.searchParams.delete(key)
  language.href=url.href
  if(location.protocol.startsWith('http')){
    const here=new URL(location.href)
    for(const n of names)if(fields[n].value)here.searchParams.set(n,fields[n].value);else here.searchParams.delete(n)
    history.replaceState(null,'',here)
  }
 }
 form.onsubmit=e=>{e.preventDefault();filter()}
 form.oninput=filter
 document.querySelectorAll('.quickFilter').forEach(el=>el.oninput=filter)
 filter()
})()
