'use client';

import { useEffect, useState } from 'react';
import { getChangelogs } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';
import type { Changelog } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default function ChangelogPage() {
  const [logs, setLogs] = useState<Changelog[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    getChangelogs().then(setLogs);
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <span className="path-badge">/changelog</span>
          <h1>版本更新记录</h1>
        </div>

        {logs.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>还没有更新记录。</div>
        ) : (
          <div className="changelog-list">
            {logs.map((c) => (
              <div className="card changelog-item" key={c.id}>
                <div className="changelog-item-head">
                  <span className="changelog-item-ver">v{c.version}</span>
                  <span className="changelog-item-title">{c.title}</span>
                  <span className="changelog-item-date">{c.date}</span>
                </div>
                {c.body ? (
                  <div className="changelog-item-body">
                    {c.body.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                      <p key={i}>{para.trim()}</p>
                    ))}
                  </div>
                ) : null}
                {loggedIn && c.admin_note ? (
                  <div className="changelog-item-admin">
                    {c.admin_note.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                      <p key={i}>{para.trim()}</p>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            <div className="changelog-admin-note">{loggedIn ? '（已登录，可查看管理员功能说明）' : '（管理员功能说明，需管理员权限查看）'}</div>
          </div>
        )}

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
