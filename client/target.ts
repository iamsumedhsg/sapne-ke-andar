import type {Art} from './art'

// Local XY plane, centered on the point of interaction.
export function target(a:Art,r:number,time:number){
  const pulse=.5+.5*Math.sin(time*5)
  a.glow(0,0,0,r,'#ffcb00')
  a.ring(0,0,0,r,r*(.04+.016*pulse),'#ffeb39')
  for(let i=0;i<4;i++){
    a.push(0,0,0,0,0,i*Math.PI/2+.16*time)
    a.star(0,r,.035,r*(.09+.055*pulse),'#fffab2')
    a.pop()
  }
}
