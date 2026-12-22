const get=(form,name)=>form.elements.namedItem(name)
const money=n=>Math.round(n).toLocaleString('ru-RU')+' ₽'
const norm=value=>String(value??'').trim().toUpperCase()
const cmp=(a,b)=>a-b
function calculate(form){
 const price=get(form,'price'), mode=get(form,'mode'), city=get(form,'city')
 const output=form.querySelector('[role=status]'),items=form.querySelector('.breakdown')
 function render(){
  if(!price.validity.valid){
   output.textContent='Укажите стоимость автомобиля'
   items.replaceChildren()
   return
  }
  const car=Math.round(+price.value*Number(form.dataset.rate))
  const fees=Number(form.dataset[mode?.value||'expenses'])
  const shipping=Number(city.selectedOptions[0].dataset.price)
  output.textContent='Ориентировочно '+money(car+fees+shipping)
  items.innerHTML='<dl class="specs">'+[['Автомобиль',car],['Оформление и доставка до Владивостока',fees],['Доставка в город',shipping]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+money(v)+'</dd></div>').join('')+'</dl>'
 }
 form.onsubmit=event=>{event.preventDefault();render();output.scrollIntoView({block:'nearest'})}
 form.oninput=render
 if(price.value)render()
}
function populate(el,pairs,selected='',missingLabel=''){
 if(!el)return
 const map=new Map(pairs.filter(([v])=>v!==undefined&&v!=='').map(([v,label])=>[String(v),label]))
 if(selected&&!map.has(selected))map.set(selected,missingLabel||selected)
 el.replaceChildren(new Option('Любой',''),...[...map].sort((a,b)=>a[1].localeCompare(b[1],'ru',{numeric:true})).map(([v,label])=>new Option(label,v)))
 el.value=selected
}
function catalog(form,rows,refresh){
 const market=form.closest('.market'),results=market.querySelector('.market-results')
 const field=name=>get(form,name),brand=field('brand'),model=field('model')
 const params=new URLSearchParams(location.search)
 const byBrand=row=>!brand.value||row.brandId===brand.value
 const selected=key=>params.get(key)??(params.has('pg')?'':field(key).value)
 const b=selected('brand'),m=selected('model')
 const label=el=>el.selectedOptions[0]?.textContent
 const models=(value='',name='')=>populate(model,rows.filter(byBrand).map(r=>[r.modelId,r.model]),value,name)
 populate(brand,rows.map(r=>[r.brandId,r.brand]),b,b===brand.value?label(brand):'')
 models(m,m===model.value?label(model):'')
 brand.onchange=()=>models()
 for(const [key,prop] of [['auctions[]','auction'],['rates[]','rate'],['day','date']]){
  populate(field(key),rows.map(r=>[r[prop],key==='day'?r.date?.split('-').reverse().join('.'):String(r[prop])]))
 }
 for(const el of form.elements){
  if(!el.name||[brand,model].includes(el))continue
  if(el.type==='checkbox')el.checked=params.has(el.name)
  else if(params.has(el.name))el.value=params.get(el.name)
  else if(params.has('pg')&&el.type!=='select-one')el.value=''
 }
 const latest=Math.max(...rows.map(r=>Date.parse(r.date)||0))
 const resultText=results.querySelector('[role=status]')
 function render(page=1,update=true,scroll=true){
  const values=Object.fromEntries(new FormData(form))
  const inRange=(key,val)=>(!values[key+'_from']||+val>=+values[key+'_from'])&&(!values[key+'_to']||+val<=+values[key+'_to'])
  const matches=(key,val)=>!values[key]||norm(val).includes(norm(values[key]))
  const same=(key,val)=>!values[key]||norm(val)===norm(values[key])
  const list=rows.filter(r=>byBrand(r)&&(!model.value||model.value===r.modelId)&&inRange('year',r.year)&&inRange('mileage',r.mileage)
   &&inRange('price',r.amount)&&inRange('power',r.power)&&inRange('eng',r.capacity)&&inRange('engine',r.capacity)
   &&same('rates[]',r.rate)&&same('auctions[]',r.auction)&&same('day',r.date)&&same('transmission',r.gear)
   &&matches('color[]',r.color)&&matches('kuzov[]',r.body)&&matches('grade',r.grade)&&matches('lot',r.lot)
   &&(!values.sold||r.sold)&&(!values.period||latest-Date.parse(r.date)<=86400000*({week:7,month:31,'3months':92,year:365})[values.period]))
  const sort=values.sort||'year_desc'
  list.sort((a,b)=>{
   if(sort.startsWith('year')){
    const delta=sort.startsWith('year_asc')?a.year-b.year:b.year-a.year
    return delta||(sort==='year_price_asc'?cmp(a.amount,b.amount):sort==='year_mil_desc'?b.mileage-a.mileage:a.mileage-b.mileage)
   }
   const key=sort.startsWith('price')?'amount':sort.startsWith('mileage')?'mileage':'time'
   return (key==='amount'&&(!a.amount||!b.amount)?Number(!a.amount)-Number(!b.amount):(sort.endsWith('_desc')?-1:1)*cmp(a[key],b[key]))
  })
  const per=Number(values.per||values.per_page)||20
  const pages=Math.ceil(list.length/per)
  page=Math.max(1,Math.min(pages,Math.trunc(page)||1))
  resultText.textContent=list.length?'Найдено автомобилей — '+list.length:'По этим условиям автомобилей нет. Измените параметры или сбросьте фильтры.'
  results.querySelector('.grid').innerHTML=list.slice((page-1)*per,page*per).map(r=>r.card).join('')
  const nav=results.querySelector('.pagination')
  nav.replaceChildren()
  if(pages>1)for(let i=1;i<=pages;i++){
   const button=document.createElement('button')
   button.textContent=i
   button.ariaLabel='Страница '+i
   if(page===i)button.setAttribute('aria-current','page')
   button.onclick=()=>render(i)
   nav.append(button)
  }
  if(update){
   const search=new URLSearchParams([...new FormData(form)].filter(([,v])=>v))
   search.set('pg',page)
   history.replaceState(null,'','?'+search+'#catalog')
  }
  refresh()
  if(scroll)results.scrollIntoView({block:'start'})
 }
 form.onsubmit=ev=>{ev.preventDefault();render()}
 form.onreset=ev=>{
  ev.preventDefault()
  for(const el of form.elements){
   if(el.type==='checkbox')el.checked=false
   else if(el.tagName==='SELECT')el.selectedIndex=0
   else if(el.tagName==='INPUT')el.value=''
  }
  models()
  render(1,true,false)
 }
 for(const key of ['sort','per','per_page'])if(field(key))field(key).onchange=()=>render(1,true,false)
 render(params.get('pg'),false,false)
}
export function setupMarket(refresh){
 const form=document.querySelector('.market-form')
 if(form){
  form.onsubmit=ev=>ev.preventDefault()
  const src=form.closest('[data-source]').dataset.source
  import('./'+src+'.js').then(({default:rows})=>catalog(form,rows,refresh))
 }
 const estimate=document.querySelector('.lot-calc')
 if(estimate)calculate(estimate)
}

