'use client';

import { useEffect } from 'react';

export default function WeatherClock() {
  useEffect(() => {
    // 时钟
    function tick() {
      const n = new Date();
      const timeEl = document.getElementById('clock-time');
      const dateEl = document.getElementById('clock-date');
      if (timeEl) timeEl.textContent = n.toLocaleTimeString('zh-CN', { hour12: false });
      if (dateEl) dateEl.textContent = n.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
    }
    tick();
    const timer = setInterval(tick, 1000);

    // 天气
    const LAT = 22.5333, LON = 113.9333;
    function wmoText(code: number) {
      if (code === 0) return '晴';
      if (code === 1) return '大部晴朗';
      if (code === 2) return '多云';
      if (code === 3) return '阴';
      if (code === 45 || code === 48) return '雾';
      if (code >= 51 && code <= 57) return '毛毛雨';
      if (code >= 61 && code <= 67) return '雨';
      if (code >= 71 && code <= 77) return '雪';
      if (code >= 80 && code <= 82) return '阵雨';
      if (code >= 95 && code <= 99) return '雷暴';
      return '—';
    }
    function uvText(u: number) {
      if (u < 3) return '弱 · ' + u + '级';
      if (u < 6) return '中等 · ' + u + '级';
      if (u < 8) return '强 · ' + u + '级';
      return '很强 · ' + u + '级';
    }
    function set(id: string, val: string) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    }
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,uv_index&timezone=Asia%2FShanghai';
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        const c = d.current;
        const t = Math.round(c.temperature_2m);
        const feels = Math.round(c.apparent_temperature);
        set('wx-temp', t + '°');
        set('wx-cond', wmoText(c.weather_code) + ' · 实时');
        set('wx-feels', feels + '°');
        set('wx-hum', Math.round(c.relative_humidity_2m) + '%');
        set('wx-uv', uvText(Math.round(c.uv_index)));
      })
      .catch(() => {
        set('wx-cond', '天气加载失败');
      });

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="card clock-card reveal">
      <div className="clock-bg"></div>
      <div className="time" id="clock-time">--:--:--</div>
      <div className="date" id="clock-date"></div>
      <div className="loc">📍 中国 · 深圳</div>
      <div className="weather-row">
        <span className="temp" id="wx-temp">--°</span>
        <span className="cond" id="wx-cond">加载中…</span>
      </div>
      <div className="extra">
        <div className="e"><span className="k">体感</span><span className="v" id="wx-feels">--°</span></div>
        <div className="e"><span className="k">湿度</span><span className="v" id="wx-hum">--%</span></div>
        <div className="e"><span className="k">紫外线</span><span className="v" id="wx-uv">--</span></div>
      </div>
    </div>
  );
}
