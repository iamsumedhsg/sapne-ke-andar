import { bossMusic, clock, lift, profile } from '../shared/boss'
import { cheering } from '../shared/cricket'
import { setupMixer } from './mixer'
import { Score,tuneFor } from './score'
import { claySounds } from './claySounds'
import { bedPos, distance, type Game, type Player } from '../shared/game'

let ctx:AudioContext|undefined, master:GainNode, mix:GainNode, air:AudioBuffer
let music:GainNode,fx:GainNode,score:Score|undefined
let muted=false,musicLevel=.52,effectsLevel=.8,desired=tuneFor()
const clips=['click','grab','thump','key','latch','step'] as const
type Clip=typeof clips[number]
const buffers=new Map<Clip,AudioBuffer>()

async function load(c:AudioContext,name:Clip){
  try{
    const response=await fetch('/audio/'+name+'.ogg')
    if(!response.ok)throw Error(response.statusText)
    buffers.set(name,await c.decodeAudioData(await response.arrayBuffer()))
  }catch(error){
    console.warn('Unable to load sound',name,error)
    const notice=document.getElementById('toast')!
    notice.hidden=false
    notice.textContent='Some sound effects could not load on this device.'
    window.setTimeout(()=>notice.hidden=true,4200)
  }
}
function sample(name:Clip,level:number){
  const buffer=buffers.get(name)
  if(!buffer||!ctx||muted||document.hidden)return
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer
  if(name==='grab')source.playbackRate.value=1.55
  gain.gain.value=level
  source.connect(gain).connect(mix)
  source.start()
}

function levels(){
  if(!ctx)return
  const now=ctx.currentTime
  master.gain.setTargetAtTime(muted||document.hidden?0:.91,now,.012)
  music.gain.setTargetAtTime(musicLevel,now,.025)
  fx.gain.setTargetAtTime(effectsLevel,now,.015)
  score?.play(muted||document.hidden||!musicLevel?null:desired)
}

setupMixer((music,effects,off)=>{
  musicLevel=music;effectsLevel=effects;muted=off
  if(!muted&&navigator.userActivation?.isActive)unlock()
  levels()
})
document.addEventListener('visibilitychange',levels)

function unlock(){
  if(muted || !window.AudioContext)return
  if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain()
    const limit=ctx.createDynamicsCompressor()
    limit.threshold.value=-10;limit.knee.value=6;limit.ratio.value=5
    master.connect(limit).connect(ctx.destination)
    music=ctx.createGain();music.connect(master)
    fx=ctx.createGain();fx.connect(master)
    mix=ctx.createGain();mix.connect(fx)
    air=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const samples=air.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    score=new Score(ctx,music)
    for(const clip of clips)void load(ctx,clip)
    levels()
    window.setInterval(()=>score?.schedule(),65)
  }
  if(ctx.state==='suspended')void ctx.resume()
  return ctx
}

