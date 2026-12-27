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
