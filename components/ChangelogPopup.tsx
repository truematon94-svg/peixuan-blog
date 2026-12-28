'use client';

import { useEffect, useState } from 'react';
import { getLatestChangelog } from '@/lib/data';
import type { Changelog } from '@/lib/data';

const SEEN_KEY = 'seen_changelog_version';

// 首页首开弹窗：展示最新更新，看过（localStorage 记录版本号）后不再弹，直到新版本
export default function ChangelogPopup() {
  const [changelog, setChangelog] = useState<Changelog | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const latest = await getLatestChangelog();
      if (cancelled || !latest) return;
      let seen = '';
      try { seen = localStorage.getItem(SEEN_KEY) || ''; } catch (e) {}
      // 用 version + id 作为唯一标识，避免同版本内容更新后不再提醒
      const key = `${latest.version}__${latest.id}`;
      if (seen !== key) {
        setChangelog(latest);
        setShow(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  function close() {
    if (changelog) {
      try { localStorage.setItem(SEEN_KEY, `${changelog.version}__${changelog.id}`); } catch (e) {}
    }
    setShow(false);
  }

  if (!show || !changelog) return null;

  const body = changelog.body.split(/\n+/).filter((p) => p.trim());

  return (
    <div className="changelog-overlay" onClick={close}>
      <div className="changelog-modal" onClick={(e) => e.stopPropagation()}>
        <div className="changelog-modal-head">
          <span className="changelog-badge">更新 v{changelog.version}</span>
          <button className="changelog-close" onClick={close} aria-label="关闭">×</button>
        </div>
        <h2 className="changelog-title">{changelog.title}</h2>
        {changelog.date ? <div className="changelog-date">{changelog.date}</div> : null}
        <div className="changelog-body">
          {body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="changelog-admin-note">（管理员功能更新说明，请登录后查看）</div>
        <div className="changelog-foot">
          <button className="btn btn-primary" onClick={close}>知道了</button>
        </div>
      </div>
    </div>
  );
}
