import { variants } from '../data/hunting.js'
import { units } from './sheets.js'
import { byId } from '../data/world.js'

// Trim the sheet's transparent padding once per monster, not once per frame.
// A shared bounding box preserves the breathing motion without camera jitter.
const bounds=new Map()
function crop(unit){
  if(bounds.has(unit))return bounds.get(unit)
  const frames=unit.anim.breathing
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(...frames.map(f=>f[2]))
  canvas.height=Math.max(...frames.map(f=>f[3]))
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  for(const [sx,sy,w,h] of frames)ctx.drawImage(unit.image,sx,sy,w,h,0,0,w,h)
  const {width,height}=canvas
  const pixels=ctx.getImageData(0,0,width,height).data
  let x=width,y=height,right=0,bottom=0
  for(let i=0;i<width*height;i++){
    if(pixels[i*4+3]<30)continue
    const a=i%width,b=Math.floor(i/width)
    x=Math.min(x,a); y=Math.min(y,b)
    right=Math.max(right,a+1); bottom=Math.max(bottom,b+1)
  }
  const box=right?{x,y,w:right-x,h:bottom-y}:{x:0,y:0,w:width,h:height}
  bounds.set(unit,box)
  return box
}
let generation=0
export function animatePortraits(root){
  const key=++generation
  const canvases=root.querySelectorAll?.('canvas[data-foe]')
  if(!canvases?.length)return
  const frozen=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const targets=Array.from(canvases,canvas=>{
    const m=byId.get(+canvas.dataset.foe)
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingEnabled=false
    const hue=(m.hue??0)+(variants[canvas.dataset.variant]?.hue??0)
    if(canvas.dataset.mask==='1')ctx.filter='brightness(0)'
    else if(hue)ctx.filter='hue-rotate('+hue+'deg) saturate(1.45) brightness(1.12)'
    return {canvas,m,ctx,unit:units[m.sprite]}
  })
  let previous=-1
  function paint(time){
    if(key!==generation||!root.closest('dialog')?.open||!canvases[0].isConnected)return
    const tick=Math.floor(time/160)
    if(previous===tick)return requestAnimationFrame(paint)
    previous=tick
    let loading=false
    for(const {canvas,m,ctx,unit} of targets){
      if(!unit.image.naturalWidth){loading||=!unit.image.complete;continue}
      const frames=unit.anim.breathing
      const [sx,sy,w,h]=frames[frozen?0:(tick+m.id)%frames.length]
      const box=crop(unit)
      const z=Math.min((canvas.width-12)/box.w,(canvas.height-12)/box.h)
      const x=Math.round((canvas.width-box.w*z)/2-box.x*z)
      const y=Math.round((canvas.height-box.h*z)/2-box.y*z)
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(unit.image,sx,sy,w,h,x,y,Math.round(w*z),Math.round(h*z))
    }
    if(!frozen||loading)requestAnimationFrame(paint)
  }
  requestAnimationFrame(paint)
}
