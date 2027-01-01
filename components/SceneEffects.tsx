'use client';

import { useEffect, useRef } from 'react';
import type { Mode, ThemeScene } from '@/lib/theme';
import { waterSurface } from '@/components/WaterSurface';
import { photoGesture, shootingStar } from '@/components/SceneGesture';
import SceneMotion from '@/components/SceneMotion';

// 按背景图的实际裁切范围计算互动位置，保证手机端也能准确触发。
function panorama(layer: HTMLElement) {
  const { width, height } = layer.getBoundingClientRect();
  const style = getComputedStyle(layer);
  const ratio = Number(style.getPropertyValue('--panorama-ratio')) || 3;
  const pictureWidth = Math.max(width, height * ratio);
  const pictureHeight = pictureWidth / ratio;
  const position = style.getPropertyValue('--panorama-x');
  return {
    ratio,
    width: pictureWidth,
    height: pictureHeight,
    left: (width - pictureWidth) * (parseFloat(position) / 100),
    top: (height - pictureHeight) / 2,
  };
}

export default function SceneEffects({ scene, mode }: { scene: ThemeScene; mode: Mode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const hero = layer?.parentElement;
    if (!layer || !hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const motion = layer.querySelector<HTMLElement>('.scene-motion')!;
    const items = Array.from(motion.children) as HTMLElement[];
    const animations = new Map<HTMLElement, Animation>();
    let lastEmission = 0;
    let lastContact = 0;
    let lastScatter = 0;
    const id = scene.festival || scene.season;
    const water = id === 'summer' || id === 'dragon-boat' || id === 'qingming' ||
      (id === 'mid-autumn' && mode === 'dark') || (id === 'new-year' && mode === 'light')
      ? waterSurface(layer, scene, mode) : undefined;
    const detail = photoGesture(layer, scene, mode);
    let stopFireworks: (() => void) | undefined;
    // 元旦夜的远处烟花独立于鼠标触发，并在横幅离开视口后停下。
    if (id === 'new-year' && mode === 'dark') {
      let side = 0;
      let timer: number;
      const observer = new IntersectionObserver(([entry]) => {
        window.clearInterval(timer);
        if (!entry.isIntersecting) return;
        timer = window.setInterval(() => {
          const x = layer.clientWidth * (side++ % 2 === 0 ? .15 : .86);
          fireworks(layer, x, layer.clientHeight * (.31 + Math.random() * .18));
        }, 3600);
      });
      observer.observe(hero);
      stopFireworks = () => {
        window.clearInterval(timer);
        observer.disconnect();
      };
    }
    let previous: { x: number; y: number; time: number } | undefined;
    function reactToPointer(x: number, y: number, vx: number, vy: number, bounds: DOMRect) {
      const reach = id === 'trees' || id === 'easter' || id === 'spring' ? 170 : 125;
      for (const item of items) {
        if (animations.has(item)) continue;
        const box = item.getBoundingClientRect();
        if (box.bottom < bounds.top || box.top > bounds.bottom || box.right < bounds.left || box.left > bounds.right) continue;
        const dx = box.x + box.width / 2 - bounds.x - x;
        const dy = box.y + box.height / 2 - bounds.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance > reach) continue;
        const force = (1 - distance / reach) ** 1.5;
        const horizontal = (vx * 73 + dx * .6) * force;
        const vertical = (vy * 64 + dy * .5) * force;
        const shift = (x: number, y: number) => x + 'px ' + y + 'px';
        let frames: Keyframe[];
        if (id === 'children') {
          if (distance > box.width * .6 + 12) continue;
          frames = [
            { scale: 1 }, { scale: 1.16, offset: .1 }, { scale: 1.4, opacity: 0, offset: .18 },
            { scale: 0, opacity: 0, offset: .88 }, { scale: 1 },
          ];
        } else if (id === 'lantern') {
          frames = [
            { rotate: '0deg' }, { rotate: horizontal * .35 + 'deg', translate: shift(horizontal * .42, -22 * force) },
            { rotate: -horizontal * .17 + 'deg' }, { rotate: '0deg', translate: '0 0' },
          ];
        } else if (id === 'qixi') {
          frames = [{ translate: '0 0' }, { translate: shift(-dx, -dy), scale: 1.4 }, { translate: '0 0' }];
        } else if (id === 'qingming') {
          frames = [
            { rotate: '0deg' }, { rotate: -horizontal * .8 + 'deg', translate: shift(horizontal, 0), opacity: .24 },
            { rotate: '0deg', translate: '0 0' },
          ];
        } else if (item.classList.contains('firefly')) {
          frames = [
            { translate: '0 0' }, { translate: shift(dx * 1.6, dy * 1.6 - 14), opacity: 1, offset: .25 },
            { translate: shift(dx * .7 - dy, dy * .7 + dx), offset: .65 }, { translate: '0 0' },
          ];
        } else {
          const weight = item.classList.contains('photo-mote') ? 1 : .52;
          const spin = (horizontal - vertical * .42) * weight;
          frames = [
            { translate: '0 0', rotate: '0deg' },
            { translate: shift(horizontal * weight, vertical * weight - force * 24), rotate: spin + 'deg', offset: .28 },
            { translate: shift(horizontal * .55, vertical * .38 + force * 16), rotate: -spin * .28 + 'deg', offset: .67 },
            { translate: '0 0', rotate: '0deg' },
          ];
        }
        const animation = item.animate(frames, {
          duration: id === 'children' ? 1550 : 900 + box.width * 13,
          delay: distance * .65,
          easing: 'ease-out',
        });
        animations.set(item, animation);
        animation.onfinish = () => animations.delete(item);
      }
    }
    function move(event: PointerEvent) {
      const rect = hero!.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const elapsed = previous ? Math.max(16, event.timeStamp - previous.time) : Infinity;
      const vx = previous ? Math.tanh((x - previous.x) / elapsed) : 0;
      const vy = previous ? Math.tanh((y - previous.y) / elapsed) : 0;
      previous = { x, y, time: event.timeStamp };
      water?.move(x, y, performance.now());
      layer!.style.setProperty('--mouse-x', x + 'px');
      layer!.style.setProperty('--mouse-y', y + 'px');
      layer!.classList.add('active');
      if (id === 'origin') {
        layer!.style.setProperty('--prism-x', x + 'px');
        layer!.style.setProperty('--prism-y', y + 'px');
        layer!.style.setProperty('--prism-angle', (x / rect.width * 60 - 30) + 'deg');
      }
      if (event.timeStamp - lastContact > 55) {
        reactToPointer(x, y, vx, vy, rect);
        lastContact = event.timeStamp;
      }
      if (scene.festival === 'fools') {
        const glint = layer!.querySelector<HTMLElement>('.trick-light')!;
        const dx = x - rect.width * .27, dy = y - rect.height * .62;
        glint.style.translate = Math.hypot(dx, dy) < 125 ? (dx <= 0 ? '115px' : '-115px') + ' -60px' : '0 0';
      }
      if (scene.festival === 'easter') {
        const egg = layer!.querySelector<HTMLElement>('.hidden-egg')!;
        const dx = x - rect.width * .18;
        const dy = y - rect.height * .8;
        egg.classList.toggle('found', Math.hypot(dx, dy) < 190);
      }
      if (scene.festival === 'anniversary') {
        layer!.classList.toggle('reveal-date', x < rect.width * .35);
      }
      if (scene.festival === 'new-year' && mode === 'dark' && event.timeStamp - lastEmission > 850) {
        fireworks(layer!, x, y);
        lastEmission = event.timeStamp;
      }
      if (id === 'countdown' && event.timeStamp - lastEmission > 340 && Math.hypot(vx, vy) > .24) {
        shootingStar(layer!, x, y);
        lastEmission = event.timeStamp;
      }
      const image = panorama(layer!);
      const u = (x - image.left) / image.width;
      const v = (y - image.top) / image.height;
      detail?.move(u, v, vx);
      if (scene.festival === 'christmas') {
        layer!.querySelectorAll<HTMLElement>('.holiday-lights i').forEach(light => {
          const box = light.getBoundingClientRect();
          light.classList.toggle('lit', Math.hypot(event.clientX - box.x, event.clientY - box.y) < 135);
        });
      }
      if (scene.festival === 'qixi' && mode === 'dark') {
        const bridge = layer!.querySelector<HTMLElement>('.star-bridge')!;
        if (!bridge.classList.contains('joined')) bridge.classList.toggle('from-right', x > rect.width / 2);
        bridge.classList.toggle('joined', y > rect.height * .55);
      }
      if (scene.festival === 'national' && mode === 'dark') {
        layer!.style.setProperty('--city', String(Math.max(0, (v - .5) * 2)));
      }
      if (scene.festival === 'halloween') {
        const distance = image.ratio === 1 ? Math.hypot(u - .75, v - .81) : Math.hypot((u - .85) * 3, v - .68);
        layer!.style.setProperty('--flame', String(Math.max(0, 1 - distance * 2.5)));
        return;
      }
      if (event.timeStamp - lastScatter < 160) return;
      const branch = u < .32 && v < .58;
      const right = u > .67 && v < .58;
      const brisk = Math.hypot(vx, vy) > .55;
      let material: Material | undefined;
      if (id === 'mid-autumn' && mode === 'light' && right) material = 'osmanthus';
      if (id === 'winter' && v > .74) material = 'snow';
      if (id === 'christmas' && (u < .14 || u > .86) && v < .7) material = 'snow';
      if (id === 'spring' && branch) material = 'petal';
      if ((id === 'eve' || id === 'spring-festival') && (branch || (mode === 'light' && brisk))) material = 'petal';
      if (id === 'valentine' && right) material = 'rose';
      if (id === 'autumn' && right) material = 'maple';
      if (id === 'chongyang' && right) material = 'ginkgo';
      if (id === 'qixi' && mode === 'light' && (right || brisk)) material = 'feather';
      if (!material) return;
      scatter(layer!, x, y, rect.height - y, material, vx, vy);
      lastScatter = event.timeStamp;
    }
    function leave() {
      layer!.classList.remove('active', 'reveal-date');
      layer!.querySelector('.star-bridge')?.classList.remove('joined');
      layer!.querySelectorAll('.lit').forEach(light => light.classList.remove('lit'));
      previous = undefined;
      layer!.style.removeProperty('--mouse-x');
      layer!.style.removeProperty('--mouse-y');
      layer!.querySelector('.found')?.classList.remove('found');
      layer!.style.removeProperty('--flame');
      layer!.style.removeProperty('--city');
    }
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      animations.forEach(animation => animation.cancel());
      stopFireworks?.();
      water?.stop();
      detail?.stop();
      layer.querySelectorAll('.scene-scatter, .shooting-star, .firework').forEach(node => node.remove());
      leave();
    };
  }, [scene.season, scene.festival, mode]);

  return (
    <div ref={ref} className="scene-effects" aria-hidden="true">
      <SceneMotion scene={scene} mode={mode} />
      {scene.festival === 'fools' && <i className="trick-light" />}
      {scene.festival === 'easter' && <i className="hidden-egg" />}
      {scene.festival === 'anniversary' && <i className="anniversary-date">15 January 2027</i>}
      {scene.festival === 'christmas' && <div className="holiday-lights">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>}
      {scene.festival === 'qixi' && mode === 'dark' && <div className="star-bridge">{Array.from({ length: 15 }, (_, i) =>
        <i key={i} style={{ transitionDelay: i * 38 + 'ms', marginTop: (i - 7) ** 2 * .8 + 'px' }} />
      )}</div>}
    </div>
  );
}

