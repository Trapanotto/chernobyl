const asked=new URLSearchParams(globalThis.location?.search??'')
export const handheld=asked.has('mobile')||!asked.has('desktop')&&!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches
export function textureProfile({online,mobile,compact,hd,connection,memory,economy}){
 if(!online)return compact||mobile?'compact':'hd'
 if(compact)return 'compact'
 if(hd)return 'hd'
 if(mobile||economy||memory<=4||connection?.saveData||
    ['slow-2g','2g','3g'].includes(connection?.effectiveType)||
    connection?.downlink>0&&connection.downlink<4)return 'compact'
 return 'auto'
}
export const online=!globalThis.embeddedTextures&&/^https?:$/.test(globalThis.location?.protocol)
let savedTier
try{savedTier=JSON.parse(localStorage.getItem('block04.optics.v1'))?.tier}catch{}
export const integrated=asked.get('igpu')==='1'||savedTier===4
// Keep input, GPU work and network hints independent. A slow link alone
// should not force touch controls or a smaller shadow atlas.
export const constrained=globalThis.navigator?.deviceMemory<=4||globalThis.navigator?.hardwareConcurrency<=4
const economy=!integrated&&savedTier===3
export const smallAtlas=economy||constrained&&(savedTier==null||savedTier===-1)
export const profile=textureProfile({online,mobile:handheld,compact:asked.has('compact')||
 globalThis.document?.documentElement?.dataset?.textures==='compact',hd:asked.has('hd'),
 connection:globalThis.navigator?.connection,memory:globalThis.navigator?.deviceMemory,economy:economy||constrained})
export const compactTextures=profile!=='hd'
export const textureSize=compactTextures?512:1024
export const materialSize=profile==='compact'?512:1024
