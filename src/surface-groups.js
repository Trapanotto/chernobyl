// Surfaces fall into groups, and each group gets a shader of its own. Compilers take many times longer
// for one shader with every surface in it than for the parts side by side. A group is named after its first kind.
const elaborate=[19,36,37,55,56]
const bounds=[[0,-200,11],[12,12,25],[26,26,31],[32,32,47],[48,48,50],[51,51,54]]
export const groups=[...bounds.map(([name])=>name),...elaborate]
/** The group whose shader draws this kind of surface. */
export function groupOf(kind){
 if(elaborate.includes(kind))return kind
 for(let i=bounds.length-1;i>0;i--)if(kind>bounds[i][0]-.5)return bounds[i][0]
 return 0
}
const holds={'<':(a,b)=>a<b,'>':(a,b)=>a>b,'<=':(a,b)=>a<=b,'>=':(a,b)=>a>=b}
/** Settle every comparison that has one answer within the group, so the compiler drops the other surfaces. */
export function only(source,group){
 // Glass has its own pass, separate from material group 32.
 if(group===33||elaborate.includes(group)){
  return source.replace('float kind=mat.x;','const float kind='+group+'.;')
   .replace(/\bkind(==|!=|<=|>=|<|>)(-?[\d.]+)/g,(_,sign,value)=>String(
     sign==='=='?group===+value:sign==='!='?group!==+value:holds[sign](group,+value)))
 }
 const [,from,to]=bounds.find(([name])=>name===group)
 return source.replace(/\bkind(==|!=|<=|>=|<|>)(-?[\d.]+)/g,(text,sign,value)=>{
  const n=+value
  // Every range has at least two members. Equality can only be constant
  // for absent values, including the single-material exceptions inside it.
  if(sign==='=='||sign==='!='){
   if(Number.isInteger(n)&&n>=from&&n<=to&&!elaborate.includes(n))return text
   return sign==='=='?'false':'true'
  }
  // Ordered comparisons are monotone. Both endpoints belong to the group.
  const test=holds[sign],first=test(from,n)
  return first===test(to,n)?String(first):text
 })
}

// An empty body keeps every else attached to the same if. Only prune
// literal false conditions, leaving compound expressions to the driver.
export function prune(source){
 const text=source.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,' ')
 const dead=/\bif\(false\)\{/g,braces=/[{}]/g
 let start=0,out=''
 while(dead.exec(text)){
  braces.lastIndex=dead.lastIndex
  let depth=1,token
  while(depth&&(token=braces.exec(text)))depth+=token[0]==='{'?1:-1
  if(depth)return source
  const end=braces.lastIndex
  if(!text.slice(dead.lastIndex,end).includes('#')){
   out+=text.slice(start,dead.lastIndex)
   start=end-1
  }
  dead.lastIndex=end
 }
 return out+text.slice(start)
}
