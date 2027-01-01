'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { festivalPeriods } from '@/lib/theme-calendar';
import { festivals, seasons, shanghaiTime, type FestivalId, type Mode, type ThemePreview } from '@/lib/theme';
import { useSiteTheme } from '@/components/ThemeProvider';

const pages = [
  { url: '/', name: '首页' },
  { url: '/space', name: '马桶小窝' },
  { url: '/collection', name: '书斋' },
  { url: '/articles', name: '博客' },
  { url: '/album', name: '相册' },
  { url: '/research', name: '科研' },
  { url: '/about', name: '关于我' },
  { url: '/archive', name: '归档' },
  { url: '/guestbook', name: '留言板' },
  { url: '/friends', name: '友链' },
  { url: '/changelog', name: '版本记录' },
];

function formatDay(date: number) {
  return Math.floor(date / 100) + '月' + date % 100 + '日';
}

export default function ThemePreviewPanel() {
  const { scene, mode } = useSiteTheme();
  const [manual, setSelection] = useState<ThemePreview | null>(null);
  const selection = manual ?? { ...scene, mode };
  const [url, setUrl] = useState('/');
  const frame = useRef<HTMLIFrameElement>(null);
  const periods = useMemo(() => scene.year ? festivalPeriods(scene.year) : [], [scene.year]);

  function sendPreview() {
    frame.current?.contentWindow?.postMessage({ type: 'theme-preview', scene: selection }, window.location.origin);
  }
  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'theme-preview-ready') sendPreview();
    };
    window.addEventListener('message', ready);
    sendPreview();
    return () => window.removeEventListener('message', ready);
  }, [selection]);

  function chooseFestival(id: FestivalId | '') {
    const festival = festivals.find((item) => item.id === id);
    setSelection({
      ...selection,
      festival: id,
      season: festival?.season ?? selection.season,
      year: shanghaiTime(new Date()).getUTCFullYear(),
    });
  }

  return (
    <section className="theme-preview">
      <div className="card admin-panel">
        <h2 className="admin-panel-title">主题预览</h2>
        <p className="admin-hint">北京时间 19:00 至次日 06:00 为深色，其余时间为浅色。手动选择只影响下方预览。</p>
        <div className="admin-grid">
          <label>基础主题
            <select value={selection.season} onChange={(event) => setSelection({ ...selection, festival: '', season: event.target.value as ThemePreview['season'] })}>
              {Object.entries(seasons).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label>节日
            <select value={selection.festival} onChange={(event) => chooseFestival(event.target.value as FestivalId | '')}>
              <option value="">无节日</option>
              {festivals.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label>明暗模式
            <select value={selection.mode} onChange={(event) => setSelection({ ...selection, mode: event.target.value as Mode })}>
              <option value="light">浅色</option>
              <option value="dark">深色</option>
            </select>
          </label>
          <label>预览页面
            <select value={url} onChange={(event) => setUrl(event.target.value)}>
              {pages.map(({ name, url }) => <option key={url} value={url}>{name}</option>)}
            </select>
          </label>
        </div>
        <div className="admin-actions">
          <button className="btn" type="button" onClick={() => setSelection(null)}>恢复今日主题</button>
        </div>
        {periods.length > 0 && (
          <details className="theme-periods">
            <summary>{scene.year} 年节日主题生效期</summary>
            <dl>
              {periods.map(({ id, start, end }) => (
                <div key={id + start}>
                  <dt>{festivals.find(f => f.id === id)?.name}</dt>
                  <dd>{formatDay(start)}{end !== start && '至' + formatDay(end)}{id === 'countdown' && ' 18:00–24:00'}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </div>
      <iframe ref={frame} src={url} title="博客主题预览" onLoad={sendPreview} />
    </section>
  );
}
