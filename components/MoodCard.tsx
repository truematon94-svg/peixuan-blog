'use client';

import { useState } from 'react';

// 心情维度：5 行，每行 5 档（1-5）
// 每个维度一个主题色圆点（贴纸风，替代 emoji）
const DIMENSIONS = [
  { key: 'energy', label: '能量', color: 'var(--accent)' },
  { key: 'mood', label: '心情', color: '#f0a58f' },
  { key: 'focus', label: '专注', color: '#7a9cc6' },
  { key: 'stress', label: '压力', color: '#b09bd0' },
  { key: 'sleep', label: '睡眠', color: '#8fb5a0' },
] as const;

export type MoodData = {
  energy: number;
  mood: number;
  focus: number;
  stress: number;
  sleep: number;
  note: string;
  updated_at: string;
};

const EMPTY: MoodData = { energy: 3, mood: 3, focus: 3, stress: 3, sleep: 3, note: '', updated_at: '' };

function parseMood(raw: string): MoodData {
  if (!raw) return EMPTY;
  try {
    const o = JSON.parse(raw);
    return {
      energy: o.energy ?? 3,
      mood: o.mood ?? 3,
      focus: o.focus ?? 3,
      stress: o.stress ?? 3,
      sleep: o.sleep ?? 3,
      note: o.note ?? '',
      updated_at: o.updated_at ?? '',
    };
  } catch {
    return EMPTY;
  }
}

function fmtTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function MoodCard({
  raw,
  loggedIn,
  onSave,
}: {
  raw: string;
  loggedIn: boolean;
  onSave: (moodJson: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const data = parseMood(raw);

  // 编辑态临时值
  const [vals, setVals] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');

  function startEdit() {
    setVals({
      energy: data.energy,
      mood: data.mood,
      focus: data.focus,
      stress: data.stress,
      sleep: data.sleep,
    });
    setNote(data.note);
    setEditing(true);
  }

  async function save() {
    setSaving(true);
    const next: MoodData = {
      energy: vals.energy ?? 3,
      mood: vals.mood ?? 3,
      focus: vals.focus ?? 3,
      stress: vals.stress ?? 3,
      sleep: vals.sleep ?? 3,
      note: note.trim(),
      updated_at: new Date().toISOString(),
    };
    const ok = await onSave(JSON.stringify(next));
    setSaving(false);
    if (ok) setEditing(false);
  }

  return (
    <div className="card mood-card">
      <div className="mood-head">
        <span className="mood-title">今日状态</span>
        {loggedIn ? (
          <button className="mood-edit-btn" onClick={() => (editing ? setEditing(false) : startEdit())}>
            {editing ? '取消' : '编辑'}
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="mood-edit">
          {DIMENSIONS.map((d) => {
            const v = vals[d.key] ?? 3;
            return (
              <div className="mood-row" key={d.key}>
                <span className="mood-row-label"><span className="mood-dot-badge" style={{ background: d.color }} />{d.label}</span>
                <div className="mood-dots">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`mood-dot${n <= v ? ' on' : ''}`}
                      onClick={() => setVals((s) => ({ ...s, [d.key]: n }))}
                      aria-label={`${d.label} ${n} 档`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          <input
            className="mood-note-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="今天想对自己说的一句话…"
          />
          <div className="mood-actions">
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mood-rows">
            {DIMENSIONS.map((d) => {
              const v = data[d.key];
              return (
                <div className="mood-row" key={d.key}>
                  <span className="mood-row-label"><span className="mood-dot-badge" style={{ background: d.color }} />{d.label}</span>
                  <div className="mood-dots read">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={`mood-dot${n <= v ? ' on' : ''}`} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {data.note ? <div className="mood-note">“{data.note}”</div> : null}
          {data.updated_at ? (
            <div className="mood-time">更新于 {fmtTime(data.updated_at)}</div>
          ) : (
            <div className="mood-time mood-time-empty">还没记录今天的状态</div>
          )}
        </>
      )}
    </div>
  );
}
