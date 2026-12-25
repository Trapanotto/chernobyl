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
const holds={'==':(a,b)=>a===b,'!=':(a,b)=>a!==b,'<':(a,b)=>a<b,'>':(a,b)=>a>b,'<=':(a,b)=>a<=b,'>=':(a,b)=>a>=b}
/** Settle every comparison that has one answer within the group, so the compiler drops the other surfaces. */
export function only(source,group){
 if(elaborate.includes(group))return source.replace('float kind=mat.x;','const float kind='+group+'.;')
 const [,from,to]=bounds.find(([name])=>name===group),members=[]
 for(let k=from;k<=to;k++)if(!elaborate.includes(k))members.push(k)
 return source.replace(/\bkind(==|!=|<=|>=|<|>)(-?[\d.]+)/g,(text,sign,value)=>{
  const yes=members.filter(k=>holds[sign](k,+value)).length
  return yes===members.length?'true':yes?text:'false'
 })
}
