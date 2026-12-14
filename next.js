(() => {
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const fine=matchMedia('(hover:hover) and (pointer:fine)')
const limited=navigator.hardwareConcurrency<=2 || navigator.deviceMemory<=2 || navigator.connection?.saveData
const art=document.querySelector('.art')
if(art && !limited && fine.matches && !reduced.matches){
 const init=()=>{const s=document.createElement('script');s.src='knot.js';document.head.append(s)}
 if('requestIdleCallback' in window)requestIdleCallback(init,{timeout:1000})
 else setTimeout(init,150)
}
const show=document.querySelector('.showcase')
if(show){
 const cards=[...document.querySelectorAll('#portfolio article')]
 const view=show.querySelector('.view')
 const zoom=document.createElement('button')
 const arrow=document.createElement('span')
 arrow.textContent='↗';arrow.setAttribute('aria-hidden','true')
 show.hidden=false
 view.append(zoom)
 let current=0
 function display(i){
  current=(i+cards.length)%cards.length
  cards.forEach((c,k)=>c.classList.toggle('current',k===current))
  const card=cards[current],pic=card.querySelector('img').cloneNode()
  pic.loading='eager'
  const monitor=document.createElement('span'),phone=document.createElement('span')
  const mobile=document.createElement('img')
  mobile.src='assets/'+['coffee','auto','barber'][current]+'.webp'
  mobile.alt=''
  monitor.className='monitor'
  phone.className='handset'
  arrow.className='zoomMark'
  monitor.append(pic);phone.append(mobile)
  zoom.replaceChildren(monitor,phone,arrow)
  view.dataset.project=current
  zoom.setAttribute('aria-label','Увеличить '+card.querySelector('h3').textContent)
  show.querySelector('.project-nav span').textContent='0'+(current+1)+' / 03　'+card.querySelector('h3').textContent
 }
 display(0)
 const [prev,next]=show.querySelectorAll('.project-nav button')
 prev.onclick=()=>display(current-1)
 next.onclick=()=>display(current+1)
 zoom.onclick=()=>cards[current].querySelector('.preview').click()
 show.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')display(current-1)
  if(e.key==='ArrowRight')display(current+1)
 })
 cards.forEach((card,i)=>card.querySelector('.preview').addEventListener('click',()=>display(i)))
}
if(!limited && fine.matches){
 document.querySelectorAll('.btn').forEach(a=>{
  a.addEventListener('pointermove',e=>{
   if(reduced.matches||e.pointerType!=='mouse')return
   const box=a.getBoundingClientRect()
   a.style.translate=(e.clientX-box.left-box.width/2)*.065+'px '+(e.clientY-box.top-box.height/2)*.14+'px'
  })
  a.addEventListener('pointerleave',()=>a.style.translate='')
 })
}
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  if(!limited&&!reduced.matches&&target.getBoundingClientRect().top>0)target.classList.add('reveal')
  reveal.unobserve(target)
 }
},{threshold:.04})
document.querySelectorAll('.block h2,#services details,.plans article,.roles article,.quote,.showcase').forEach(el=>reveal.observe(el))
const screens=[...document.querySelectorAll('.screen')]
const word=document.querySelector('.word')
const nav=[...document.querySelectorAll('nav a')].filter(a=>a.pathname===location.pathname&&a.hash)
let ticking=false
function scrollFrame(){
 ticking=false
 const y=scrollY
 let active
 for(const a of nav)if(document.querySelector(a.hash)?.getBoundingClientRect().top<innerHeight*.42){
  const el=document.querySelector(a.hash)
  if(el.getBoundingClientRect().bottom>innerHeight*.42)active=a
 }
 nav.forEach(a=>a.classList.toggle('active',a===active))
 if(limited||reduced.matches)return
 if(art&&y<1300){
  art.style.setProperty('--lift',Math.round(y*.095)+'px')
  word.style.translate='0 '+Math.round(y*-.065)+'px'
 }
 for(const screen of screens){
  const r=screen.getBoundingClientRect()
  if(r.top<innerHeight&&r.bottom>0)screen.style.setProperty('--yaw',Math.min(5,Math.max(-12,(.43-(r.top+r.height/2)/innerHeight)*24))+'deg')
 }
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scrollFrame)}},{passive:true})
reduced.addEventListener('change',()=>{if(word)word.style.translate='';scrollFrame()})
scrollFrame()
})()
