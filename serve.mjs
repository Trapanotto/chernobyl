import http from "node:http";
import { createReadStream, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
import { execFile } from "node:child_process";
const base = fileURLToPath(new URL(".",import.meta.url));
const types = {".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".hdr":"application/octet-stream", ".jpg":"image/jpeg", ".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const file=resolve(base,"."+(path==="/"?"/index.html":path));
    const type=types[extname(file)];
    if(!file.startsWith(base) || !type || !statSync(file).isFile()) throw Error();
    res.writeHead(200,{"Content-Type":type,"Cache-Control":type==="image/jpeg"?"max-age=86400":"no-cache"});
    createReadStream(file).on("error",()=>res.destroy()).pipe(res);
  } catch {res.writeHead(404).end();}
});
let port=Number(process.env.PORT||4173);
server.on("error",e=>{
  if(e.code==="EADDRINUSE" && port<4200){server.listen(++port,"127.0.0.1");return;}
  throw e;
});
server.listen(port,"127.0.0.1",()=>{
  const url="http://127.0.0.1:"+server.address().port+"/";
  console.log("Block 04   "+url);
  if(process.argv.includes("--open") && process.platform==="win32")
    execFile("rundll32.exe",["url.dll,FileProtocolHandler",url]);
});
