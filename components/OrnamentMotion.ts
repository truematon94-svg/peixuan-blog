// 每件物品的动作锚点以原图百分比标注，卡片缩小时也能从同一位置起动。
const pieces = {
  tassel: ['inset(49% 15% 0)', 'swing'],
  lion: ['inset(63% 6% 0)', 'jaw'],
  envelopes: ['polygon(40% 15%, 89% 19%, 76% 88%, 31% 83%)', 'slide'],
  paper: ['inset(0)', 'turn'],
  leaves: ['inset(0 0 37% 23%)', 'wind'],
  willow: ['inset(28% 9% 0)', 'wind'],
  sprout: ['inset(0 15% 50%)', 'sprout'],
  ears: ['inset(0 40% 67% 10%)', 'ear'],
  cards: ['polygon(42% 18%, 87% 24%, 76% 87%, 33% 78%)', 'deal'],
  umbrella: ['inset(0)', 'open'],
  bookmark: ['inset(0 0 0 53%)', 'swing'],
  stack: ['polygon(10% 26%, 39% 15%, 93% 23%, 91% 43%, 65% 51%, 10% 43%)', 'slide'],
  plane: ['inset(0)', 'fly'],
  top: ['inset(0)', 'spin'],
  balloons: ['inset(0)', 'float'],
  sail: ['inset(0 0 23%)', 'sail'],
  oars: ['inset(67% 5% 0 36%)', 'row'],
  sachet: ['inset(0 6% 67%)', 'untie'],
  reeds: ['inset(0 5% 25%)', 'wind'],
  pendant: ['inset(39% 20% 0)', 'swing'],
  hat: ['inset(0 25% 68%)', 'bob'],
  rabbit: ['inset(0 18% 63% 55%)', 'ear'],
  silk: ['inset(0)', 'wave'],
  flag: ['inset(0 0 38% 26%)', 'wave'],
  staff: ['inset(0)', 'plant'],
  berries: ['inset(0 0 32% 38%)', 'wind'],
  witch: ['inset(0 5% 60% 44%)', 'ear'],
  wheat: ['inset(0 4% 35%)', 'wind'],
  spoon: ['polygon(50% 50%, 78% 6%, 95% 9%, 66% 56%, 55% 60%)', 'stir'],
  bell: ['inset(34% 0 0)', 'swing'],
  stocking: ['inset(26% 7% 0)', 'swing'],
  cookie: ['inset(37% 0 40% 66%)', 'greet'],
  streamer: ['inset(0)', 'unfurl'],
} as const;

const paths = {
  swing: ['rotate(15deg)', 'rotate(-9deg)', 'rotate(4deg)'],
  jaw: ['translateY(3%)', 'translateY(-1%)', 'translateY(2%)'],
  slide: ['translate(10%, -13%)', 'translate(7%, -11%)', 'translate(2%, -2%)'],
  turn: ['rotate(14deg)', 'rotate(45deg)', 'rotate(78deg)'],
  open: ['rotate(-13deg)', 'rotate(12deg)', 'rotate(4deg)'],
  untie: ['translateY(-4%) rotate(-7deg)', 'translateY(-8%) rotate(9deg)', 'translateY(-2%) rotate(-3deg)'],
  greet: ['rotate(-28deg)', 'rotate(12deg)', 'rotate(-22deg)'],
  unfurl: ['translate(-4%, 4%) rotate(-7deg)', 'translate(7%, -6%) rotate(9deg)', 'translate(-3%, 2%) rotate(-4deg)'],
  wind: ['skewX(-9deg)', 'skewX(6deg)', 'skewX(-3deg)'],
  sprout: ['scaleY(1.19)', 'scaleY(1.24)', 'scaleY(1.1)'],
  ear: ['rotate(-16deg)', 'rotate(5deg)', 'rotate(-8deg)'],
  deal: ['translate(10%, -5%) rotate(14deg)', 'translate(8%, -3%) rotate(11deg)', 'translate(4%, -2%) rotate(6deg)'],
  fly: ['translate(27%, -17%) rotate(-7deg)', 'translate(64%, -42%) rotate(-10deg)', 'translate(115%, -67%)'],
  spin: ['rotate(-10deg) translateX(6%)', 'rotate(7deg) translateX(-5%)', 'rotate(-4deg) translateX(2%)'],
  float: ['translate(-4%, -17%)', 'translate(1%, -28%)', 'translate(5%, -38%)'],
  sail: ['skewX(12deg)', 'skewX(3deg)', 'skewX(-6deg)'],
  row: ['rotate(-15deg)', 'rotate(12deg)', 'rotate(-6deg)'],
  bob: ['translateY(-11%)', 'translateY(3%)', 'translateY(-5%)'],
  wave: ['skewY(7deg)', 'skewY(-6deg)', 'skewY(4deg)'],
  plant: ['translateY(-9%)', 'translateY(1%)', 'translateY(-3%)'],
  stir: ['rotate(-15deg)', 'rotate(13deg)', 'rotate(-5deg)'],
} as const;

const highlights = {
  crown: '#fff3b3', gold: '#ffde7c', lantern: '#ffbc61', lotus: '#ffcf9b',
  mirror: '#fff', lenses: '#c6faff', star: '#fff4cc', pumpkin: '#ff9b35',
  frost: '#caebff', snow: '#eaffff', bauble: '#ffe2ae', disco: '#e8faff',
} as const;

