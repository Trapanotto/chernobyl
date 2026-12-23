// Phones and tablets get smaller textures, simpler shading and fewer pixels.
const asked=new URLSearchParams(globalThis.location?.search??'')
export const handheld=asked.has('mobile')||!asked.has('desktop')&&!!globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches
