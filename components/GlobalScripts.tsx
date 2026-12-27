'use client';

import { useEffect } from 'react';

// 全局交互：阅读进度条、滚动淡入、复制邮箱、MathJax 兜底、scroll-down
export default function GlobalScripts() {
  useEffect(() => {
    // 主题初始化：默认浅色，读取持久化
    try {
      const t = localStorage.getItem('theme');
      document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'light');
    }

    // 阅读进度条
    const bar = document.getElementById('progress');
    function onScroll() {
      const h = document.documentElement;
      const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
      if (bar) bar.style.width = (scrolled * 100) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 滚动淡入
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      },
      { threshold: 0.06 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

    // 复制邮箱
    const emailBtn = document.querySelector('.copy-email');
    const toast = document.getElementById('toast');
    let toastTimer: ReturnType<typeof setTimeout>;
    function showToast(msg: string) {
      if (!toast) return;
      toast.textContent = msg; toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
    }
    function fallbackCopy(text: string, cb: () => void) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta); cb();
    }
    if (emailBtn) {
      emailBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const addr = emailBtn.getAttribute('data-email') || '';
        const done = () => showToast('已复制邮箱：' + addr);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(addr).then(done).catch(() => fallbackCopy(addr, done));
        } else {
          fallbackCopy(addr, done);
        }
      });
    }

    // scroll-down
    const scrollDown = document.getElementById('scroll-down');
    if (scrollDown) {
      scrollDown.addEventListener('click', () => {
        const layout = document.querySelector('.layout, .page-inner, .stack-wrap');
        if (layout) layout.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
      });
    }

    // MathJax 显式渲染兜底
    function typesetMath() {
      const M = (window as any).MathJax;
      if (M && M.typesetPromise) {
        M.typesetPromise().catch(() => {});
      } else if (M && M.typeset) {
        M.typeset();
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', typesetMath);
    } else {
      typesetMath();
    }
    window.addEventListener('load', () => setTimeout(typesetMath, 100));
  }, []);

  return null;
}
