import type { Mode, ThemeScene } from '@/lib/theme';

// 位置为原图上的比例，遮罩跟随背景一起裁切。轻触一次，物件自行回摆。
const gestures = {
  books: { x: .89, y: .58, mask: '11% 14% at 89% 49%', frames: [
    { transform: 'none' },
    { transform: 'skewY(4deg) scaleY(1.05)', filter: 'brightness(1.09)', offset: .34 },
    { transform: 'skewY(-.6deg)', offset: .73 },
    { transform: 'none' },
  ] },
  birthday: { x: .89, y: .29, mask: '6% 6% at 89% 29%', frames: [
    { transform: 'none' }, { transform: 'skewX(14deg) scaleY(.82)', filter: 'brightness(1.35)' },
    { transform: 'skewX(-9deg) scaleY(1.1)' }, { transform: 'skewX(4deg)' }, { transform: 'none' },
  ] },
  lantern: { x: .91, y: .39, mask: '9% 44% at 91% 45%' },
  eve: { x: .89, y: .39, mask: '8% 24% at 89% 37%' },
  'spring-festival': { x: .91, y: .34, mask: '7% 31% at 91% 37%' },
  chongyang: { x: .87, y: .38, mask: '11% 32% at 87% 38%' },
  trees: { x: .12, y: .53, mask: '12% 38% at 12% 53%' },
  valentine: { x: .88, y: .46, mask: '14% 42% at 88% 46%' },
  'eve-light': { x: .13, y: .26, mask: '15% 28% at 13% 26%' },
  'spring-festival-light': { x: .13, y: .28, mask: '14% 31% at 13% 28%' },
  'thanksgiving-light': { x: .09, y: .71, mask: '12% 30% at 9% 71%' },
  thanksgiving: { x: .91, y: .32, mask: '11% 30% at 91% 32%' },
  christmas: { x: .91, y: .45, mask: '8% 19% at 91% 45%' },
  'christmas-light': { x: .09, y: .46, mask: '7% 18% at 9% 46%' },
  autumn: { x: .86, y: .24, mask: '17% 38% at 86% 24%' },
  national: { x: .08, y: .27, mask: '9% 30% at 8% 27%' },
};

export function photoGesture(layer: HTMLElement, scene: ThemeScene, mode: Mode) {
  const id = scene.festival || scene.season;
  const key = mode === 'light' && (id + '-light') in gestures ? id + '-light' : id;
  if (!(key in gestures) || (mode === 'dark' && id === 'lantern')) return;
  const gesture = gestures[key as keyof typeof gestures];
  const part = document.createElement('i');
  part.className = 'scene-detail';
  part.style.maskImage = 'radial-gradient(' + gesture.mask + ', black 33%, transparent 96%)';
  const pivot = id === 'birthday' ? 33 : ['chongyang', 'trees', 'thanksgiving'].includes(id) ? 82 : 5;
  part.style.transformOrigin = id === 'books' ? '91% 63%' : gesture.x * 100 + '% ' + pivot + '%';
  if (id === 'books') {
    part.style.clipPath = mode === 'light'
      ? 'polygon(78% 61%, 89% 13%, 98% 13%, 96% 64%, 94% 62%, 90% 57%, 84% 56%)'
      : 'polygon(76% 57%, 82% 50%, 93% 41%, 98% 40%, 99% 48%, 92% 58%, 87% 53%, 82% 52%)';
  }
  if (id === 'birthday' && mode === 'light') part.style.maskImage = 'radial-gradient(5% 7% at 91% 19%, black, transparent)';
  layer.prepend(part);
  let motion: Animation | undefined;
  let touched = false;
  return {
    move(u: number, v: number, velocity: number) {
      const near = Math.hypot((u - gesture.x) * 3, v - gesture.y) <= .33;
      if (!near) touched = false;
      if (!near || touched || motion?.playState === 'running') return;
      touched = true;
      const tilt = velocity * 2.7 || 1.2;
      const frames = 'frames' in gesture ? gesture.frames : [
        { transform: 'none' },
        { transform: 'rotate(' + tilt + 'deg)', offset: .23 },
        { transform: 'rotate(' + -tilt * .42 + 'deg)', offset: .54 },
        { transform: 'rotate(' + tilt * .15 + 'deg)', offset: .81 },
        { transform: 'none' },
      ];
      const fade = frames.map((frame, index) => ({
        ...frame,
        opacity: index === 0 || index === frames.length - 1 ? 0 : .95,
      }));
      motion = part.animate(fade, { duration: id === 'birthday' ? 790 : 1460, easing: 'ease-in-out' });
    },
    stop() {
      motion?.cancel();
      part.remove();
    },
  };
}

// 光点沿星轨滑行，光尾逐渐缩短，方向取决于起点相对天顶的位置。
export function shootingStar(layer: HTMLElement, x: number, y: number) {
  const star = document.createElement('i');
  star.className = 'shooting-star';
  star.style.left = x + 'px';
  star.style.top = y + 'px';
  const angle = Math.atan2(x - layer.clientWidth / 2, layer.clientHeight * .83 - y);
  const dx = 230 * Math.cos(angle);
  const dy = 230 * Math.sin(angle);
  layer.append(star);
  const move = star.animate([
    { transform: 'rotate(' + angle + 'rad) scaleX(.05)', opacity: 0 },
    { transform: 'translate(' + dx * .42 + 'px,' + dy * .42 + 'px) rotate(' + angle + 'rad) scaleX(1)', opacity: .95, offset: .37 },
    { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + angle + 'rad) scaleX(.15)', opacity: 0 },
  ], { duration: 1080, easing: 'ease-out' });
  move.onfinish = () => star.remove();
}
