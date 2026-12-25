// Writes the list of modules into index.html, so that the browser fetches them all at once
// instead of discovering them level by level. Run again after adding or removing a module.
import {readFileSync,writeFileSync} from 'node:fs'
export function modules(){
 const found=['main.js'];for(const file of found)for(const [,name] of readFileSync(new URL('../src/'+file,import.meta.url),'utf8').matchAll(/from '\.\/([\w-]+\.js)'/g))if(!found.includes(name))found.push(name)
 return found.slice(1)
}
export const block=()=>'<!-- modules -->\n'+modules().map(name=>'  <link rel="modulepreload" href="src/'+name+'">').join('\n')+'\n  <!-- /modules -->'
if(process.argv[1]?.endsWith('preload.mjs')){
 const page=new URL('../index.html',import.meta.url),html=readFileSync(page,'utf8')
 writeFileSync(page,html.includes('<!-- modules -->')?html.replace(/<!-- modules -->[\s\S]*?<!-- \/modules -->/,block()):html.replace('</head>','  '+block()+'\n</head>'))
}
