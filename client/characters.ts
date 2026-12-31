import type { Art } from './art'

const dreamers = [
  { suit: '#16d3bd', seam: '#08778d', skin: '#c97849', hair: '#352137', scarf: '#ff594e' },
  { suit: '#ff625d', seam: '#b53157', skin: '#975637', hair: '#251d35', scarf: '#69ebe4' },
  { suit: '#ffbf29', seam: '#d86827', skin: '#efab68', hair: '#542737', scarf: '#5b62cc' },
  { suit: '#ac7cff', seam: '#6342af', skin: '#b9653f', hair: '#281938', scarf: '#ffbc32' },
]
const cream = '#fff4cd', gold = '#ffcf42', ink = '#26192e'
const { sin, cos, PI } = Math

// Local origin is at the feet. +Z is the face, -Z is the backpack.
export function hero(a: Art, slot: number, time: number, moving: number, airborne: boolean,
                     carrying: boolean, singing: boolean, down: boolean, fall=Number(down), flinch=0, posing=false) {
  const { suit, seam, skin, hair, scarf } = dreamers[slot] ?? dreamers[0]
  const t = time + slot * 2
  const run = airborne || down ? 0 : moving
  const step = t * 13
  const swing = sin(step) * run
  const breath = sin(t * (singing ? 6 : 3.4))
  const bob = (.5 + breath * .5) * .022 + Math.abs(swing) * .065
  const tilt = fall * PI / 2 - .065 * swing

  // A downed dreamer rests on one side with a little orbit of stars.
  if (down) {
    for (let i = 0; i < 3; i++) {
      const r = t * 2 + i * 2 * PI / 3
      a.push(-.48 + .4 * cos(r), 1.21 + .08 * sin(r), .37 * sin(r), -r)
      a.star(0, 0, 0, .1, gold)
      a.pop()
    }
  }
  a.push(.74 * fall, .5 + .05 * fall + bob * (1-fall), 0, 0, run * .14 - flinch * .12, tilt)
  a.push(0, -.5, 0)

  for (const s of [-1, 1]) {
    const stride = airborne ? s * .45 : s * swing * .86
    a.push(s * .145, .43, 0, 0, stride, s * (airborne ? .4 : .07))
    a.ball(0, -.12, 0, .24, .38, .255, seam)
    a.cyl(0, -.173, 0, .12, .09, suit)
    a.cyl(0, -.23, 0, .12, .05, cream)
    a.ball(0, -.295, .034, .275, .2, .35, scarf)
    a.ball(0, -.365, .036, .28, .115, .37, cream)
    a.pop()
  }

  a.ball(0, .568, 0, .615, .615, .495, suit)
  a.ball(0, .565, .18, .365, .414, .146, cream)
  a.ball(0, .61, .256, .047, .047, .037, gold)
  a.ball(0, .51, .248, .047, .047, .037, gold)
  for (const s of [-1, 1]) {
    a.ball(s * .21, .645, .11, .071, .385, .145, seam)
    // Swing arms opposite the feet. Tuck both hands up when singing.
    const pitch = carrying ? -1.45 : singing ? -2.17 : -s * swing * .83
    const spread = posing && (slot%2 ? 1 : -1)===s ? 1.92+.16*sin(9*t) :
      airborne && !carrying ? 1.32 : singing ? -.49 : .18
    a.push(s * .288, .724, 0, 0, pitch, s * spread)
    a.ball(0, -.126, 0, .196, .36, .214, suit)
    a.cyl(0, -.25, 0, .098, .07, cream)
    a.ball(0, -.332, 0, .19, .197, .19, skin)
    a.ball(-s * .067, -.316, .058, .084, .109, .079, skin)
    a.pop()
  }
  a.ball(0, .797, 0, .665, .163, .612, scarf)
  a.ball(.212, .745, .21, .142, .16, .119, scarf)

  // Travel pack, rolled blanket and a raised enamel star on the back.
  a.ball(0, .565, -.239, .544, .573, .346, '#703049')
  a.ball(0, .56, -.277, .516, .511, .352, '#b45333')
  a.ball(0, .572, -.368, .44, .401, .22, '#e17e33')
  a.push(0, .577, -.484, PI)
  a.star(0, 0, 0, .161, '#ffdf4c')
  a.pop()
  a.push(0, .79, -.297, 0, 0, PI / 2)
  a.cyl(0, 0, 0, .079, .625, scarf)
  for (const s of [-1, 1]) {
    a.cyl(0, s * .187, 0, .086, .056, '#67304a')
    a.cyl(0, s * .316, 0, .055, .014, cream)
  }
  a.pop()

  a.push(0, 1.193, 0, .05 * sin(t * 2), singing ? -.23 : -.07 * run, .047 * breath)
  a.ball(0, .047, -.07, .984, .871, .912, hair)
  a.ball(0, 0, .033, .958, .847, .89, skin)
  const shut = !posing && (singing || down || flinch>.36 || t % 4.32 < .123)
  for (const s of [-1, 1]) {
    a.ball(s * .472, -.018, 0, .162, .204, .179, skin)
    a.ball(s * .488, -.018, .058, .09, .111, .07, '#c15349')
    a.push(s * .173, 0, .444, .36 * s)
    a.ball(0, 0, 0, .114, shut ? .026 : .165, .057, ink)
    if (!shut) a.ball(-.013, .037, .024, .039, .043, .023, '#ffffff')
    a.ball(s * .096, -.096, -.042, .106, .064, .041, '#f57463')
    a.ball(-s * .003, .113, -.016, .122, .036, .035, hair)
    a.pop()
    a.ball(s * .373, .155, .23, .156, .243, .178, hair)
  }
  a.ball(0, -.064, .473, .099, .079, .062, skin)
  if(posing){
    a.ball(0,-.157,.448,.177,.101,.043,ink)
    a.ball(0,-.178,.466,.114,.043,.015,'#fa6f70')
    for(const s of [-1,1]){
      a.push(s*.072,-.14,.451,0,0,s*.49)
      a.ball(0,0,0,.071,.029,.032,ink)
      a.pop()
    }
  }else{
    a.ball(0, -.155, .447, .104, singing ? .113 : .061, .036, ink)
    a.ball(0, singing ? -.181 : -.166, .461, .068, .031, .015, '#fa6f70')
  }

  // Asymmetric fringe and floppy nightcap.
  const side = slot % 2 === 0 ? 1 : -1
  a.push(-side * .116, .229, .368, 0, 0, -.41 * side)
  a.ball(0, 0, 0, .368, .173, .172, hair)
  a.pop()
  a.push(0, .274, -.018, 0, 0, side * .075)
  a.ball(0, .087, -.018, 1.028, .472, .993, suit)
  a.ball(0, .007, 0, 1.078, .17, 1.041, cream)
  a.ball(0, .069, -.006, 1.054, .096, 1.013, seam)
  a.push(.238 * side, .215, -.059, 0, 0, -.401 * side)
  a.ball(0, 0, 0, .641, .317, .55, suit)
  a.pop()
  a.push(.47 * side, .138, -.133, 0, 0, side * (-.19 + .15 * sin(step) + .38 * flinch * sin(10*flinch)))
  a.ball(-side*.045, -.04, 0, .29, .372, .258, suit)
  a.ball(0, -.214, 0, .227, .222, .239, gold)
  a.pop()
  a.push(0, .168, -.5, PI)
  a.star(0, 0, 0, .1, cream)
  a.pop()
  if (slot !== 1) a.star(0, .149, .489, .11, gold)
  // Silhouettes that stay distinct even if suit colors are hard to tell apart.
  for (const s of [-1, 1]) {
    if (slot === 1) {
      a.push(s * .177, .046, .475, s * .32)
      a.ball(0, 0, 0, .298, .22, .117, hair)
      a.ball(0, 0, .03, .238, .163, .099, '#57e1f7')
      a.ball(-.036, .028, .076, .054, .035, .018, cream)
      a.pop()
    } else if (slot === 2) {
      a.push(s * .498, -.227, .008, s * PI / 2)
      a.ball(0, 0, 0, .343, .343, .203, seam)
      a.ball(0, 0, .072, .274, .274, .112, scarf)
      a.star(0, 0, .123, .084, gold)
      a.pop()
    } else if (slot === 3) {
      a.ball(s * .339, .202, .185, .283, .315, .188, seam)
      a.ball(s * .339, .202, .245, .189, .21, .115, '#fca9cd')
    }
  }
  a.pop()
  a.pop()
  a.pop()
  a.pop()
}


