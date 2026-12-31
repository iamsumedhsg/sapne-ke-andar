import type { Art } from './art'

const { PI, sin } = Math
const gold = '#ffbb36', bright = '#ffde72', brass = '#dc7822', bronze = '#98411e'
const red = '#da2041', berry = '#9d1c40', ink = '#311935', mint = '#25dfc7'

function crown(a: Art) {
  a.cyl(0, .26, 0, .78, .53, brass, .92)
  a.cyl(0, .27, 0, .81, .36, red, .93)
  a.cyl(0, .49, 0, .95, .12, gold)
  a.cyl(0, .08, 0, .85, .12, bright)
  for (let i = 0; i < 8; i++) {
    const height = i % 2 ? .58 : .91
    a.push(0, 0, 0, i * PI / 4)
    a.push(0, .49, .84, 0, .29)
    a.cyl(0, height / 2, 0, .35, height, gold, .048)
    a.ball(0, height, 0, .26, .26, .26, bright)
    a.pop()
    if (i !== 0) a.ball(0, .27, .87, .24, .25, .13, i % 2 ? bright : mint)
    a.pop()
  }
  a.ball(0, .395, 1.035, .725, .725, .42, bronze)
  a.star(0, .395, 1.245, .384, bright)
  a.star(0, .395, 1.318, .26, mint)
}

type Bells = { charge: number, stuffed: boolean[], ringing: boolean }

function bell(a: Art, t: number, side: number, tick: number, ring?: Bells) {
  const muffled = ring?.stuffed[side < 0 ? 0 : 1]
  const charge = !ring || muffled ? 0 : ring.ringing ? 1 : ring.charge
  const pulse = .5 + .5 * sin(13 * t)
  const shake = charge * charge * sin(t * 43) * (ring?.ringing ? .29 : .13)
  const enamel = muffled ? mint : charge > .7 ? '#ff354b' : charge > .3 ? '#ff7821' : gold
  a.push(2 * side, 2.2, 0, 0, 0, -.523 * side + .038 * tick + shake)
  a.cyl(0, -.49, 0, .17, 1.15, gold)
  a.push(0, 0, 0, 0, 0, 0, 1 + charge * (.087 + .069 * pulse))
  if (muffled) {
    // A pillow bulges out from under the lip. Show its piping even from behind.
    a.ball(0, -.346, 0, 2.49, 1.14, 2.34, '#fff5e0')
    a.ball(0, -.346, 0, 2.53, .14, 2.39, mint)
    for (const s of [-1, 1]) {
      a.star(0, -.371, s * 1.191, .257, gold)
      for (const z of [-1, 1]) a.ball(s, -.31, z * .64, .56, .47, .64, '#fff5e0')
    }
  } else {
    a.ball(0, -.76, 0, .5, .5, .5, red)
  }
  a.cyl(0, -.01, 0, .93, .17, bronze)
  a.cyl(0, .09, 0, 1.07, .18, muffled ? mint : brass)
  a.cyl(0, .15, 0, 1.085, .09, charge > .3 ? '#fffcca' : bright)
  a.cyl(0, .29, 0, 1, .23, brass, .83)
  a.cyl(0, .57, 0, .83, .34, enamel, .72)
  a.cyl(0, .85, 0, .72, .23, enamel, .45)
  a.cyl(0, 1.015, 0, .45, .11, bright, .18)
  a.ball(0, 1.11, 0, .39, .32, .39, bronze)
  a.ball(-.37, .8, .515, .17, .14, .17, bright)
  if (charge > 0) {
    // Growing halo and comic rays are visible from either side of the dial.
    a.push(0, .36, 0, 0, PI / 2)
    a.ring(0, 0, 0, .92 + charge * (.36 + .18 * pulse), .061, '#fffebb')
    a.pop()
    for (let i = 0; i < 8; i++) {
      a.push(0, 0, 0, i * PI / 4, 0, 0)
      a.push(0, .95, 1.047, 0, .798, 0, charge * (.8 + .46 * pulse))
      a.cyl(0, .35, 0, .028, .701, i % 2 ? '#fffed3' : '#ffcd23', .123)
      a.pop()
      a.pop()
    }
  }
  a.pop()
  a.pop()
}

// The hands double as a pair of spring-loaded mallets, hinged at his nose.
function hammer(a: Art, side: number, t: number) {
  const length = side < 0 ? 1.57 : 1.28
  a.push(0, -.1, 1.26, 0, 0, side * (1.145 + .13 * sin(t * PI + side * PI / 2)))
  a.cyl(0, -length / 2, 0, .104, length, ink)
  a.cyl(0, -length * .7, 0, .114, .2, brass)
  a.push(0, -length, 0, 0, 0, PI / 2)
  a.cyl(0, 0, 0, .18, .55, red)
  for (const s of [-1, 1]) {
    a.cyl(0, .27 * s, 0, .218, .14, bright)
    a.cyl(0, .36 * s, 0, .224, .09, berry)
  }
  a.pop()
  a.pop()
}

