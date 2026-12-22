import {setupExtras} from './addons.js'
import {setupForms, setupAccount} from './forms.js'
import {setupMarket} from './market.js'
import {setupFavorites} from './favorites.js'
const one=(s,root=document)=>root.querySelector(s)
const all=(s,root=document)=>[...root.querySelectorAll(s)]

const nav=one('#nav'),request=one('#request'),media=one('#media')
const cookies=one('#cookies')
const drops=all('.drop>button')
function collapse(except){
 for(const b of drops)if(b!==except)b.setAttribute('aria-expanded','false')
}
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')collapse()
 if(media.open&&['ArrowLeft','ArrowRight'].includes(ev.key))one(ev.key==='ArrowLeft'?'[data-move="-1"]':'[data-move="1"]',media)?.click()
})
document.addEventListener('focusin',ev=>collapse(ev.target.closest('.drop')?.firstElementChild))
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 collapse(b)
 if(drops.includes(b))b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))
 if(ev.target===media||ev.target===nav||ev.target===request||ev.target===cookies){
  const r=ev.target.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)ev.target.close()
 }
 if(!b)return
 if(b.matches('[data-top]'))window.scrollTo({top:0,behavior:'smooth'})
 if(b.matches('[data-open]'))document.getElementById(b.dataset.open).showModal()
 if(b.matches('.close'))b.closest('dialog').close()
 if(b.matches('[data-request]')){
  nav.close()
  const form=one('form',request)
  form.elements.model.value=b.dataset.request
  form.elements.model.setCustomValidity('')
  const city=one('.delivery select,.lot-calc select[name=city]')
  if(city)form.elements.city.value=city.selectedOptions[0].textContent.split(' · ')[0]
  request.showModal()
  ;(form.elements.model.value?form.elements.names:form.elements.model).focus({preventScroll:true})
 }
})
all('.drawer a').forEach(a=>a.onclick=()=>nav.close())
all('.accordion button').forEach(button=>button.onclick=()=>{
 const state=button.getAttribute('aria-expanded')==='true'
 button.setAttribute('aria-expanded',String(!state))
 button.nextElementSibling.inert=state
})
function swipe(node,move){
 let start
 node.addEventListener('touchstart',ev=>start=ev.touches[0],{passive:true})
 node.addEventListener('touchend',ev=>{
  if(!start)return
  const dx=ev.changedTouches[0].clientX-start.clientX
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(ev.changedTouches[0].clientY-start.clientY)*1.6)move(dx>0?-1:1)
  start=null
 },{passive:true})
}
if(one('.hero')){
 let slide=0
 const visuals=all('.visual'),labels=all('.slide-controls a')
 function move(by){
  slide=(slide+by+visuals.length)%visuals.length
  visuals.forEach((v,i)=>{
   v.classList.toggle('active',slide===i)
   v.setAttribute('aria-hidden',slide!==i)
   labels[i].hidden=slide!==i
  })
  one('.slide-count b').textContent=String(slide+1).padStart(2,'0')
  one('.slide-count i').style.setProperty('--progress',((slide+1)/visuals.length*100)+'%')
 }
 all('.slide-controls button').forEach(b=>b.onclick=()=>move(+b.dataset.move))
 swipe(one('.hero'),move)
}
const showcase=one('.showcase')
if(showcase){
 const form=one('.filters'),results=one('.cars'),cards=all('.car',results)
 const sort=one('[name=sort]'),more=one('.more'),reset=one('.reset')
 const countries=all('[data-region]',showcase)
 let country='',limit=6
 function apply(){
  const {brand,body,year,budget}=Object.fromEntries(new FormData(form))
  const key=sort.value.replace('-',''),direction=sort.value.startsWith('-')?-1:1
  const match=cards.filter(({dataset:c})=>(!country||country===c.country)&&(!brand||brand===c.brand)&&(!year||year===c.year)&&(!body||body===c.body)&&(!budget||+c.price<=+budget))
  match.sort((a,b)=>direction*(a.dataset[key]-b.dataset[key]))
  cards.forEach(c=>c.hidden=true)
  match.slice(0,limit).forEach(c=>{c.hidden=false;results.append(c)})
  one('.sorting [role=status]').textContent='Найдено '+match.length
  one('button span',form).textContent=match.length
  reset.hidden=!(country||brand||body||year||budget||sort.value!=='index')
  one('.empty',showcase).hidden=match.length!==0
  more.hidden=match.length<=limit
  countries.forEach(b=>b.setAttribute('aria-pressed',String(country===b.dataset.region)))
 }
 form.onchange=sort.onchange=()=>{limit=6;apply()}
 form.onsubmit=ev=>{
  ev.preventDefault()
  apply()
  one('.sorting').scrollIntoView()
 }
 countries.forEach(b=>b.onclick=()=>{
  country=b.dataset.region
  limit=6
  apply()
 })
 more.onclick=()=>{limit+=6;apply()}
 reset.onclick=()=>{country='';limit=6;form.reset();sort.selectedIndex=0;apply()}
 apply()
}
const content=one('.media-inner')
media.onclose=()=>content.replaceChildren()
for(const holder of all('.gallery')){
 const photos=JSON.parse(holder.dataset.photos),photo=one('.zoom img',holder)
 let index=0
 const set=i=>{
  index=(i+photos.length)%photos.length
  one('.missing-photo',holder)?.remove()
  photo.hidden=false
  photo.src=photos[index]
  const thumbs=all('.thumbs button',holder)
  if(thumbs.length){
   thumbs.forEach((button,j)=>button.classList.toggle('active',index===j))
   const bar=one('.thumbs',holder)
   bar.scrollTo({left:thumbs[index].offsetLeft-thumbs[0].offsetLeft-bar.offsetWidth/3,behavior:'smooth'})
   one('.counter',holder).textContent=(index+1)+' / '+photos.length
  }
  if(media.open&&one('img',content))one('img',content).src=photo.src
 }
 all('.thumbs button',holder).forEach((b,i)=>b.onclick=()=>set(i))
 const buttons=all('.arrow',holder)
 buttons.forEach(b=>b.onclick=()=>set(index+Number(b.dataset.move)))
 swipe(holder,by=>set(index+by))
 one('.zoom',holder).onclick=()=>{
  const big=photo.cloneNode()
  content.replaceChildren(big)
  for(const arrow of buttons){
   const b=arrow.cloneNode(true)
   b.onclick=()=>set(index+Number(b.dataset.move))
   content.append(b)
  }
  swipe(big,by=>set(index+by))
  media.showModal()
 }
}
setupExtras({one,all,cookies,media,content})
const strip=one('.review-strip')
if(strip)all('.arrows button').forEach(b=>b.onclick=()=>{
 const by=Number(b.dataset.move)
 const distance=strip.children[1].offsetLeft-strip.children[0].offsetLeft
 if(by>0&&strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2)strip.scrollTo({left:0,behavior:'smooth'})
 else if(by<0&&strip.scrollLeft<2)strip.scrollTo({left:strip.scrollWidth,behavior:'smooth'})
 else strip.scrollBy({left:by*distance,behavior:'smooth'})
})
setupForms()
setupAccount()
setupMarket(setupFavorites())

