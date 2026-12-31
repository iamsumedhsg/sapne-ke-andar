export const difficulties = {
  easy: {
    label:'Halki Jhapki', name:'Easy', keys:2, drain:1, warning:6,
    recovery:'checkpoint', revives:0, returnDelay:2, hints:true,
    unlockAt:0, travel:0, revealRadius:0, twists:0,
    alarmEvery:0, alarmDelay:0, alarmRepeat:0
  },
  medium: {
    label:'Gehri Neend', name:'Medium', keys:3, drain:2, warning:3,
    recovery:'revive', revives:1, returnDelay:9, hints:false,
    unlockAt:2, travel:0, revealRadius:0, twists:1,
    alarmEvery:3, alarmDelay:1, alarmRepeat:20
  },
  hard: {
    label:'Kachchi Neend', name:'Hard', keys:4, drain:3, warning:1,
    recovery:'none', revives:0, returnDelay:0, hints:false,
    unlockAt:2, travel:1.35, revealRadius:4.5, twists:2,
    alarmEvery:1, alarmDelay:0, alarmRepeat:9
  }
} as const
export type Difficulty = keyof typeof difficulties
export const defaultDifficulty:Difficulty='medium'
export function isDifficulty(value:unknown):value is Difficulty {
  return typeof value==='string' && Object.hasOwn(difficulties,value)
}
export const rules=(game:{difficulty:Difficulty})=>difficulties[game.difficulty]

export const tuning={
  initialSleep:80, gateBonus:15, triggerAfter:18, impact:3,
  soloReturn:2.5, protection:3, alarmDuration:5, alarmDrainFactor:.5,
  boilingHalfWidth:2.35, belanRange:5.5, belanRate:1.28,
  valveHold:1.5, steamInterval:3, steamWarning:1.2, steamBlast:1,
  ballPeriod:4.5, shotAt:.5, cheerEnds:.95, cheerCost:5, saves:2,
  questionPeriod:5, questionRange:5, questionDuration:2, auntyReach:1.45,
  floodSpeed:.72, brakeHold:1.5, localSpeed:8,
  platformSpeed:.95, hiddenEvery:2
}
