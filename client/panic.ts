import type { Player } from '../shared/game'
import type { Art } from './art'
import { hero } from './characters'

const { PI, sin, cos, abs, min } = Math
const ink = '#281433', white = '#fffdf3'

function startled(a: Art, slot: number, t: number) {
  // Follow the idle pose in hero(), so the close-up keeps each player's outfit.
  const beat = t + slot * 2
  const breath = sin(beat * 3.4)
  const head = 1.193 + .011 * (1 + breath)
  a.push(0, -head)
  hero(a, slot, t, 0, false, false, false, false)
  a.pop()
  a.push(0, 0, 0, .05 * sin(beat * 2), 0, .047 * breath)
  const glance = .045 * Math.tanh(9 * sin(beat * 2.8))
  const gasp = .21 + .043 * sin(11 * beat)
  for (const s of [-1, 1]) {
    a.push(s * .17, .025, .446, .31 * s)
    a.ball(0, 0, 0, .316, .346, .182, ink)
    a.ball(0, 0, .02, .298, .319, .18, white)
    a.ball(glance, .016, .109, .109, .137, .052, ink)
    a.ball(glance - .015, .043, .135, .032, .036, .02, white)
    a.push(.034 * s, .179 + .016 * sin(14 * beat), .036, 0, 0, -.322 * s)
    a.ball(0, 0, 0, .195, .054, .075, ink)
    a.pop()
    a.pop()
    // Flung beads of sweat follow a little ballistic arc away from the temples.
    for (let i = 0; i < 2; i++) {
      const f = (t * 1.6 + .5 * i + .16 * slot) % 1
      const size = sin(PI * f)
      if (size < .01) continue
      a.push(s * (.394 + .345 * f), .015 + .914 * f - 1.015 * f * f, .297,
        0, 0, -s * (.47 + f), size)
      a.ball(0, 0, 0, .08, .154, .087, '#3bddff')
      a.ball(-.014, .031, .029, .036, .055, .026, white)
      a.pop()
    }
  }
  a.push(0, -.225, .423, 0, .443)
  a.ball(0, 0, 0, .225, gasp, .103, ink)
  a.ball(0, -.277 * gasp, .037, .149, gasp * .307, .055, '#ff5368')
  a.box(0, .304 * gasp, .04, .088, .045, .031, white)
  a.pop()
  a.pop()

  const side = slot % 2 === 0 ? -1 : 1
  a.push(.427 * side, .439 + .046 * cos(7 * beat), .416, 0, 0, -.489 * side)
  a.ball(0, -.049, 0, .082, .082, .082, '#ffdf57')
  a.cyl(0, .102, 0, .027, .156, '#ffdf57', .059)
  a.pop()
}

type Vector = [number, number, number]

// Reserve the top of the sky for the rolling credits. Position each row in
// fractions of the camera frustum so a phone can show all four reactions.
export function panic(a: Art, players: Player[], t: number) {
  const aspect = innerWidth / innerHeight
  const height = 2 * Math.tan(a.camera.fov * PI / 360)
  const rows = players.length > 2 && aspect < .33 * players.length ? 2 : 1
  const columns = Math.ceil(players.length / rows)
  const scale = min(.363 / rows, aspect / (1.382 * columns))
  const eye: Vector = [0, 0, 8], target: Vector = [0, 0, 0]
  for (let i = 0; i < 42; i++) {
    const x = (i * .618034 % 1 - .5)
    const y = (i * .4319 % 1 - .5)
    if (abs(x) < .32 && y > .05) continue
    a.push(x * 12 * height * aspect, y * 12 * height, -4, 0, 0, i + t * .37)
    a.star(0, 0, 0, .086 + .043 * sin(t * 2 + i * 4), i % 3 ? white : '#ffdf57')
    a.pop()
  }
  players.forEach(({ slot }, i) => {
    const back = players.length - columns
    const row = back && i >= back ? 1 : 0
    const count = rows === 1 || row ? columns : back
    const distance = 8 - 2 * row
    const x = (i - back * row - (count - 1) / 2) * scale * 1.237
    const age = Math.max(0, t - i * .058)
    const leap = Math.exp(-age * 5) * cos(age * 17)
    const y = -.244 - (row - (rows - 1) / 2) * .24
      + scale * (.047 * sin(9 * age + i) - .39 * leap)
    const roll = .062 * sin(19 * age + i) + .094 * sin(3 * age + i)
    const size = distance * height
    a.push(x * size, y * size, eye[2] - distance,
      -Math.atan(x * height), Math.atan(y * height), roll, size * scale)
    startled(a, slot, age)
    a.pop()
  })
  return { eye, target }
}
