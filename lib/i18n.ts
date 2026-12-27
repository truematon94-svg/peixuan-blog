'use client';

import { useEffect, useState, useCallback } from 'react';

export type Lang = 'zh' | 'en';

const KEY = 'lang';
const EVENT = 'app:lang';

// 集中管理的界面 UI 文案字典（内容型文字不在此列，保持中文）
export const DICT: Record<string, { zh: string; en: string }> = {
  // 首页
  'home.papers': { zh: '论文与代表研究', en: 'Papers & Research' },
  'home.posts': { zh: '最新随笔', en: 'Latest Posts' },
  'home.news': { zh: '个人新闻', en: 'News' },
  'home.allNews': { zh: '全部新闻 →', en: 'All news →' },
  'home.noNews': { zh: '还没有新闻，等有好消息第一时间更新 ^^', en: 'No news yet.' },
  'home.allResearch': { zh: '全部科研 →', en: 'All research →' },
  'home.allPosts': { zh: '全部文章 →', en: 'All posts →' },
  'home.photos': { zh: '影像手记', en: 'Photo Journal' },
  'home.viewAll': { zh: '查看全部 →', en: 'View all →' },
  'home.noPosts': { zh: '还没有文章。', en: 'No posts yet.' },
  'home.noPapers': { zh: '还没有研究项目。', en: 'No research yet.' },
  'home.noPhotos': { zh: '还没有照片。', en: 'No photos yet.' },
  'home.projects': { zh: '项目', en: 'Projects' },
  'home.postsStat': { zh: '随笔', en: 'Posts' },
  'home.photosStat': { zh: '照片', en: 'Photos' },
  // 教育/左侧卡
  'home.edu': { zh: '教育经历', en: 'Education' },
  'home.noEdu': { zh: '暂无教育经历', en: 'No education yet' },

  // 文章列表页
  'articles.title': { zh: '博客', en: 'Blog' },
  'articles.subtitle': { zh: '记录量化、数学与金融的学习笔记。', en: 'Notes on quant, maths & finance.' },
  'articles.all': { zh: '全部文章', en: 'All Posts' },
  'articles.category': { zh: '分类占比', en: 'Categories' },
  'articles.heatmap': { zh: '发布热力图', en: 'Publishing Heatmap' },
  'articles.noPosts': { zh: '还没有文章。', en: 'No posts yet.' },

  // 文章详情
  'post.back': { zh: '← 返回', en: '← Back' },
  'post.minRead': { zh: '分钟阅读', en: 'min read' },

  // 科研页
  'research.title': { zh: '科研', en: 'Research' },
  'research.learning': { zh: '正在学习中', en: 'Under construction' },
  'research.desc': { zh: '科研板块正在搭建，之后会在这里记录研究方向与进展。', en: 'This section is under construction. Research directions and progress will be posted here.' },

  // 相册页
  'album.title': { zh: '相册', en: 'Gallery' },
  'album.noPhotos': { zh: '还没有照片。', en: 'No photos yet.' },

  // 友链页
  'friends.title': { zh: '友链', en: 'Links' },
  'friends.hint': { zh: '想交换友链？把你的博客地址发到', en: 'Want to exchange links? Send your blog URL to' },

  // 技术栈页
  'stack.title': { zh: '我的技术栈', en: 'My Stack' },
  'stack.toc': { zh: '目录', en: 'Contents' },

  // 简历页
  'cv.title': { zh: '简历', en: 'CV' },
  'cv.edu': { zh: '教育经历', en: 'Education' },
  'cv.skills': { zh: '技能', en: 'Skills' },
  'cv.interests': { zh: '兴趣方向', en: 'Interests' },

  // 留言板
  'guestbook.title': { zh: '留言板', en: 'Guestbook' },

  // 通用
  'common.more': { zh: '更多', en: 'More' },
};

export function getInitialLang(): Lang {
  if (typeof window === 'undefined') return 'zh';
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'zh';
  } catch (e) {
    return 'zh';
  }
}

export function setLang(next: Lang) {
  try { localStorage.setItem(KEY, next); } catch (e) {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
    document.documentElement.setAttribute('lang', next === 'en' ? 'en' : 'zh-hans');
    applyTranslations(next);
  }
}

// 遍历 [data-i18n] 元素，写入对应语言的文案
export function applyTranslations(lang: Lang) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key || !DICT[key]) return;
    el.textContent = lang === 'en' ? DICT[key].en : DICT[key].zh;
  });
}

export function useLanguage(): [Lang, (zh: string, en: string) => string] {
  const [lang, setLangState] = useState<Lang>('zh');

  useEffect(() => {
    setLangState(getInitialLang());
    const handler = (e: Event) => {
      setLangState((e as CustomEvent).detail as Lang);
    };
    window.addEventListener(EVENT, handler);
    return () => window.removeEventListener(EVENT, handler);
  }, []);

  const t = useCallback((zh: string, en: string) => (lang === 'en' ? en : zh), [lang]);

  return [lang, t];
}
