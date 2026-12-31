'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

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

function geoPath(feature: Feature, bounds: { minX: number; minY: number; maxX: number; maxY: number }) {
  // GeoJSON 坐标 -> SVG 坐标（含 1 度边界留白）
  const toXY = (lon: number, lat: number) => {
    const pad = 1;
    const w = bounds.maxX - bounds.minX;
    const h = bounds.maxY - bounds.minY;
    const x = ((lon - (bounds.minX - pad)) / (w + pad * 2)) * 1000;
    const y = ((bounds.maxY + pad - lat) / (h + pad * 2)) * 900;
    return [x, y];
  };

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
}

export default function FootprintMap() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [bounds, setBounds] = useState({ minX: 0, minY: 0, maxX: 1, maxY: 1 });
  const [loaded, setLoaded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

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

  const paths = useMemo(() => features.map((feature) => ({
    name: feature.properties.name || '南海诸岛',
    d: geoPath(feature, bounds),
  })), [features, bounds]);

  function renderMap(interactive: boolean) {
    return (
      <svg viewBox="0 0 1000 900" className="fp-svg" aria-label="中国足迹地图">
        {paths.map(({ name, d }) => {
          const index = REGION_INDEX[name];
          const clickable = interactive && index !== undefined;
          const selected = clickable && active === index;
          const toggle = () => setActive(selected ? null : index);
          return (
            <path
              key={name}
              d={d}
              className={`fp-province${index !== undefined ? ' on' : ''}${selected ? ' active' : ''}`}
              tabIndex={clickable ? 0 : undefined}
              role={clickable ? 'button' : undefined}
              aria-label={clickable ? name : undefined}
              onClick={clickable ? toggle : undefined}
              onKeyDown={clickable ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggle();
                }
              } : undefined}
            >
              {interactive && <title>{name}</title>}
            </path>
          );
        })}
      </svg>
    );
  }

  return (
    <>
      <button
        type="button"
        className="space-rug"
        aria-label="查看足迹地图"
        onClick={() => dialog.current?.showModal()}
      >
        {loaded && renderMap(false)}
      </button>
      <dialog
        className="space-viewer footprint-wrap"
        ref={dialog}
        aria-label="足迹地图"
        onClose={() => setActive(null)}
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
      >
        <div className="footprint-body">
          <button type="button" className="space-close" aria-label="关闭地图" onClick={() => dialog.current?.close()}>×</button>
          <div className="footprint-map">
            <h2>足迹地图</h2>
            {loaded ? renderMap(true) : <p>地图加载中…</p>}
          </div>
          <div className="footprint-side">
            {active === null ? (
              <p>点击高亮省份查看照片</p>
            ) : (
              <>
                <h3>{FOOTPRINTS[active].label}</h3>
                <div className="fp-grid">
                  {FOOTPRINTS[active].photos.map((photo) => (
                    <figure key={photo.src}>
                      <img src={photo.src} alt={photo.caption} loading="lazy" />
                      <figcaption>{photo.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
