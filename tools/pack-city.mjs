// Build-time only. The editable OSM source stays in src/city-data.js.
export function compactCity(city){
 const bytes=[]
 function number(n){
  if(!Number.isInteger(n)||Math.abs(n)>0x3fffffff)throw Error('Expected integer decimetres')
  let v=n<0?-2*n-1:2*n
  while(v>=128){bytes.push(128+v%128);v=Math.floor(v/128)}
  bytes.push(v)
 }
 function line(points){
  if(points.length%2)throw Error("Incomplete coordinate pair")
  number(points.length)
  for(let i=0;i<points.length;i++)number(points[i]*10-(i>=2?points[i-2]*10:0))
 }
 const rows=[]
 for(const [name,values] of Object.entries(city)){
  if(name==='addresses'){
   rows.push('export const addresses='+JSON.stringify(values))
   continue
  }
  if(name==='buildings'||name==='roads'){
   const meta=values.map(row=>{line(row.at(-1));return row.slice(0,-1)})
   rows.push('export const '+name+'='+JSON.stringify(meta)+'.map(row=>[...row,readLine()])')
  }else{
   values.forEach(line)
   rows.push('export const '+name+'=Array.from({length:'+values.length+'},readLine)')
  }
 }
 return `//! © OpenStreetMap contributors, ODbL 1.0. See SOURCES.md.
const data=atob('${Buffer.from(bytes).toString('base64')}')
let pos=0
function read(){
 let n=0,shift=0,b
 do{b=data.charCodeAt(pos++);n|=(b&127)<<shift;shift+=7}while(b&128)
 return (n>>>1)^-(n&1)
}
function readLine(){
 const points=new Array(read())
 let x=0,y=0
 for(let i=0;i<points.length;i+=2){
  x+=read();y+=read()
  points[i]=x/10;points[i+1]=y/10
 }
 return points
}
`+rows.join('\n')
}
