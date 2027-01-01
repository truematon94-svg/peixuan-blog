'use client';

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { festivalPicture, festivals, seasonForMonth, seasons, shanghaiTime, timeTheme, type Mode, type ThemePreview, type ThemeScene } from '@/lib/theme';

const ThemeContext = createContext<{
  scene: ThemeScene;
  mode: Mode;
  preview: boolean;
} | null>(null);

export function useSiteTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('Missing ThemeProvider');
  return context;
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [automatic, setAutomatic] = useState<ThemePreview>({ season: 'winter', festival: '', year: 0, mode: 'light' });
  const [preview, setPreview] = useState<ThemePreview | null>(null);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (window.parent === window || event.source !== window.parent || event.origin !== window.location.origin) return;
      if (event.data?.type !== 'theme-preview') return;
      const value = event.data.scene as ThemePreview;
      if (!value || !Object.hasOwn(seasons, value.season) || !['dark', 'light'].includes(value.mode)) return;
      if (value.festival && !festivals.some((festival) => festival.id === value.festival && festival.season === value.season)) return;
      setPreview(value);
    };
    window.addEventListener('message', receive);
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'theme-preview-ready' }, window.location.origin);
    }
    let stopped = false;
    let timer: number;
    const calendar = import('@/lib/theme-calendar');
    let revision = 0;
    async function refresh() {
      const request = ++revision;
      window.clearTimeout(timer);
      const now = new Date();
      const local = shanghaiTime(now);
      const year = local.getUTCFullYear();
      const month = local.getUTCMonth() + 1;
      const { mode, delay } = timeTheme(now);
      timer = window.setTimeout(refresh, delay);
      setAutomatic(previous => previous.mode === mode ? previous : { ...previous, mode });
      try {
        const { themeAt } = await calendar;
        if (!stopped && revision === request) setAutomatic({ ...themeAt(now), mode });
      } catch {
        if (!stopped && revision === request) setAutomatic({ season: seasonForMonth(month), festival: '', year, mode });
      }
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const scene = preview ?? automatic;
  const activeMode = scene.mode;
  const holiday = festivals.find((item) => item.id === scene.festival);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = activeMode;
    root.dataset.season = scene.season;
    root.dataset.festival = scene.festival;
    root.toggleAttribute('data-preview', Boolean(preview));
    if (holiday) {
      root.style.setProperty('--holiday-day', holiday.color);
      root.style.setProperty('--holiday-night', holiday.accent);
      root.style.setProperty('--holiday-image', 'url("' + festivalPicture(holiday.id, activeMode) + '")');
    } else {
      root.style.removeProperty('--holiday-day');
      root.style.removeProperty('--holiday-night');
      root.style.removeProperty('--holiday-image');
    }
  }, [activeMode, scene, preview, holiday]);

  return (
    <ThemeContext.Provider value={{ scene, mode: activeMode, preview: Boolean(preview) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function FestivalMark({ className = '' }: { className?: string }) {
  const { scene } = useSiteTheme();
  const index = festivals.findIndex((item) => item.id === scene.festival);
  if (index < 0) return null;
  const style = {
    backgroundPosition: (index % 6) * 20 + '% ' + Math.floor(index / 6) * 100 / 3 + '%',
  } satisfies CSSProperties;
  return <span className={'festival-mark ' + className} style={style} title={festivals[index].name} aria-hidden="true" />;
}
