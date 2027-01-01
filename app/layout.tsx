import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import ThemeProvider from '@/components/ThemeProvider';
import Footer from '@/components/Footer';
import CursorParticles from '@/components/CursorParticles';
import GlobalScripts from '@/components/GlobalScripts';

export const metadata: Metadata = {
  title: 'Peixuan Li · maths & stats & fin',
  description: '李沛轩的个人博客 — 量化、数学与金融的学习笔记。',
  icons: { icon: '/static/blogs/img/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-hans">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* 字体预加载：避免正文/标题字体加载时文字闪烁（FOUT） */}
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.MathJax = { tex: { inlineMath: [['$','$'],['\\\\(','\\\\)']], displayMath: [['$$','$$'],['\\\\[','\\\\]']] }, svg: { fontCache: 'global' }, options: { skipHtmlTags: ['script','noscript','style','textarea','pre','code'] } };",
          }}
        />
        <script defer src="/static/blogs/vendor/mathjax-tex-svg.js" />
      </head>
      <body>
        <ThemeProvider>
          <div className="progress" id="progress"></div>
          <div className="toast" id="toast"></div>
          <Navbar />
          {children}
          <Footer />
          <CursorParticles />
          <GlobalScripts />
        </ThemeProvider>
      </body>
    </html>
  );
}
