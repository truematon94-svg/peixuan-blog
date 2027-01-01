import { festivalPicture, type Mode, type ThemeScene } from '@/lib/theme';

type Wave = { x: number; y: number; start: number; strength: number };

// 先缓存裁切后的原图。水面逐行流动，只有波峰经过的小片区域需要重新采样。
export function waterSurface(layer: HTMLElement, scene: ThemeScene, mode: Mode) {
  const id = scene.festival || scene.season;
  const shore = id === 'dragon-boat' ? 0 : id === 'qingming' ? .67 :
    id === 'mid-autumn' ? .75 : id === 'new-year' ? .94 : mode === 'light' ? .72 : .64;
  const canvas = document.createElement('canvas');
  const source = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const photo = source.getContext('2d');
  if (!ctx || !photo) return;
  const picture = new Image();
  const waves: Wave[] = [];
  let startY = 0;
  let frame = 0;
  let lastPaint = 0;
  let visible = false;
  let previous: Wave | undefined;
  const scale = id === 'dragon-boat' ? .85 : .39;
  const speed = id === 'dragon-boat' ? 190 : 128;
  layer.prepend(canvas);

  function resize() {
    if (!picture.naturalWidth) return;
    const width = layer.clientWidth;
    const height = layer.clientHeight;
    const ratio = Math.max(width / picture.width, height / picture.height);
    const w = picture.width * ratio;
    const h = picture.height * ratio;
    const focus = parseFloat(getComputedStyle(layer).getPropertyValue('--panorama-x')) / 100;
    const top = (height - h) / 2;
    startY = Math.max(0, Math.round(top + h * shore));
    canvas.width = source.width = width;
    canvas.height = source.height = height;
    photo!.drawImage(picture, (width - w) * focus, top, w, h);
    lastPaint = 0;
    waves.length = 0;
    previous = undefined;
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - lastPaint < 32 || (id === 'dragon-boat' && !waves.length && lastPaint)) return;
    lastPaint = now;
    const { width, height } = canvas;
    while (waves.length && now - waves[0].start > 1450) waves.shift();
    const crests = waves.map(wave => ({
      ...wave,
      radius: (now - wave.start) * speed / 1000,
      amplitude: wave.strength * (1 - (now - wave.start) / 1450) ** 2,
    }));
    if (id === 'dragon-boat') {
      ctx!.drawImage(source, 0, 0);
    } else {
      for (let y = startY; y < height; y += 2) {
        const tide = (1.1 * Math.sin(y * .21 + now / 480) + .7 * Math.sin(y * .4 - now / 680))
          * Math.min(1, (y - startY) / 20);
        ctx!.drawImage(source, 0, y, width, 2, tide, y, width, 2);
      }
    }
    if (!crests.length) return;
    // 暗水面上也能看到波峰。只有迎光的一侧出现细窄的反光。
    ctx!.save();
    ctx!.beginPath();
    ctx!.rect(0, startY, width, height - startY);
    ctx!.clip();
    ctx!.lineWidth = 1;
    for (const wave of crests) {
      const intensity = wave.amplitude / 12;
      // 用两道相反方向的折射带模拟波峰和波谷，避免逐像素重绘整张照片。
      const span = Math.ceil(wave.radius + 10);
      const left = Math.max(0, Math.floor(wave.x - span));
      const top = Math.max(startY, Math.floor(wave.y - span * scale));
      const w = Math.min(width - left, span * 2);
      const h = Math.min(height - top, Math.ceil(span * scale * 2));
      for (const edge of [0, 9]) {
        const radius = wave.radius - edge;
        if (radius <= 0) continue;
        ctx!.save();
        ctx!.beginPath();
        ctx!.ellipse(wave.x, wave.y, radius + 4, (radius + 4) * scale, 0, 0, Math.PI * 2);
        if (radius > 4) ctx!.ellipse(wave.x, wave.y, radius - 4, (radius - 4) * scale, 0, 0, Math.PI * 2);
        ctx!.clip('evenodd');
        ctx!.globalAlpha = Math.min(.8, intensity);
        const offset = wave.amplitude * (edge ? -.45 : .68);
        ctx!.drawImage(source, left, top, w, h, left + offset, top - offset * .5, w, h);
        ctx!.restore();
        ctx!.strokeStyle = mode === 'light' ? '#fffdf0' : '#d8fcff';
        ctx!.globalAlpha = intensity * (edge ? .23 : .56);
        ctx!.beginPath();
        ctx!.ellipse(wave.x, wave.y, radius, radius * scale, 0, Math.PI * 1.12, Math.PI * 1.96);
        ctx!.stroke();
        ctx!.globalAlpha *= .52;
        ctx!.beginPath();
        ctx!.ellipse(wave.x, wave.y, radius, radius * scale, 0, Math.PI * .08, Math.PI * .91);
        ctx!.stroke();
      }
    }
    ctx!.restore();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(layer);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    frame = visible && picture.naturalWidth ? requestAnimationFrame(draw) : 0;
  });
  visibility.observe(layer);
  picture.onload = resize;
  picture.src = scene.festival ? festivalPicture(scene.festival, mode) : '/static/themes/summer_' + mode + '.webp';
  return {
    move(x: number, y: number, now: number) {
      if (!picture.naturalWidth || y < startY) return;
      const gap = previous ? now - previous.start : Infinity;
      const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
      if (gap < 85 || (gap < 450 && distance < 16)) return;
      const strength = 7 + Math.min(5, distance / gap * 5);
      previous = { x, y, start: now, strength };
      waves.push(previous);
      if (waves.length > 8) waves.shift();
    },
    stop() {
      picture.onload = null;
      visibility.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      canvas.remove();
    },
  };
}
