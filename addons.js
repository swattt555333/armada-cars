export function setupExtras({all,media,content}){
 for(const btn of all('[data-video]')){
  btn.onclick=()=>{
   const preview=btn.querySelector('img').cloneNode()
   preview.loading='eager'
   const link=document.createElement('a')
   link.href=btn.dataset.video
   link.target='_blank'
   link.rel='noopener noreferrer'
   link.textContent='Смотреть видеоотзыв во ВКонтакте ↗'
   content.replaceChildren(preview,link)
   media.showModal()
  }
 }
}
