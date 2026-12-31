'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';

import FootprintMap from '@/components/FootprintMap';

export const dynamic = 'force-dynamic';

// 电影海报（纯图片瀑布，无标题文字）
const POSTERS = [
  '/static/space/movies/01_lalaland.jpg',
  '/static/space/movies/02_bladerunner2049.jpg',
  '/static/space/movies/03_grandbudapest.jpg',
  '/static/space/movies/04_inception.jpg',
  '/static/space/movies/05_interstellar.jpg',
  '/static/space/movies/07_shawshank.jpg',
  '/static/space/movies/08_godfather.jpg',
  '/static/space/movies/09_darkknight.jpg',
  '/static/space/movies/10_matrix.jpg',
  '/static/space/movies/11_pulpfiction.jpg',
  '/static/space/movies/12_fightclub.jpg',
  '/static/space/movies/13_jurassicpark.jpg',
  '/static/space/movies/14_schindler.jpg',
  '/static/space/movies/15_forrestgump.jpg',
  '/static/space/movies/16_lotr.jpg',
  '/static/space/movies/17_starwars.jpg',
  '/static/space/movies/18_silence.jpg',
  '/static/space/movies/19_12angrymen.jpg',
  '/static/space/movies/20_godfather2.jpg',
  '/static/space/movies/21_goodfellas.jpg',
  '/static/space/movies/22_seven.jpg',
  '/static/space/movies/23_spiritedaway.jpg',
  '/static/space/movies/24_parasite.jpg',
  // 用户自供海报
  ...Array.from({ length: 33 }, (_, i) => `/static/space/movies/user/u_${String(i + 1).padStart(2, '0')}.jpg`),
];

// 音乐（14 首，唱机读碟，点击换碟）
const MUSIC = [
  { title: 'CHIHIRO', artist: 'Billie Eilish', img: '/static/space/music/01_billie_chihiro.jpg' },
  { title: 'double take', artist: 'dhruv', img: '/static/space/music/02_dhruv_doubletake.jpg' },
  { title: 'Julie.', artist: 'Gallant', img: '/static/space/music/03_gallant_julie.jpg' },
  { title: 'Maybe', artist: 'Jay Sean', img: '/static/space/music/04_jaysean_maybe.jpg' },
  { title: 'All We Know', artist: 'Jay Sean', img: '/static/space/music/05_jaysean_allweknow.jpg' },
  { title: 'Say', artist: 'keshi', img: '/static/space/music/06_keshi_say.jpg' },
  { title: 'Soft Spot', artist: 'keshi', img: '/static/space/music/07_keshi_softspot.jpg' },
  { title: 'We Belong Together', artist: 'Mariah Carey', img: '/static/space/music/08_mariah_webelongtogether.jpg' },
  { title: 'Ride It', artist: 'Larissa Lambert ft. Jay Sean', img: '/static/space/music/09_larissa_rideit.jpg' },
  { title: '30 for 30', artist: 'SZA ft. Kendrick Lamar', img: '/static/space/music/10_sza_30for30.jpg' },
  { title: 'After Hours', artist: 'The Weeknd', img: '/static/space/music/11_weeknd_afterhours.jpg' },
  { title: "Fallin' Out", artist: 'Keyshia Cole', img: '/static/space/music/12_keyshia_fallinout.jpg' },
  { title: 'I Blame You', artist: 'Ledisi', img: '/static/space/music/13_ledisi_iblameyou.jpg' },
  { title: 'Call On Me', artist: 'Janet Jackson ft. Nelly', img: '/static/space/music/14_janet_callonme.jpg' },
];

// 自担墙（爱豆照片，乱序贴纸）
const IDOLS = Array.from({ length: 17 }, (_, i) => `/static/space/idols/idol_${String(i + 1).padStart(2, '0')}.jpg`);

const posterStreams = Array.from({ length: 7 }, (_, column) =>
  POSTERS.filter((_, index) => index % 7 === column)
);

type Gallery = { images: string[]; label: string; index: number };

