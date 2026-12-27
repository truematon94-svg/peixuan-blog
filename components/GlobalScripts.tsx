'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// 全局交互：阅读进度条、滚动淡入、多邮箱展开复制、MathJax 兜底、scroll-down
export default function GlobalScripts() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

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

    // toast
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
    function copyText(text: string, label: string) {
      const done = () => showToast('已复制 ' + label);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    }

    // 多邮箱展开 + 复制
    const emails = [
      { addr: 'truematon94@126.com', label: '126 邮箱' },
      { addr: 'truematon94@gmail.com', label: 'Gmail' },
      { addr: '2025022020@mails.szu.edu.cn', label: '深大邮箱' },
    ];

    function attachEmailPanel() {
      const trigger = document.querySelector('.copy-email') as HTMLElement | null;
      if (!trigger || trigger.dataset.emailBound) return;
      trigger.dataset.emailBound = '1';

      // 创建展开面板
      const panel = document.createElement('div');
      panel.className = 'email-panel';
      emails.forEach((em) => {
        const row = document.createElement('div');
        row.className = 'email-row';
        const addr = document.createElement('span');
        addr.className = 'email-addr';
        addr.textContent = em.addr;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'email-copy';
        btn.textContent = '复制';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          copyText(em.addr, em.label);
        });
        row.appendChild(addr);
        row.appendChild(btn);
        panel.appendChild(row);
      });
      trigger.style.position = 'relative';
      trigger.appendChild(panel);

      // 点击邮箱图标：展开/收起
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        panel.classList.toggle('open');
      });
    }
    attachEmailPanel();

    // 点击其它区域收起面板
    document.addEventListener('click', (e) => {
      const panels = document.querySelectorAll('.email-panel.open');
      panels.forEach((p) => {
        const trig = p.closest('.copy-email');
        if (trig && !trig.contains(e.target as Node)) p.classList.remove('open');
      });
    });

    // scroll-down
    const scrollDown = document.getElementById('scroll-down');
    if (scrollDown) {
      scrollDown.addEventListener('click', () => {
        const layout = document.querySelector('.layout, .page-inner, .stack-wrap');
        if (layout) layout.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
      });
    }

    // MathJax 渲染：首次 + 路由切换后都重排
    function typesetMath() {
      const M = (window as any).MathJax;
      if (M && M.typesetPromise) {
        M.typesetPromise().catch(() => {});
      } else if (M && M.typeset) {
        M.typeset();
      }
    }

    // 路由变化后延迟一帧重排（等 DOM 就绪）
    function typesetAfterRoute() {
      requestAnimationFrame(() => {
        setTimeout(() => typesetMath(), 60);
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', typesetMath);
    } else {
      typesetMath();
    }
    window.addEventListener('load', () => setTimeout(typesetMath, 100));

    // 路由切换时重排 MathJax（解决点进文章公式乱、需刷新才正常的问题）
    typesetAfterRoute();

    // 兜底：监听 body 变化（文章详情由 dangerouslySetInnerHTML 注入，可能晚于路由事件）
    let mathTimer: ReturnType<typeof setTimeout>;
    const mo = new MutationObserver((muts) => {
      let changed = false;
      for (const m of muts) {
        if (m.type === 'childList' && m.addedNodes.length) { changed = true; break; }
      }
      if (changed) {
        clearTimeout(mathTimer);
        mathTimer = setTimeout(() => typesetMath(), 120);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('load', typesetMath);
      io.disconnect();
      mo.disconnect();
      clearTimeout(mathTimer);
    };
  }, [pathname]);

  return null;
}
