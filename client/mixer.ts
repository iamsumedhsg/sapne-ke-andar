import './mixer.css'
import {icon} from './icons'

export function setupMixer(onChange:(music:number,effects:number,muted:boolean)=>void){
  const mixer=document.querySelector<HTMLDialogElement>('#mixer')!
  const button=document.querySelector<HTMLButtonElement>('#audio')!
  const mute=mixer.querySelector<HTMLButtonElement>('#mix-mute')!
  let muted=localStorage.mute==='true'

  function slider(id:string,key:string){
    const input=mixer.querySelector<HTMLInputElement>('#'+id)!
    const output=mixer.querySelector<HTMLOutputElement>('output[for="'+id+'"]')!
    const stored=localStorage.getItem(key)
    if(stored?.trim()&&Number.isFinite(Number(stored)))input.value=stored
    function display(){
      const percent=input.value+'%'
      input.style.setProperty('--level',percent)
      input.setAttribute('aria-valuetext',percent)
      output.value=percent
    }
    display()
    input.oninput=()=>{
      display()
      localStorage.setItem(key,input.value)
      publish()
    }
    return input
  }
  const music=slider('music','dreamMusic')
  const effects=slider('effects','dreamEffects')
  function publish(){
    onChange(music.valueAsNumber/100,effects.valueAsNumber/100,muted)
  }
  function reflect(){
    button.innerHTML=icon(muted?'muted':'sound')
    button.ariaLabel=button.title=muted?'Sound settings (muted)':'Sound settings'
    mute.innerHTML=icon(muted?'sound':'muted')+(muted?'Unmute all':'Mute all')
    mute.classList.toggle('primary',muted)
    publish()
  }
  mute.onclick=()=>{
    muted=!muted
    localStorage.mute=String(muted)
    reflect()
  }
  button.onclick=()=>mixer.showModal()
  mixer.querySelector<HTMLButtonElement>('#mix-close')!.onclick=()=>mixer.close()
  mixer.onclick=e=>{if(e.target===mixer)mixer.close()}
  // Native range keys and dialog dismissal stay local. Let keyup through so
  // keys held when the mixer opened are still released by Movement.
  mixer.onkeydown=e=>e.stopPropagation()
  reflect()
}