const particles = {
  gift: ['#f1b849', '#c25c68', '#7b86af', '#fff5cd'],
  sprinkles: ['#f17e6e', '#7da799', '#ffbc45', '#b1a1d9'],
  wand: ['#ffe2a1', '#d69946', '#fff8ca'],
  soil: ['#705337', '#9a6b43', '#49382c'],
  blossom: ['#f5b944', '#ffee8f', '#f3d37e'],
  flower: ['#ffefda', '#ecd483', '#f8df85'],
  daffodil: ['#efcf23', '#ffe66a', '#f8d450'],
  rose: ['#e2798a', '#c83f53', '#ffd2d3'],
  truffle: ['#492114', '#a96640', '#d9a069'],
  pie: ['#c18c4c', '#f4c784', '#905535'],
  mooncake: ['#c9893e', '#f8c66d', '#af6424'],
  fruit: ['#dd9e37', '#e86e29', '#ece39c'],
} as const;

type Action = keyof typeof pieces | keyof typeof highlights | keyof typeof particles |
  'diary' | 'page' | 'fan' | 'letter' | 'type' | 'ink' | 'steam' | 'flame' | 'lights' |
  'birds' | 'wings' | 'bat' | 'thread' | 'cat' | 'watch' | 'clock' | 'sand' | 'bells' |
  'moon' | 'sun' | 'egg' | 'heart' | 'fire' | 'drums' | 'water' | 'roots' | 'nest' | 'train' | 'ribbon';
export type Gesture = ['toast'] | [Action, number, number];

function layer(host: HTMLElement, className = 'ornament-part') {
  const part = document.createElement('i');
  part.className = className;
  host.append(part);
  return part;
}

function animate(part: HTMLElement, frames: Keyframe[], duration = 1000, delay = 0) {
  const animation = part.animate(frames, { duration, delay, easing: 'ease-in-out' });
  animation.onfinish = () => part.remove();
}

// 临时把底图拆成固定和活动两部分，动画结束后还原完整贴纸。
function separate(host: HTMLElement, clip: string, duration: number) {
  const size = getComputedStyle(host).backgroundSize;
  const base = layer(host);
  base.style.backgroundSize = size;
  base.style.clipPath = clip;
  host.animate([{ backgroundSize: '0' }, { backgroundSize: '0' }], { duration });
  animate(base, [{ opacity: 1 }, { opacity: 1 }], duration);
  return size;
}

function movePiece(host: HTMLElement, name: keyof typeof pieces, x: number, y: number) {
  const [shape, path] = pieces[name];
  const intro = host.classList.contains('ornament-intro');
  const clip = name === 'stack' && intro ? 'polygon(9% 30%, 37% 7%, 90% 15%, 90% 48%, 54% 60%, 5% 48%)' : shape;
  const [first, second, third] = paths[path];
  const part = layer(host);
  part.style.clipPath = clip;
  part.style.transformOrigin = x + '% ' + y + '%';
  const whole = clip === 'inset(0)';
  if (name === 'willow' && intro) {
    part.style.transformOrigin = '42% 10%';
    part.style.maskImage = 'linear-gradient(90deg, black 0%, black 31%, transparent 44%)';
    animate(part, [{ transform: 'none' }, { transform: 'skewX(-11deg)' },
      { transform: 'skewX(5deg)' }, { transform: 'none' }], 1080);
    return;
  }
  if (clip.startsWith('polygon(')) {
    const points = clip.slice(8, -1);
    part.style.backgroundSize = separate(host, 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' +
      points + ', ' + points.split(',')[0] + ')', 980);
  }
  if (!whole && clip.startsWith('inset(')) {
    const [top, right, bottom = top, left = right] = clip.slice(6, -1).split(' ').map(parseFloat);
    const rest = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' +
      left + '% ' + top + '%, ' + (100 - right) + '% ' + top + '%, ' +
      (100 - right) + '% ' + (100 - bottom) + '%, ' + left + '% ' + (100 - bottom) + '%, ' + left + '% ' + top + '%)';
    part.style.backgroundSize = separate(host, rest, 980);
  }
  if (name === 'top') {
    part.style.transformOrigin = '53% 91%';
    part.style.filter = 'drop-shadow(0 2px 2px #140b0655)';
  }
  if (whole) {
    const size = getComputedStyle(host).backgroundSize;
    host.animate([{ backgroundSize: '0' }, { backgroundSize: '0' }], { duration: 980 });
    part.style.backgroundSize = size;
  }
  animate(part, [
    { transform: 'none', opacity: 1 },
    { transform: first, offset: .28 },
    { transform: second, offset: .53 },
    { transform: third, opacity: name === 'plane' ? .65 : 1, offset: .78 },
    { transform: 'none', opacity: 1 },
  ], 980);
}

function glint(host: HTMLElement, x: number, y: number, delay: number) {
  const point = layer(host, 'ornament-glint');
  point.style.left = x + '%';
  point.style.top = y + '%';
  animate(point, [{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1.6 }, { opacity: 0, scale: .4 }], 730, delay);
}

