// Index both German transliterations and unaccented spellings once per record.
// Preserve punctuation in room numbers (012/6) and letters in Cyrillic names.
function fold(text){
 return text.toLowerCase().normalize('NFC').replaceAll('ß','ss').replaceAll('é','e')
}
export function searchIndex(items,describe){
 const records=items.map(item=>{
   const s=fold(describe(item))
   const ascii=s.replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue')
   const plain=s.replaceAll('ä','a').replaceAll('ö','o').replaceAll('ü','u')
   return {item,text:s===ascii?s:s+' '+ascii+' '+plain}
 })
 return query=>{
   const terms=fold(query).trim().split(/\s+/)
   return records.filter(r=>terms.every(t=>r.text.includes(t))).map(r=>r.item)
 }
}

/** Move through the current matches in reading order. Keep native button
 * activation and focus so the selected result is announced and scrolled into view. */
export function searchKeys(input,list){
 historyFor(input,list)
 const plain=e=>!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey
 input.onkeydown=e=>{
   if(!plain(e))return
   if(e.key==='Escape'&&input.value){
     e.preventDefault()
     e.stopPropagation()
     input.value=''
     input.dispatchEvent(new Event('input',{bubbles:true}))
     return
   }
   if(list.hidden||!['Enter','ArrowDown','ArrowUp'].includes(e.key))return
   if(e.key==='Enter'&&!input.value.trim())return
   const buttons=list.querySelectorAll('button')
   if(!buttons.length)return
   e.preventDefault()
   e.stopPropagation()
   if(e.key==='Enter')buttons[0].click()
   else buttons[e.key==='ArrowUp'?buttons.length-1:0].focus()
 }
 list.onkeydown=e=>{
   if(!plain(e)||!['ArrowDown','ArrowUp','Escape'].includes(e.key))return
   const buttons=list.querySelectorAll('button')
   const index=Array.prototype.indexOf.call(buttons,e.target)
   if(index<0)return
   e.preventDefault()
   e.stopPropagation()
   if(e.key==='Escape'||e.key==='ArrowUp'&&index===0)input.focus()
   else buttons[index+(e.key==='ArrowDown'?1:-1)]?.focus()
 }
}

const historyKey='block04.search.v1.'
const searches=['chapterSearch','houseSearch','roomSearch','blockSearch']
export function clearSearchHistory(){
 for(const id of searches){
   try{localStorage.removeItem(historyKey+id)}catch{}
   document.getElementById(id+'History')?.replaceChildren()
 }
}
function historyFor(input,list){
 if(!searches.includes(input.id)||!input.ownerDocument||input.hasAttribute('list'))return
 const id=input.id+'History',key=historyKey+input.id
 const options=document.createElement('datalist')
 options.id=id
 input.after(options);input.setAttribute('list',id)
 let terms=[]
 try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(saved))terms=saved.filter(v=>typeof v==='string').slice(0,8)
 }catch{}
 const draw=()=>options.replaceChildren(...terms.map(term=>new Option(term,term)))
 draw()
 list.addEventListener('click',e=>{
   const term=input.value.trim().slice(0,80)
   if(!e.target.closest('button')||!term)return
   terms=[term,...[...options.options].map(o=>o.value).filter(t=>t!==term)].slice(0,8)
   try{localStorage.setItem(key,JSON.stringify(terms))}catch{}
   draw()
 },true)
}
