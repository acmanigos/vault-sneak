// Each threshold replaces the previous value of the same perk.
export const tracks={
  regular:[
    {at:1, perk:'discovery', label:'Discovery'},
    {at:10, perk:'damage', value:5, label:'+5% direct damage'},
    {at:25, perk:'material', value:10, label:'+10% kill materials'},
    {at:50, perk:'damage', value:10, label:'+10% direct damage'},
    {at:100, perk:'badge', label:'Hunter crest'}
  ],
  boss:[
    {at:3, perk:'gold', value:10, label:'+10 gold'},
    {at:5, perk:'bonus', value:1, label:'+1 dungeon material'},
    {at:10, perk:'relic', value:5, label:'+5 points to relic chance'},
    {at:25, perk:'badge', label:'Sovereign crown'}
  ]
}
export const trackFor=m=>m.boss?tracks.boss:tracks.regular
export const killsFor=(p,m)=>p.mastery?.[m.id]?.kills??0
export function perks(p,m,kills=killsFor(p,m)){
  const earned={}
  for(const step of trackFor(m)){
    if(kills<step.at)break
    earned[step.perk]=step.value??true
  }
  return earned
}