export function pop(from=430,to=720,duration=.1,volume=.08){
  const c=unlock()
  if(!c)return
  const b=previous?.boss
  if(b&&(b.age<0||b.ending>=0||b.wake>=0))return
  const s=c.createOscillator(),g=c.createGain(),t=c.currentTime
  s.frequency.setValueAtTime(from,t)
  s.frequency.exponentialRampToValueAtTime(to,t+duration)
  g.gain.setValueAtTime(volume,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  s.connect(g);g.connect(mix);s.start();s.stop(t+duration)
}
document.addEventListener('click',e=>{
  if((e.target as Element).closest('button')){
    pop(420,650,.088,.05)
    sample('click',.105)
  }
})
document.addEventListener('keydown',unlock)
document.addEventListener('pointerdown',unlock,{passive:true})
document.addEventListener('touchend',unlock,{passive:true})

export function soundtrack(g?:Game){
  const tune=tuneFor(g)
  if(tune!==desired){desired=tune;levels()}
}

export function dive(){
  if(!unlock())return
  sweep('air',320,2850,.68,.133)
  sweep('sine',207,74,.9,.068)
  sweep('air',2650,270,.64,.128,.44)
  for(let i=0;i<5;i++)sweep('sine',580+i*100,920+i*170,.18,.023,.08*i)
}

export function result(win:boolean,photo=false){
  if(!unlock())return
  if(photo){
    sweep('air',3900,670,.083,.23)
    sweep('triangle',630,132,.054,.054,.073)
    sweep('air',2300,440,.09,.12,.121)
  }else if(win){
    pop(360,1320,.48,.09)
    sweep('air',460,2600,.48,.1,.12)
    sweep('sine',670,1660,.45,.056,.23)
  }else{
    sweep('triangle',306,180,.32,.069)
    sweep('triangle',183,62,.49,.07,.27)
    sweep('air',720,116,.47,.073,.3)
  }
}

// Filtered air for breath and fabric, short pitch sweeps for cartoon impacts.
function sweep(kind:OscillatorType|'air',from:number,to:number,duration:number,level:number,delay=0){
  if(!ctx)return
  const c=ctx,t=c.currentTime+delay,gain=c.createGain()
  const source=kind==='air'?c.createBufferSource():c.createOscillator()
  let frequency:AudioParam
  if('buffer' in source){
    source.buffer=air
    source.loop=true
    const filter=c.createBiquadFilter()
    filter.type='bandpass'
    filter.Q.value=1.8
    frequency=filter.frequency
    source.connect(filter).connect(gain)
  }else{
    source.type=kind as OscillatorType
    frequency=source.frequency
    source.connect(gain)
  }
  frequency.setValueAtTime(from,t)
  frequency.exponentialRampToValueAtTime(to,t+duration)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level,t+duration*.22)
  gain.gain.linearRampToValueAtTime(level*.72,t+duration*.55)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  gain.connect(mix)
  source.start(t)
  source.stop(t+duration)
}

function tick(tock:boolean,volume:number,delay:number){
  const pitch=tock?720:1090
  sweep('air',4100,2000,.033,volume*1.8,delay)
  sweep('triangle',pitch,pitch*.67,.045,volume,delay)
  sweep('sine',pitch*1.51,pitch*1.5,.15,volume*.25,delay+.014)
}
function bells(g:Game,old:Game){
  const b=g.boss!,last=old.boss!
  if(b.rings>last.rings){
    // A hammer rattles between two shells with slightly inharmonic overtones.
    for(let i=0;i<8;i++){
      const f=i%2?898:1097,delay=i*clock.ringing/9
      sweep('triangle',f*1.03,f,.19,.053,delay)
      sweep('sine',f*2.47,f*2.46,.23,.018,delay)
    }
    sweep('sine',145,42,.65,.12)
    sweep('air',1200,160,clock.ringing,.2)
    return
  }
  const now=lift(g),before=lift(old)
  if(now.boarding<0&&before.boarding>=0){
    sweep('air',370,1350,.55,.13)
    sweep('triangle',110,320,.58,.044)
  }
  // Faster, higher squeaks as the warning fills. Stop immediately on a save.
  const pulse=(charge:number)=>Math.floor(3*charge+4*charge**2)
  if(pulse(now.charge)>pulse(before.charge)){
    const pitch=390+400*now.charge
    sweep('sine',pitch,pitch*1.24,.115,.064)
    sweep('triangle',pitch*2.1,pitch*2,.085,.024)
  }
}

function pads(g:Game,old:Game){
  const b=g.boss!,last=old.boss!
  const flip=(age:number)=>Math.floor(age/clock.flipEvery)
  if(flip(b.age)>flip(last.age)){
    sweep('air',160,1250,clock.flipLength*.6,.12)
    sweep('air',1200,210,clock.flipLength*.55,.13,clock.flipLength*.45)
  }
  if(b.count===last.count&&last.pressed.length&&!b.pressed.length){
    sweep('triangle',395,120,.34,.075)
  }
}

function pillowPlaced(delay:number){
  // A soft fabric thump followed by the same bright chirp on every target.
  sweep('air',1300,200,.14,.21,delay)
  sweep('triangle',310,90,.11,.068,delay)
  sweep('sine',490,980,.16,.075,delay+.045)
}