function shine(host: HTMLElement, name: keyof typeof highlights, x: number, y: number) {
  const part = layer(host, 'ornament-light');
  const color = highlights[name];
  const radius = name === 'pumpkin' || name === 'lantern' ? 36 : 20;
  if (name === 'pumpkin' || name === 'lantern' || name === 'lotus') {
    const pair = name === 'lantern' && host.classList.contains('ornament-intro');
    const lantern = name === 'pumpkin' && host.classList.contains('ornament-intro');
    const points = pair ? [[34, 34], [67, 54]] : [[x, lantern ? 69 : y]];
    points.forEach(([left, top], index) => {
      const light = index ? layer(host, 'ornament-light') : part;
      light.style.background = 'radial-gradient(circle at ' + left + '% ' + top + '%, #fff8cc, ' + color + '88 13%, transparent ' + (pair ? 24 : radius) + '%)';
      animate(light, [{ opacity: 0 }, { opacity: .94 }, { opacity: .38 }, { opacity: .85 }, { opacity: 0 }], 1260, index * 190);
    });
    return;
  }
  const glow = 'radial-gradient(circle at ' + x + '% ' + y + '%, ' + color + ', transparent ' + radius + '%)';
  part.style.background = glow;
  const shift = 9;
  if (name === 'mirror' || name === 'lenses' || name === 'disco' || name === 'bauble') {
    part.style.background = 'linear-gradient(112deg, transparent 39%, #fff8 47%, #fff 50%, #fff3 54%, transparent 61%)';
    part.style.clipPath = name === 'lenses' ? 'inset(30% 9% 34% round 48%)' : 'circle(32% at ' + x + '% ' + y + '%)';
    part.style.backgroundSize = '240% 100%';
    animate(part, [{ backgroundPosition: '100% center', opacity: 0 }, { opacity: .8 },
      { backgroundPosition: '0% center', opacity: 0 }], 1160);
    return;
  }
  if (name === 'frost' || name === 'snow') {
    part.style.background = 'inherit';
    part.style.filter = 'brightness(1.7)';
    const origin = name === 'frost' ? '16% 88%' : '50% 50%';
    for (const [left, top] of name === 'frost' ? [[25, 68], [48, 48], [74, 26]] : [[51, 15], [20, 32], [79, 68]]) {
      glint(host, left, top, name === 'frost' ? left * 9 : 180);
    }
    animate(part, [{ clipPath: 'circle(0 at ' + origin + ')' }, { clipPath: 'circle(48% at ' + origin + ')' },
      { clipPath: 'circle(105% at ' + origin + ')', opacity: 0 }], 1130);
    return;
  }
  const tips = name === 'crown' ? [[15, 32], [34, 28], [52, 23], [69, 28], [87, 32]] :
    name === 'star' ? [[49, 20], [19, 51], [83, 49]] : [[x, y], [x + 12, y - 10]];
  tips.forEach(([left, top], i) => glint(host, left, top, 100 + i * 95));
  animate(part, [
    { opacity: 0, transform: 'translateX(-' + shift + '%)' },
    { opacity: .9, transform: 'translateX(0)', offset: .42 },
    { opacity: 0, transform: 'translateX(' + shift + '%)' },
  ], 950);
}

function scatter(host: HTMLElement, name: keyof typeof particles, x: number, y: number) {
  const palette = particles[name];
  const crumbs = name === 'truffle' || name === 'pie' || name === 'mooncake';
  const splash = name === 'soil' || crumbs;
  const petals = ['rose', 'flower', 'blossom', 'daffodil'].includes(name);
  const count = name === 'gift' ? 16 : 7;
  const size = host.offsetWidth;
  for (let i = 0; i < count; i++) {
    const part = layer(host, 'ornament-fleck');
    const angle = (i / count - .5) * 2.6;
    const dx = Math.sin(angle) * size * (.45 + i % 3 * .12);
    const dy = -Math.cos(angle) * size * (.62 + i % 4 * .09);
    part.style.left = x + '%';
    part.style.top = y + '%';
    part.style.backgroundColor = palette[i % palette.length];
    if (petals) part.style.borderRadius = '80% 10% 75% 30%';
    if (name === 'wand') {
      part.style.boxShadow = '0 0 3px #ffab3d';
      part.style.clipPath = 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)';
    }
    if (splash) part.style.borderRadius = '50%';
    if (crumbs) {
      part.style.width = '4%';
      part.style.height = '4%';
    }
    const start = petals ? -size * .14 : crumbs ? size * .08 : splash ? -size * .22 : dy;
    const end = petals ? size * .68 : splash ? size * .55 : size * .35;
    animate(part, [
      { transform: 'translate(0,0)', opacity: 0 },
      { transform: 'translate(' + dx * .55 + 'px,' + start + 'px) rotate(95deg)', opacity: 1, offset: .38 },
      { transform: 'translate(' + dx + 'px,' + end + 'px) rotate(230deg)', opacity: 0 },
    ], 720 + i % 4 * 90, i * 21);
  }
}

