// Each site reuses the same command as its hideout menu.
const sites=[
  ['Guild','classesMenu()','#bf7be0','hall'],
  ['Library','journal()','#638df0','book'],
  ['Hunts','huntBoard()','#ca754c','board',2],
  ['Gate','choose()','#7ddfd8','gate'],
  ['Armory','switchTab(0)','#8099bf','shield'],
  ['Market','switchTab(1)','#e76783','stall'],
  ['Forge','switchTab(2)','#df6746','smith',0],
  ['Lab','switchTab(3)','#54c6af','flask',1]
]
function building(kind,hue,level){
  const ink='#17152e',wood='#945343',light='#ffd68a'
  let art=''
  function rect(x,y,w,h,c){art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
  function roof(x,y,w){
    for(let j=0;j<w/2;j++){
      rect(x+j,y-j,w-2*j,2,ink)
      rect(x+j+1,y-j,w-2*j-2,1,hue)
      rect(x+j+1,y-j,1,1,'#fff4b58c')
      rect(x+w/2,y-j,w/2-j,1,'#24153766')
    }
  }
  rect(2,29,36,2,'#100e256b')
  if(kind==='gate'){
    for(const x of [3,26]){
      rect(x,8,11,21,ink)
      rect(x+2,9,7,20,'#746695')
      rect(x+3,13,2,5,light)
      roof(x-1,10,14)
    }
    rect(13,12,14,17,ink)
    rect(15,18,10,11,hue)
    rect(17,16,6,12,hue)
    rect(17,19,6,10,'#3984ac')
    rect(19,22,2,7,'#e5fff6')
  }else if(kind==='board'){
    for(const x of [8,28])rect(x,9,4,21,wood)
    rect(5,10,30,15,ink)
    rect(7,12,26,11,wood)
    for(const x of [9,17,25]){
      rect(x,13,6,8,light)
      rect(x+1,16,4,2,'#a46044')
    }
    for(let i=0;i<5;i++)rect(3+i,10-i,34-2*i,1,hue)
  }else{
    if(kind==='smith'||kind==='flask'){
      rect(27,4,5,14,ink)
      rect(28,5,3,10,wood)
      rect(26,3,7,2,'#b28a8b')
      rect(29,0,3,2,'#cec6ff99')
    }
    rect(6,15,28,15,ink)
    rect(8,16,24,12,wood)
    for(const x of [9,26]){
      rect(x,19,5,7,ink)
      rect(x+1,20,3,4,light)
      rect(x+2,20,1,5,wood)
    }
    rect(16,20,8,10,ink)
    rect(18,22,4,8,kind==='smith'?'#ff8948':'#51304a')
    rect(21,25,1,1,light)
    if(kind==='stall'){
      for(let i=0;i<8;i++)rect(4+i*4,10,4,8+i%2,i%2?light:hue)
      rect(6,24,28,3,'#e49150')
    }else{
      roof(3,16,34)
      rect(15,9,10,10,ink)
      const signs={hall:'01110/11011/11111/11011/01010',book:'00000/11011/11011/11011/00100',shield:'11111/10101/10101/01110/00100',smith:'11111/01110/00100/01110/00000',flask:'01110/00100/01110/11111/01110'}
      signs[kind].split('/').forEach((row,y)=>[...row].forEach((v,x)=>{
        if(v==='1')rect(15+2*x,9+2*y,2,2,kind==='flask'?hue:light)
      }))
    }
  }
  if(level>=1)rect(4,29,32,2,'#a48472')
  if(level>=2)for(const x of [2,36]){
    rect(x,20,2,10,wood)
    rect(x-1,17,4,4,light)
  }
  if(level>=3){
    rect(6,2,1,12,light)
    rect(7,2,7,5,hue)
    rect(7,3,3,2,light)
  }
  if(level>=4)for(const x of [0,33]){
    rect(x,25,7,5,'#622f41')
    rect(x,25,7,2,'#ffbc54')
    rect(x+2,25,2,5,light)
  }
  if(level>=5)for(const x of [1,30]){
    rect(x+3,3,2,8,light)
    rect(x,6,8,2,light)
    rect(x+2,5,4,4,'#fffaed')
  }
  for(let j=0;j<level;j++)rect(8+j*5,30,3,2,'#ffeb87')
  return '<svg viewBox="0 0 40 32" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg>'
}

export function village(workshop,expanded=true){
  return '<details class=village'+(expanded?' open':'')+'><summary>Hideout map</summary><div class=lanes>'+
    sites.map(([name,action,hue,kind,index])=>{
      const level=workshop[index]
      return '<button data-action="'+action+'" style="--roof:'+hue+'">'+building(kind,hue,level)+
        '<span>'+name+(level==null?'':' '+level)+'</span></button>'
    }).join('')+'</div></details>'
}
