// Coordinates for the hand-painted material layers.
const sheets={map:[0,0,512,340],elements:[512,0,512,340],eyes:[0,340,256,340],atom:[256,340,256,340],books:[512,340,256,340],hands:[768,340,256,340],alphabet:[0,680,512,340],notes:[512,680,512,340]}

export const riverArt=()=>art(1,14/1024,814/1024,396/1024,196/1024)

// Material codes for a rectangle inside an art layer: offset and extent in texture units.
export const woven=i=>art(2,.001,(i%3+.004)/3,.998,.992/3,0,.95)
export const poster=(name,glow=0)=>{const [x,y,w,h]=sheets[name];return art(3,(x+1)/1024,(y+1)/1024,(w-2)/1024,(h-2)/1024,glow,.75)}
export const art=(layer,u,v,w,h,glow=0,rough=.7)=>[u,v,w,h,53,rough,glow,layer]