// A teal and marigold woven charpai with turned wooden legs.
function charpai(a: Art) {
  const wood = '#864230', brass = '#ef9e33'
  for (const x of [-2.55, 2.55]) {
    for (const z of [-1.21, 1.21]) {
      a.cyl(x, .499, z, .116, .81, wood, .174)
      a.ball(x, .125, z, .334, .244, .334, wood)
      a.cyl(x, .225, z, .151, .072, brass)
      a.ball(x, .422, z, .34, .43, .34, wood)
      a.cyl(x, .647, z, .197, .068, brass)
      a.cyl(x, .832, z, .204, .325, wood)
      a.cyl(x, 1.015, z, .198, .065, brass)
      a.ball(x, 1.163, z, .348, .288, .348, wood)
    }
  }
  a.box(0, .824, 0, 5.17, .252, 2.56, '#107479')
  for (let i = -8; i <= 8; i++) {
    a.box(i * .28, .825, 0, .19, .28, 2.599, i % 2 ? '#ffb636' : '#29afae')
  }
  for (let i = -3; i <= 3; i++) a.box(0, .851, i * .286, 5.266, .255, .135, '#37bdb6')
  // Plump pillow with gold piping.
  a.push(-1.642, 1.155, 0, 0, 0, -.197)
  a.ball(0, 0, 0, 1.762, .609, 2.148, '#fff2dd')
  a.ball(0, 0, 0, 1.792, .111, 2.196, gold)
  a.pop()
}