function pageTurn(host: HTMLElement, diary: boolean) {
  const duration = diary ? 2050 : 1550;
  const spine = diary ? 17 : 50;
  const size = diary ? separate(host, 'inset(12% 14% 10% 16% round 5%)', duration) : getComputedStyle(host).backgroundSize;
  if (!diary) {
    const underneath = layer(host, 'ornament-paper');
    underneath.style.inset = '23% 12% 26% 50%';
    underneath.style.clipPath = 'polygon(0 14%, 58% 4%, 98% 0, 100% 92%, 41% 90%, 0 100%)';
    animate(underneath, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], duration);
  }
  const page = layer(host);
  page.style.backgroundSize = size;
  page.style.clipPath = diary ? 'inset(8% 12% 9% 12% round 5%)' :
    'polygon(50% 30%, 64% 25%, 79% 22%, 83% 24%, 84% 69%, 62% 69%, 50% 76%)';
  page.style.transformOrigin = spine + '% 50%';
  page.style.backfaceVisibility = 'hidden';
  page.style.zIndex = '2';
  const reverse = layer(host, 'ornament-paper');
  if (!diary) {
    reverse.style.inset = '23% auto 26% 50%';
    reverse.style.clipPath = 'polygon(0 14%, 58% 4%, 98% 0, 100% 92%, 41% 90%, 0 100%)';
  }
  reverse.style.left = spine + '%';
  reverse.style.width = diary ? '67%' : '34%';
  reverse.style.transformOrigin = 'left center';
  reverse.style.backfaceVisibility = 'hidden';
  reverse.style.zIndex = '2';
  if (diary) {
    reverse.style.inset = '10% auto 10% 17%';
    reverse.style.background = 'linear-gradient(90deg, #5f261e, #7d3326 85%, #4f1d13)';
    reverse.style.boxShadow = 'inset 0 0 0 2px #35130e, inset 0 0 0 3px #ab744b';
    const inside = layer(host, 'ornament-paper');
    inside.style.inset = '13% 17% 13% 18%';
    inside.style.zIndex = '1';
    inside.style.boxShadow = 'inset 4px 0 5px #653c2044, 1px 2px #b99763, 2px 3px #63442b';
    animate(inside, [{ opacity: 0 }, { opacity: 1, offset: .19 }, { opacity: 1, offset: .8 }, { opacity: 0 }], duration);
    const leaf = layer(host, 'ornament-paper');
    leaf.style.inset = '14% 18% 14% 19%';
    leaf.style.transformOrigin = 'left center';
    leaf.style.zIndex = '3';
    animate(leaf, [
      { opacity: 0, transform: 'rotateY(0)' },
      { opacity: 1, transform: 'perspective(160px) rotateY(-4deg)', offset: .37 },
      { transform: 'perspective(160px) rotateY(-98deg)', offset: .49 },
      { transform: 'perspective(160px) rotateY(-155deg)', offset: .6 },
      { opacity: 1, transform: 'rotateY(-167deg)', offset: .69 },
      { opacity: 0, transform: 'rotateY(-167deg)', offset: .78 },
    ], duration);
  }
  const turn = (back: boolean) => [0, 84, 162, 172, 88, 0].map((angle, i) => ({
    transform: 'perspective(165px) rotateY(' + (-angle + (back ? 180 : 0)) + 'deg)',
    offset: [0, .19, .37, .68, .84, 1][i],
  }));
  animate(page, turn(false), duration);
  animate(reverse, turn(true), duration);
}

function fan(host: HTMLElement, x: number, y: number) {
  const gold = host.dataset.festival === 'new-year';
  const size = separate(host, gold
    ? 'polygon(46% 67%, 54% 66%, 94% 69%, 100% 100%, 29% 100%)'
    : 'polygon(46% 70%, 53% 70%, 94% 79%, 100% 100%, 29% 100%)', 1550);
  const pivot = layer(host);
  pivot.style.backgroundSize = size;
  pivot.style.clipPath = 'circle(6% at ' + x + '% ' + y + '%)';
  animate(pivot, [{ opacity: 1 }, { opacity: 1 }], 1550);
  // 从扇钉向外分出扇骨，逐片收拢，丝带留在手柄上。
  const ribs = 12;
  for (let i = 0; i < ribs; i++) {
    const rib = layer(host);
    rib.style.backgroundSize = size;
    const edge = (n: number) => {
      const angle = (n / ribs - .5) * 2.85;
      return (x + 130 * Math.sin(angle)) + '% ' + (y - 130 * Math.cos(angle)) + '%';
    };
    rib.style.clipPath = 'polygon(' + x + '% ' + y + '%, ' + edge(i - .01) + ', ' + edge(i + 1.01) + ')';
    rib.style.transformOrigin = x + '% ' + y + '%';
    const angle = (5.5 - i) * 10;
    animate(rib, [
      { transform: 'none' },
      { transform: 'rotate(' + angle + 'deg)', offset: .36 },
      { transform: 'rotate(' + angle + 'deg)', offset: .48 },
      { transform: 'rotate(' + -angle * .09 + 'deg)', offset: .79 },
      { transform: 'none' },
    ], 1550);
  }
}

