import type { Game, MatchStats } from './game.ts'

const categories:[keyof MatchStats,string,string][]=[
  ['noise','Sabse Zyada Shor','noise point'],
  ['falls','Professional Faller','fall'],
  ['rescues','Sapno Ka Lifeguard','rescue'],
  ['singing','Lori Legend',''],
  ['pillows','Pillow Pehelwan','pillow'],
  ['keys','Chabi Chor','key']
]

export function awards(g:Game){
  const result:{title:string,name:string,detail:string}[]=[]
  for(const [metric,title,unit] of categories){
    // Compare singing at display precision so sub-frame differences don't break ties.
    const scores=g.players.map(({stats})=>
      metric==='singing'?Math.round(stats.singing*10)/10:stats[metric])
    const best=Math.max(0,...scores)
    if(!best)continue
    const winners=g.players.filter((_,i)=>scores[i]===best)
    const name=winners.map(p=>p.name).join(' & ')
    const value=metric==='singing'?best+'s singing':best+' '+unit+(best===1?'':'s')
    result.push({title,name,detail:value+(winners.length>1?' each':'')})
    if(result.length===4)break
  }
  return result
}