export default function SpacePage() {
  const [activeSong, setActiveSong] = useState(0);
  const [paused, setPaused] = useState(false);
  const [curtainsClosed, setCurtainsClosed] = useState(false);
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const catalog = useRef<HTMLDialogElement>(null);
  const song = MUSIC[activeSong];

  function changeRecord(step: number) {
    setActiveSong((index) => (index + step + MUSIC.length) % MUSIC.length);
  }

  function openCatalog() {
    catalog.current?.showModal();
    catalog.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }

  function openGallery(images: string[], index: number, label: string) {
    setGallery({ images, index, label });
    viewer.current?.showModal();
  }

  function browse(step: number) {
    setGallery((current) => current && {
      ...current,
      index: (current.index + step + current.images.length) % current.images.length,
    });
  }

  return (
    <main className="space-stage">
      <div className="space-scroll">
        <div className={`space-room${paused ? ' paused' : ''}${curtainsClosed ? ' shaded' : ''}`}>
          <div className="space-world">
            <div className="space-ceiling" aria-hidden="true" />
            <div className="space-back-wall">
              <button
                type="button"
                className="space-window"
                aria-label={curtainsClosed ? '拉开窗帘' : '拉上窗帘'}
                title={curtainsClosed ? '拉开窗帘' : '拉上窗帘'}
                onClick={() => setCurtainsClosed(!curtainsClosed)}
              >
                <span className="space-snow" aria-hidden="true" />
                <span className="space-curtain" />
                <span className="space-curtain" />
              </button>
            </div>
            <div className="space-floor">
              <div className="space-planks" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => <span key={i} />)}
              </div>
              <FootprintMap />
            </div>
            <div className="space-left-wall">
              {posterStreams.map((stream, column) => (
                <div className="space-stream" key={column}>
                  {[0, 1].map((copy) => (
                    <div key={copy} className="space-strip" aria-hidden={copy === 1}>
                      {stream.map((src) => {
                        const index = POSTERS.indexOf(src);
                        return (
                          <button
                            key={src}
                            type="button"
                            aria-label={`电影海报 ${index + 1}`}
                            tabIndex={copy === 0 && index === 1 ? 0 : -1}
                            onClick={() => openGallery(POSTERS, index, '电影海报')}
                          >
                            <Image src={src} alt="" width={256} height={384} loading="eager" />
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="space-right-wall">
              <div className="space-photos">
                {IDOLS.map((src, index) => (
                  <button
                    type="button"
                    key={src}
                    tabIndex={index === 0 ? 0 : -1}
                    aria-label={`拍立得 ${index + 1}`}
                    onClick={() => openGallery(IDOLS, index, '拍立得')}
                  >
                    <Image src={src} alt="" width={256} height={256} loading="eager" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-cabinet-side" aria-hidden="true" />
            <div className="space-cabinet">
              <button
                type="button"
                className="space-albums"
                aria-label="展开唱片目录"
                title="展开唱片目录"
                aria-haspopup="dialog"
                onClick={openCatalog}
              >
                {MUSIC.map((record, index) => (
                  <span key={record.title} className={index === activeSong ? 'selected' : ''}>
                    <img src={record.img} alt="" />
                  </span>
                ))}
              </button>
            </div>
            <div className="space-counter" aria-hidden="true" />
            <div className="space-player">
              <button className="space-vinyl" type="button" aria-label="换下一张唱片" onClick={() => changeRecord(1)}>
                <img src={song.img} alt="" />
              </button>
              <div className="space-tonearm" aria-hidden="true" />
              <div className="space-dial" aria-hidden="true" />
            </div>
            <div className="space-console">
              <button type="button" aria-label="上一张唱片" onClick={() => changeRecord(-1)}>‹</button>
              <button className="space-track" type="button" aria-haspopup="dialog" onClick={openCatalog}>
                <strong>{song.title}</strong>
                <span>{song.artist}</span>
              </button>
              <button type="button" aria-label="下一张唱片" onClick={() => changeRecord(1)}>›</button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-tools">
        <h1>自留地</h1>
        <button type="button" onClick={() => setPaused(!paused)}>{paused ? '继续特效' : '暂停特效'}</button>
      </div>

      <dialog
        className="space-viewer space-catalog"
        ref={catalog}
        aria-labelledby="catalog-title"
        onClick={(event) => { if (event.target === catalog.current) catalog.current.close(); }}
      >
        <div className="space-catalog-body">
          <div className="space-catalog-head">
            <h2 id="catalog-title">唱片目录</h2>
            <button type="button" className="space-close" aria-label="关闭目录" onClick={() => catalog.current?.close()}>×</button>
          </div>
          <div className="space-records">
            {MUSIC.map((record, index) => (
              <button
                type="button"
                key={record.title}
                aria-pressed={activeSong === index}
                onClick={() => {
                  setActiveSong(index);
                  catalog.current?.close();
                }}
              >
                <img src={record.img} alt="" />
                <span><strong>{record.title}</strong>{record.artist}</span>
              </button>
            ))}
          </div>
        </div>
      </dialog>

      <dialog
        className="space-viewer"
        ref={viewer}
        aria-label={gallery?.label}
        onClose={() => setGallery(null)}
        onClick={(event) => { if (event.target === viewer.current) viewer.current.close(); }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') browse(-1);
          if (event.key === 'ArrowRight') browse(1);
        }}
      >
        {gallery && (
          <div className="space-preview">
            <button type="button" className="space-close" aria-label="关闭" onClick={() => viewer.current?.close()}>×</button>
            <img src={gallery.images[gallery.index]} alt={`${gallery.label} ${gallery.index + 1}`} />
            <div className="space-browse">
              <button type="button" aria-label="上一张图片" onClick={() => browse(-1)}>‹</button>
              <span>{gallery.index + 1} / {gallery.images.length}</span>
              <button type="button" aria-label="下一张图片" onClick={() => browse(1)}>›</button>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