function crackers(host: HTMLElement) {
  const fuse = layer(host, 'ornament-fleck');
  fuse.style.left = '50%';
  fuse.style.top = '9%';
  fuse.style.background = '#fff6b8';
  fuse.style.boxShadow = '0 0 5px #ff8300';
  animate(fuse, [{ transform: 'none' }, { transform: 'translate(-140%, 200%)' },
    { transform: 'translate(20%, 340%)' }, { transform: 'translate(20%, 340%)', opacity: 0 }], 360);
  const ends = [[25, 54], [76, 57], [26, 74], [72, 81], [39, 88], [56, 91]];
  ends.forEach(([x, y], i) => {
    const delay = 300 + 145 * i;
    const smoke = layer(host, 'ornament-steam');
    smoke.style.left = x + '%';
    smoke.style.top = y + '%';
    smoke.style.height = '30%';
    animate(smoke, [
      { opacity: 0 }, { opacity: .7, transform: 'translate(-40%, -28%) scale(.7)' },
      { opacity: 0, transform: 'translate(-55%, -108%) scale(1.3)' },
    ], 650, delay + 70);
    const flash = layer(host, 'ornament-light');
    flash.style.background = 'radial-gradient(circle at ' + x + '% ' + y + '%, white, #ffca60 6%, #ff681c88 12%, transparent 24%)';
    animate(flash, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], 190, delay);
    for (let j = 0; j < 11; j++) {
      const fragment = layer(host, 'ornament-fleck');
      fragment.style.left = x + '%';
      fragment.style.top = y + '%';
      fragment.style.background = j % 3 ? '#ffb946' : '#c52a17';
      fragment.style.width = j % 3 ? '2%' : '5%';
      fragment.style.height = j % 3 ? '11%' : '6%';
      if (j % 3) fragment.style.boxShadow = '0 0 4px #ff8a28';
      const a = j * 2.4;
      const dx = Math.cos(a) * host.offsetWidth * .4;
      const dy = Math.sin(a) * host.offsetWidth * .36;
      animate(fragment, [
        { opacity: 1, transform: 'translate(0,0)' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(110deg)', offset: .4 },
        { opacity: 0, transform: 'translate(' + dx * 1.3 + 'px,' + (dy + 32) + 'px) rotate(265deg)' },
      ], 520, delay);
    }
  });
}

function orange(host: HTMLElement) {
  const tray = host.classList.contains('ornament-intro');
  const x = tray ? 39 : 65;
  const y = tray ? 49 : 56;
  const radius = tray ? 9 : 17;
  const fruit = layer(host);
  const clip = 'circle(' + radius + '% at ' + x + '% ' + y + '%)';
  fruit.style.clipPath = clip;
  fruit.style.transformOrigin = x + '% ' + y + '%';
  const base = layer(host);
  const size = getComputedStyle(host).backgroundSize;
  host.animate([{ backgroundSize: '0' }, { backgroundSize: '0' }], { duration: 1320 });
  base.style.backgroundSize = size;
  base.style.maskImage = 'radial-gradient(circle at ' + x + '% ' + y + '%, transparent ' + (radius - 1) + '%, black ' + radius + '%)';
  const shadow = layer(host, 'ornament-light');
  shadow.style.mixBlendMode = 'normal';
  shadow.style.background = 'radial-gradient(circle at ' + x + '% ' + y + '%, #632d16, #823921 54%, #421807 70%)';
  shadow.style.clipPath = clip;
  animate(shadow, [{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 1, offset: .82 }, { opacity: 0 }], 1320);
  host.append(fruit);
  animate(base, [{ opacity: 1 }, { opacity: 1 }], 1320);
  fruit.style.backgroundSize = size;
  const travel = tray ? 5 : 6;
  animate(fruit, [
    { transform: 'none' },
    { transform: 'translate(' + travel + '%, 4%) rotate(31deg)', offset: .36 },
    { transform: 'translate(' + (travel - 2) + '%, 5%) rotate(24deg)', offset: .56 },
    { transform: 'translate(-2%, 0) rotate(-5deg)', offset: .85 },
    { transform: 'none' },
  ], 1320);
}

function gift(host: HTMLElement, x: number, y: number) {
  const size = separate(host, 'inset(42% 0 0)', 1200);
  const opening = layer(host, 'ornament-opening');
  animate(opening, [{ opacity: 0 }, { opacity: 1, offset: .21 }, { opacity: 1, offset: .72 }, { opacity: 0 }], 1200);
  const lid = layer(host);
  lid.style.backgroundSize = size;
  lid.style.clipPath = 'inset(0 6% 57% 6%)';
  animate(lid, [
    { transform: 'none' },
    { transform: 'translateY(-28%) rotate(-12deg)', offset: .31 },
    { transform: 'translateY(-23%) rotate(-9deg)', offset: .68 },
    { transform: 'none' },
  ], 1200);
  scatter(host, 'gift', x, y);
}

function wings(host: HTMLElement, name: 'birds' | 'wings' | 'bat') {
  const bat = name === 'bat';
  const pair = name === 'birds';
  const left = bat ? 'polygon(0 15%, 42% 34%, 49% 55%, 38% 72%, 0 56%)' :
    pair ? 'polygon(8% 11%, 42% 8%, 44% 34%, 29% 42%, 7% 60%)' :
      'polygon(12% 9%, 42% 20%, 55% 41%, 37% 52%, 11% 37%)';
  const right = bat ? 'polygon(100% 15%, 58% 34%, 51% 55%, 62% 72%, 100% 56%)' :
    pair ? 'polygon(49% 36%, 62% 38%, 80% 58%, 83% 86%, 62% 66%, 48% 54%)' :
      'polygon(43% 47%, 63% 45%, 87% 68%, 71% 76%, 46% 65%)';
  const size = getComputedStyle(host).backgroundSize;
  const base = layer(host);
  base.style.backgroundSize = size;
  const cut = (clip: string) => clip.slice(8, -1) + ', ' + clip.slice(8).split(',')[0] + ', 0 0';
  base.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + cut(left) + ', ' + cut(right) + ')';
  host.animate([{ backgroundSize: '0' }, { backgroundSize: '0' }], { duration: 970 });
  animate(base, [{ opacity: 1 }, { opacity: 1 }], 970);
  for (const side of [-1, 1]) {
    const wing = layer(host);
    wing.style.backgroundSize = size;
    wing.style.clipPath = side < 0 ? left : right;
    wing.style.transformOrigin = pair ? (side < 0 ? '32% 32%' : '57% 47%') : '50% 49%';
    const direction = pair ? -side : side;
    animate(wing, [
      { transform: 'none' },
      { transform: 'rotate(' + direction * 18 + 'deg) scaleY(.8)' },
      { transform: 'rotate(' + direction * -10 + 'deg)' },
      { transform: 'rotate(' + direction * 13 + 'deg) scaleY(.87)' },
      { transform: 'none' },
    ], 970);
  }
}

