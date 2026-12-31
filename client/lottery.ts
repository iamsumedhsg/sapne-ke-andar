import type { Art } from './art'

const { sin, cos, PI } = Math
const brass = '#de7619', gold = '#ffb21e', glint = '#ffe26b', wine = '#972451'
const jade = '#198592', blue = '#392858', ivory = '#fff6c0'

function treasury(a: Art, side: number, t: number) {
  a.push(8 * side, 0, -12.8)
  a.box(0, .235, 0, 4, .47, 2.45, brass)
  a.box(0, .491, 0, 4.13, .192, 2.49, gold)
  a.box(0, 2.157, -.233, 3.38, 3.207, 1.59, wine)
  a.box(0, 1.548, .581, 2.283, 2.077, .122, blue)
  a.ball(0, 2.536, .581, 2.285, 1.92, .135, blue)
  a.ring(0, 2.462, .648, 1.134, .074, gold)
  for (const s of [-1, 1]) {
    a.cyl(1.425 * s, 2.117, .74, .174, 3.277, gold)
    for (const y of [.707, 3.536]) a.cyl(1.425 * s, y, .74, .269, .307, jade)
    a.ball(1.425 * s, 3.242, .74, .466, .377, .466, glint)
    a.cyl(1.633 * s, 4.471, 0, .256, 1.584, gold, .034)
    a.ball(1.633 * s, 4.57, 0, .54, .617, .54, jade)
  }
  a.box(0, 3.807, 0, 3.882, .275, 2.398, brass)
  a.box(0, 3.945, 0, 4.081, .14, 2.505, glint)
  a.cyl(0, 4.203, 0, 1.311, .505, jade)
  a.cyl(0, 4.428, 0, 1.39, .168, glint)
  a.ball(0, 5.107, 0, 3.12, 2.457, 2.77, gold)
  a.cyl(0, 6.195, 0, .973, .969, gold, .157)
  a.ball(0, 6.704, 0, .522, .444, .522, brass)
  a.cyl(0, 7.027, 0, .087, .8, gold)
  a.push(0, 7.48 + .067 * sin(t * 2), 0, t)
  a.star(0, 0, 0, .501, glint)
  a.pop()

  // A vault full of gold bars stacked in a pyramid.
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 4 - row; j++) {
      a.box((j - (3 - row) / 2) * .569, .737 + row * .314, .966, .538, .29, .739, row % 2 ? gold : glint)
    }
  }
  a.push(0, 2.646 + .067 * sin(t * 2), .843, .246 * sin(t))
  a.ring(0, 0, 0, .525, .054, gold)
  a.star(0, 0, .035, .414, glint)
  a.pop()
  a.pop()
}

function drain(a: Art, side: number, t: number, drained: boolean) {
  const color = drained ? '#26f396' : '#ff3044'
  a.push(side * 10, 0, -1, -side * .622)
  a.cyl(0, .064, 0, 1.313, .128, blue)
  a.cyl(0, .129, 0, 1.183, .044, '#152239')
  for (let j = -3; j <= 3; j++) {
    a.box(j * .302, .151, 0, .093, .064, Math.sqrt(1.46 - j * j * .0912) * 2, '#547693')
  }
  a.cyl(0, .652, -.252, .322, 1.052, jade)
  a.cyl(0, .241, -.252, .52, .166, brass)
  a.ball(0, 1.204, -.252, .737, .737, .737, jade)
  a.push(0, 1.203, -.077, 0, PI / 2)
  a.cyl(0, 0, 0, .234, .898, blue)
  a.cyl(0, .207, 0, .309, .135, gold)
  a.pop()
  a.push(0, 1.203, .353, 0, 0, drained ? PI / 4 : .174 * sin(t * 4))
  a.ring(0, 0, 0, .752, .125, color)
  for (let j = 0; j < 3; j++) {
    a.push(0, 0, 0, 0, 0, j * PI / 3)
    a.box(0, 0, 0, .133, 1.48, .153, color)
    a.pop()
  }
  a.ball(0, 0, 0, .453, .453, .369, color)
  a.star(0, 0, .203, .162, ivory)
  a.pop()
  a.pop()
}

// Identical coin positions on all clients, independent of frame rate.
function random(i: number) {
  const r = sin(i * 127.17 + 11.52) * 43758.545
  return r - Math.floor(r)
}

function flood(a: Art, side: number, t: number, drained: boolean) {
  // Keep a few stray coins after the valve opens.
  for (let i = 0; i < (drained ? 7 : 53); i++) {
    const q = i + side * 137
    const x = side * (.3 + random(q) * 12.9)
    const z = random(q + 507) * 25 - 12.2
    a.push(x, .108 + .025 * sin(q), z, q, .126 * sin(i))
    a.cyl(0, 0, 0, .297 + .153 * random(q + 12), .114, i % 3 ? gold : glint)
    a.pop()
  }
  if (drained) return
  for (const [x, z, count] of [[3, -9, 6], [12, 6, 4], [6, 6, 6], [3, 1, 3]]) {
    for (let j = 0; j < count; j++) {
      a.cyl(side * x + .05 * sin(j), .068 + j * .137, z, .501, .135, j % 2 ? gold : glint)
    }
    a.push(x * side, count * .137, z, 0, -PI / 2)
    a.star(0, 0, .018, .31, ivory)
    a.pop()
  }
  for (let i = 0; i < 14; i++) {
    const seed = i + side * 19
    const phase = (t * (.32 + random(seed) * .149) + random(seed + 21)) % 1
    const x = side * (1 + 11 * random(seed + 40)) + .33 * sin(i + phase * 4)
    const z = -10.3 + random(seed + 65) * 20
    const height = 8 * (1 - phase * phase) + .173
    a.push(x, height, z, i + t * 3, PI / 2 + .53 * cos(t * 4 + i))
    a.cyl(0, 0, 0, .327, .09, gold)
    a.push(0, .057, 0, 0, -PI / 2)
    a.star(0, 0, 0, .239, glint)
    a.pop()
    a.pop()
  }
}

export function lottery(a: Art, t: number, mask: number) {
  for (const side of [-1, 1]) {
    const drained = Boolean(mask & (side === -1 ? 1 : 2))
    treasury(a, side, t)
    flood(a, side, t, drained)
    drain(a, side, t, drained)
  }
}

