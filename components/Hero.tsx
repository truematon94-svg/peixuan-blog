'use client';

import { useEffect, useRef, useState } from 'react';
import { useSiteTheme } from '@/components/ThemeProvider';
import { festivals, shanghaiTime } from '@/lib/theme';
import SceneEffects from '@/components/SceneEffects';

export default function Hero({ banner }: { banner?: React.ReactNode }) {
  const { scene, mode, preview } = useSiteTheme();
  const bannerRef = useRef<HTMLDivElement>(null);
  const classicNight = scene.season === 'origin' && mode === 'dark';
  const classicSnow = scene.season === 'winter' && !scene.festival && mode === 'light';

  useEffect(() => {
    if ((!classicNight && !classicSnow) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cleanups: (() => void)[] = [];
    let frame = 0;
    let render: FrameRequestCallback = step;
    // 只运行当前可见的画布，离开首页或切换主题时清理。
    // ============ 星空 canvas ============
    const cv = document.getElementById('star-canvas') as HTMLCanvasElement | null;
    let starCtx: CanvasRenderingContext2D | null = null;
    let stars: any[] = [], meteors: any[] = [];
    let W = 0, H = 0, dpr = 1, virgo: any[] = [];
    const cursor = { x: -999, y: -999, tx: -999, ty: -999 };
    let lastMeteor = 0;

    function initStars() {
      stars = [];
      const n = Math.floor(W * H / 2600);
      for (let i = 0; i < n; i++) {
        const tw = Math.random() < 0.10;
        const onMilky = Math.random() < 0.40;
        let x: number, y: number;
        if (onMilky) {
          const t = Math.random();
          x = t * W;
          const bandCenter = H * 0.42 + (t - 0.5) * W * 0.28;
          y = bandCenter + (Math.random() - 0.5) * H * 0.16;
        } else {
          x = Math.random() * W;
          y = Math.random() * H;
        }
        stars.push({
          x, y,
          r: tw ? Math.random() * 1.7 + 0.8 : (onMilky ? Math.random() * 0.9 + 0.2 : Math.random() * 1.0 + 0.3),
          base: Math.random() * 0.5 + 0.3,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.008 + 0.003,
          tw,
          hue: Math.random() < 0.3 ? 'rgba(190,214,255,' : 'rgba(255,255,255,',
        });
      }
      const cx = W * 0.50, cy = H * 0.40, s = H * 0.72;
      const raw = [
        { dx: 0.00, dy: 0.00, r: 3.4 },
        { dx: -0.34, dy: -0.52, r: 2.0 },
        { dx: -0.60, dy: -0.30, r: 1.7 },
        { dx: -0.50, dy: 0.12, r: 1.8 },
        { dx: -0.18, dy: 0.40, r: 1.7 },
        { dx: 0.22, dy: 0.34, r: 1.6 },
        { dx: 0.42, dy: 0.06, r: 1.5 },
        { dx: 0.30, dy: -0.38, r: 1.8 },
        { dx: 0.06, dy: -0.60, r: 1.5 },
        { dx: -0.22, dy: -0.18, r: 1.3 },
      ];
      virgo = raw.map((v) => ({ ...v, x: cx + v.dx * s, y: cy + v.dy * s }));
    }

    function spawnMeteor() {
      const x = Math.random() * W * 0.8 + W * 0.1;
      const y = Math.random() * H * 0.35;
      const ang = Math.PI * (0.62 + Math.random() * 0.14);
      meteors.push({ x, y, ang, len: 90 + Math.random() * 110, speed: 6 + Math.random() * 6, life: 1 });
    }

    function drawConstellation(ts: number) {
      if (!starCtx) return;
      const alpha = 0.34 + Math.sin(ts * 0.001) * 0.06;
      starCtx.strokeStyle = 'rgba(150,190,255,' + alpha.toFixed(3) + ')';
      starCtx.lineWidth = 1;
      for (let i = 0; i < virgo.length - 1; i++) {
        starCtx.beginPath();
        starCtx.moveTo(virgo[i].x, virgo[i].y);
        starCtx.lineTo(virgo[i + 1].x, virgo[i + 1].y);
        starCtx.stroke();
      }
      for (let j = 0; j < virgo.length; j++) {
        const v = virgo[j];
        const twk = 0.7 + Math.sin(ts * 0.002 + j) * 0.3;
        starCtx.beginPath();
        starCtx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
        starCtx.fillStyle = 'rgba(220,235,255,' + twk.toFixed(3) + ')';
        starCtx.fill();
        if (j === 0) {
          const g = starCtx.createRadialGradient(v.x, v.y, 0, v.x, v.y, v.r * 6);
          g.addColorStop(0, 'rgba(160,210,255,.5)');
          g.addColorStop(1, 'rgba(160,210,255,0)');
          starCtx.fillStyle = g;
          starCtx.beginPath(); starCtx.arc(v.x, v.y, v.r * 6, 0, Math.PI * 2); starCtx.fill();
        }
      }
    }

    function step(ts: number) {
      if (!starCtx) return;
      starCtx.clearRect(0, 0, W, H);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        let a = s.base + Math.sin(ts * s.speed + s.phase) * 0.22;
        if (a < 0) a = 0; if (a > 1) a = 1;
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        starCtx.fillStyle = s.hue + a.toFixed(3) + ')';
        starCtx.fill();
        if (s.tw) {
          starCtx.beginPath();
          starCtx.arc(s.x, s.y, s.r * 3.0, 0, Math.PI * 2);
          starCtx.fillStyle = 'rgba(170,205,255,' + (a * 0.4).toFixed(3) + ')';
          starCtx.fill();
        }
      }
      drawConstellation(ts);
      if (ts - lastMeteor > 2600 + Math.random() * 2800) { spawnMeteor(); lastMeteor = ts; }
      for (let m = 0; m < meteors.length; m++) {
        const mt = meteors[m];
        const dx = Math.cos(mt.ang), dy = Math.sin(mt.ang);
        mt.x += dx * mt.speed; mt.y += dy * mt.speed; mt.life -= 0.008;
        const hx = mt.x, hy = mt.y, tx2 = hx - dx * mt.len, ty2 = hy - dy * mt.len;
        const grad = starCtx.createLinearGradient(hx, hy, tx2, ty2);
        grad.addColorStop(0, 'rgba(255,255,255,' + (mt.life * 0.95).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        starCtx.strokeStyle = grad; starCtx.lineWidth = 1.6;
        starCtx.beginPath(); starCtx.moveTo(hx, hy); starCtx.lineTo(tx2, ty2); starCtx.stroke();
        starCtx.beginPath(); starCtx.arc(hx, hy, 1.8, 0, Math.PI * 2);
        starCtx.fillStyle = 'rgba(255,255,255,' + mt.life.toFixed(3) + ')'; starCtx.fill();
      }
      meteors = meteors.filter((m) => m.life > 0);

      cursor.x += (cursor.tx - cursor.x) * 0.16;
      cursor.y += (cursor.ty - cursor.y) * 0.16;
      if (cursor.tx > -100) {
        const R = 120;
        const near: any[] = [];
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          const ddx = st.x - cursor.x, ddy = st.y - cursor.y;
          if (ddx * ddx + ddy * ddy < R * R) near.push(st);
        }
        starCtx.lineWidth = 1;
        for (let a1 = 0; a1 < near.length; a1++) {
          const mdx = near[a1].x - cursor.x, mdy = near[a1].y - cursor.y;
          const md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < R) {
            const ml = 1 - md / R;
            starCtx.strokeStyle = 'rgba(170,200,255,' + (ml * 0.55).toFixed(3) + ')';
            starCtx.beginPath();
            starCtx.moveTo(cursor.x, cursor.y);
            starCtx.lineTo(near[a1].x, near[a1].y);
            starCtx.stroke();
          }
        }
        starCtx.beginPath(); starCtx.arc(cursor.x, cursor.y, 2.6, 0, Math.PI * 2);
        starCtx.fillStyle = 'rgba(230,225,255,.95)'; starCtx.fill();
        const cg = starCtx.createRadialGradient(cursor.x, cursor.y, 0, cursor.x, cursor.y, 14);
        cg.addColorStop(0, 'rgba(180,160,255,.4)');
        cg.addColorStop(1, 'rgba(180,160,255,0)');
        starCtx.fillStyle = cg;
        starCtx.beginPath(); starCtx.arc(cursor.x, cursor.y, 14, 0, Math.PI * 2); starCtx.fill();
      }
      frame = requestAnimationFrame(step);
    }

    function resizeStar() {
      if (!cv || !cv.parentElement) return;
      const rect = cv.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      starCtx = cv.getContext('2d');
      if (starCtx) starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    }

    if (cv) {
      const moveStar = (e: MouseEvent) => {
        const rect = cv.getBoundingClientRect();
        cursor.tx = e.clientX - rect.left;
        cursor.ty = e.clientY - rect.top;
      };
      const leaveStar = () => { cursor.tx = -999; cursor.ty = -999; };
      const parent = cv.parentElement;
      parent?.addEventListener('mousemove', moveStar);
      parent?.addEventListener('mouseleave', leaveStar);
      resizeStar();
      window.addEventListener('resize', resizeStar);
      cleanups.push(() => {
        window.removeEventListener('resize', resizeStar);
        parent?.removeEventListener('mousemove', moveStar);
        parent?.removeEventListener('mouseleave', leaveStar);
      });
    }

    // ============ 雪景 canvas ============
    const scv = document.getElementById('snow-canvas') as HTMLCanvasElement | null;
    if (scv && scv.getContext) {
      const sctx = scv.getContext('2d')!;
      let flakes: any[] = [], drops: any[] = [], trails: any[] = [], shards: any[] = [], mist: any[] = [];
      let sW = 0, sH = 0, sdpr = 1;
      const mouse = { x: -999, y: -999, px: -999, py: -999, active: false };

      function initFlakes() {
        flakes = [];
        const n = Math.floor(sW * sH / 12000);
        for (let i = 0; i < n; i++) {
          const depth = Math.random();
          flakes.push({
            x: Math.random() * sW, y: Math.random() * sH,
            r: 0.6 + depth * 3.6, speed: 0.12 + depth * 0.5,
            drift: (Math.random() - 0.5) * 0.5, phase: Math.random() * Math.PI * 2,
            swing: 0.3 + depth * 1.3, alpha: 0.4 + depth * 0.55,
            blur: (1 - depth) * 2.2, arms: 5 + Math.floor(Math.random() * 3),
            spin: Math.random() * Math.PI * 2, dead: false,
          });
        }
      }

      function initDrops() {
        drops = [];
        const n = Math.floor(sW * sH / 30000) + 4;
        for (let i = 0; i < n; i++) {
          const d: any = {
            x: Math.random() * sW, y: Math.random() * sH,
            r: 1.0 + Math.random() * 2.4, vy: 0, vx: 0, moving: false,
            snow: Math.random() < 0.2, snowR: 0, snowRot: Math.random() * Math.PI * 2,
          };
          if (d.snow) d.snowR = d.r * (0.28 + Math.random() * 0.22);
          drops.push(d);
        }
      }

      function disturb(x: number, y: number) {
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (d.moving) continue;
          const dx = d.x - x, dy = d.y - y;
          if (dx * dx + dy * dy < 2200) { d.moving = true; d.vy = 0.2 + Math.random() * 0.5; }
        }
      }

      function shatter(f: any) {
        f.dead = true;
        f.reappear = performance.now() + 480 + Math.random() * 1200;
        const n = 8 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = 1.0 + Math.random() * 2.2;
          shards.push({
            x: f.x, y: f.y,
            vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 0.8,
            r: Math.max(0.6, f.r * (0.3 + Math.random() * 0.4)),
            spin: Math.random() * 0.5, rot: Math.random() * Math.PI * 2, life: 1.0,
          });
        }
      }

      function poke(x: number, y: number, px: number, py: number) {
        // 线段扫掠：从上一帧位置到当前位置，命中沿途所有雪花（快速划过也能戳破）
        const sx = px > -100 ? px : x;
        const sy = py > -100 ? py : y;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          if (f.dead) continue;
          // 点到线段距离
          const dx = x - sx, dy = y - sy;
          const len2 = dx * dx + dy * dy;
          let t = 0;
          if (len2 > 0) {
            t = ((f.x - sx) * dx + (f.y - sy) * dy) / len2;
            if (t < 0) t = 0; else if (t > 1) t = 1;
          }
          const cx = sx + dx * t, cy = sy + dy * t;
          const ddx = f.x - cx, ddy = f.y - cy;
          const hit = f.r + 14;
          if (ddx * ddx + ddy * ddy < hit * hit) shatter(f);
        }
        disturb(x, y);
      }

      function emitMist(x: number, y: number) {
        const n = 2;
        for (let i = 0; i < n; i++) {
          const ang = Math.random() * Math.PI * 2;
          const rr = Math.random() * 6;
          mist.push({
            x: x + Math.cos(ang) * rr, y: y + Math.sin(ang) * rr,
            vx: Math.cos(ang) * (0.15 + Math.random() * 0.4),
            vy: Math.sin(ang) * (0.15 + Math.random() * 0.4) - 0.1,
            r: 1.5 + Math.random() * 3.5, life: 1.0,
          });
        }
      }

      function drawFlake(f: any, ts: number) {
        const x = f.x, y = f.y, r = f.r;
        const a = f.alpha;
        if (f.blur > 0) {
          sctx.beginPath();
          sctx.arc(x, y, r * 1.3, 0, Math.PI * 2);
          sctx.fillStyle = 'rgba(255,255,255,' + (a * 0.6).toFixed(3) + ')';
          sctx.fill();
          return;
        }
        sctx.save();
        sctx.translate(x, y);
        sctx.rotate(f.spin + Math.sin(ts * 0.0003 + f.phase) * 0.3);
        sctx.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
        sctx.lineWidth = Math.max(0.5, r * 0.18);
        sctx.lineCap = 'round';
        for (let k = 0; k < f.arms; k++) {
          const ang = (Math.PI * 2 / f.arms) * k;
          sctx.beginPath();
          sctx.moveTo(0, 0);
          sctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          sctx.stroke();
          const bx = Math.cos(ang) * r * 0.55, by = Math.sin(ang) * r * 0.55;
          const ba1 = ang + 0.5, ba2 = ang - 0.5;
          sctx.beginPath();
          sctx.moveTo(bx, by);
          sctx.lineTo(bx + Math.cos(ba1) * r * 0.28, by + Math.sin(ba1) * r * 0.28);
          sctx.moveTo(bx, by);
          sctx.lineTo(bx + Math.cos(ba2) * r * 0.28, by + Math.sin(ba2) * r * 0.28);
          sctx.stroke();
        }
        sctx.restore();
      }

      function drawDrop(d: any) {
        const squash = 0.82;
        const cx = d.x, cy = d.y, r = d.r;
        const g = sctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
        g.addColorStop(0, 'rgba(230,240,248,.9)');
        g.addColorStop(0.55, 'rgba(180,205,225,.55)');
        g.addColorStop(1, 'rgba(150,180,205,.15)');
        sctx.beginPath();
        sctx.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI * 2);
        sctx.fillStyle = g;
        sctx.fill();
        sctx.beginPath();
        sctx.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI * 2);
        sctx.strokeStyle = 'rgba(255,255,255,.35)';
        sctx.lineWidth = 0.6;
        sctx.stroke();
        if (d.snow) {
          const sr = d.snowR;
          sctx.save();
          sctx.translate(cx, cy);
          sctx.rotate(d.snowRot);
          sctx.strokeStyle = 'rgba(235,245,252,.85)';
          sctx.lineWidth = Math.max(0.4, sr * 0.2);
          sctx.lineCap = 'round';
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI * 2 / 6) * k;
            sctx.beginPath();
            sctx.moveTo(0, 0);
            sctx.lineTo(Math.cos(ang) * sr, Math.sin(ang) * sr);
            sctx.stroke();
            const bx = Math.cos(ang) * sr * 0.55, by = Math.sin(ang) * sr * 0.55;
            const ba1 = ang + 0.55, ba2 = ang - 0.55;
            sctx.beginPath();
            sctx.moveTo(bx, by);
            sctx.lineTo(bx + Math.cos(ba1) * sr * 0.3, by + Math.sin(ba1) * sr * 0.3);
            sctx.moveTo(bx, by);
            sctx.lineTo(bx + Math.cos(ba2) * sr * 0.3, by + Math.sin(ba2) * sr * 0.3);
            sctx.stroke();
          }
          sctx.restore();
        }
        sctx.beginPath();
        sctx.ellipse(cx - r * 0.35, cy - r * 0.3, r * 0.28, r * 0.18, -0.6, 0, Math.PI * 2);
        sctx.fillStyle = 'rgba(255,255,255,.9)';
        sctx.fill();
      }

      function stepSnow(ts: number) {
        sctx.clearRect(0, 0, sW, sH);
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          if (f.dead) {
            if (ts < f.reappear) continue;
            f.x = Math.random() * sW;
            f.y = -8;
            f.dead = false;
          }
          f.y += f.speed;
          f.x += Math.sin(ts * 0.0006 + f.phase) * f.swing * 0.03 + f.drift * 0.15;
          if (f.y > sH + 20) { f.y = -20; f.x = Math.random() * sW; f.dead = false; }
          drawFlake(f, ts);
        }
        for (let s = shards.length - 1; s >= 0; s--) {
          const sh = shards[s];
          sh.vy += 0.03;
          sh.vx *= 0.985; sh.vy *= 0.985;
          sh.x += sh.vx; sh.y += sh.vy;
          sh.rot += sh.spin;
          sh.life -= 0.012;
          if (sh.life <= 0 || sh.y > sH + 10) { shards.splice(s, 1); continue; }
          sctx.save();
          sctx.translate(sh.x, sh.y);
          sctx.rotate(sh.rot);
          sctx.beginPath();
          sctx.moveTo(-sh.r, 0); sctx.lineTo(sh.r, 0);
          sctx.moveTo(0, -sh.r); sctx.lineTo(0, sh.r);
          sctx.strokeStyle = 'rgba(255,255,255,' + (sh.life * 0.9).toFixed(3) + ')';
          sctx.lineWidth = 0.8;
          sctx.stroke();
          sctx.restore();
        }
        if (mouse.active && mouse.x > -100) emitMist(mouse.x, mouse.y);
        for (let m = mist.length - 1; m >= 0; m--) {
          const mt = mist[m];
          mt.x += mt.vx; mt.y += mt.vy;
          mt.vx *= 0.97; mt.vy *= 0.97;
          mt.life -= 0.018;
          if (mt.life <= 0) { mist.splice(m, 1); continue; }
          const mg = sctx.createRadialGradient(mt.x, mt.y, 0, mt.x, mt.y, mt.r * 2);
          mg.addColorStop(0, 'rgba(210,228,245,' + (mt.life * 0.5).toFixed(3) + ')');
          mg.addColorStop(1, 'rgba(210,228,245,0)');
          sctx.beginPath();
          sctx.arc(mt.x, mt.y, mt.r * 2, 0, Math.PI * 2);
          sctx.fillStyle = mg;
          sctx.fill();
        }
        for (let d = 0; d < drops.length; d++) {
          const dp = drops[d];
          if (dp.moving) {
            dp.vy += 0.012;
            dp.vx += (Math.random() - 0.5) * 0.02;
            dp.x += dp.vx; dp.y += dp.vy;
            for (let q = drops.length - 1; q >= 0; q--) {
              if (q === d) continue;
              const od = drops[q];
              if (od.moving) continue;
              const ddx = dp.x - od.x, ddy = dp.y - od.y;
              if (ddx * ddx + ddy * ddy < (dp.r + od.r) * (dp.r + od.r) * 0.5) {
                dp.r = Math.sqrt(dp.r * dp.r + od.r * od.r);
                drops.splice(q, 1);
                if (q < d) d--;
              }
            }
            trails.push({ x: dp.x, y: dp.y, r: dp.r * 0.5, life: 0.6 });
            if (dp.y > sH + dp.r) { drops.splice(d, 1); d--; continue; }
          }
          drawDrop(dp);
        }
        for (let t = trails.length - 1; t >= 0; t--) {
          const tr = trails[t];
          tr.life -= 0.008;
          if (tr.life <= 0) { trails.splice(t, 1); continue; }
          sctx.beginPath();
          sctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
          sctx.fillStyle = 'rgba(180,205,225,' + (tr.life * 0.35).toFixed(3) + ')';
          sctx.fill();
        }
        frame = requestAnimationFrame(stepSnow);
      }

      function resizeSnow() {
        const rect = scv.parentElement!.getBoundingClientRect();
        sdpr = Math.min(window.devicePixelRatio || 1, 2);
        sW = rect.width; sH = rect.height;
        scv.width = sW * sdpr; scv.height = sH * sdpr;
        scv.style.width = sW + 'px'; scv.style.height = sH + 'px';
        sctx.setTransform(sdpr, 0, 0, sdpr, 0, 0);
        initFlakes(); initDrops();
      }

      const moveSnow = (e: MouseEvent) => {
        const rect = scv.getBoundingClientRect();
        mouse.px = mouse.x; mouse.py = mouse.y;
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        if (!mouse.active) { mouse.px = mouse.x; mouse.py = mouse.y; mouse.active = true; }
        poke(mouse.x, mouse.y, mouse.px, mouse.py);
      };
      const leaveSnow = () => {
        mouse.x = -999; mouse.y = -999; mouse.active = false;
      };
      const parent = scv.parentElement;
      parent?.addEventListener('mousemove', moveSnow);
      parent?.addEventListener('mouseleave', leaveSnow);

      resizeSnow();
      window.addEventListener('resize', resizeSnow);
      render = stepSnow;

      cleanups.push(() => {
        window.removeEventListener('resize', resizeSnow);
        parent?.removeEventListener('mousemove', moveSnow);
        parent?.removeEventListener('mouseleave', leaveSnow);
      });
    }
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(render);
    });
    if (bannerRef.current) visibility.observe(bannerRef.current);
    return () => {
      visibility.disconnect();
      cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [classicNight, classicSnow]);

  const holiday = festivals.find((item) => item.id === scene.festival);

  return (
    <header className={classicNight || classicSnow ? 'top-banner classic-banner' : 'top-banner'} ref={bannerRef}>
      {classicNight && <div className="milkyway" aria-hidden="true" />}
      {!classicNight && !classicSnow && <div className="season-landscape" aria-hidden="true" />}
      {!classicNight && !classicSnow && <SceneEffects key={scene.festival || scene.season} scene={scene} mode={mode} />}
      {classicNight && <canvas className="star-canvas" id="star-canvas" aria-hidden="true" />}
      {classicSnow && <canvas className="snow-canvas" id="snow-canvas" aria-hidden="true" />}
      {banner ? (
        banner
      ) : (
        <>
          <div className="banner-inner">
            <div className="banner-title">
              Virgo<br /><span className="sub-line" lang="en">{holiday?.title ?? 'Born Again'}</span>
              {scene.festival === 'countdown' && (
                <div className="festival-caption"><Countdown preview={preview} /></div>
              )}
            </div>
          </div>
          <button className="scroll-down" id="scroll-down" aria-label="向下滚动" title="继续浏览">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>
          </button>
        </>
      )}
    </header>
  );
}


function Countdown({ preview }: { preview: boolean }) {
  const [seconds, setSeconds] = useState(6 * 3600);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      if (preview) {
        setSeconds(Math.max(0, 6 * 3600 - Math.floor((Date.now() - start) / 1000)));
        return;
      }
      const time = shanghaiTime(new Date());
      setSeconds(86400 - time.getUTCHours() * 3600 - time.getUTCMinutes() * 60 - time.getUTCSeconds());
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [preview]);
  return <span>{[Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(' : ')}</span>;
}