function clock(host: HTMLElement, x: number, y: number) {
  const hand = layer(host, 'ornament-hand');
  hand.style.left = x + '%';
  hand.style.top = y + '%';
  animate(hand, [
    { transform: 'rotate(0deg)', opacity: 0 },
    { transform: 'rotate(40deg)', opacity: 1, offset: .12 },
    { transform: 'rotate(360deg)', opacity: 1, offset: .82 },
    { transform: 'rotate(360deg)', opacity: 0 },
  ], 1200);
}

export function playOrnament(host: HTMLElement, gesture: Gesture) {
  const [name, x, y] = gesture;
  if (name === 'toast' || host.getAnimations({ subtree: true }).length ||
    matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (name === 'gift') return gift(host, x, y);
  if (name === 'ribbon') {
    // 粽叶上的绳结松开，再收紧，保留完整的粽叶轮廓。
    const knot = layer(host);
    knot.style.clipPath = 'ellipse(22% 12% at 57% 51%)';
    knot.style.transformOrigin = '57% 51%';
    animate(knot, [
      { transform: 'none' }, { transform: 'scaleX(1.23) rotate(6deg)' },
      { transform: 'scaleX(1.18) rotate(-4deg)' }, { transform: 'none' },
    ], 1100);
    const cord = layer(host);
    cord.style.clipPath = 'polygon(47% 54%, 60% 54%, 53% 85%, 44% 88%)';
    cord.style.transformOrigin = '55% 54%';
    animate(cord, [{ transform: 'none' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 1100);
    return;
  }
  if (name === 'train') {
    const engine = layer(host);
    engine.style.backgroundSize = separate(host, 'inset(100%)', 1400);
    animate(engine, [
      { transform: 'none' }, { transform: 'translateX(-22%)', offset: .36 },
      { transform: 'translateX(-22%)', offset: .52 }, { transform: 'none' },
    ], 1400);
    for (let i = 0; i < 4; i++) {
      const steam = layer(host, 'ornament-steam');
      steam.style.left = '21%';
      steam.style.top = '18%';
      animate(steam, [{ opacity: 0 }, { opacity: .8, transform: 'translate(-35%, -30%) scale(.6)' },
        { opacity: 0, transform: 'translate(70%, -85%)' }], 650, i * 120);
    }
    return;
  }
  if (name === 'lights') {
    const points = host.classList.contains('ornament-intro') ?
      [[32, 74], [46, 65], [54, 80], [64, 69], [73, 78]] :
      host.dataset.festival === 'christmas' ?
        [[50, 16], [39, 43], [62, 53], [30, 66], [56, 76], [75, 62]] :
        [[24, 73], [37, 61], [47, 42], [64, 65], [70, 38]];
    points.forEach(([left, top], i) => {
      const bulb = layer(host, 'ornament-light');
      bulb.style.background = 'radial-gradient(circle at ' + left + '% ' + top + '%, #fff, #ffdb74 4%, transparent 16%)';
      animate(bulb, [{ opacity: 0 }, { opacity: 1, offset: .26 }, { opacity: .42 }, { opacity: 0 }], 1050, i * 115);
    });
    return;
  }
  if (name === 'water') {
    const can = layer(host);
    can.style.backgroundSize = getComputedStyle(host).backgroundSize;
    host.animate([{ backgroundSize: '0' }, { backgroundSize: '0' }], { duration: 1460 });
    can.style.transformOrigin = '70% 55%';
    animate(can, [{ transform: 'none' }, { transform: 'rotate(-26deg)', offset: .26 },
      { transform: 'rotate(-29deg)', offset: .75 }, { transform: 'none' }], 1460);
    for (let i = 0; i < 13; i++) {
      const drop = layer(host, 'ornament-fleck');
      drop.style.background = '#96d4ef';
      drop.style.borderRadius = '60%';
      drop.style.left = '13%';
      drop.style.top = '57%';
      animate(drop, [{ opacity: 0 }, { opacity: 1, transform: 'translate(-8px, 6px)' },
        { opacity: 0, transform: 'translate(-14px, 34px)' }], 450, 320 + i * 55);
    }
    return;
  }
  if (name === 'nest') {
    const egg = layer(host);
    egg.style.clipPath = host.classList.contains('ornament-intro') ? 'ellipse(13% 14% at 54% 40%)' : 'ellipse(13% 12% at 48% 33%)';
    animate(egg, [{ transform: 'none', opacity: 0 }, { transform: 'translateY(-24%) rotate(-12deg)', opacity: 1 },
      { transform: 'translateY(-7%) rotate(9deg)' }, { transform: 'none', opacity: 0 }], 1050);
    return;
  }
  if (name === 'roots') {
    const roots = layer(host);
    roots.style.clipPath = 'inset(55% 30% 11%)';
    roots.style.transformOrigin = '50% 53%';
    animate(roots, [{ transform: 'none' }, { transform: 'scaleY(1.13)', filter: 'contrast(1.7)' },
      { transform: 'none', opacity: 0 }], 1320);
    return;
  }
  if (name === 'drums') {
    const size = separate(host, 'inset(0 0 26%)', 1240);
    for (const side of [-1, 1]) {
      const stick = layer(host);
      stick.style.backgroundSize = size;
      stick.style.clipPath = side === 1
        ? 'polygon(14% 76%, 83% 92%, 82% 85%, 15% 72%)'
        : 'polygon(14% 90%, 82% 72%, 84% 78%, 18% 96%)';
      stick.style.transformOrigin = side === 1 ? '80% 87%' : '20% 87%';
      const strike = 'translateY(-45%) rotate(' + side * 11 + 'deg)';
      animate(stick, [
        { transform: 'none' }, { transform: 'translateY(-21%)' },
        { transform: strike }, { transform: 'translateY(-20%)' },
        { transform: strike }, { transform: 'translateY(-20%)' }, { transform: 'none' },
      ], 1160, side === 1 ? 80 : 0);
    }
    return;
  }
  if (name === 'fan') return fan(host, x, y);
  if (name === 'fire') return crackers(host);
  if (name === 'fruit' && host.dataset.festival === 'eve') return orange(host);
  if (name === 'moon') {
    const shade = layer(host, 'ornament-eclipse');
    animate(shade, [{ transform: 'translateX(-70%)', opacity: 0 },
      { transform: 'translateX(-12%)', opacity: .76 }, { transform: 'translateX(55%)', opacity: 0 }], 1380);
    return;
  }
  if (name === 'sun') {
    const sun = layer(host, 'ornament-light');
    sun.style.background = 'radial-gradient(circle at 50% 67%, #ffeb9c, #ffca5080 14%, transparent 46%)';
    animate(sun, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .76, offset: .65 }, { opacity: 0 }], 1350);
    for (const [left, top] of [[48, 10], [29, 34], [70, 32], [18, 53], [84, 56]]) {
      glint(host, left, top, top * 9);
    }
    return;
  }
  if (name === 'egg') {
    const shell = layer(host);
    shell.style.backgroundSize = separate(host, 'inset(49% 0 0)', 1080);
    shell.style.clipPath = 'polygon(3% 0, 97% 0, 97% 49%, 73% 49%, 62% 44%, 48% 49%, 36% 43%, 21% 49%, 4% 49%)';
    const yolk = layer(host, 'ornament-light');
    yolk.style.background = 'radial-gradient(ellipse at 50% 49%, #fff8cc, #ffdb8d 14%, transparent 30%)';
    animate(yolk, [{ opacity: 0 }, { opacity: 1, offset: .34 }, { opacity: 0 }], 1080);
    animate(shell, [{ transform: 'none' }, { transform: 'translateY(-14%) rotate(9deg)' },
      { transform: 'translateY(-9%) rotate(-6deg)' }, { transform: 'none' }], 1080);
    return;
  }
  if (name === 'heart') {
    const core = layer(host);
    for (const [left, top] of [[22, 27], [78, 27], [50, 80]]) glint(host, left, top, left * 5);
    core.style.clipPath = 'ellipse(22% 20% at 50% 48%)';
    animate(core, [{ filter: 'none' }, { filter: 'brightness(1.55)' }, { filter: 'none' },
      { filter: 'brightness(1.38)' }, { filter: 'none' }], 1000);
    return;
  }
  if (name === 'diary' || name === 'page') return pageTurn(host, name === 'diary');
  if (name === 'birds' || name === 'wings' || name === 'bat') return wings(host, name);
  if (name === 'watch' || name === 'clock') return clock(host, x, y);
  if (name in pieces) return movePiece(host, name as keyof typeof pieces, x, y);
  if (name in highlights) return shine(host, name as keyof typeof highlights, x, y);
  if (name in particles) return scatter(host, name as keyof typeof particles, x, y);
  const part = layer(host);
  part.style.transformOrigin = x + '% ' + y + '%';
  switch (name) {
    case 'type':
      part.style.backgroundSize = separate(host, 'inset(31% 0 0)', 1150);
      part.style.clipPath = 'inset(5% 25% 69% 25%)';
      const sheet = layer(host, 'ornament-paper');
      sheet.style.inset = '21% 28% 69% 28%';
      sheet.style.background = '#e2d6c1';
      animate(sheet, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .83 }, { opacity: 0 }], 1150);
      const line = layer(host, 'ornament-line');
      line.style.left = '31%';
      line.style.top = '23%';
      line.style.width = '36%';
      line.style.background = '#4d4036';
      animate(line, [{ transform: 'scaleX(0)' }, { transform: 'translateY(-7px) scaleX(.55)' },
        { transform: 'translateY(-10px) scaleX(1)' }, { opacity: 0 }], 1150);
      animate(part, [{ transform: 'none' }, { transform: 'translateY(-7%)' },
        { transform: 'translateY(-13%)' }, { transform: 'translateY(-21%)' }, { transform: 'none' }], 1150);
      break;
    case 'letter': {
      const folded = host.dataset.festival === 'anniversary';
      if (folded) {
        part.style.backgroundSize = separate(host, 'inset(0 0 0 58%)', 1220);
        part.style.clipPath = 'inset(0 42% 0 0)';
        part.style.transformOrigin = '58% 50%';
        animate(part, [{ transform: 'none' }, { transform: 'perspective(125px) rotateY(65deg)', offset: .36 },
          { transform: 'perspective(125px) rotateY(103deg)', offset: .62 }, { transform: 'none' }], 1220);
        break;
      }
      const note = layer(host, 'ornament-paper');
      note.style.inset = '23% 22% 31%';
      note.style.zIndex = '1';
      note.style.clipPath = 'inset(0 0 40% 0)';
      animate(note, [{ opacity: 0 }, { opacity: 1, transform: 'translateY(-38%)', offset: .42 },
        { transform: 'translateY(-57%)', offset: .68 }, { opacity: 0 }], 1300);
      part.style.clipPath = 'polygon(11% 20%, 89% 20%, 50% 56%)';
      part.style.zIndex = '2';
      part.style.transformOrigin = '50% 21%';
      animate(part, [{ transform: 'none' }, { transform: 'scaleY(-.85)', offset: .37 },
        { transform: 'scaleY(-1)', offset: .63 }, { transform: 'none' }], 1300);
      break;
    }
    case 'ink':
    case 'thread': {
      const ink = name === 'ink';
      part.className = 'ornament-line';
      part.style.left = x + '%';
      part.style.top = y + '%';
      part.style.background = ink ? '#507fb3' : '#ab1927';
      const stroke = ink ? 'rotate(-15deg)' : 'rotate(-33deg)';
      animate(part, [{ transform: stroke + ' scaleX(0)' }, { transform: stroke + ' scaleX(1)' }, { opacity: 0 }], 1100);
      const tool = layer(host);
      tool.style.backgroundSize = separate(host, ink
        ? 'polygon(5% 11%, 44% 11%, 53% 27%, 48% 46%, 37% 57%, 5% 60%)'
        : 'inset(0 28% 0 0)', 1100);
      tool.style.clipPath = ink
        ? 'polygon(14% 92%, 73% 17%, 84% 17%, 94% 28%, 26% 95%)'
        : 'polygon(25% 80%, 75% 19%, 86% 21%, 31% 84%)';
      animate(tool, [{ transform: 'none' }, { transform: 'translate(7%, -4%)', offset: .25 },
        { transform: 'translate(17%, -3%)', offset: .53 }, { transform: 'translate(25%, -10%)', offset: .74 },
        { transform: 'none' }], 1100);
      break;
    }
    case 'steam':
      part.className = 'ornament-steam';
      if (host.dataset.festival === 'qingming') {
        part.style.filter = 'blur(1px)';
        part.style.background = 'linear-gradient(90deg, transparent, #fff8, transparent)';
      }
      part.style.left = x + '%';
      part.style.top = y + '%';
      animate(part, [{ opacity: 0 }, { opacity: .9, transform: 'translate(-20%, -50%)' },
        { opacity: 0, transform: 'translate(10%, -130%) skewX(18deg)' }], 1250);
      break;
    case 'flame': {
      const candles = host.classList.contains('ornament-intro') ? [[31, 16], [41, 12]] : [[x, y]];
      part.remove();
      candles.forEach(([left, top], index) => {
        const flame = layer(host, 'ornament-light');
        flame.style.background = 'radial-gradient(ellipse at ' + left + '% ' + top + '%, #fff8e0 3%, #ffb84b99 10%, transparent 24%)';
        flame.style.transformOrigin = left + '% ' + (top + 8) + '%';
        animate(flame, [{ opacity: 0 }, { opacity: 1, transform: 'skewX(8deg) scaleY(.88)' },
          { opacity: .44, transform: 'skewX(-7deg) scaleY(1.2)' }, { opacity: 1, transform: 'skewX(5deg)' },
          { opacity: 0 }], 1150, index * 100);
      });
      break;
    }
    case 'cat':
      part.style.clipPath = 'ellipse(11% 4% at 45% 21%)';
      animate(part, [{ filter: 'none' }, { filter: 'brightness(.13)', offset: .36 },
        { filter: 'brightness(.13)', offset: .45 }, { filter: 'none' }], 720);
      break;
    case 'sand':
      part.className = 'ornament-sand';
      animate(part, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' },
        { transform: 'scaleY(1)', opacity: .9 }, { opacity: 0 }], 1300);
      break;
    case 'bells':
      if (host.dataset.festival === 'fools') {
        part.remove();
        for (const [left, top] of host.classList.contains('ornament-intro') ? [[26, 73], [35, 83]] : [[13, 77], [51, 56], [88, 78]]) {
          const bell = layer(host);
          bell.style.clipPath = 'circle(6% at ' + left + '% ' + top + '%)';
          bell.style.transformOrigin = left + '% ' + (top - 14) + '%';
          animate(bell, [{ transform: 'none' }, { transform: 'rotate(-19deg)' },
            { transform: 'rotate(18deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], 900);
          glint(host, left, top, 180);
        }
        break;
      }
      part.style.backgroundSize = separate(host, 'inset(0 0 52%)', 880);
      part.style.clipPath = 'inset(48% 0 0)';
      animate(part, [{ transform: 'none' }, { transform: 'rotate(-19deg)' },
        { transform: 'rotate(13deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'none' }], 880);
  }
}
