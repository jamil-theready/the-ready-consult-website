(()=>{
 const phone=matchMedia('(max-width:700px)')
 const home=document.body.classList.contains('page-index')
 const collapsed=matchMedia('(max-width:980px)')
 const menu=document.querySelector('#menu')
 const nav=document.querySelector('#navigation')
 const table=document.querySelector('.trc-compare table')
 const cards=document.createElement('div')
 cards.className='plan-stack'
 if(table){
  const plans=[
   ['Get found locally with a website, monthly SEO and lead alerts.','Month-to-month.','What’s included'],
   ['Everything in Essential, plus bookings, payments and automatic follow-ups.','Month-to-month.','What Pro adds'],
   ['Everything in Pro, plus managed Facebook and Instagram ads.','Add at least $2,000/month for ads. Minimum total of $4,199/month for three months ($12,597).','What Growth adds']
  ]
  plans.forEach(([copy,terms,label],i)=>{
   const cell=table.tHead.rows[0].cells[i+1]
   const title=cell.firstChild.textContent.trim(),price=cell.querySelector('strong').textContent
   const card=document.createElement('article')
   card.innerHTML='<h3>'+title+'<span>'+price+'<small>/mo</small></span></h3><p>'+copy+'</p><p class="commitment">'+terms+'</p><h4>'+label+'</h4><ul></ul>'
   if(i===0)card.insertAdjacentHTML('afterbegin','<span class="start-plan">Start here</span>')
   if(home){
    card.querySelector('h4').remove()
    card.querySelector('ul').remove()
   }else for(const row of table.tBodies[i+1].rows){
    const feature=row.querySelector('th[scope=row]')
    if(feature){const li=document.createElement('li');li.textContent=feature.textContent;card.querySelector('ul').append(li)}
   }
   cards.append(card)
  })
  if(home)cards.insertAdjacentHTML('beforeend','<a class="book" href="pricing.html#pricing">Compare all features</a>')
 }
 function close(){if(nav.classList.contains('show'))menu.click()}
 document.addEventListener('click',e=>{if(collapsed.matches&&!menu.contains(e.target))close()})
 document.addEventListener('focusin',e=>{if(collapsed.matches&&!e.target.closest('.mast'))close()})
 const films=[...document.querySelectorAll('#work video,.project video,.phase video.walk')]
 for(const film of films){
  const expand=document.createElement('button')
  expand.type='button';expand.className='expand-film'
  expand.setAttribute('aria-label','View full video')
  expand.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="white" stroke-width="2"><path d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12"/></svg>'
  film.phoneButton=expand
  expand.onclick=async()=>{
   film.controls=true
   try{
    if(film.requestFullscreen&&document.fullscreenEnabled)await film.requestFullscreen()
    else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
    else throw Error()
   }catch{
    film.controls=false
    const dialog=document.createElement('dialog')
    dialog.className='movie-modal'
    dialog.innerHTML='<video controls playsinline muted></video><button autofocus>Close</button>'
    document.body.append(dialog)
    const viewer=dialog.querySelector('video'),resume=!film.paused
    film.pause();viewer.src=film.src;viewer.currentTime=film.currentTime
    dialog.querySelector('button').onclick=()=>dialog.close()
    dialog.onclose=()=>{film.currentTime=viewer.currentTime;viewer.pause();dialog.remove();if(resume)film.play().catch(()=>{})}
    dialog.showModal();viewer.play().catch(()=>{})
   }
  }
  film.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)film.controls=false})
  film.addEventListener('webkitendfullscreen',()=>film.controls=false)
  function frame(){
   if(!phone.matches)return
   const id=film.src.split('/').pop(),t=film.currentTime
   // Establish the full page before framing the calendar or form.
   film.classList.toggle('whole-page',(id==='3.mp4'&&t<2.1)||(id==='plumber.mp4'&&t<4)||(id==='peru.mp4'&&t<2))
   let x=50
   if(id==='8.mp4')x=t<3?6:t<6?40:98
   if(id==='7.mp4'||id==='plumber.mp4'){
    const u=t-(id==='plumber.mp4'?4:0)
    x=u<0?50:u<1?8:u<2.8?97:u<4.6?7:u<9?95:u<12?5:u<15?99:u<18.5?6:90
   }
   if(id==='peru.mp4')x=t<5?2:t<9?44:98
   film.style.setProperty('--focus',x+'%')
  }
  film.addEventListener('timeupdate',frame)
  film.addEventListener('loadedmetadata',frame)
  film.reframe=frame
 }
 const contact=document.querySelector('.mast a.book')

 const screen=document.querySelector('#work .screen')
 const pager=document.createElement('div')
 pager.className='film-pager'
 if(screen){
  const tabs=[...document.querySelectorAll('#work .projects button')]
  const active=()=>tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const step=dir=>tabs[(active()+dir+tabs.length)%tabs.length].click()
  pager.innerHTML='<button aria-label="Previous example">←</button><div><strong></strong><div class="film-dots"></div></div><button aria-label="Next example">→</button>'
  pager.firstChild.onclick=()=>step(-1)
  pager.lastChild.onclick=()=>step(1)
  const dots=tabs.map(tab=>{
   const dot=document.createElement('button')
   dot.setAttribute('aria-label',tab.textContent.trim())
   dot.onclick=()=>tab.click()
   pager.querySelector('.film-dots').append(dot)
   return dot
  })
  function updatePager(){
   const i=active()
   pager.querySelector('strong').textContent=tabs[i].textContent.trim()
   dots.forEach((dot,j)=>dot.setAttribute('aria-pressed',String(i===j)))
  }
  updatePager()
  new MutationObserver(updatePager).observe(document.querySelector('#work .projects'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
  let start
  screen.addEventListener('touchstart',e=>{
   start=phone.matches&&e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null
  },{passive:true})
  screen.addEventListener('touchcancel',()=>start=null)
  screen.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   start=null
   if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))step(dx<0?1:-1)
  },{passive:true})
 }
 const heroFilm=document.querySelector('.reel video')
 function layout(){
  if(phone.matches){
   contact.classList.add('quick-call')
   document.body.append(contact)
   if(screen)screen.append(pager)
  }else{
   contact.classList.remove('quick-call')
   if(contact.parentElement!==nav.parentElement)nav.after(contact)
   pager.remove()
  }
  if(heroFilm){
   if(phone.matches)heroFilm.poster='work/portrait.jpg'
   else heroFilm.removeAttribute('poster')
  }
  close()
  if(table&&phone.matches)table.closest('.trc-compare').after(cards)
  else cards.remove()
  films.forEach(f=>{
   if(phone.matches){f.parentElement.append(f.phoneButton);f.reframe()}
   else{f.phoneButton.remove();f.classList.remove("whole-page");f.style.removeProperty('--focus')}
  })
 }
 collapsed.addEventListener('change',close)
 phone.addEventListener('change',layout)
 layout()
})()
