import { effectsFor, strikeDamage } from './effects.js'
import { damage } from '../combat/damage.js'
import { classes } from '../data/classes.js'
import { currentHero, rank, tree, starterTrees } from '../engine/progression.js'
import { state } from '../engine/state.js'
import { stats } from '../inventory/equipment.js'
import { modal } from '../ui/controls.js'
import { skillMenu } from '../ui/presentation.js'
import { render } from '../ui/presentation.js'

function points(){
  return 2*rank()-tree().lv.reduce((n,v)=>n+v,0)
}
export function skillEffects(i,n=tree().lv[i]||1){
  return effectsFor(currentHero().skills[i],n)
}
function talent(i,n=tree().lv[i]||1){
  const {name,description,cd}=currentHero().skills[i]
  const values=skillEffects(i,n)
  let effect=description.replace(/\{(\w+)\}/g,(_,key)=>values[key])
  if(values.bonus&&!description.includes('{bonus}'))effect+=' · +'+values.bonus+' damage'
  return {name,effect,cd}
}
function unlockedSkill(i){
  const skill=currentHero().skills[i]
  return !!skill && (skill.requires==null || tree().lv[skill.requires]>0)
}
function trainSkill(i){
  if(state.run||points()<1||!unlockedSkill(i)||tree().lv[i]>=currentHero().skills[i].max)return
  const t=tree()
  if(!t.lv[i]&&currentHero().skills[i].cd&&t.bar.length<3)t.bar.push(i)
  t.lv[i]++
  render();
  skillMenu()
}
function slotSkill(i){
  const t=tree()
  if(state.run||!currentHero().skills[i]?.cd||!t.lv[i])return
  if(t.bar.includes(i))t.bar=t.bar.filter(x=>x!==i)
 else if(t.bar.length<3)t.bar.push(i)
  render();
  skillMenu()
}
function refundSkills(){
  if(state.run)return
  state.player.trees[state.player.hero]=starterTrees()[state.player.hero];
  render();
  skillMenu()
}
function heroHit(i){
  const raw=Math.max(1,stats()[0]-(state.run.shell||0))
  return strikeDamage(skillEffects(i),damage(),raw,state.run)
}

function selectHero(i){
  if(state.run||!classes[i])return;
  state.player.hero=i;
  modal.close();
  state.msg=classes[i][0]+' · '+classes[i][2];
  render()
}

export { starterTrees, tree, points, talent, unlockedSkill, trainSkill, slotSkill, refundSkills, heroHit, selectHero }
