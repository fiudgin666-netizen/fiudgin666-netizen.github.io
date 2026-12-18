(() => {
 const motion=matchMedia('(prefers-reduced-motion: no-preference)')
 const mouse=matchMedia('(hover:hover) and (pointer:fine)')
 const one=s=>document.querySelector(s)
 const all=s=>[...document.querySelectorAll(s)]
 for(const tile of all('#services summary,.view button')){
  tile.addEventListener('pointermove',e=>{
   if(!motion.matches||!mouse.matches||e.pointerType!=='mouse')return
   const r=tile.getBoundingClientRect()
   const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
   tile.style.setProperty('--tx',x*12+'deg')
   tile.style.setProperty('--ty',y*-10+'deg')
   tile.style.setProperty('--shine',(x+.5)*100+'%')
  })
  tile.addEventListener('pointerleave',()=>['--tx','--ty','--shine'].forEach(v=>tile.style.removeProperty(v)))
 }
 if(platform){
  const box=one('.roleZoom'),image=box.querySelector('img'),modal=one('dialog')
  const buttons=all('.roles article').map((article,i)=>{
   const b=document.createElement('button')
   b.className='chooseRole'
   b.textContent=article.querySelector('b').textContent
   article.querySelector('b').replaceWith(b)
   article.addEventListener('click',()=>chooseRole(i))
   return b
  })
  function chooseRole(i){
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
   const caption=['Покупатель · Витрина кофейни','Сотрудник · Управление заказами','Руководитель · Обзор кофейни'][i]
   one('#roleCaption').textContent=caption
   image.src='assets/'+['screen','orders','dashboard'][i]+'.webp'
   image.alt=caption
   box.setAttribute('aria-label','Увеличить экран — '+caption)
   if(motion.matches)image.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300})
  }
  chooseRole(0)
  box.onclick=()=>{
   const zoom=modal.querySelector('img')
   zoom.src=image.src;zoom.alt=image.alt
   modal.showModal()
  }
  const compare=one('.compare'),conditions=one('#conditions')
  compare.onclick=()=>{
   conditions.hidden=!conditions.hidden
   compare.setAttribute('aria-expanded',!conditions.hidden)
   compare.querySelector('span').textContent=conditions.hidden?'＋':'−'
  }
  for(const [i,card] of all('.plans article').entries()){
   const row=one('#conditions tbody').insertRow()
   const title=card.querySelector('h3').textContent
   const values=[title,card.querySelector('.cost').textContent,card.querySelector('strong')?.textContent||'По запросу',card.querySelector('p').textContent||(i===3?'Индивидуальная разработка':'Подключение')]
   values.forEach((v,j)=>{
    const cell=document.createElement(j?'td':'th')
    if(!j)cell.scope='row'
    cell.dataset.key=['Тариф','Разовый платёж','Подписка','Условия'][j]
    cell.textContent=v
    row.append(cell)
   })
   const icon=document.createElement('div')
   icon.className='tiers'
   icon.setAttribute('aria-hidden','true')
   for(let j=0;j<[1,2,3,4,2][i];j++)icon.append(document.createElement('i'))
   card.prepend(icon)
  }
 }
 const field=document.createElement('fieldset')
 const legend=document.createElement('legend')
 const old=one('label[for=product]')
 legend.textContent=old.textContent
 field.append(legend)
 const picks=Array.from(product.options,(option,i)=>{
  const label=document.createElement('label')
  const radio=document.createElement('input')
  radio.type='radio';radio.name='configuration';radio.value=option.value
  const title=document.createElement('span')
  title.textContent=option.text
  const price=document.createElement('small')
  const n=platform?plans[option.value][0]:sites[option.value]
  price.textContent=n?((!platform||option.value==='EXCLUSIVE'?'от ':'')+money(n)):'По запросу'
  radio.onchange=()=>{product.value=option.value;refresh()}
  label.append(radio,title,price);field.append(label)
  return radio
 })
 one('#types').append(field)
 old.hidden=product.hidden=true
 const total=one('#total')
 let last=total.textContent
 function sync(){
  for(const r of picks)r.checked=r.value===product.value
  if(last!==total.textContent && motion.matches)total.animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:290})
  last=total.textContent
 }
 new MutationObserver(sync).observe(one('#item'),{childList:true})
 sync()
})()
