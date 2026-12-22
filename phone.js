export function mask(el){
 const format=value=>{
  let d=value.replace(/\D/g,'')
  if((d[0]==='7'||d[0]==='8')&&(value.startsWith('+7')||d.length!==10))d=d.slice(1)
  d=d.slice(0,10)
  if(!d)return value?'+7':''
  return '+7 ('+d.slice(0,3)+(d.length>3?') '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8):'')
 }
 el.addEventListener('keydown',ev=>{
  if(ev.key==='Backspace'&&el.selectionStart===el.value.length&&el.value==='+7')el.value=''
 })
 el.addEventListener('input',()=>{
  let tail=el.value.slice(el.selectionStart).replace(/\D/g,'').length
  el.value=format(el.value)
  let pos=el.value.length
  while(tail>0&&pos>0)if(/\d/.test(el.value[--pos]))tail--
  el.setSelectionRange(pos,pos)
  el.setCustomValidity(el.value.length===18?'':'Введите телефон полностью, включая код оператора.')
 })
}