function cooker(){
  // Steam builds behind a rattling pressure valve, then gives one last hiccup.
  sweep('air',850,5200,1.23,.31)
  sweep('sine',710,1480,.31,.09)
  sweep('sine',1240,1310,.84,.07,.16)
  sweep('sine',1253,1326,.87,.044,.15)
  sweep('air',4100,690,.65,.18,.77)
  sweep('triangle',1190,270,.37,.058,.86)
  sweep('sine',620,1230,.15,.069,1.52)
  sweep('air',2200,760,.26,.24,1.55)
}

function scold(){
  // A startled intake of breath and grumpy, cartoon speech-like inflections.
  sweep('air',260,2300,.39,.28)
  sweep('triangle',85,310,.32,.063)
  for(const [from,to,length,start] of [[95,180,.2,.15],[195,88,.27,.22],
    [157,183,.13,.38],[152,111,.16,.44],[125,228,.26,.51],[196,68,.45,.67]]){
    sweep('sawtooth',from,to,length,.044,start*clock.scold)
    sweep('sine',from*3,to*2,length,.042,start*clock.scold)
  }
}

let previous:Game|undefined
export function silence(){
  previous=undefined
  if(!ctx)return
  mix.gain.setTargetAtTime(0,ctx.currentTime,.006)
  mix=ctx.createGain()
  mix.connect(fx)
}
export function effects(g:Game,me:Player){
  // One set of cues per authoritative snapshot, independent of render rate.
  const old=previous
  if(old===g)return
  const reset=!old||old.code!==g.code||old.stage!==g.stage
  const b=g.boss,last=reset?undefined:old.boss
  const woke=b&&b.wake>=0&&(!last||last.wake<0)
  const won=b&&b.ending>=0&&(!last||last.ending<0)
  if(b&&(!last||last.phase!==b.phase||last.age<0&&b.age>=0||woke||won))silence()
  previous=g
  if(muted||ctx?.state!=='running'||document.hidden)return
  if(b){
    // Placement survives the room's phase resets. Schedule after silence()
    // so the last throw, bell and Snooze press are all audible.
    if(last&&!won)for(let i=0;i<b.placed-last.placed;i++)pillowPlaced(i*.085)
    if(b.age<0){
      const cue=bossMusic.introTick-clock.intro
      if(b.phase===1&&b.age>=cue&&b.age< -clock.lesson&&(!last||last.age<cue)){
        for(let i=0;i<4;i++)tick(false,.17*.48**i,.29*i)
      }
      return
    }
    if(b.wake>=0){
      if(woke){
        if(old&&last&&b.rings>last.rings)bells(g,old)
        scold()
      }
      return
    }
    if(b.ending>=0){
      if(last&&last.ending<clock.whistle&&b.ending>=clock.whistle)cooker()
      if(last)for(let i=0;i<g.players.length;i++){
        const landing=clock.whistle+2.52+i*.213
        if(last.ending<landing&&b.ending>=landing){
          sweep('air',840,145,.13,.09)
          sweep('triangle',117+i*31,61,.127,.062)
        }
      }
      if(last&&last.ending<clock.awards&&b.ending>=clock.awards){
        for(let i=0;i<10;i++)sweep('air',1370,420,.132,.085,i*.068)
      }
      return
    }
    const tickIndex=Math.floor(b.age*bossMusic.bpm[b.phase-1]/30)
    if(last&&tickIndex>Math.floor(last.age*bossMusic.bpm[b.phase-1]/30))tick(!!(tickIndex%2),.03,0)
    if(!old||!last)return
    if((me.bumps??0)>(old.players.find(p=>p.id===me.id)?.bumps??0)){
      sweep('triangle',140,510,.09,.1)
      sweep('sine',550,75,.3,.09,.07)
    }
    const {waves,warning}=profile(g)
    if(waves.some(start=>last.age<start&&b.age>=start)){
      sweep('air',250,1800,warning,.12)
      sweep('triangle',91,185,warning,.029)
    }
    const reversal=(age:number)=>Math.floor((age+clock.reverseWarning)/clock.reverse)
    if(b.phase===1&&g.difficulty==='hard'&&last.age>=0&&reversal(last.age)<reversal(b.age)){
      sweep('sawtooth',610,98,clock.reverseWarning,.023)
    }
    if(b.phase===2&&last.phase===2)bells(g,old)
    if(b.phase===3&&last.phase===3)pads(g,old)
    for(const p of g.players){
      const before=old.players.find(q=>q.id===p.id)
      if(!before||!!p.down===!!before.down)continue
      if(p.down){
        sweep('triangle',650,93,.48,.067)
        sweep('sine',300,940,.15,.064,.3)
      }else{
        sweep('sine',330,1090,.12,.1)
        sweep('sine',620,1580,.1,.055,.1)
      }
    }
  }
  if(reset||old.time>g.time)return
  claySounds(g,old,me,sweep,sample)
  if(g.keys.some((key,i)=>key.taken&&!old.keys[i]?.taken))sample('key',.112)
  if(b&&g.pillows.some((o,i)=>o.holder===me.id&&!old.pillows[i]?.holder))sample('grab',.12)
  if(g.pillows.some((p,i)=>p.thrownBy&&!old.pillows[i]?.thrownBy)){
    sweep('air',430,2100,.24,.17)
  }
  if(g.job.done&&!old.job.done){
    sweep('air',1500,160,.12,.21)
    sweep('sine',620,1740,.32,.044,.04)
  }
  if(g.sleep<25){
    if(old.sleep>=25||Math.floor(g.time/4)>Math.floor(old.time/4)){
      sweep('sine',124,52,.19,.078)
      sweep('sine',102,45,.24,.065,.22)
    }
  }else if(!b&&Math.floor(g.time/5.7)>Math.floor(old.time/5.7)){
    const proximity=Math.max(.16,1-distance(me,bedPos)/16)
    sweep('air',220,530,.86,.25*proximity)
    sweep('triangle',86,125,.79,.05*proximity)
    sweep('air',650,170,.72,.14*proximity,.75)
  }
  if(b)return
  if(g.alarm.mode==='active'&&(old.alarm.mode!=='active'||Math.floor(g.alarm.age*2)>Math.floor(old.alarm.age*2))){
    sweep('triangle',1280,960,.12,.043)
    sweep('triangle',1280,960,.12,.043,.17)
  }
  const e=g.event
  if(e.mode!=='active')return
  const start=old.event.mode!=='active'
  const repeat=(seconds:number)=>start||Math.floor(e.age/seconds)>Math.floor(old.event.age/seconds)
  if(g.stage===8&&cheering(g)&&!cheering(old)){
    sweep('triangle',645,90,.09,.14)
    sweep('air',470,1350,1.25,.28,.1)
    sweep('air',940,510,1.5,.16,.18)
  }else if(g.stage===6&&repeat(4.25)){
    sweep('air',1450,280,2,.14)
    sweep('sawtooth',340,277,.43,.022)
  }else if(g.stage===1&&repeat(35/9)){
    sweep('air',1400,980,.72,.088)
    sweep('sine',512,446,.67,.032)
    sweep('sine',536,481,.63,.018,.025)
  }else if(g.stage===2&&repeat(2.5)){
    const level=.022*Math.max(.15,1-distance(me,e)/14)
    sweep('sawtooth',243,352,.45,level)
    sweep('sawtooth',339,204,.43,level,.27)
  }else if(g.stage===3&&start){
    sweep('triangle',164,370,.48,.047)
    sweep('air',390,1050,.37,.11)
  }else if(g.stage===4&&repeat(5)){
    sweep('air',250,1200,1.2,.16)
    sweep('air',1010,230,1.2,.14,.54)
  }else if(g.stage===7&&repeat(5)){
    sweep('air',890,2220,.24,.083)
    sweep('triangle',417,852,.18,.032,.044)
    sweep('triangle',570,346,.29,.038,.18)
  }else if(g.stage===9&&repeat(3)){
    sweep('air',720,3000,.62,.131)
    sweep('air',2500,310,.52,.081,.5)
    sweep('triangle',202,124,.087,.055,.19)
  }else if(g.stage===5&&start){
    sweep('air',780,90,1,.29)
    sweep('triangle',130,35,.72,.075)
  }
}
