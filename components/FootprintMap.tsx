'use client';

import { useEffect, useRef, useState } from 'react';

// 足迹数据：省份 -> 照片列表
type FootprintRegion = {
  name: string; // 省份名（与 GeoJSON properties.name 匹配）
  label: string; // 展示标签
  photos: { src: string; caption: string }[];
};

const FOOTPRINTS: FootprintRegion[] = [
  {
    name: '广东省',
    label: '广东 · 广州 / 深圳',
    photos: [
      { src: '/static/space/footprints/guangdong/gz_01.jpg', caption: '广州 · 在一起' },
      { src: '/static/space/footprints/guangdong/gz_02.jpg', caption: '广州' },
      { src: '/static/space/footprints/guangdong/gz_03.jpg', caption: '广州' },
      { src: '/static/space/footprints/guangdong/gz_04.jpg', caption: '广州' },
      { src: '/static/space/footprints/guangdong/gz_05.jpg', caption: '广州' },
      { src: '/static/space/footprints/guangdong/gz_06.jpg', caption: '广州 · 街拍' },
      { src: '/static/space/footprints/guangdong/gz_07.jpg', caption: '广州 · 画室' },
      { src: '/static/space/footprints/guangdong/gz_08.jpg', caption: '广州' },
      { src: '/static/space/footprints/guangdong/gz_09.jpg', caption: '广州' },
      { src: '/static/space/footprints/shenzhen/nanshan.jpg', caption: '深圳 · 南山' },
      { src: '/static/space/footprints/shenzhen/nanshan-day.jpg', caption: '深圳 · 南山' },
    ],
  },
];

// 省份 -> 照片索引映射（用于高亮与点击）
const REGION_INDEX: Record<string, number> = {};
FOOTPRINTS.forEach((r, i) => (REGION_INDEX[r.name] = i));

type Feature = {
  type: string;
  properties: { name?: string; adcode?: number };
  geometry: { type: string; coordinates: any };
};

export default function FootprintMap() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [bounds, setBounds] = useState({ minX: 0, minY: 0, maxX: 1, maxY: 1 });
  const [loaded, setLoaded] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/static/space/china_full.json');
        const gj = await res.json();
        const feats: Feature[] = gj.features || [];
        setFeatures(feats);

        // 计算边界（用于等比缩放 + 南海诸岛小图）
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const walk = (coords: any) => {
          if (typeof coords[0] === 'number') {
            const [x, y] = coords;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            return;
          }
          (coords as any[]).forEach(walk);
        };
        feats.forEach((f) => walk(f.geometry.coordinates));
        setBounds({ minX, minY, maxX, maxY });
        setLoaded(true);
      } catch (e) {
        console.error('加载地图数据失败', e);
      }
    })();
  }, []);

  // GeoJSON 坐标 -> SVG 坐标（含 6 度边界留白）
  const toXY = (lon: number, lat: number) => {
    const pad = 6;
    const w = bounds.maxX - bounds.minX;
    const h = bounds.maxY - bounds.minY;
    const x = ((lon - (bounds.minX - pad)) / (w + pad * 2)) * 1000;
    const y = ((bounds.maxY + pad - lat) / (h + pad * 2)) * 900;
    return [x, y];
  };

  const geoPath = (feature: Feature) => {
    const geom = feature.geometry;
    if (!geom) return '';
    const parts: string[] = [];
    const polygon = (rings: any[][]) => {
      rings.forEach((ring) => {
        let d = '';
        ring.forEach((pt, i) => {
          const [x, y] = toXY(pt[0], pt[1]);
          d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
        });
        d += 'Z';
        parts.push(d);
      });
    };
    if (geom.type === 'Polygon') polygon(geom.coordinates);
    else if (geom.type === 'MultiPolygon') geom.coordinates.forEach(polygon);
    return parts.join(' ');
  };

  const isFootprint = (name: string) => name in REGION_INDEX;
  const totalRegions = FOOTPRINTS.length;
  const totalPhotos = FOOTPRINTS.reduce((s, r) => s + r.photos.length, 0);

  return (
    <div className="footprint-wrap">
      <div className="footprint-stats">
        <span>已点亮 <b>{totalRegions}</b> 个省市</span>
        <span className="dot">·</span>
        <span><b>{totalPhotos}</b> 张影像</span>
      </div>

      <div className="footprint-body">
        <div className="footprint-map">
          {loaded && (
            <svg ref={svgRef} viewBox="0 0 1000 900" className="fp-svg" role="img" aria-label="中国足迹地图">
              {features.map((f, i) => {
                const name = f.properties?.name || '';
                const on = isFootprint(name);
                const d = geoPath(f);
                if (!d) return null;
                return (
                  <path
                    key={i}
                    d={d}
                    className={`fp-province${on ? ' on' : ''}${active === REGION_INDEX[name] ? ' active' : ''}`}
                    onClick={() => (on ? setActive(active === REGION_INDEX[name] ? null : REGION_INDEX[name]) : null)}
                    style={on ? { cursor: 'pointer' } : undefined}
                  >
                    <title>{name || '南海诸岛'}</title>
                  </path>
                );
              })}
            </svg>
          )}
          {!loaded && <div className="fp-loading">地图加载中…</div>}
        </div>

        {/* 右侧照片栏 */}
        <div className="footprint-side">
          {active === null ? (
            <div className="fp-side-empty">
              <div className="fp-side-title">影像掠影</div>
              <p>点击地图上高亮的省份，查看当时的照片。</p>
            </div>
          ) : (
            <div className="fp-side-album">
              <div className="fp-side-head">
                <span className="fp-side-title">{FOOTPRINTS[active].label}</span>
                <button className="fp-close" onClick={() => setActive(null)} aria-label="关闭">×</button>
              </div>
              <div className="fp-grid">
                {FOOTPRINTS[active].photos.map((p, i) => (
                  <figure className="fp-card" key={i}>
                    <img src={p.src} alt={p.caption} loading="lazy" />
                    <figcaption>{p.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