type Morning={smile:number,leap:number,glance:number}
function sleeper(a: Art, time: number, wake:number, morning?:Morning) {
  const breath = sin(time * 2.78)
  const skin = '#da7947', lip = '#bc4c37', hair = '#271a2a', vest = '#fff5ec'
  const smile=morning?.smile??0
  const scold = morning ? 0 : Math.max(0, 2 * wake - 1)
  const talk = sin(time * 15) * scold
  const lift = wake * ((morning ? 1.08 : .44) + .03 * breath) + .017 * talk

  // Pivot at the hips so he can sit up without sliding across the charpai.
  a.push(.75, 1.36, 0, 0, 0, -lift)
  a.push(-.75, -1.36, 0)
  // One arm behind the head and one hand riding the rise and fall of the belly.
  a.push(-.55, 1.33, .868, 0, 0, morning ? wake*(1.13-.25*smile) : 0)
  a.push(0, 0, 0, (morning ? .97 : 2.36) * wake)
  a.push(.55, -1.33, -.868)
  a.push(-.997, 1.486, .868, 0, 0, -.544)
  a.ball(0, 0, 0, 1.103, .439, .438, skin)
  a.pop()
  a.push(-1.508, 1.695, .663, -.835)
  a.ball(0, 0, 0, .806, .419, .413, skin)
  if(morning){
    a.ball(-.39,0,0,.396,.44,.38,skin)
    a.ball(-.34,.185,.038,.169,.31,.17,skin)
    for(let j=-1;j<=1;j++)a.ball(-.536,.104*j,.099,.182,.156,.172,skin)
  }
  a.pop()
  a.pop()
  a.pop()
  a.pop()
  a.ball(-.402, 1.433, -.894, 1.014, .456, .461, skin)
  a.ball(.067, 1.368, 0, 1.756, .927, 1.617, skin)
  a.push(0, 1.47 + .043 * breath, 0)
  a.ball(-.168, 0, 0, 2.135, 1.376 + breath * .083, 1.865, vest)
  a.ball(-.725, 0, 0, 1.183, 1.11, 1.842, vest)
  a.push(-.034, .278, -.781, 0, -.871)
  a.ball(0, 0, 0, .442, .397, .947, skin)
  a.pop()
  a.push(-.034, .666, -.347, 0, -.209)
  a.ball(0, 0, 0, .463, .292, .47, skin)
  for (let i = -1; i <= 1; i++) a.ball(i * .116, -.008, .224, .126, .143, .361, skin)
  a.pop()
  a.pop()

  // Turn toward the approaching noise, with a nod on each syllable.
  a.push(-1.48, 1.795 + .019 * breath, 0, 0, 0, 1.085 + .024 * breath - (morning ? .055 : .66) * wake)
  a.push(0, 0, 0, PI / 2 - 1.22 * wake + .057 * talk + (morning?.glance??0))
  a.push(0, 0, 0, -.468, (morning ? .042 : -.61) * wake + .043 * talk)
  a.ball(0, .009, 0, 1.506, 1.355, 1.217, skin)
  a.ball(0, -.21, .052, 1.547, .937, 1.044, skin)
  a.ball(0, -.503, .302, .596, .296, .394, skin)
  for (const s of [-1, 1]) {
    a.ball(s * .724, -.114, -.02, .277, .338, .254, skin)
    a.ball(s * .777, -.103, .058, .144, .198, .068, lip)
    for (let i = 0; i < 3; i++) {
      a.ball(s * (.726 - .032 * i), .003 + i * .109, -.086, .317, .285, .514, hair)
    }
    a.push(s * .285, .123, .544, s * .31)
    a.push(0, .143 + .02 * breath + .054 * wake + .024 * talk, -.032 + .07 * wake, 0, 0,
           .42 * scold * s + .12 * wake * (1 - scold)*(1-smile))
    a.ball(0, 0, 0, .357, .092, .087, hair)
    a.pop()
    a.ball(0, 0, 0, .289, .183, .112, skin)
    const open = wake * (1 + (1 - wake) * (.89 * s + .37 * breath))
    if(open > .02) {
      a.ball(0, -.01, .052, .279, .235 * open, .074, cream)
      a.ball(-s * .021, .002, .086, .134, .178 * open, .046, ink)
      a.ball(-.042, .035 * open, .109, .045, .048 * open, .016, '#ffffff')
    }
    if(open < .76) a.ball(0, -.043 + .163 * open, .06, .26, .037, .033, ink)
    a.pop()
    if(smile>.01)a.ball(s*.51,-.115,.453,.2*smile,.097*smile,.1,'#f26959')
  }
  const gape = (.205 + .06 * breath * (1 - wake) - .09 * wake + .098 * scold + .117 * talk) * (1-smile)
    + (morning ? .16*wake + .034*smile : 0)
  a.ball(0, -.316, .568, .496, gape + .066, .086, lip)
  a.ball(0, -.316, .592, .431+.078*smile*wake, gape, .069, '#450e24')
  if(smile>0)for(const s of [-1,1]){
    a.push(.209*s,-.28,.586,.2*s,0,.48*s)
    a.ball(0,0,0,.184*smile,.058*smile,.046,'#450e24')
    a.pop()
  }
  if(gape>.067){
    a.ball(0, -.307 - .323 * gape, .62, .253, gape * .362, .04, '#f77169')
    a.box(0, -.316 + .378 * gape, .618, .205+.163*smile, .062, .036, cream)
  }
  for (const s of [-1, 1]) {
    // Curled moustache ends.
    a.push(.241 * s, -.122 + .014 * talk, .586, s * .275, 0, (-.26 + .14 * talk) * s)
    a.ball(0, 0, 0, .571, .178, .17, hair)
    a.pop()
    a.push(.495 * s, -.129, .469, s * .455, 0, .808 * s)
    a.ball(0, 0, 0, .264, .104, .085, hair)
    a.pop()
  }
  a.ball(0, .011, .631, .356, .274, .296, '#e46f46')
  a.pop()
  a.pop()
  a.pop()
  a.pop()
  a.pop()

  // Checked red pyjamas, striped cuffs and bare feet.
  a.ball(.834, 1.332, 0, .821, .783, 1.679, '#bd2040')
  for (const s of [-1, 1]) {
    a.push(1.41, 1.316, s * .471, -.097 * s, 0, -PI / 2 - .059)
    a.cyl(0, 0, 0, .409, 1.313, '#ce263f', .313)
    for (let i = -2; i <= 2; i++) {
      a.cyl(0, .243 * i, 0, .369 - .018 * i, .035, '#ff9b76')
    }
    for (let i = 0; i < 6; i++) {
      a.push(0, 0, 0, i * PI / 3)
      a.push(0, 0, .358, 0, -.072)
      a.box(0, 0, 0, .03, 1.27, .02, '#ff9b76')
      a.pop()
      a.pop()
    }
    a.cyl(0, .623, 0, .337, .123, '#9d153d')
    a.pop()
    a.push(2.204, 1.367, .573 * s, 0, -.226 * s, -.21)
    a.ball(0, 0, 0, .472, .746, .492, skin)
    for (let i = 0; i < 5; i++) {
      const size = .164 - .016 * i
      a.ball(.089, .326 - .018 * i, (.109 * i - .201) * s, size, .21 - .022 * i, size, skin)
    }
    a.pop()
  }
}

