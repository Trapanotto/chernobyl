// Writes the list of modules into index.html, so that the browser fetches them all at once
// instead of discovering them level by level. Run again after adding or removing a module.
import {readFileSync,writeFileSync} from 'node:fs'
export function modules(){
 const found=['main.js','pipeline.js'];for(const file of found)for(const [,name] of readFileSync(new URL('../src/'+file,import.meta.url),'utf8').matchAll(/from '\.\/([\w-]+\.js)'/g))if(!found.includes(name))found.push(name)
 return found.slice(1)
}
function preview(){
 const files=JSON.parse(readFileSync(new URL('../assets/start.json',import.meta.url),'utf8'))
 const size=readFileSync(new URL('../assets/start.bin',import.meta.url)).length
 return '<link rel="preload" as="fetch" crossorigin="anonymous" href="assets/start.bin">\n  '+
   '<script id="previewPack" type="application/json">'+JSON.stringify({'assets/start.bin':{size,files}})+'</script>'
}
export const block=()=>'<!-- modules -->\n  '+preview()+'\n'+modules().map(name=>'  <link rel="modulepreload" href="src/'+name+'">').join('\n')+'\n  <!-- /modules -->'
if(process.argv[1]?.endsWith('preload.mjs')){
 const page=new URL('../index.html',import.meta.url),html=readFileSync(page,'utf8')
 writeFileSync(page,html.includes('<!-- modules -->')?html.replace(/<!-- modules -->[\s\S]*?<!-- \/modules -->/,block()):html.replace('</head>','  '+block()+'\n</head>'))
}
