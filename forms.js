import {mask} from './phone.js'

function confirmed(form){
 const status=form.querySelector('[role=status]')
 form.reset()
 status.className='status success'
 status.innerHTML='<span aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m4 12 5 5L20 6"/></svg></span><div><strong>Заявка принята (демо-режим)</strong><p>Данные остались на этом устройстве. Заявка не отправлена менеджеру.</p></div>'
 status.scrollIntoView({block:'nearest'})
}
export function setupForms(){
 document.querySelectorAll('input[type=tel]').forEach(mask)
 for(const form of document.querySelectorAll('.lead,.recovery')){
  const status=form.querySelector('[role=status]')
  const budget=form.elements.budget
  if(budget)budget.oninput=()=>{
   const value=+budget.value.replace(/\D/g,'').slice(0,9)
   budget.value=value?value.toLocaleString('ru-RU'):''
  }
  form.addEventListener('input',ev=>{
   if(ev.target.type!=='tel')ev.target.setCustomValidity('')
   status.replaceChildren()
   status.classList.remove('success')
  })
  form.onsubmit=event=>{
   event.preventDefault()
   for(const name of ['model','names']){
    const el=form.elements[name]
    if(el&&(!el.value.trim()||name==='names'&&!/\p{L}.*\p{L}/u.test(el.value))){
     el.setCustomValidity(name==='model'?'Введите марку и модель':'Укажите имя, не менее двух букв')
     el.reportValidity()
     return
    }
   }
   if(form.reportValidity())confirmed(form)
  }
 }
 const modal=document.querySelector('#request')
 modal.onclose=()=>{
  const status=modal.querySelector('.status')
  status.classList.remove('success')
  status.replaceChildren()
 }
 const delivery=document.querySelector('.delivery')
 if(delivery){
  delivery.onsubmit=ev=>ev.preventDefault()
  delivery.onchange=()=>{
   const price=Number(delivery.dataset.cost)+Number(delivery.elements.city.selectedOptions[0].dataset.price)
   delivery.querySelector('output').value=price.toLocaleString('ru-RU')+' ₽'
  }
 }
}
export function setupAccount(){
 const count=document.querySelector('[data-saved-count]')
 if(count)count.textContent=document.querySelectorAll('.favorites .car').length
}
