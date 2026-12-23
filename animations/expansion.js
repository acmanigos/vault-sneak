import { box, glow, ink } from './sprites.js'

// Draw in the same 360 x 138 pixel space as the original rooms.
function diamond(x,y,r,color){
  for(let i=-r;i<=r;i++)box(x-r+Math.abs(i),y+i,1+2*(r-Math.abs(i)),1,color)
}
function court(t){
  box(0,0,360,104,'#105675')
  for(let i=0;i<8;i++)box(0,i*13,360,13,['#27989d','#208b98','#197d8b','#1a7084','#15637a','#16546f','#163f61','#132f50'][i])
  for(let i=0;i<6;i++){
    const x=i*74+12*Math.sin(t*.4+i)
    for(let j=0;j<32;j++)box(x-j*2,j*3,15+i%3*9,3,'#8ffff515')
    box(x,3+i%3*4,34,2,'#92fff449')
  }
  for(let i=0;i<12;i++){
    const x=i*33-14,y=59+Math.round(16*Math.sin(2*i))
    box(x,y,15,104-y,'#144665')
    box(x-3,y,21,4,'#1c5872')
    box(x-2,y-3,12,3,'#22657b')
  }
  for(let i=0;i<9;i++){
    const x=380-(t*10+i*19)%440,y=19+i*7%27+Math.sin(t+i)*2
    box(x,y,6,2,'#17516a')
    box(x+6,y-1,2,4,'#17516a')
  }
  for(const x of [15,121,239,345]){
    box(x-10,0,21,105,'#0d253e')
    for(let j=0;j<7;j++){
      box(x-8,j*16,16,14,'#21435c')
      box(x-8,j*16,3,14,'#2d6072')
      box(x+4,j*16,4,14,'#152f49')
      box(x-6,j*16,11,2,'#377182')
    }
    for(const y of [0,12,91,99]){
      box(x-14,y,29,7,'#102337')
      box(x-14,y,29,2,'#b18e5a')
      box(x-13,y+2,27,2,'#65465a')
    }
    glow(x,38,20,'#32ecdf99')
    diamond(x,38,7,'#ae8663')
    diamond(x,38,5,'#143357')
    diamond(x,38,3,'#80fff2')
    for(let k=0;k<4;k++){
      const height=16+(x+k*13)%19
      for(let y=0;y<height;y+=3)box(x-13+k*7+Math.sin(y*.26+t+k)*3,y,3,3,'#123e4b')
    }
  }
  for(let i=0;i<33;i++){
    const x=(i*73)%360+3*Math.sin(i+t),y=103-(i*31+t*(5+i%7))%110
    if(i%4===0)box(x-1,y-1,4,4,'#72fffa32')
    box(x,y,1,2,'#b4fff5')
  }
}
function spire(t){
  box(0,0,360,106,'#30275b')
  const sky=['#413168','#543872','#764d87','#975784','#bf708a','#f49584','#ffbd88']
  sky.forEach((color,i)=>box(0,19+i*12,360,14,color))
  glow(177,46,58,'#ffc37599')
  for(let y=-22;y<=22;y++){
    const w=Math.round(Math.sqrt(484-y*y))
    box(177-w,46+y,w*2+1,1,y>9?'#ffce85':'#fff2af')
  }
  for(let i=0;i<24;i++){
    const x=430-(i*83+t*(5+i%3*3))%545,y=(i*41)%61
    box(x,y,68,4,'#493463')
    box(x+18,y-4,29,4,'#493463')
    box(x+8,y+4,56,1,'#ce8294')
  }
  for(let i=0;i<17;i++){
    const x=i*23-5,y=56+(i*37)%28
    box(x-5,y,11,107-y,'#513960')
    for(let j=0;j<7;j++)box(x-j,y-14+2*j,2*j+1,2,'#513960')
    box(x-1,y+4,2,5,'#ffb784')
  }
  for(const x of [18,129,231,342]){
    box(x-8,47,17,61,'#211d40')
    box(x-6,47,5,57,'#44356a')
    for(const y of [45,53,89,98]){
      box(x-12,y,25,6,ink)
      box(x-11,y,23,2,'#a67893')
    }
    const y=30+3*Math.sin(t*1.8+x)
    glow(x,y,21,'#876affbd')
    diamond(x,y,8,'#472876')
    diamond(x,y,6,'#9e79ff')
    diamond(x,y,3,'#e1ffff')
    for(let i=0;i<8;i++)box(x+2*Math.sin(i*2+Math.floor(t*9)),y+7+i,2,2,'#ddcaff')
  }
  for(let i=0;i<48;i++){
    const y=(i*31+t*75)%115,x=(i*73+390-y*.5)%360
    box(x,y,1,2,'#ebeeff85')
    box(x-1,y+2,1,2,'#ebeeff85')
  }
}
export function paintExpansion(scene,time){
  const water=scene==='court'
  if(water)court(time)
  else spire(time)
  box(0,104,360,34,ink)
  for(let j=0;j<3;j++)for(let i=-1;i<10;i++){
    const x=i*40+j%2*20,y=104+j*9
    box(x,y,39,8,water?'#18374c':'#372c51')
    box(x,y,39,2,water?'#377282':'#785481')
    box(x+6,y+3,11,1,water?'#245264':'#50416a')
  }
  box(0,104,360,1,water?'#76e6cf':'#ffc097')
  for(let i=0;i<18;i++)diamond(i*21,132,2,water?'#319292':'#9667bb')
}
