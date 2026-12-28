import http from "node:http";
import { createReadStream, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname } from "node:path";
import { execFile } from "node:child_process";
import { brotliCompress, constants } from "node:zlib";
import { networkInterfaces } from "node:os";
const base = fileURLToPath(new URL(".",import.meta.url));
const types = {".mp3":"audio/mpeg", ".webmanifest":"application/manifest+json", ".png":"image/png", ".bin":"application/octet-stream", ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".hdr":"application/octet-stream", ".gz":"application/gzip", ".jpg":"image/jpeg", ".webp":"image/webp", ".svg":"image/svg+xml"};
// Phones in the same network can connect with --lan. Without it only this computer can.
const host=process.argv.includes("--lan")?"0.0.0.0":"127.0.0.1";
const packed=new Map();
const server=http.createServer((req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const file=resolve(base,"."+(path==="/"?"/index.html":path));
    const type=types[extname(file)];
    if(!file.startsWith(base) || !type) throw Error();
    const info=statSync(file);
    if(!info.isFile()) throw Error();
    const picture=type.startsWith("image/")||/\.(hdr|gz|bin|mp3)$/.test(file),tag='"'+info.size.toString(36)+"-"+Math.round(info.mtimeMs).toString(36)+'"';
    const head={"Content-Type":type,"Cache-Control":picture?"max-age=86400":"no-cache",ETag:tag};
    if(req.headers["if-none-match"]===tag){res.writeHead(304,head).end();return;}
    // Program text shrinks to a fifth. The result is kept until the file changes.
    if(!picture&&info.size<4e6&&/\bbr\b/.test(req.headers["accept-encoding"]||"")){
      const send=data=>res.writeHead(200,{...head,"Content-Encoding":"br",Vary:"Accept-Encoding"}).end(data),known=packed.get(file);
      if(known?.tag===tag){send(known.data);return;}
      brotliCompress(readFileSync(file),{params:{[constants.BROTLI_PARAM_QUALITY]:5}},(error,data)=>{
        if(error){res.writeHead(500).end();return;}
        packed.set(file,{tag,data});send(data);
      });
      return;
    }
    res.writeHead(200,head);
    createReadStream(file).on("error",()=>res.destroy()).pipe(res);
  } catch {res.writeHead(404).end();}
});
let port=Number(process.env.PORT||4173);
server.on("error",e=>{
  if(e.code==="EADDRINUSE" && port<4200){server.listen(++port,host);return;}
  throw e;
});
server.listen(port,host,()=>{
  const url="http://127.0.0.1:"+server.address().port+"/";
  console.log("Block 04   "+url);
  if(host==="0.0.0.0")for(const list of Object.values(networkInterfaces()))for(const a of list)
    if(a.family==="IPv4"&&!a.internal)console.log("Handy      http://"+a.address+":"+server.address().port+"/");
  if(process.argv.includes("--open") && process.platform==="win32")
    execFile("rundll32.exe",["url.dll,FileProtocolHandler",url]);
});
