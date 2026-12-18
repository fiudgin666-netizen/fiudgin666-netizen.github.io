const toggle = document.querySelector('.toggle')
const menu = document.querySelector('nav')
function setMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
  if(open) menu.querySelector('a').focus()
}
document.addEventListener('focusin', event=>{
  if(!menu.contains(event.target) && event.target!==toggle) setMenu(false)
})
toggle.onclick = () => setMenu(!menu.classList.contains('open'))
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
const dialog = document.querySelector('dialog')
if (dialog) {
  document.querySelectorAll('.preview').forEach(button => {
    button.onclick = () => {
      const img = dialog.querySelector('img')
      img.src = button.firstElementChild.src
      img.alt = button.firstElementChild.alt
      dialog.showModal()
    }
  })
  dialog.onclick = () => dialog.close()
}
const $ = selector => document.querySelector(selector)
const platform = Boolean($('#plans'))
const services = {
  'Дизайн интерфейсов':'Прототип, макеты экранов, библиотека компонентов',
  'Автоматизация бизнеса':'Внутренние сервисы, кабинеты, панели управления',
  'Интеграции':'Обмен данными с внешними сервисами через API',
  'SEO-продвижение':'Проверка структуры, поисковых запросов и контента',
  'Техническое сопровождение':'Исправления, обновления и развитие сайта'
}
const sites = {'Сайт-визитка':5000,'Лендинг':10000,'Многостраничный сайт':20000}
const plans = {START:[29900,4990],BUSINESS:[59900,9990],PREMIUM:[119900,19990],EXCLUSIVE:[350000], 'PILOT PARTNER':[19900,4990]}
const prefix = 'Платформа FIUDGIN — '
const demo = 'Демонстрация NOIR COFFEE'
const product = $('#product')
const money = n => n.toLocaleString('ru-RU')+' ₽'
const options = (select,values) => values.forEach(v => select.add(new Option(v,v)))
options(product,platform ? Object.keys(plans) : [...Object.keys(sites),...Object.keys(services)])
const extras=$('#extras')
function group(title,values){
  const field=document.createElement('fieldset')
  const legend=document.createElement('legend')
  legend.textContent=title
  field.append(legend)
  for(const text of values){
    const label=document.createElement('label')
    const input=document.createElement('input')
    input.type='checkbox'
    input.value=text
    label.append(input,text)
    field.append(label)
  }
  extras.append(field)
}
if(platform){
  group('Что показать на демо',['Меню и корзина','Заказы','Личный кабинет','Лояльность','Управление каталогом','Аналитика'])
}else{
  group('Функции',['Форма заявки','Каталог','Корзина','Личный кабинет'])
  group('Дополнительные услуги',Object.keys(services))
}
function calculate(){
  const type=product.value
  const extra=[...extras.querySelectorAll(':checked')].map(e=>e.value)
  if(platform){
    const [setup,monthly]=plans[type]
    const pilot=type==='PILOT PARTNER'
    const price=monthly?money(setup)+' за подключение':'от '+money(setup)
    const detail=monthly?'Подписка — '+money(monthly)+'/мес.'+(pilot?' первые 6 месяцев. Далее по согласованию.':''):'Индивидуальная разработка. Остальные условия по запросу.'
    const terms=(pilot?'Для первых трёх заведений после подтверждения коммерческой готовности. ':'')+'Демо NOIR COFFEE. Коммерческий запуск не подтверждён. Темы показа не определяют состав тарифа. Подключение и оплата пока недоступны.'
    return {title:prefix+type,price,detail,terms,items:extra.length?extra:['Обзор платформы NOIR COFFEE']}
  }
  if(services[type])return {title:type,price:'По запросу',detail:'Для оценки нужно уточнить объём работ.',terms:'Возможный состав работ согласуем до начала проекта.',items:[services[type]]}
  return {title:type,price:'от '+money(sites[type]),detail:extra.length?'Базовая цена сайта. Отдельная оценка по запросу — '+extra.join(', ')+'.':'Базовая цена сайта без дополнительных опций.',terms:'Для функций и услуг нет фиксированных ставок. Их стоимость не прибавляется к базовой цене и согласуется отдельно.',items:extra.length?extra:[type+' без дополнительных опций']}
}
function refresh(){
  extras.hidden=!platform && Boolean(services[product.value])
  const q=calculate()
  $('#item').textContent=q.title
  $('#total').textContent=q.price
  $('#breakdown').textContent=q.detail
  $('#terms').textContent=q.terms
}
product.onchange=extras.onchange=refresh
refresh()
document.querySelectorAll('#services a[data-service]').forEach(link=>{
  link.addEventListener('click',()=>{
    const service=link.dataset.service
    if(service in services) product.value=service
    else if(!(product.value in sites)) product.selectedIndex=0
    refresh()
  })
})
document.querySelectorAll('.planQuote, .plans a[data-topic]').forEach(link=>link.onclick=()=>{
  product.value=link.closest('article').querySelector('h3').textContent
  refresh()
})
const company=$('#company')
company.oninput=()=>company.setCustomValidity('')
const pdfStatus=$('#pdfStatus')
const loadScript=src=>new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='assets/pdf/'+src
  script.onload=resolve
  script.onerror=reject
  document.head.append(script)
})
$('#pdf').onclick=async function(){
  if(!company.value.trim()){
    company.setCustomValidity('Укажите название компании для предложения')
    company.reportValidity()
    return
  }
  const q=calculate(),client=company.value.trim()
  this.disabled=true
  pdfStatus.textContent='Готовим предложение…'
  try{
    if(!window.pdfMake)await loadScript('pdfmake.min.js')
    if(!window.fontsReady){await loadScript('vfs_fonts.js');window.fontsReady=true}
    if(!window.createOffer)await loadScript('offer.js')
    await window.createOffer(q,client,platform)
    pdfStatus.textContent='PDF сформирован. Проверьте загрузки браузера.'
  }catch{
    pdfStatus.textContent='Не удалось создать PDF. Проверьте доступность файлов сайта и повторите попытку.'
  }finally{this.disabled=false}
}
