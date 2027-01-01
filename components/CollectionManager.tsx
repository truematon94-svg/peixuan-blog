'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { deleteCollection, upsertCollection, type CollectionItem } from '@/lib/data';
import { uploadImage } from '@/lib/storage';
import { categoriesForBooks } from '@/lib/book-categories';

const COLLECT_TYPES: { key: string; label: string }[] = [
  { key: 'movie', label: '片单' },
  { key: 'music', label: '歌单' },
  { key: 'star', label: '心动墙' },
  { key: 'travel', label: '足迹' },
  { key: 'drama', label: '追剧' },
];

export default function CollectionManager({ items, onReload, flash, books = false }: {
  items: CollectionItem[];
  onReload: () => void;
  flash: (m: string) => void;
  books?: boolean;
}) {
  const empty = { type: books ? 'book' : 'movie', title: '', subtitle: '', category: '', note: '', cover: '', link: '', rating: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [custom, setCustom] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const groups = categoriesForBooks(items);
  const selected = items.find(item => item.id === editId);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() {
    setForm(empty);
    setEditId(null);
    setCustom(false);
  }

  async function uploadCover(file: File) {
    setBusy(true);
    try {
      const url = await uploadImage(file, 'books');
      if (url) set('cover', url);
      else flash('封面上传失败，请重试');
    } catch {
      flash('封面上传失败，请重试');
    } finally {
      setBusy(false);
    }
  }

  function edit(item: CollectionItem) {
    setEditId(item.id);
    setCustom(false);
    setForm({
      ...item,
      category: item.category?.trim() === '未分类' ? '' : item.category?.trim() || '',
      cover: item.cover || '',
      link: item.link || '',
    });
  }

  async function remove(id: number) {
    if (!confirm(books ? '删除这本书？' : '删除这条收藏？')) return;
    if (!await deleteCollection(id)) { flash('删除失败'); return; }
    if (editId === id) reset();
    flash('已删除');
    onReload();
  }

  async function save() {
    if (busy) return;
    if (!form.title.trim()) { flash(books ? '请填写书名' : '请填写标题'); return; }
    if (custom && !form.category.trim()) { flash('请填写自定义分类'); return; }
    const item = {
      ...form,
      title: form.title.trim(),
      category: form.category.trim(),
      cover: form.cover.trim(),
      link: form.link.trim(),
    };
    if (item.link && !/^https?:\/\//i.test(item.link)) { flash('请填写完整的网页链接'); return; }
    setBusy(true);
    try {
      const ok = await upsertCollection(selected ? { ...item, id: selected.id, order: selected.order } : item);
      if (!ok) { flash('保存失败，请重试'); return; }
      flash(books ? '图书已保存' : '已保存');
      reset();
      onReload();
    } catch {
      flash('保存失败，请重试');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{books ? (editId ? '编辑图书' : '添加图书') : (editId ? '编辑收藏' : '新增收藏')}</h3>
      <div className="admin-grid">
        {!books && (
          <select aria-label="收藏类型" value={form.type} onChange={(e) => set('type', e.target.value)}>
            {COLLECT_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        )}
        <input aria-label={books ? '书名' : '标题'} placeholder={books ? '书名（必填）' : '标题（必填）'} value={form.title} onChange={(e) => set('title', e.target.value)} />
        <input aria-label={books ? '作者' : '副标题'} placeholder={books ? '作者（选填）' : '副标题（选填）'} value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
        {books ? (
          <select aria-label="图书分类" value={custom ? '__custom' : form.category} onChange={event => {
            const value = event.target.value;
            setCustom(value === '__custom');
            set('category', value === '__custom' ? '' : value);
          }}>
            <option value="">未分类</option>
            {groups.map(group => (
              <optgroup key={group.name} label={group.name}>
                {group.subjects.filter(name => name !== '未分类').map(name => <option key={name}>{name}</option>)}
              </optgroup>
            ))}
            <option value="__custom">自定义分类</option>
          </select>
        ) : null}
        {(!books || custom) && <input aria-label="分类名称" placeholder={books ? '自定义分类名称' : '分类'} value={form.category} onChange={(e) => set('category', e.target.value)} />}
        <div className="admin-upload">
          <input aria-label="封面图网址" placeholder="封面图 URL（选填）" value={form.cover} onChange={(e) => set('cover', e.target.value)} />
          {books && <>
            <input ref={fileInput} hidden type="file" accept="image/*" onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) uploadCover(file);
            }} />
            <button type="button" disabled={busy} className="btn" onClick={() => fileInput.current?.click()}>上传封面</button>
          </>}
        </div>
        <input placeholder="跳转链接（选填）" value={form.link} onChange={(e) => set('link', e.target.value)} />
        <input placeholder="评分（选填，如 ★★★★★ 或 9.0）" value={form.rating} onChange={(e) => set('rating', e.target.value)} />
      </div>
      <textarea className="admin-textarea" placeholder={books ? '读书笔记或简评（选填）' : '一句话点评（选填）'} value={form.note} onChange={(e) => set('note', e.target.value)} />
      <div className="admin-actions">
        <button className="btn btn-primary" disabled={busy} onClick={save}>{busy ? '处理中…' : editId ? '保存修改' : books ? '添加图书' : '添加'}</button>
        {books && <Link className="btn" href="/collection">查看书斋</Link>}
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.length === 0 ? <div className="admin-hint">{books ? '还没有藏书' : '还没有收藏内容'}</div> : items.map((it) => (
          <div className="admin-row" key={it.id}>
            {it.cover ? <img className="admin-thumb" src={it.cover} alt="" /> : null}
            <div className="admin-row-main">
              <strong>{books ? it.title : (COLLECT_TYPES.find(t => t.key === it.type)?.label || it.type) + ' · ' + it.title}</strong>
              <span className="admin-row-sub">{[it.subtitle, it.category].filter(Boolean).join(' · ')}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" disabled={busy} onClick={() => edit(it)}>编辑</button>
              <button className="btn-ghost admin-del" disabled={busy} onClick={() => remove(it.id)}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
