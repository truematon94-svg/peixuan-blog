'use client';

import { useEffect, useRef } from 'react';

// 正文区域发光粒子跟随：光标周围泛起若隐若现的发光粒子，跟随移动、散落、淡出。
// 只在滚动过顶部 hero 之后激活，避免与 hero 的星空/雪景交互冲突。
export default function CursorParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1;
    let particles: any[] = [];
    const mouse = { x: -999, y: -999, px: -999, py: -999, active: false, lastEmit: 0 };
    let raf = 0;
    let theme = 'dark';

    // 主题颜色
    function colors() {
      return theme === 'dark'
        ? { core: '255,255,255', mid: '167,139,250', soft: '124,58,237' }   // 金属紫
        : { core: '255,255,255', mid: '155,184,207', soft: '125,160,189' }; // 奶白蓝
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 是否已离开 hero：鼠标当前位置不在 hero 区域内即激活（一离开就出现）
    function heroPassed(mx: number, my: number) {
      const banner = document.querySelector('.top-banner') as HTMLElement | null;
      if (banner) {
        const r = banner.getBoundingClientRect();
        // hero 底部已滚出视口（banner 完全在视口上方），或鼠标已低于 hero 底部
        return my > r.bottom || r.bottom <= 0;
      }
      return window.scrollY > 0;
    }

    function emit(x: number, y: number) {
      const c = colors();
      const n = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 0.2 + Math.random() * 0.6;
        particles.push({
          x, y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 0.2,
          r: 0.5 + Math.random() * 1.2,
          life: 1.0,
          decay: 0.016 + Math.random() * 0.02,
          core: c.core, mid: c.mid, soft: c.soft,
        });
      }
      if (particles.length > 300) particles.splice(0, particles.length - 300);
    }

    function step() {
      ctx.clearRect(0, 0, W, H);
      if (theme === 'light') { raf = requestAnimationFrame(step); return; }

      const active = mouse.active && heroPassed(mouse.x, mouse.y);
      if (active && mouse.x > -100) {
        const now = performance.now();
        const dx = mouse.x - mouse.px;
        const dy = mouse.y - mouse.py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        // 移动一定距离就沿路径补粒子，保证快速移动也连续且密集
        const stepLen = 5;
        if (dist > stepLen) {
          const cnt = Math.min(5, Math.floor(dist / stepLen));
          for (let i = 1; i <= cnt; i++) {
            emit(mouse.px + dx * (i / cnt), mouse.py + dy * (i / cnt));
          }
        } else if (now - mouse.lastEmit > 24) {
          emit(mouse.x, mouse.y);
          mouse.lastEmit = now;
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.vy -= 0.003;
        p.life -= p.decay;
        if (p.life <= 0) { particles.splice(i, 1); continue; }

        const a = Math.max(0, p.life);
        // 外圈柔和光晕（减弱）
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, 'rgba(' + p.mid + ',' + (a * 0.30).toFixed(3) + ')');
        g.addColorStop(0.5, 'rgba(' + p.soft + ',' + (a * 0.14).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + p.soft + ',0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        // 内核亮点（减弱）
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.core + ',' + (a * 0.55).toFixed(3) + ')';
        ctx.fill();
      }

      raf = requestAnimationFrame(step);
    }

    function onMove(e: MouseEvent) {
      if (e.target instanceof Element && e.target.closest('.card-ornament')) {
        particles.length = 0;
        mouse.active = false;
        return;
      }
      mouse.px = mouse.x; mouse.py = mouse.y;
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (!mouse.active) { mouse.px = mouse.x; mouse.py = mouse.y; mouse.active = true; }
    }
    function onLeave() { mouse.active = false; mouse.x = -999; mouse.y = -999; }

    function readTheme() {
      theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    resize();
    readTheme();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(step);

    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'attributes' && m.attributeName === 'data-theme') { readTheme(); }
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      mo.disconnect();
    };
  }, []);

  return <canvas className="cursor-particles" ref={ref} aria-hidden="true" />;
}
