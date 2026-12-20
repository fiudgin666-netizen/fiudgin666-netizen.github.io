(() => {
  const $ = selector => document.querySelector(selector)
  const projects = {
    auto: {
      brand: 'Вектор', action: 'Выбрать автомобиль', submit: 'Записаться на осмотр',
      type: 'Многостраничный сайт', options: ['Каталог', 'Форма заявки'],
      rows: [['Автомобиль', ['Kia K5', 'Škoda Octavia', 'Ford Focus']]],
      specs: ['2022 · 38 000 км · 2 350 000 ₽', '2020 · 61 000 км · 1 790 000 ₽', '2018 · 86 000 км · 1 190 000 ₽']
    },
    coffee: {
      brand: 'NOIR COFFEE', action: 'Собрать напиток', submit: 'В корзину',
      type: 'Многостраничный сайт', options: ['Каталог', 'Корзина'],
      rows: [['Напиток', ['Латте', 'Капучино', 'Раф']], ['Объём', ['250 мл', '350 мл']],
        ['Молоко', ['Обычное', 'Овсяное']], ['Сироп', ['Без сиропа', 'Ваниль', 'Карамель']]]
    },
    barber: {
      brand: 'BLACKWOOD', action: 'Выбрать мастера', submit: 'Записаться',
      type: 'Лендинг', options: ['Форма заявки'],
      rows: [['Услуга', ['Стрижка', 'Борода', 'Комплекс']], ['Мастер', ['Артём', 'Илья', 'Давид']]]
    }
  }
  const discuss = $('#discuss')
  if (!discuss) return
  let example = null
  const context = document.createElement('div')
  context.className = 'quote-example'
  context.hidden = true
  $('#item').before(context)
  const chat = discuss.href
  function updateChat() {
    const q = calculate()
    const text = ['Здравствуйте! Хочу обсудить ' + (platform ? 'демонстрацию платформы.' : 'проект.'),
      example && 'Пример — ' + example.brand, q.title + ' · ' + q.price, q.detail,
      platform && q.items.join(', '), platform ? 'Когда можно посмотреть демо?' : 'Подскажите итоговую стоимость и сроки.']
    const url = new URL(chat)
    url.searchParams.set('text', text.filter(Boolean).join('\n'))
    discuss.href = url.href
  }
  const resetContext = () => { example = null; context.hidden = true; updateChat() }
  $('#types').addEventListener('change', resetContext)
  document.querySelectorAll('#services a, .planQuote').forEach(a => a.addEventListener('click', resetContext))
  new MutationObserver(updateChat).observe($('#item'), {childList:true})
  updateChat()
  if (platform) return
  function estimate(key) {
    example = projects[key]
    product.value = example.type
    extras.querySelectorAll('input').forEach(input => {
      input.checked = example.options.includes(input.value)
    })
    context.textContent = 'По примеру ' + example.brand + ' · параметры можно изменить'
    context.hidden = false
    refresh()
    updateChat()
  }

  const popup = document.createElement('dialog')
  popup.id = 'try-project'
  popup.setAttribute('aria-labelledby', 'try-heading')
  popup.innerHTML = `<div class="try-cover"><button type="button" aria-label="Закрыть демо">×</button>
    <strong id="try-heading"></strong></div><div class="try-body">
    <small>Демо · цены условные, данные не отправляются</small>
    <form></form><div class="try-result" role="status"></div>
    <a href="#estimate">Рассчитать похожий сайт ↗︎</a></div>`
  document.body.append(popup)
  const form = popup.querySelector('form')
  const result = popup.querySelector('.try-result')
  const close = popup.querySelector('button')
  close.onclick = () => popup.close()
  popup.onclick = e => { if (e.target === popup) popup.close() }
  const fmt = new Intl.DateTimeFormat('ru', {weekday:'short', day:'numeric', month:'short'})
  function openDemo(key) {
    const project = projects[key]
    const coffee = key === 'coffee'
    popup.dataset.kind = key
    $('#try-heading').textContent = project.brand
    result.replaceChildren()
    const rows = [...project.rows]
    if (!coffee) {
      const days = [1,2,3].map(n => {
        const day = new Date()
        day.setDate(day.getDate()+n)
        return fmt.format(day)
      })
      rows.push(['Дата', days], ['Время', ['10:00','13:30','17:00']])
    }
    form.hidden = false
    form.innerHTML = rows.map(([name,options],i) =>
      `<fieldset><legend>${name}</legend>${options.map((label,j) =>
        `<label><input type="radio" name="choice${i}" value="${j}" ${j===0?'checked':''}><span>${label}</span></label>`).join('')}</fieldset>`
    ).join('') + '<output></output><button class="try-submit"></button>'
    const submit = form.querySelector('button')
    const values = () => Array.from(new FormData(form).values(),Number)
    const amount = ([i,j,m,s]) => coffee ? [240,210,290][i]+j*60+m*50+(s?30:0) : [1400,800,2000][i]
    let basket = []
    function update() {
      const v = values()
      const total = amount(v)
      form.querySelector('output').textContent = project.specs ? project.specs[v[0]] :
        coffee ? 'Стоимость напитка · '+total+' ₽' : ['45 мин','30 мин','75 мин'][v[0]]+' · '+total+' ₽'
      submit.textContent = project.submit
    }
    function edit() {
      result.replaceChildren()
      form.hidden = false
      submit.focus()
    }
    form.onchange = update
    form.onsubmit = event => {
      event.preventDefault()
      const v = values()
      const summary = rows.map((row,i)=>row[1][v[i]]).join(' · ')
      form.hidden = true
      if (coffee) basket.push({summary,price:amount(v)})
      const heading = document.createElement('b')
      heading.textContent = coffee ? 'Корзина · '+basket.reduce((sum,x)=>sum+x.price,0)+' ₽' : 'Пример записи · бронь не создана'
      result.replaceChildren(heading)
      const lines = coffee ? basket.map(x=>x.summary+' — '+x.price+' ₽') : [summary]
      for (const line of lines) {
        const item = document.createElement('div')
        item.textContent = line
        result.append(item)
      }
      const back = document.createElement('button')
      back.textContent = coffee ? 'Ещё напиток' : 'Изменить запись'
      back.onclick = edit
      result.append(back)
      if (coffee) {
        const clear = document.createElement('button')
        clear.textContent = 'Очистить'
        clear.onclick = () => { basket = []; form.reset(); update(); edit() }
        result.append(clear)
      }
      back.focus()
    }
    popup.querySelector('a').onclick = () => { popup.close(); estimate(key) }
    update()
    popup.showModal()
    popup.scrollTop = 0
  }
  const cards = Array.from(document.querySelectorAll('#portfolio .cards article'))
  for (const card of cards) {
    const key = card.dataset.mobile
    const start = document.createElement('button')
    start.className = 'try-start'
    start.textContent = projects[key].action + ' →'
    start.onclick = () => openDemo(key)
    const link = card.querySelector('a')
    link.before(start)
    if (link.hash === '#estimate') link.onclick = () => estimate(key)
  }
  const show = $('#portfolio .showcase')
  if (show) {
    const button = document.createElement('button')
    button.className = 'try-start'
    const current = () => cards.find(card=>card.classList.contains('current')) || cards[0]
    const sync = () => { button.textContent = 'Демо · '+projects[current().dataset.mobile].action+' →' }
    button.onclick = () => openDemo(current().dataset.mobile)
    show.append(button)
    new MutationObserver(sync).observe(show.querySelector('.project-nav span'),{childList:true})
    sync()
  }
})()
