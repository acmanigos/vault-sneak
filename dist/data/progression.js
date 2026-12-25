// Percentages for the early-access economy. Index weapon tables by target level.
export const economy = {
  classicBossRest:[0,0,0,2,2,2,2],
  gear:33, scouting:5, boss:20, elite:10, guaranteedChest:6,
  relic:{normal:25,elite:40,apex:60,guaranteed:4},
  tiers:[36,63,84,96,108,120],
  shards:{normal:1,elite:2,boss:2,apex:3},
  facilityCosts:[[50,150,225,350,500],[75,150,225,350,500],[75,150,225,350,500]],
  goldStep:20, caps:[0,3,6,10,10,10],
  success:[0,100,100,100,90,90,90,80,80,80,65],
  cost:[0,0,0,0,1,1,1,2,2,2,3],
  guaranteedAttempt:3
}

export function shardCount(run){
  const key=run.apex?'apex':run.room===3?'boss':run.elite?'elite':'normal'
  return economy.shards[key]
}

export function upgradeOffer(player,id,element){
  const target=(player.upgrades[id]||0)+1
  if(target>10)return null
  const attempt=(player.misses?.[id]||0)+1
  const extra=Math.max(0,player.workshop[0]-3)
  const chance=attempt>=economy.guaranteedAttempt?100:Math.min(100,economy.success[target]+extra*5)
  const gold=economy.goldStep*target*(10-extra)/10, shards=economy.cost[target]
  const locked=target>economy.caps[player.workshop[0]]
  return {target,attempt,chance,gold,shards,locked,
    ready:!locked && player.gold>=gold && (player.shards?.[element]??0)>=shards}
}
