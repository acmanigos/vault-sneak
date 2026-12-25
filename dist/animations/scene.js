import { paintExpansion } from './expansion.js'
import { dungeons } from '../data/dungeons.js'
import { paintTactics } from './tactics.js'
import { byId } from '../data/world.js'
import { paintBattle } from './battle.js'
import { actor, box, c, chest, glow, ink, sprite } from './sprites.js'
import { tickBattle } from '../combat/battle.js'
import { classes } from '../data/classes.js'
import { state } from '../engine/state.js'
import { pos } from '../engine/stealth.js'
import { $ } from '../ui/controls.js'

const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function originalRoom(t){
  box(0,0,360,138,ink);
  for(let j=0;j<8;j++)for(let i=-1;i<13;i++){
    let x=i*30+(j%2)*15,y=j*14;
    box(x,y,29,13,['#282039','#322644','#221d35'][(i+2+j*7)%3]);
    box(x,y,28,1,'#433452');
    box(x+4,y+4,5,2,'#211c31')
  }
  for(let a=0;a<3;a++){
    let x=77+a*103;
    for(let i=0;i<=43;i++){
      let y=51-Math.floor(Math.sqrt(43*43-i*i));
      for(let sign of [-1,1]){
        let u=x+i*sign;
        box(u,y-7,1,112-y,'#514465');
        box(u,y-5,1,108-y,'#372c51');
        box(u,y,1,103-y,'#171432');
        box(u,y+6,1,96-y,'#282354');
        box(u,57,1,45,'#423677');
        box(u,78+Math.round(8*Math.sin(u*.13)),1,38,'#211c47')
      }
    }
    for(let i=0;i<17;i++)box(x-31+i*23%62,24+i*13%43,1,1,'#bdadff');
    if(a===1){
      glow(x,41,35,'#a285ff99');
      for(let j=-12;j<=12;j++){
        let w=Math.round(Math.sqrt(144-j*j));
        box(x-w,41+j,2*w,1,'#fff3ce')
      }
      for(let j=0;j<3;j++)box(147+14*j,50+j*4,27,2,'#62509c')
    }
  }
  for(let x of [25,128,231,334]){
    for(let j=0;j<8;j++){
      box(x-9,j*14,19,13,'#493855');
      box(x-6,j*14,10,13,'#30263f');
      box(x-9,j*14,18,1,'#62506a')
    }
    for(let y of [0,96]){
      box(x-14,y,29,12,'#2a203a');
      box(x-14,y,29,3,'#665173')
    }
  }
  for(let j=0;j<4;j++)for(let i=-1;i<11;i++){
    let x=i*39+j%2*20;
    box(x,104+j*9,38,8,j?'#30263f':'#4f405a');
    box(x,104+j*9,37,1,'#72576a')
  }
  for(let x of [60,300]){
    box(x-2,68,4,22,'#6a3b32');
    box(x-6,66,12,5,'#c68743');
    glow(x,60,42,'#ff782b99');
    for(let j=0;j<7;j++)box(x-6+j,55+Math.sin(t*11+j)*3+j,2*(7-j),12,['#e54c25','#ff7326','#ff9321','#ffb71d','#ffdd64','#ffffbb','#ffffbb'][j]);
    for(let i=0;i<6;i++)box(x+Math.sin(i*6.8+t*3)*6,56-(t*15+i*5)%30,1,2,'#ffb334')
  }
}

