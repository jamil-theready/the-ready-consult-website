const menu=document.querySelector('#menu'),nav=document.querySelector('#navigation')
function toggle(open){menu.setAttribute('aria-expanded',open);menu.textContent=open?'Close':'Menu';nav.classList.toggle('show',open)}
menu.onclick=()=>toggle(!nav.classList.contains('show'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}})
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const panels=[...document.querySelectorAll('.phase')],markers=[...document.querySelectorAll('.route button')]
let pinned=quiet
const syncVideo=new Map()
for(const video of document.querySelectorAll('video:not([controls])')){
 const part=video.closest('.phase')
 if(video.closest('.reel'))matchMedia('(max-width:540px)').addEventListener('change',()=>{video.load();sync()})
 let inView=false,stopped=quiet
 const control=document.createElement('button')
 control.type='button';control.className='video-switch'
 video.parentElement.classList.add('player')
 video.after(control)
 const label=()=>{control.textContent=video.paused?'▶':'Ⅱ';control.setAttribute('aria-label',(video.paused?'Play':'Pause')+' video')}
 label()
 video.addEventListener('play',label);video.addEventListener('pause',label)
 video.muted=true;video.playsInline=true
 const sync=()=>{
  if(inView&&!document.hidden&&!stopped&&(!part||!part.hidden))video.play().catch(label)
  else video.pause()
 }
 syncVideo.set(video,sync)
 video.addEventListener('sync-playback',sync)
 video.addEventListener('play',()=>{stopped=false})
 control.onclick=()=>{stopped=!video.paused;if(stopped)video.pause();else video.play().catch(label)}
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()},{rootMargin:'-70px 0px 0px'}).observe(video)
}
if(panels.length){
 let active=0,visible=false,timer,deadline,remaining
 const sync=()=>{
  if(timer){clearTimeout(timer);timer=null;remaining=Math.max(300,deadline-performance.now())}
  const run=visible&&!document.hidden
  document.querySelector('.story').classList.toggle('running-steps',run)
  const media=panels[active].querySelector('video')
  if(run&&!pinned&&(!media||media.error)){deadline=performance.now()+remaining;timer=setTimeout(()=>show((active+1)%panels.length),remaining)}
  panels.forEach(el=>{const v=el.querySelector('video');if(v)syncVideo.get(v)()})
 }
 function show(i){
  clearTimeout(timer);timer=null;active=i;remaining=Number(panels[i].dataset.ms)
  panels.forEach((el,j)=>{
   el.hidden=i!==j;markers[j].setAttribute('aria-pressed',j===i)
   const v=el.querySelector('video');if(v&&i===j)v.currentTime=0
  })
  sync()
 }
 panels.forEach((panel,i)=>{
  const movie=panel.querySelector('video')
  if(!movie)return
  movie.onended=()=>{if(i===active&&!pinned)show((i+1)%panels.length)}
  movie.onerror=()=>{if(i===active)sync()}
 })
 markers.forEach((m,i)=>m.onclick=()=>{pinned=true;show(i)})

 function hash(){const i=panels.findIndex(el=>'#'+el.id===location.hash);if(i>=0){pinned=true;show(i);document.querySelector('.story').scrollIntoView({behavior:'instant'})}}
 show(0);hash();addEventListener('hashchange',hash)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{rootMargin:'-80px 0px -15% 0px'}).observe(document.querySelector('.phases'))
 document.addEventListener('visibilitychange',sync)
}
const demoCard=document.querySelector('#ad-journey')
if(demoCard){
 const frames=[...demoCard.querySelectorAll('.frame')]
 const bars=[...demoCard.querySelectorAll('.progress i')].map((el,i)=>{
 const b=document.createElement('button');b.type='button';el.replaceWith(b)
 b.onclick=()=>{pos=i;render()};return b
})
 const action=demoCard.querySelector('#simulate'),togglePlay=demoCard.querySelector('#pause-ad')
 const scenes=[
  ['Sponsored ad','Request an estimate →',3600],
  ['Estimate form','Send inquiry →',5100],
  ['Automatic follow-up','Open scheduling link →',6200],
  ['Scheduling','Book Tuesday at 10 AM →',4500],
  ['Confirmation','Replay example ↻',6500]
 ]
 let pos=0,visible=false,paused=quiet,timer
 function schedule(){
  clearTimeout(timer)
  const running=visible&&!paused&&!document.hidden
  demoCard.classList.toggle('playing',running)
  action.getAnimations().forEach(a=>a.cancel())
  if(running&&!quiet&&pos<4)action.animate([{transform:'scale(1)'},{transform:'scale(.96)',backgroundColor:'#143859'},{transform:'scale(1)'}],{duration:320,delay:scenes[pos][2]-340})
  togglePlay.textContent=paused?'Play':'Pause'
  if(running)timer=setTimeout(advance,scenes[pos][2])
 }
 function render(){
  const [label,cta]=scenes[pos]
  demoCard.querySelector('#phase').textContent=(pos+1)+' of 5 · '+label
  action.textContent=cta
  frames.forEach((frame,i)=>{
   frame.hidden=i!==pos
   bars[i].setAttribute('aria-label',scenes[i][0]);bars[i].setAttribute('aria-pressed',i===pos);bars[i].className=i<pos?'done':i===pos?'active':''
  })
  schedule()
 }
 function advance(){pos=(pos+1)%frames.length;render()}
 action.onclick=advance
 demoCard.querySelector('.social').onclick=advance
 demoCard.querySelector('.slots').onclick=advance
 togglePlay.onclick=()=>{paused=!paused;schedule()}
 document.addEventListener('visibilitychange',schedule)
 render()
 new IntersectionObserver(([entry])=>{
  const seen=entry.intersectionRatio>=.35
  if(visible===seen)return
  visible=seen
  schedule()
 },{threshold:[0,.35]}).observe(demoCard)
}
const choice=document.querySelector('#choice')
if(choice){
 const update=()=>{
 const index=choice.selectedIndex
 const [amount,terms]=[['$399/month','Month-to-month. No setup fee.'],['$1,199/month','Month-to-month. No setup fee.'],['$2,199/month','Plus at least $2,000/month in ad spend. Minimum total of $4,199/month, or $12,597 over three months.']][index]
 document.querySelector('#total').textContent=amount;document.querySelector('#cost').textContent=terms
 }
 choice.onchange=update;update()
}
const search=document.querySelector('.find')
if(search)search.oninput=()=>{
 const normalize=s=>s.toLowerCase().replace(/\b(pricing|price|prices|costs?|fees?|billing|budget)\b/g,'price').replace(/\b(cancellation|cancellations|canceling|cancelling)\b/g,'cancel').replace(/\b(ownership|owns)\b/g,'own')
 const q=normalize(search.value.trim())
 for(const group of document.querySelectorAll('.group')){
 for(const item of group.querySelectorAll('details')){
 const text=[...item.children].map(child=>child.textContent).join(' ')
 item.hidden=!normalize(text).includes(q)&&!group.querySelector('h2').textContent.toLowerCase().includes(search.value.trim().toLowerCase())
 item.open=!!q&&!item.hidden
 }
 group.hidden=!group.querySelector('details:not([hidden])')
 }
 document.querySelector('#empty').hidden=!!document.querySelector('.group:not([hidden])')
}

const riseSection=document.querySelector('.search-rise')
if(riseSection){
 const reveal=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
   riseSection.classList.add('in-view')
   reveal.disconnect()
  }
 },{threshold:.25})
 reveal.observe(riseSection)
}
