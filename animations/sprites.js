import { variants } from '../data/hunting.js'
import { byId } from '../data/world.js'
import { units } from './sheets.js'
import { state } from '../engine/state.js'

const c=document.querySelector('canvas').getContext('2d'),ink='#110e22';
function box(x,y,w,h,color){
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
function glow(x,y,radius,col){
  let gr=c.createRadialGradient(x,y,0,x,y,radius);
  gr.addColorStop(0,col);
  gr.addColorStop(1,'transparent');
  box(x-radius,y-radius,radius*2,radius*2,gr)
}
function sprite(x,y,rows,palette,size=3){
  rows.forEach((line,j)=>[...line].forEach((k,i)=>{
    if(palette[k])box(x+i*size,y+j*size,size,size,palette[k])
  }))
}
// Original PNG sheets and plist rectangles from the supplied Duelyst unit pack.
units.forEach(u=>{u.image=new Image();u.image.src=u.url});
function actor(id,x,flip,ms,anim,phase){
  const u=units[id];
  if(!u.image.naturalWidth)return;
  const a=u.anim,age=ms-state.stamp,seq=a[anim],idx=phase===undefined?Math.floor(age/48):Math.floor(phase*seq.length);
  let [sx,sy,w,h]=seq&&idx>=0&&idx<seq.length?seq[idx]:a.breathing[Math.floor(ms/160)%a.breathing.length];
  let z=u.scale??(id>=21?(state.run?2:id===21?2:2.5):id===3?(state.run?2:3):id===2?1:[5,14,17].includes(id)?1.5:2);
  c.save();
  c.translate(x,116);
  c.scale(flip?-1:1,1);
  c.imageSmoothingEnabled=false;
  // Enemy actors face left. Canvas restore keeps the tint off the hero and HUD.
  const variant=flip&&state.run?.variant?variants[state.run.variant]:null
  const hue=flip&&state.run&&((byId.get(state.run.mob)?.hue??0)+(variant?.hue??0))
  if(variant&&anim!=='death'){
    glow(0,-35,48,variant.color+'66')
    const t=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:ms
    for(let i=0;i<8;i++){
      const x=Math.round(Math.sin(i*19+t/800)*38),y=-8-((i*31+t/22)%84)
      box(x,y,3,3,variant.color)
      if(state.run.variant===2&&i%2===0){
        box(x+1,y-2,1,7,'#fff8cb')
        box(x-2,y+1,7,1,'#fff8cb')
      }
    }
  }
  if(hue)c.filter='hue-rotate('+hue+'deg) saturate(1.45) brightness(1.12)'
  c.drawImage(u.image,sx,sy,w,h,-w*z/2,-(u.ground??[64,65,115,84,64,104,64,84,64,64,84,81,84,91,84,65,114,65,65,63,82,84,64,64,64][id])*z,w*z,h*z);
  c.restore()
}
const chest=[
'..kkkkkkkkkkkkkk..',
'.kyyyyyyyyyyyyyyk.',
'kywgbrrrhrhrbrgwyk',
'kygbhhhhhhhhhhbgyk',
'kggrrrrrrrrrrrrggk',
'kggrbbbbbbbbbbrggk',
'kyyyyyyyyyyyyyyyyk',
'kkkkkkggggggkkkkkk',
'kggrbrgywwygbrbggk',
'kygrbrgykkygbrbgyk',
'kggrbrgykkygbrbggk',
'kggbbbgykyygbbbggk',
'kggrrrrggggrrrrggk',
'kyyyyyyyyyyyyyyyyk',
'kkkkkkkkkkkkkkkkkk'];

export { c, ink, box, glow, sprite, actor, chest }
