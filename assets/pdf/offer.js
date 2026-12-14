window.createOffer = function (q, client, platform) {
  const blue='#2058f7', ink='#101527', grey='#485872'
  const tag=text=>({text,characterSpacing:1.2,fontSize:10,bold:true,color:blue,margin:[0,21,0,7]})
  const rule={canvas:[{type:'line',x1:0,y1:0,x2:495,y2:0,lineWidth:1,lineColor:'#d3def4'}]}
  const doc={
    pageSize:'A4',pageMargins:[50,48,50,74],
    info:{title:'FIUDGIN — Коммерческое предложение',author:'FIUDGIN'},
    defaultStyle:{fontSize:12,lineHeight:1.26,color:ink},
    content:[
      {columns:[{width:43,svg:'<svg width="28" height="28" viewBox="0 0 36 36"><path fill="#2058f7" d="M1 3H36L29 11H1ZM1 15H26L19 23H1ZM1 27H14L7 35H1Z"/></svg>'},
      {text:'FIUDGIN',fontSize:21,bold:true},{text:new Date().toLocaleDateString('ru-RU'),alignment:'right',color:grey,margin:[0,5,0,0]}],margin:[0,0,0,15]},
      rule,
      {text:'Коммерческое предложение',fontSize:29,bold:true,margin:[0,24,0,6]},
      {text:'Для компании «'+client+'»',color:grey,fontSize:15,margin:[0,0,0,23]},
      {table:{widths:['*'],body:[[{fillColor:'#edf3ff',margin:[16,13,16,13],stack:[
        {text:q.title,bold:true,fontSize:16},
        {text:q.price,color:blue,fontSize:24,bold:true,margin:[0,6,0,4]},
        {text:platform?q.detail:q.price==='По запросу'?q.detail:'Базовая цена разработки без дополнительных опций.',color:grey}
      ]}]]},layout:'noBorders'},
      tag(platform?'ТЕМЫ ДЕМОНСТРАЦИИ':'СОСТАВ ЗАПРОСА'),
      {ul:q.items.map(text=>({text,margin:[0,0,0,2]})),markerColor:blue},
      tag('УСЛОВИЯ'),
      {text:q.terms,color:grey},
      {text:'Оценка предварительная. Итоговую стоимость, сроки и состав работ согласуем после обсуждения задачи.',margin:[0,8,0,0],color:grey}
    ],
    footer:{margin:[50,0,50,0],stack:[{columns:[{text:'FIUDGIN   /   fiudgin.ru',bold:true,color:blue},{text:'Сайт FIUDGIN',link:'https://fiudgin.ru/',alignment:'right',color:grey}],margin:[0,14,0,0]}]}
  }
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('PDF timeout')),30000)
    pdfMake.createPdf(doc).download('FIUDGIN.pdf',()=>{clearTimeout(timeout);resolve()})
  })
}
