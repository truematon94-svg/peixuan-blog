'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase, hasSupabase } from '@/lib/supabase';
import { useLanguage, setLang } from '@/lib/i18n';
import CollectionDropdown, { MORE_LINKS } from '@/components/CollectionDropdown';
import { FestivalMark, useSiteTheme } from '@/components/ThemeProvider';

const NAV = [
  { href: '/', key: 'home', zh: '首页', en: 'Home', icon: 'home' },
  { href: '/research', key: 'research', zh: '科研', en: 'Research', icon: null },
  { href: '/articles', key: 'blog', zh: '博客', en: 'Blog', icon: null },
  { href: '/album', key: 'album', zh: '相册', en: 'Gallery', icon: null },
];

const LEFT_NAV = [
  { href: '/about', key: 'about', zh: '关于我', en: 'About', icon: 'file' },
  { href: '/stack', key: 'stack', zh: '技术栈', en: 'Stack', icon: 'book' },
  { href: '/archive', key: 'archive', zh: '归档', en: 'Archive', icon: 'archive' },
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
  if (name === 'file') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8M8 17h5" />
      </svg>
    );
  }
  if (name === 'archive') {
    return (
      <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="5" rx="1" /><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />
      </svg>
    );
  }
  return null;
}

export default function Navbar() {
  const pathname = usePathname();
  const [lang, t] = useLanguage();
  const { mode, preference, setPreference, preview } = useSiteTheme();
  const nextMode = mode === 'dark' ? 'light' : 'dark';
  const modeLabel = nextMode === 'dark' ? t('深色', 'Dark') : t('浅色', 'Light');
  const themeButtons = !preview && (
    <div className="nav-theme">
      <button type="button" className="nav-dark" onClick={() => setPreference(nextMode)}
        aria-label={t('切换至', 'Switch to ') + modeLabel} title={t('切换至', 'Switch to ') + modeLabel}>
        <span aria-hidden="true">{nextMode === 'dark' ? '☾' : '☀'}</span>
        <span>{modeLabel}</span>
      </button>
      {preference !== 'auto' && (
        <button type="button" className="nav-auto" onClick={() => setPreference('auto')}
          title={t('恢复按北京时间自动切换', 'Follow Beijing time')}>
          {t('自动', 'Auto')}
        </button>
      )}
    </div>
  );
  const [loggedIn, setLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // 路由变化时收起移动端菜单
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    // 检测登录状态
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  const toggleLang = () => {
    setLang(lang === 'en' ? 'zh' : 'en');
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav className={loggedIn ? 'navbar nav-logged-in' : 'navbar'}>
      <div className="navbar-inner">
        <div className="nav-left">
          <Link className="nav-brand" href="/">
            <svg className="brand-logo" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
              <path d="M30 12 L36 12 L36 74 L74 74 L74 80 L30 80 Z" />
              <path d="M22 8 L38 8 L38 14 L30 14 L30 20 L26 20 Z" />
              <path d="M30 8 L34 8 L34 14 L30 14 Z" />
              <path d="M74 74 L82 74 L78 80 L70 80 Z" />
              <path d="M30 58 C 44 52 52 56 58 66 C 62 74 60 78 56 78 C 52 78 50 74 52 70" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M44 26 C 50 22 56 22 58 26 C 60 30 58 34 54 34 C 50 34 48 30 50 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M50 34 C 56 30 62 30 64 34 C 66 38 64 42 60 42 C 56 42 54 38 56 34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M56 42 C 62 40 68 42 68 48 C 68 54 64 58 58 58 C 54 58 52 54 54 50" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M54 50 C 58 52 60 56 58 60 C 56 64 50 64 48 60 C 46 56 50 52 54 52" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            Peixuan Li
            <FestivalMark className="nav-festival" />
          </Link>
          <div className="nav-links nav-left-links nav-desktop">
            {LEFT_NAV.map((n) => (
              <Link key={n.key} href={n.href} className={isActive(n.href) ? 'active' : ''}>
                <Icon name={n.icon} />
                <span>{t(n.zh, n.en)}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="nav-links nav-desktop">
          {NAV.map((n) => (
            <Link key={n.key} href={n.href} className={isActive(n.href) ? 'active' : ''}>
              <Icon name={n.icon} />
              <span>{t(n.zh, n.en)}</span>
            </Link>
          ))}
          {loggedIn ? (
            <>
              <Link href="/posts/new" className="nav-login"><span>{t('写文章', 'Write')}</span></Link>
              <Link href="/admin" className="nav-login" style={{ background: 'transparent' }}><span>{t('管理后台', 'Admin')}</span></Link>
              <Link href="/guestbook" className="nav-login" style={{ background: 'transparent' }}><span>{t('管理留言', 'Messages')}</span></Link>
              <a href="/logout" className="nav-login" style={{ background: 'transparent' }}><span>{t('退出', 'Logout')}</span></a>
            </>
          ) : null}
          <CollectionDropdown />
          <span className="nav-en" id="nav-en" role="button" tabIndex={0} title="Switch language" onClick={toggleLang}>
            {lang === 'en' ? '中文' : 'EN'}
          </span>
          {themeButtons}
        </div>

        {/* 移动端汉堡按钮 */}
        <button className="nav-burger" onClick={() => setMenuOpen((v) => !v)} aria-label="菜单" aria-expanded={menuOpen}>
          <span className={menuOpen ? 'bar open' : 'bar'} />
          <span className={menuOpen ? 'bar open' : 'bar'} />
          <span className={menuOpen ? 'bar open' : 'bar'} />
        </button>
      </div>

      {/* 移动端下拉菜单 */}
      {menuOpen ? (
        <div className="nav-mobile-menu">
          {LEFT_NAV.concat(NAV).map((n) => (
            <Link key={n.key} href={n.href} className={isActive(n.href) ? 'active' : ''}>
              <Icon name={n.icon} />
              <span>{t(n.zh, n.en)}</span>
            </Link>
          ))}
          {MORE_LINKS.map(item => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? 'active' : ''}>
              {item.label}
            </Link>
          ))}
          {loggedIn ? (
            <>
              <Link href="/posts/new" className="nav-login"><span>{t('写文章', 'Write')}</span></Link>
              <Link href="/admin" className="nav-login"><span>{t('管理后台', 'Admin')}</span></Link>
              <Link href="/guestbook" className="nav-login"><span>{t('管理留言', 'Messages')}</span></Link>
              <a href="/logout" className="nav-login"><span>{t('退出', 'Logout')}</span></a>
            </>
          ) : null}
          <div className="nav-mobile-actions">
            <span className="nav-en" role="button" tabIndex={0} onClick={toggleLang}>
              {lang === 'en' ? '中文' : 'EN'}
            </span>
            {themeButtons}
          </div>
        </div>
      ) : null}
    </nav>
  );
}
