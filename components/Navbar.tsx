'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase, hasSupabase } from '@/lib/supabase';

const NAV = [
  { href: '/', key: 'home', zh: '首页', en: 'Home', icon: 'home' },
  { href: '/research', key: 'research', zh: '科研', en: 'Research', icon: null },
  { href: '/articles', key: 'blog', zh: '博客', en: 'Blog', icon: null },
  { href: '/album', key: 'album', zh: '相册', en: 'Gallery', icon: null },
];

const LEFT_NAV = [
  { href: '/stack', key: 'stack', zh: '技术栈', en: 'Stack', icon: 'book' },
  { href: '/friends', key: 'friends', zh: '友链', en: 'Links', icon: 'users' },
  { href: '/guestbook', key: 'guestbook', zh: '留言板', en: 'Guestbook', icon: 'chat' },
];

function Icon({ name }: { name: string | null }) {
  if (name === 'home') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" />
      </svg>
    );
  }
  if (name === 'book') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }
  if (name === 'users') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (name === 'chat') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return null;
}

export default function Navbar() {
  const pathname = usePathname();
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    // 读取持久化的主题和语言
    try {
      const t = localStorage.getItem('theme');
      if (t === 'dark') setTheme('dark');
      const l = localStorage.getItem('lang');
      if (l === 'en') setLang('en');
    } catch (e) {}
    // 检测登录状态
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  };

  const toggleLang = () => {
    const next = lang === 'en' ? 'zh' : 'en';
    setLang(next);
    try { localStorage.setItem('lang', next); } catch (e) {}
  };

  const t = (zh: string, en: string) => (lang === 'en' ? en : zh);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="nav-left">
          <Link className="nav-brand" href="/">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 5h12a2 2 0 0 1 2 2v3a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5V7a2 2 0 0 1 2-2z" />
              <path d="M5 15v2a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-2" />
              <path d="M9 8h6" />
            </svg>
            Peixuan Li
          </Link>
          <div className="nav-links nav-left-links">
            {LEFT_NAV.map((n) => (
              <Link key={n.key} href={n.href} className={isActive(n.href) ? 'active' : ''}>
                <Icon name={n.icon} />
                <span>{t(n.zh, n.en)}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="nav-links">
          {NAV.map((n) => (
            <Link key={n.key} href={n.href} className={isActive(n.href) ? 'active' : ''}>
              <Icon name={n.icon} />
              <span>{t(n.zh, n.en)}</span>
            </Link>
          ))}
          {loggedIn ? (
            <>
              <Link href="/posts/new" className="nav-login"><span>{t('写文章', 'Write')}</span></Link>
              <a href="/logout" className="nav-login" style={{ background: 'transparent' }}><span>{t('退出', 'Logout')}</span></a>
            </>
          ) : (
            <Link href="/login" className="nav-login"><span>{t('登录', 'Login')}</span></Link>
          )}
          <span className="nav-en" id="nav-en" role="button" tabIndex={0} title="Switch language" onClick={toggleLang}>
            {lang === 'en' ? '中文' : 'EN'}
          </span>
          <span className="nav-dark" id="nav-dark" role="button" tabIndex={0} title="切换深色模式" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'} <span>{t(theme === 'dark' ? '浅色' : '深色', theme === 'dark' ? 'Light' : 'Dark')}</span>
          </span>
        </div>
      </div>
    </nav>
  );
}
