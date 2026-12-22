import { byId } from '../data/world.js'
import { actor, box, c, glow, ink } from './sprites.js'
import { classes } from '../data/classes.js'
import { state } from '../engine/state.js'

const elementColors = ['#ff984e','#84deff','#83ed93','#d0abff','#ffed92','#ed88ff']

function paintBattle(ms){
  const d=state.duel,age=Math.max(0,ms-d.start),death=d.dead&&age>=d.end
  const hero=age<760||!state.run.life,t=hero?age:age-760,blocked=!hero&&d.stop
  const lead=hero?1:-1,impact=t-330,dist=blocked||death?0:Math.pow(Math.sin(Math.PI*Math.min(1,t/700)),3)*104
  const recoil=blocked||death||impact<0?0:10*Math.sin(Math.PI*Math.min(1,impact/240))
  const hue=hero?elementColors[state.run.element]??(d.skill<0?'#ffda89':['#6dffdc','#92cfff','#ff884e','#f192ff','#bb98ff'][state.player.hero]):'#ff657e'
  function fighter(right){
    const id=right?byId.get(state.run.mob).sprite:classes[state.player.hero][1],attacking=right!==hero,fallen=death&&(right?!state.run.life:state.run.hp<=0)
    const x=(right?263:97)+lead*(attacking?dist:recoil)
    let pose='breathing',phase=ms/1800%1
    if(fallen){
      pose='death';
      phase=(age-d.end)/1180;
      if(phase>=1)return
    }
  else if(!death&&!blocked&&attacking&&t<700){pose='attack';phase=t/700}
  else if(!death&&!blocked&&!attacking&&impact>=0&&impact<220){pose='hit';phase=impact/220}
    box(x-25,114,50,4,ink)
    actor(id,Math.round(x),right,ms,pose,phase)
  }
  fighter(hero);
  fighter(!hero)
  if(death){
    let u=Math.min(1,(age-d.end)/1450),x=state.run.life?97:263
    c.save();
    c.globalAlpha=4*u*(1-u)
    for(let i=0;i<22;i++)box(x+Math.sin(i*7)*(8+26*u),110-u*(35+i*13%75),2,2,i%2?'#ffe6ad':'#bf98ff')
    c.restore();
    return
  }
  if(!hero&&d.revive&&impact>=0){
    glow(97,83,65,'#ff9529cc');
    for(let i=0;i<18;i++)box(71+i*17%55,110-(impact*.2+i*7)%80,2,4,'#ffeb96')
  }
  if(hero&&d.twice&&impact>=110&&impact<350){
    let u=(impact-110)/240
    for(let i=0;i<22;i++)box(237+i*2+Math.sin(i*2)*3,46+i*2+u*10,4,3,i%3?'#befaff':'#a091ff')
  }
  if(!blocked&&t>160&&t<350){
    const x=(hero?150:210)+lead*(t-160)*.53
    glow(x,82,21,hue+'99')
    for(let i=0;i<7;i++)box(x-lead*i*5,80+Math.sin(i+t*.04)*3,8-i,8-i,i?hue:'#fff')
  }
  if(impact>=0&&impact<420){
    const x=hero?263:97,u=impact/420
    c.save();
    c.globalAlpha=Math.min(1,3*(1-u))
    if(!blocked)for(let i=0;i<14;i++){
      let a=i*2.4,l=(8+u*42)*(i%2?.65:1);
      box(x+Math.cos(a)*l,78+Math.sin(a)*l,3,3,i%2?hue:'#fff')
    }
    c.textAlign='center';
    c.font=hero&&d.crit?'bold 16px monospace':'bold 13px monospace'
    const hits=hero?d.hits:d.enemyHits
    const split=hits?.length>1
    const text=split?(hero&&d.crit?'CRIT ':'')+'−'+hits.slice(0,1+Math.floor(impact/110)).join(' −'):blocked?d.stop:hero&&d.twice?'−'+state.run.lastDamage/2+(impact>110?' ×2':''):(hero&&d.crit?'CRIT ':'')+'−'+(hero?state.run.lastDamage:state.run.lastHit)
    c.lineWidth=3;
    c.strokeStyle=ink;
    c.strokeText(text,x,47-u*24);
    c.fillStyle=blocked?'#98ffe0':hue;
    c.fillText(text,x,47-u*24);
    c.restore()
  }
}


export { paintBattle }
