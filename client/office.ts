import type { Art } from './art'

const { PI, sin } = Math
const wood = '#99452e', edge = '#613046', gold = '#ffc449', paper = '#fff7db'
const ink = '#27182d', red = '#e52844', green = '#20cd8b', skin = '#b8673f'

// A cloth-bound stack of files with a ribbon around the middle.
function files(a: Art, x: number, y: number, z: number, count: number) {
  const covers = ['#d87934', '#bd4652', '#e9af55', '#5880bb']
  for (let i = 0; i < count; i++) {
    a.push(x, y + i * .137, z, sin(i * 5) * .218)
    a.box(0, .062, 0, .581, .13, .763, paper)
    a.box(0, .124, 0, .611, .026, .81, covers[i % covers.length])
    a.box(0, .072, 0, .075, .145, .821, red)
    a.pop()
  }
}

function archives(a: Art, side: number, t: number) {
  a.push(side * 8, 0, -12.8)
  for (const column of [-1, 1]) {
    a.push(.828 * column, 0, 0)
    a.box(0, 1.335, 0, 1.642, 2.67, 1.446, '#334768')
    a.box(0, 2.705, 0, 1.69, .103, 1.486, edge)
    for (let j = 0; j < 3; j++) {
      const y = .488 + j * .844
      const open = j === 1 && column === side ? .471 : 0
      a.box(0, y, .49 + open, 1.523, .781, .546, column === side ? '#50748c' : '#439887')
      a.box(0, y + .14, .768 + open, .59, .196, .026, paper)
      a.box(0, y - .133, .806 + open, .433, .118, .139, gold)
    }
    if (column === side) files(a, 0, 2.76, 0, 4)
    a.pop()
  }

  // The two clocks tick at different rates.
  a.push(-side * .71, 3.443, 0)
  a.push(0, 0, 0, 0, PI / 2)
  a.cyl(0, 0, 0, .755, .369, wood)
  a.cyl(0, .196, 0, .669, .032, paper)
  a.pop()
  a.ring(0, 0, .207, .689, .044, gold)
  for (let i = 0; i < 12; i++) {
    a.push(0, 0, .225, 0, 0, i * PI / 6)
    a.box(0, .545, 0, .048, i % 3 ? .079 : .155, .025, ink)
    a.pop()
  }
  a.push(0, 0, .257, 0, 0, .75 - t * .112)
  a.box(0, .152, 0, .075, .36, .032, ink)
  a.pop()
  a.push(0, 0, .29, 0, 0, -t * (1 + side * .3))
  a.box(0, .187, 0, .047, .573, .036, red)
  a.pop()
  a.ball(0, 0, .314, .136, .136, .083, gold)
  a.pop()
  a.pop()
}

function clerk(a: Art, t: number, stamped: boolean) {
  const shirt = '#8edbfa'
  a.push(0, 1.305, -.718)
  a.box(0, -.669, -.334, .848, 1.166, .151, wood)
  a.ball(0, -.298, 0, .893, 1.251, .682, shirt)
  a.box(0, -.054, .316, .117, .424, .063, '#2d4484')
  for (const s of [-1, 1]) {
    a.push(s * .125, .132, .277, 0, 0, s * .56)
    a.box(0, 0, 0, .233, .11, .083, paper)
    a.pop()
    a.push(s * .398, .037, .094, 0, -.835)
    a.ball(0, -.224, 0, .249, .67, .263, shirt)
    a.ball(0, -.464, 0, .241, .313, .244, skin)
    a.pop()
  }
  a.push(0, .595 + .036 * sin(t * 4), .036, sin(t * 2) * .39, stamped ? -.133 : .172, .053 * sin(t * 6))
  a.ball(0, 0, 0, 1.06, 1.052, .93, skin)
  a.ball(0, .162, -.064, 1.103, .838, .993, ink)
  a.push(.117, .392, .257, 0, 0, .265)
  a.ball(0, 0, 0, .824, .283, .424, ink)
  a.pop()
  for (const s of [-1, 1]) {
    a.ball(s * .521, -.072, 0, .206, .253, .163, skin)
    a.push(.209 * s, 0, .439, .332 * s)
    a.ring(0, 0, .03, .181, .026, ink)
    a.ball(0, 0, .02, .325, .325, .053, '#d5f3ff')
    a.ball(0, 0, .052, .093, t % 3.2 < .138 ? .025 : .146, .028, ink)
    a.push(0, .207, -.068, 0, 0, stamped ? -s * .234 : s * .225)
    a.ball(0, 0, 0, .256, .069, .079, ink)
    a.pop()
    a.pop()
    a.push(.131 * s, -.194, .414, s * .344, 0, -s * .354)
    a.ball(0, 0, 0, .319, .126, .118, ink)
    a.pop()
  }
  a.box(0, 0, .528, .132, .026, .03, ink)
  a.ball(0, -.096, .497, .199, .17, .184, '#d37d51')
  a.pop()
  a.pop()
}

export function office(a: Art, x: number, z: number, t: number, stamped: boolean) {
  for (const s of [-1, 1]) archives(a, s, t)
  a.push(x, 0, z)
  a.ball(0, .014, -.099, 3.185, .05, 1.96, '#497f8f')
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      a.push(s * 1.091, .197, d * .534, 0, PI / 2)
      a.cyl(0, 0, 0, .197, .177, ink)
      a.cyl(0, .095 * d, 0, .104, .038, gold)
      a.pop()
    }
  }
  a.box(0, .575, 0, 2.622, .647, 1.239, wood)
  a.box(0, .314, 0, 2.669, .096, 1.289, edge)
  a.box(0, .557, .618, 2.33, .384, .055, edge)
  a.box(0, .557, .65, 2.206, .309, .023, '#b65938')
  a.box(0, .848, 0, 2.726, .12, 1.344, gold)
  a.box(0, .936, 0, 2.8, .129, 1.4, edge)
  for (const s of [-1, 1]) {
    a.box(s * .74, .556, .687, .566, .059, .036, gold)
  }
  a.star(0, .56, .704, .246, stamped ? green : gold)
  files(a, -.922, 1, -.048, 5)
  files(a, .969, 1, -.224, 2)

  // A brass service bell and a rubber stamp that bounces over the form.
  a.cyl(.939, 1.043, .439, .184, .082, ink)
  a.ball(.939, 1.104, .439, .326, .259, .326, gold)
  a.cyl(.939, 1.238, .439, .055, .085, edge)
  a.cyl(.939, 1.281, .439, .076, .039, gold)
  a.box(.035, 1.012, .089, .843, .024, .897, paper)
  for (let i = 0; i < 3; i++) a.box(-.114, 1.03, -.167 + .108 * i, .401, .012, .034, '#6273a2')
  if (stamped) {
    a.cyl(.167, 1.032, .288, .171, .02, green)
    a.push(.167, 1.05, .288, 0, -PI / 2)
    a.star(0, 0, 0, .119, paper)
    a.pop()
  }
  a.push(stamped ? .478 : .167, 1.044 + (stamped ? 0 : .286 * Math.abs(sin(t * 3.44))), .288)
  a.cyl(0, .04, 0, .181, .073, ink)
  a.cyl(0, .107, 0, .199, .073, gold)
  a.cyl(0, .198, 0, .083, .182, edge)
  a.ball(0, .362, 0, .32, .338, .32, stamped ? green : red)
  a.pop()
  clerk(a, t, stamped)
  a.pop()
}