function fireworks(layer: HTMLElement, x: number, y: number) {
  for (let i = 0; i < 32; i++) {
    const spark = document.createElement('i');
    spark.className = 'firework';
    spark.style.left = x + 'px';
    spark.style.top = y + 'px';
    const angle = i * Math.PI / 16;
    const distance = 42 + Math.random() * 95;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    layer.append(spark);
    const motion = spark.animate([
      { transform: 'translate(0,0)', opacity: 1 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: .9, offset: .45 },
      { transform: 'translate(' + dx * 1.25 + 'px,' + (dy + 64) + 'px)', opacity: 0 },
    ], { duration: 1200 + Math.random() * 700, easing: 'ease-out' });
    motion.onfinish = () => spark.remove();
  }
}

type Material = 'snow' | 'osmanthus' | 'rose' | 'petal' | 'maple' | 'ginkgo' | 'feather';

// 掠过树梢时，花瓣先沿指针方向离开枝头，再受重力影响飘落。
function scatter(layer: HTMLElement, x: number, y: number, height: number, material: Material, vx: number, vy: number) {
  const snow = material === 'snow';
  const count = snow ? 10 : material === 'feather' ? 1 : 3;
  for (let index = 0; index < count; index++) {
    const mote = document.createElement('span');
    const size = snow ? 1 + Math.random() * 2.5 : 9 + Math.random() * 12;
    const drift = vx * 90 + Math.random() * 80 - 40;
    const rise = snow ? Math.random() * 64 : 12 - vy * 32;
    const spin = (drift < 0 ? -1 : 1) * (material === 'feather' ? 60 : 180 + Math.random() * 240);
    mote.className = 'scene-scatter scatter-' + material;
    mote.style.width = size + 'px';
    mote.style.left = x + Math.random() * 36 - 18 + 'px';
    mote.style.top = y + 'px';
    layer.append(mote);
    const frames = snow ? [
      { transform: 'translate(0,0)', opacity: .9 },
      { transform: 'translate(' + drift * .4 + 'px,' + -rise + 'px)', opacity: .75, offset: .35 },
      { transform: 'translate(' + drift + 'px, 6px)', opacity: 0 },
    ] : [
      { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + drift * .5 + 'px,' + -rise + 'px) rotate(' + spin * .22 + 'deg)', opacity: 1, offset: .18 },
      { transform: 'translate(' + drift * .35 + 'px,' + height * .45 + 'px) rotate(' + spin * .6 + 'deg)', opacity: .92, offset: .56 },
      { transform: 'translate(' + drift + 'px,' + height + 'px) rotate(' + spin + 'deg)', opacity: 0 },
    ];
    const motion = mote.animate(frames, { duration: snow ? 640 + Math.random() * 550 : 1700 + Math.random() * 1400 });
    motion.onfinish = () => mote.remove();
  }
}