function frame(ms){
  tickBattle(ms);
  let t=ms/1000,age=ms-state.stamp,open=state.run&&state.run.clear;
  const area=state.run&&dungeons[state.player.area]
  if(area?.scene)paintExpansion(area.scene,still?0:t)
  else originalRoom(t)
  if(!state.run){
    for(let x of [7,268]){
      box(x,9,85,96,'#1b1225');
      for(let j=0;j<3;j++){
        for(let i=0;i<11;i++){
          let h=9+(i*13+j*7)%14;
          box(x+5+i*7,35+j*30-h,6,h,['#875148','#644373','#985331','#436074'][(i+j)%4]);
          box(x+5+i*7,31+j*30,6,1,'#deab65')
        }
        box(x,35+j*30,85,4,'#653c32');
        box(x,35+j*30,85,1,'#ba7858')
      }
      glow(x+40,85,49,'#ff963943')
    }
    box(95,111,170,16,'#662649');
    box(95,113,170,2,'#dfa558');
    box(95,124,170,1,'#dfa558');
    for(let j=0;j<Math.min(30,4+state.player.stash.reduce((a,b)=>a+b));j++){
      let x=215+j*17%68,y=117-j*11%10;
      box(x,y,6,3,'#c48230');
      box(x,y,6,1,'#ffe782')
    }
    for(let k=0;k<3;k++)for(let n=0;n<Math.min(3,state.player.workshop[k]);n++){
      let x=[15,278,278][k]+n*23,y=k===2?61:91;
      box(x-2,y-12,18,16,'#221833');
      box(x,y-8,14,10,['#ef9b53','#69ecd3','#c18df7'][k]);
      box(x+4,y-12,6,5,'#fee0a2');
      box(x+2,y-6,4,3,'#fff5d5');
      glow(x+7,y-4,14,['#ffa23055','#64efda55','#bc8aff55'][k])
    }
    glow(153,71,73,'#8b63ec99');
    actor(classes[state.player.hero][1],155,false,ms,'idle')
  }else{
    if(area.tint)box(0,0,360,138,area.tint);
    if(state.duel){
      paintBattle(ms);
      paintTactics(ms-state.duel.start,state.duel)
      requestAnimationFrame(frame);
      return
    }
    box(50,113,65,6,ink);
    box(243,113,65,6,ink);
    let attack=state.mode==='both'||state.mode==='strike',hurt=state.mode==='both'||state.mode==='hurt';
    let lunge=age<580?Math.sin(age/580*Math.PI):0;
    actor(classes[state.player.hero][1],80+Math.round(lunge*(attack?95:state.mode==='loot'?55:0)),false,ms,attack?'attack':hurt?'hit':'idle');
    if(state.run.life)actor(byId.get(state.run.mob).sprite,277-Math.round(lunge*(hurt?76:0)),true,ms,hurt?'attack':attack?'hit':'idle');
    let needle=$('needle');
    if(needle)needle.style.left=pos(ms)+'%';
  }
  c.save();
  if(state.run){c.translate(23,39);c.scale(.67,.67)}
  glow(235,87,42,open?'#ffbc43cc':'#ffae343d');
  let palette={k:ink,w:'#fffdca',g:'#d07a27',y:'#ffcf58',b:'#6c3123',r:'#ad4727',h:'#ed8240'};
  sprite(209,69-(open?13:0),chest.slice(0,7),palette);
  sprite(209,90,chest.slice(7),palette);
  if(open){
    box(210,77,51,13,'#ffca38');
    box(211,80,49,6,'#fff9ab');
    for(let i=0;i<7;i++){
      let x=214+i*6,y=69-(i*9+t*20)%36;
      box(x,y,5,7,'#ffb432');
      box(x+1,y,2,5,'#ffff96')
    }
  }
  for(let i=0;i<12;i++){
    let x=201+i*47%72,y=98-(t*8+i*17)%43;
    box(x,y,1,2,'#ffdf78')
  }
  c.restore();
  if(state.run&&age>=0&&age<800){
    c.save();
    c.font='bold 10px monospace';
    c.globalAlpha=Math.min(1,(800-age)/300);
    c.fillStyle='#ffe390';
    if(state.run.lastDamage)c.fillText('−'+state.run.lastDamage,267,48-age/24);
    c.fillStyle='#ff847f';
    if(state.run.lastHit)c.fillText('−'+state.run.lastHit,73,48-age/24);
    c.restore()
  }
  paintTactics(age,null)
  if(state.run&&(state.mode==='hurt'||state.mode==='both')&&age<240)box(0,0,360,138,'#ff303045');
  requestAnimationFrame(frame)
}

export { frame }