export function bed(a: Art, time: number, wake = 0, morning?:Morning) {
  charpai(a)
  a.push(0,morning?.leap??0)
  sleeper(a, time, wake, morning)
  a.pop()
  for (let i = 0; i < 3; i++) {
    const p = (time * .347 + i / 3) % 1
    const size = (.16 + p * .162) * Math.min(1, 10 * p, 8 * (1 - p)) * (1 - wake)
    if (size < .001) continue
    a.push(-1.477 - .8 * p + .118 * sin(8 * p), 2.691 + 1.559 * p + wake, .39, .171, 0, .21 * sin(9 * p), size)
    for (const s of [-1, 1]) a.box(0, s * .463, 0, 1, .253, .191, cream)
    a.push(0, 0, 0, 0, 0, -.8)
    a.box(0, 0, 0, .253, 1.263, .191, cream)
    a.pop()
    a.pop()
  }
}

export function uncleFace(a:Art){
  const skin='#da7947'
  a.ball(0,0,0,1.51,1.37,1.23,skin)
  a.ball(0,-.17,.08,1.54,.99,1.21,skin)
  a.ball(0,.28,-.38,1.37,.79,.74,ink)
  for(const s of [-1,1]){
    a.ball(.74*s,-.01,0,.27,.34,.24,skin)
    for(let j=0;j<3;j++)a.ball(s*(.69-j*.06),.09+.13*j,-.12,.27,.28,.53,ink)
    a.push(.271*s,.055,.597,.26*s,0,s*.23)
    a.ball(0,.135,0,.34,.09,.1,ink)
    a.ball(0,0,0,.14,.16,.076,ink)
    a.ball(-.029,.025,.037,.048,.05,.03,cream)
    a.pop()
    a.push(.24*s,-.189,.65,.29*s,0,-s*.24)
    a.ball(0,0,0,.58,.185,.17,ink)
    a.pop()
    a.push(.49*s,-.18,.57,.36*s,0,.73*s)
    a.ball(0,0,0,.28,.121,.11,ink)
    a.pop()
  }
  a.ball(0,-.072,.7,.365,.27,.25,'#eb7747')
  a.ball(0,-.339,.616,.28,.147,.09,ink)
}
