// Bedientest mit echten Eingaben auf Telefon (hoch, quer) und Desktop. Bilder in shots/ui.
import { launch } from './browser.mjs'
import { site, serve } from './build.mjs'
import sharp from 'sharp'
const out='/tmp/b4-ui',D='shots/ui';import {mkdirSync} from 'node:fs';mkdirSync(D,{recursive:true})
await site(out);const s=await serve(0,out),u=`http://127.0.0.1:${s.address().port}/`,b=await launch()
const run=async(n,vp,touch)=>{const c=await b.newContext({viewport:vp,deviceScaleFactor:2,hasTouch:touch,isMobile:touch}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(String(e)));p.on('console',m=>m.type()==='error'&&err.push(m.text()))
 await p.goto(u+'?test#halle');await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:40000});await p.waitForTimeout(2200);await p.screenshot({path:`${D}/${n}-1.png`})
 const pos=()=>p.evaluate(()=>[game.P.x,game.P.z,game.P.yaw,game.P.pitch].map(v=>+v.toFixed(2)));const a=await pos()
 if(touch){const cdp=await c.newCDPSession(p),T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});const x=80,y=vp.height*.75
  await T('touchStart',[{x,y,id:1}]);await T('touchMove',[{x,y:y-60,id:1}]);await p.waitForTimeout(700);await T('touchStart',[{x,y:y-60,id:1},{x:vp.width*.8,y:y-40,id:2}]);for(let i=1;i<8;i++)await T('touchMove',[{x,y:y-60,id:1},{x:vp.width*.8-i*12,y:y-40,id:2}]);await p.screenshot({path:`${D}/${n}-2.png`});await T('touchEnd',[])}
 else{await p.keyboard.down('w');await p.waitForTimeout(700);await p.keyboard.up('w');await p.mouse.move(400,300);await p.mouse.down();await p.mouse.move(500,320,{steps:5});await p.mouse.up()}
 const e=await pos();await p.click('#eras button:nth-child(3)');await p.waitForTimeout(500);await p.screenshot({path:`${D}/${n}-3.png`});await p.waitForTimeout(1300);await p.click('#open');await p.waitForTimeout(400);await p.screenshot({path:`${D}/${n}-4.png`})
 console.log(n,'vorher',a,'nachher',e,'era',await p.evaluate(()=>game.era),err);await p.click('#places button:nth-child(4)');await p.waitForTimeout(3000);console.log(n,'Ort',await p.evaluate(()=>game.zone+' '+document.body.className+' '+location.hash));await c.close()}
await Promise.all([run('hoch',{width:390,height:844},true),run('quer',{width:844,height:390},true),run('desk',{width:1280,height:720},false)])
const I=[];let x=0;for(const n of ['hoch-1','hoch-2','hoch-3','hoch-4']){I.push({input:await sharp(`${D}/${n}.png`).resize(360,780).toBuffer(),left:x,top:0});x+=366}
let y=0;for(const n of ['quer-2','quer-4']){I.push({input:await sharp(`${D}/${n}.png`).resize(840,388).toBuffer(),left:x,top:y});y+=392}
await sharp({create:{width:x+840,height:784,channels:3,background:'#333'}}).composite(I).png().toFile(D+'/m.png');await b.close();s.close()
