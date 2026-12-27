// Phones and tablets get smaller textures, simpler shading and fewer pixels.
const asked=new URLSearchParams(globalThis.location?.search??'')
export const handheld=asked.has('mobile')||!asked.has('desktop')&&!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches
// The compact download also works with desktop controls and full shader quality.
export const compactTextures=handheld||asked.has('compact')||globalThis.document?.documentElement?.dataset?.textures==='compact'
export const textureSize=compactTextures?512:1024
