// The people of the walk: bodies, faces, hair and clothes with a skeleton of fifteen bones.
// tools/people/pack.mjs makes them out of the CC0 data of MakeHuman. All persons are invented.
import {archive} from './assets.js'
export const castFile='people/people.bin.gz',castLayers=15,BONES=15,ROWS=1024
export const layerFile=i=>'people/layer'+i+'.webp'
/**
 * shown: does anybody appear at all? The walk shows town and plant without people, so nothing of them is loaded or built in.
 * The shapes are filled in once they have arrived.
 */
export const cast={shown:false,ready:false,bodies:{},pieces:{},vertices:null,index:null}
const STRIDE=24
/** Put the packed columns back into one list of vertices for the graphics card. */
export function unpack(raw){
 const view=new DataView(raw.buffer,raw.byteOffset),size=view.getUint32(0,true),vn=view.getUint32(4,true),xn=view.getUint32(8,true)
 const meta=JSON.parse(new TextDecoder().decode(raw.subarray(12,12+size))),n=vn*7+xn,low=12+size,high=low+n,bytes=high+n
 const out=new ArrayBuffer(vn*STRIDE),i16=new Int16Array(out),u16=new Uint16Array(out),i8=new Int8Array(out),u8=new Uint8Array(out),index=new Uint16Array(xn);let at=0
 const next=()=>{const z=raw[low+at]|raw[high+at]<<8;at++;return z&1?-(z+1>>1):z>>1}
 for(let c=0;c<7;c++)for(const [,,first,count] of meta.pieces){let v=0;for(let i=first,e=first+count;i<e;i++){v+=next();if(c<3)i16[i*12+c]=v;else if(c<5)i8[i*STRIDE+5+c]=v;else u16[i*12+1+c]=v}}
 // Directions arrive folded onto a square.
 for(let i=0;i<vn;i++){const o=i*STRIDE+8;let x=i8[o]/90,y=i8[o+1]/90;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const q=x;x=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(q))*(y<0?-1:1)}const l=127/Math.hypot(x,y,z);i8[o]=x*l;i8[o+1]=y*l;i8[o+2]=z*l}
 for(let i=0;i<vn;i++){let left=255;for(let k=0;k<4;k++)u8[i*STRIDE+16+k]=raw[bytes+vn*k+i];for(let k=1;k<4;k++){const w=Math.round(raw[bytes+vn*(3+k)+i]*255/31);u8[i*STRIDE+20+k]=w;left-=w}u8[i*STRIDE+20]=Math.max(0,left)}
 const pieces={}
 for(const [name,layer,first,,...levels] of meta.pieces){const lods=[];for(let j=0;j<levels.length;j+=2){const [start,count]=[levels[j],levels[j+1]],was=[0,0,0];let fresh=0;lods.push([start,count]);for(let i=0;i<count;i++){const k=i%3,d=next(),v=j?(k?was[k-1]:was[0])+d:fresh-d;if(v>=fresh)fresh=v+1;was[k]=v;index[start+i]=v}}pieces[name]={layer,first,lods}}
 for(const [name,of] of meta.twins)pieces[name]=pieces[of]
 return {bodies:meta.bodies,pieces,vertices:out,index}
}
export async function loadCast(){Object.assign(cast,unpack(await archive(castFile)),{ready:true});return cast}
/** One row of the pose picture per person: three texels for each bone. */
export const stance=new Float32Array(ROWS*BONES*12)
export const rows={used:0}
const owners=new Array(ROWS),lately=new Float64Array(ROWS);let turn=0,clock=0
export const tick=()=>{clock++}
/** Is the row still that of p? It stays reserved for this frame. */
export const holds=p=>owners[p.row]===p&&(lately[p.row]=clock,true)
export function rowOf(p){
 if(p.row===undefined||owners[p.row]!==p){for(let i=0;i<ROWS&&lately[turn]>clock-3;i++)turn=(turn+1)%ROWS;p.row=turn;owners[turn]=p;turn=(turn+1)%ROWS;rows.used=Math.max(rows.used,p.row+1)}
 lately[p.row]=clock;return p.row
}
