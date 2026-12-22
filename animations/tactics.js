import { c,box,glow } from './sprites.js'
import { state } from '../engine/state.js'

const hues=['#57eed3','#8bcfff','#ff914f','#ed8aff','#b2a0ff']
export function paintTactics(age,duel){
  if(!state.run?.tactical||!state.mode||age<0||age>1540)return
  const time=age-(duel?330:0)
  const skill=duel?duel.skill:state.lastSkill
  c.save()
  c.textAlign='center'
  c.font='bold 10px monospace'
  if(time>=0&&time<360&&skill>=0&&!duel?.skip){
    const u=time/360,color=hues[state.player.hero]
    c.globalAlpha=1-u
    glow(267,86,20+28*u,color+'88')
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+u
      box(267+Math.cos(a)*u*38,83+Math.sin(a)*u*29,3,3,color)
    }
  }
  const log=state.combatLog??[]
  for(const side of ['hero','foe']){
    const x=side==='hero'?90:267
    const entries=log.filter(e=>e.side===side)
    const blocked=entries.some(e=>e.id==='shield')
    const healing=entries.filter(e=>['regen','Heal'].includes(e.id)).reduce((n,e)=>n+e.amount,0)
    const t=time-(duel&&side==='hero'&&blocked&&entries.some(e=>e.id==='shield'&&e.amount<0)?760:0)
    if(t<0||t>460)continue
    const u=t/460
    c.globalAlpha=1-u
    if(blocked){
      c.strokeStyle='#79dfff'
      c.lineWidth=2
      c.beginPath()
      c.arc(x,83,26+u*12,0,2*Math.PI)
      c.stroke()
    }
    if(healing){
      c.fillStyle='#82ffd0'
      c.fillText('+'+healing+' HP',x,42-u*25)
    }
    if(!duel&&side==='foe'&&state.lastCrit){
      c.fillStyle='#ffe38c'
      c.fillText('CRIT',x,60-u*22)
    }
  }
  c.restore()
}
