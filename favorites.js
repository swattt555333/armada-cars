const root=new URL('./',import.meta.url)
const key='armada:'+root.pathname+':saved'
const selectionUrl=new URL('favorites/',root)
const safePath=value=>typeof value==='string'&&value.startsWith(root.pathname)&&/^(catalog|japan-auction|china-cars)\/[\w-]+\/$/.test(value.slice(root.pathname.length))
const read=()=>{
 try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>safePath(x.path))}catch{return []}
}
export function setupFavorites(){
 const container=document.querySelector('.favorites .grid'),button=document.querySelector('[data-share]')
 let items=read()
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(items))}catch{}
  refresh()
 }
 function refresh(){
  if(container){
   container.replaceChildren()
   if(button)button.hidden=!items.length
   for(const c of items){
    const card=document.createElement('article')
    card.className='car'
    const a=document.createElement('a'),title=document.createElement('h3')
    title.textContent=c.title
    a.href=c.path
    if(c.photo?.startsWith(root.pathname+'images/')){
     const image=new Image()
     image.alt=c.title
     image.className='car-img'
     image.loading='lazy'
     image.src=c.photo
     a.append(image)
    }
    const remove=document.createElement('button')
    remove.className='text-link'
    remove.dataset.fav=c.path
    remove.textContent='Убрать из избранного'
    a.append(title)
    card.append(a,remove)
    container.append(card)
   }
  }
  document.querySelectorAll('[data-fav]').forEach(b=>{
   const saved=items.some(x=>x.path===b.dataset.fav)
   b.setAttribute('aria-pressed',String(saved))
   b.ariaLabel=saved?'Убрать из избранного':'В избранное'
  })
  document.querySelector('.favs i').hidden=!items.length
  const count=document.querySelector('[data-saved-count]')
  if(count)count.textContent=items.length
 }
 const shared=new URLSearchParams(location.search).get('cars')
 if(container&&shared)import('./selections.js').then(({default:data})=>{
  const paths=shared.split(',').map(p=>root.pathname+p.replace(/^\/+/,''))
  const merged=new Map(items.map(item=>[item.path,item]))
  for(const path of paths)if(data[path])merged.set(path,{...data[path],path})
  items=[...merged.values()]
  history.replaceState(null,'',selectionUrl)
  persist()
 })
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-fav]')
  if(!b)return
  const {fav:path,title,photo}=b.dataset
  if(!safePath(path))return
  if(items.some(c=>c.path===path))items=items.filter(c=>c.path!==path)
  else items.push({path,title,photo})
  persist()
 })
 if(button)button.onclick=async()=>{
  selectionUrl.searchParams.set('cars',items.map(x=>x.path.slice(root.pathname.length)).join(','))
  const url=container?selectionUrl.href:location.href
  try{
   await navigator.clipboard.writeText(url)
   const tip=document.createElement('div')
   tip.role='status'
   tip.className='copied'
   tip.textContent='Ссылка скопирована'
   document.body.append(tip)
   setTimeout(()=>tip.remove(),2000)
  }catch{window.prompt('Скопируйте ссылку',url)}
 }
 window.addEventListener('pageshow',event=>{if(event.persisted){items=read();refresh()}})
 window.addEventListener('storage',()=>{items=read();refresh()})
 refresh()
 return refresh
}
