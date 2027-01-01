'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Mode, ThemeScene } from '@/lib/theme';

// 物件使用透明照片，尺寸、运动方向和触发区域与各自场景对应。
const objects = {
  petal: 0, maple: 1, rose: 2, lantern: 3, bubble: 4,
  feather: 5, ribbon: 6, ginkgo: 7, wheat: 8,
};
type ObjectName = keyof typeof objects | 'osmanthus' | 'spark' | 'snow' | 'glint' | 'firefly' | 'rain';
type Motion = {
  item: ObjectName;
  count: number;
  size: number;
  seconds: number;
  path: 'drift' | 'rise' | 'sweep' | 'fall' | 'float' | 'flash' | 'shower' | 'breeze';
};

const movements: Record<ThemeScene['season'] | Exclude<ThemeScene['festival'], ''>, Motion> = {
  origin: { item: 'glint', count: 24, size: 6, seconds: 6, path: 'flash' },
  winter: { item: 'snow', count: 54, size: 4, seconds: 14, path: 'drift' },
  spring: { item: 'petal', count: 14, size: 17, seconds: 13, path: 'drift' },
  summer: { item: 'glint', count: 36, size: 6, seconds: 4, path: 'flash' },
  autumn: { item: 'maple', count: 8, size: 26, seconds: 17, path: 'breeze' },
  'new-year': { item: 'glint', count: 32, size: 7, seconds: 4, path: 'flash' },
  anniversary: { item: 'spark', count: 21, size: 4, seconds: 12, path: 'float' },
  eve: { item: 'spark', count: 25, size: 4, seconds: 12, path: 'rise' },
  'spring-festival': { item: 'petal', count: 12, size: 15, seconds: 11, path: 'drift' },
  valentine: { item: 'rose', count: 8, size: 24, seconds: 15, path: 'breeze' },
  lantern: { item: 'lantern', count: 7, size: 38, seconds: 22, path: 'rise' },
  trees: { item: 'spark', count: 22, size: 5, seconds: 8, path: 'float' },
  easter: { item: 'petal', count: 10, size: 13, seconds: 10, path: 'breeze' },
  fools: { item: 'glint', count: 9, size: 9, seconds: 6, path: 'flash' },
  qingming: { item: 'rain', count: 62, size: 1, seconds: 1.8, path: 'shower' },
  books: { item: 'spark', count: 15, size: 4, seconds: 12, path: 'float' },
  children: { item: 'bubble', count: 10, size: 42, seconds: 14, path: 'rise' },
  'dragon-boat': { item: 'glint', count: 45, size: 6, seconds: 4, path: 'flash' },
  qixi: { item: 'feather', count: 7, size: 23, seconds: 18, path: 'drift' },
  birthday: { item: 'ribbon', count: 13, size: 21, seconds: 12, path: 'fall' },
  'mid-autumn': { item: 'osmanthus', count: 9, size: 13, seconds: 12, path: 'breeze' },
  national: { item: 'ribbon', count: 7, size: 25, seconds: 13, path: 'sweep' },
  chongyang: { item: 'ginkgo', count: 7, size: 24, seconds: 15, path: 'drift' },
  halloween: { item: 'maple', count: 6, size: 19, seconds: 16, path: 'breeze' },
  thanksgiving: { item: 'wheat', count: 7, size: 25, seconds: 15, path: 'sweep' },
  solstice: { item: 'snow', count: 40, size: 4, seconds: 12, path: 'drift' },
  'christmas-eve': { item: 'snow', count: 58, size: 5, seconds: 14, path: 'drift' },
  christmas: { item: 'snow', count: 36, size: 5, seconds: 10, path: 'fall' },
  countdown: { item: 'glint', count: 22, size: 5, seconds: 5, path: 'flash' },
};

const night: Partial<Record<keyof typeof movements, Motion>> = {
  spring: { item: 'firefly', count: 23, size: 5, seconds: 10, path: 'float' },
  summer: { item: 'firefly', count: 48, size: 3, seconds: 4, path: 'flash' },
  autumn: { item: 'spark', count: 18, size: 3, seconds: 14, path: 'float' },
  'new-year': { item: 'spark', count: 30, size: 4, seconds: 6, path: 'fall' },
  'spring-festival': { item: 'spark', count: 25, size: 4, seconds: 7, path: 'rise' },
  trees: { item: 'firefly', count: 18, size: 5, seconds: 12, path: 'float' },
  easter: { item: 'firefly', count: 19, size: 5, seconds: 8, path: 'float' },
  qixi: { item: 'glint', count: 26, size: 5, seconds: 5, path: 'flash' },
  'mid-autumn': { item: 'glint', count: 23, size: 4, seconds: 7, path: 'flash' },
  halloween: { item: 'spark', count: 18, size: 3, seconds: 12, path: 'rise' },
  countdown: { item: 'glint', count: 36, size: 6, seconds: 5, path: 'flash' },
};

export default function SceneMotion({ scene, mode }: { scene: ThemeScene; mode: Mode }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = scene.festival || scene.season;
  const motion = (mode === 'dark' && night[id]) || movements[id];
  const { item, count, size, seconds, path } = motion;
  const index = item in objects ? objects[item as keyof typeof objects] : -1;
  const atWater = id === 'summer' || id === 'mid-autumn' && mode === 'dark' || id === 'new-year' && mode === 'light';
  const atBranch = item === 'osmanthus' || id === 'autumn' && mode === 'light';
  const byGrass = item === 'firefly' && id !== 'summer';
  useEffect(() => {
    const layer = ref.current;
    if (!layer) return;
    const observer = new IntersectionObserver(([entry]) => {
      layer.classList.toggle('out-of-view', !entry.isIntersecting);
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={'scene-motion motion-' + path} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const x = (i * 37 + 11) % 97;
        const y = (i * 29 + 13) % 91;
        const duration = seconds * (.72 + i % 7 * .09);
        const left = atBranch ? 72 + x * .27 : x;
        const top = atWater ? 76 + y * .25 : byGrass ? 55 + y * .42 : y;
        const style = {
          '--x': left + '%', '--y': top + '%',
          '--size': size * (.45 + i % 6 * .14) + 'px',
          '--delay': -duration * (i + .5) / count + 's',
          '--duration': duration + 's',
          '--sway': (i % 2 ? -1 : 1) * (24 + i % 5 * 16) + 'px',
          '--spin': (i % 2 ? -1 : 1) * (100 + i % 4 * 70) + 'deg',
          backgroundPosition: index < 0 ? undefined : index % 3 * 50 + '% ' + Math.floor(index / 3) * 50 + '%',
        } as CSSProperties;
        return <span key={i} className={index >= 0 ? 'photo-mote' : item} style={style} />;
      })}
    </div>
  );
}