function face(a: Art, t: number, awake: number, ring?: Bells) {
  const open = awake * Math.min(1, 12 * Math.abs(sin(.83 * t)))
  const puff = ring && !ring.ringing ? ring.charge : 0
  for (const s of [-1, 1]) {
    a.ball(s * 1.16, -.02, .91, .49 + puff * .35, .26 + puff * .32, .09 + puff * .51, '#ff895d')
    a.push(s * .586, .46, .96)
    if (open > .09) {
      a.ball(0, 0, 0, 1, 1.18 * open, .24, bronze)
      a.ball(0, 0, .03, .94, 1.09 * open, .24, '#fffaf2')
      a.push(-.074 * s + .095 * sin(t * 1.47), -.09 * open, .156)
      a.ball(0, 0, 0, .59, .73 * open, .17, '#127b84')
      a.ball(0, .02, .045, .51, .62 * open, .18, ink)
      a.ball(-.087, .157 * open, .121, .161, .17 * open, .082, '#ffffff')
      a.pop()
    } else a.ball(0, 0, .038, .86, .096, .09, ink)
    a.push(.076 * s, .393 + .052 * open, .226, 0, 0, s * (.43 * awake + .046 * sin(3 * t)))
    a.ball(0, 0, 0, 1.18, .32, .226, ink)
    a.pop()
    a.pop()
    hammer(a, s, t)
  }
  a.ball(0, -.1, 1.33, .61, .61, .4, brass)
  a.ball(0, -.1, 1.435, .45, .45, .39, red)
  a.ball(-.06, -.012, 1.603, .13, .092, .06, '#ffb793')

  // Pout with a single enormous tooth.
  a.push(0, -.897, .91, 0, 0, .105 * sin(t * PI), ring?.ringing ? 1.56 : 1 - puff * .45)
  a.ball(0, 0, 0, 1.05, .49, .155, ink)
  a.ball(0, -.138, .062, .573, .166, .087, '#ff636c')
  a.box(-.14, .122, .081, .29, .196, .09, '#ffffff')
  a.pop()
}

export function king(a: Art, time: number, eyeOpen = 1, ring?: Bells) {
  const tick = sin(time * PI)
  for (const s of [-1, 1]) {
    a.push(s * 1.21, .889, 0, 0, 0, s * .32)
    a.cyl(0, .131, 0, .232, 1.56, bronze, .317)
    a.cyl(0, -.286, 0, .31, .181, bright)
    a.pop()
    a.push(s * 1.418, .26, .103, s * .326)
    a.ball(0, 0, 0, 1.04, .56, 1.33, berry)
    a.ball(0, .146, 0, 1.04, .644, 1.34, red)
    a.ball(0, .031, 0, 1.091, .16, 1.42, gold)
    a.pop()
  }

  const rattle = ring?.ringing ? .075 * sin(time * 47) : 0
  a.push(0, 3.35, 0, 0, 0, .024 * tick + rattle)
  // Case and enamel clock face, with the axis of the drum pointing forward.
  a.push(0, 0, 0, 0, PI / 2)
  a.cyl(0, 0, 0, 2.264, 1.34, brass)
  a.cyl(0, 0, 0, 2.29, .99, gold)
  a.cyl(0, .696, 0, 2.13, .21, red)
  a.cyl(0, .817, 0, 1.935, .15, '#ffe9ac')
  a.pop()
  a.ring(0, 0, -.634, 2.166, .138, bronze)
  a.ring(0, 0, .63, 2.159, .154, gold)
  a.ring(0, 0, .837, 1.946, .075, brass)
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0
    a.push(0, 0, 0, 0, 0, i * PI / 30)
    a.box(0, major ? 1.649 : 1.771, .902, major ? .103 : .047, major ? .318 : .105, .034, major ? ink : brass)
    if (major) a.ball(0, 2.041, .801, .118, .118, .121, bright)
    a.pop()
  }
  // Wind-up key on the back.
  a.push(0, 0, -.78, 0, 0, time * PI / 2 - .25 * sin(2 * PI * time))
  a.ball(0, 0, 0, .7, .7, .92, bronze)
  for (const s of [-1, 1]) a.ring(s * .5, 0, -.416, .51, .109, bright)
  a.pop()
  face(a, time, eyeOpen, ring)

  a.push(0, -1.802, .754, 0, 0, tick * .456)
  a.cyl(0, -.473, 0, .072, .965, bronze)
  a.ring(0, -.901, 0, .33, .068, gold)
  a.ball(0, -.901, 0, .612, .612, .25, brass)
  a.star(0, -.901, .122, .242, bright)
  a.pop()

  for (const s of [-1, 1]) bell(a, time, s, tick, ring)
  a.push(0, 2.246, 0, 0, 0, -.057 * tick)
  crown(a)
  a.pop()
  a.pop()
}
