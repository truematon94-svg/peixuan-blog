'use client';

import { useState, useRef, useEffect } from 'react';
import { renderHtml } from '@/lib/render';
import { uploadImage } from '@/lib/storage';

type Cat = { id: number; name: string };

export default function PostEditor({
  initialTitle = '',
  initialText = '',
  initialCategoryId = '',
  initialCover = '',
  categories,
  submitting,
  submitLabel,
  onSubmit,
}: {
  initialTitle?: string;
  initialText?: string;
  initialCategoryId?: string;
  initialCover?: string;
  categories: Cat[];
  submitting: boolean;
  submitLabel: string;
  onSubmit: (payload: { title: string; text: string; categoryId: string; cover: string }) => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [text, setText] = useState(initialText);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [cover, setCover] = useState(initialCover);
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [uploading, setUploading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');

  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  // 切换到预览时，渲染完 HTML 后触发 MathJax 重排
  useEffect(() => {
    if (mode === 'preview') {
      const M = (window as any).MathJax;
      if (M && M.typesetPromise) {
        requestAnimationFrame(() => { M.typesetPromise().catch(() => {}); });
      }
    }
  }, [mode, text]);

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'posts');
    setUploading(false);
    if (!url) { setError('图片上传失败，请确认已创建 blog-images 桶并配置权限。'); return; }
    const ta = textRef.current;
    const insert = `![图片](${url})`;
    if (ta) {
      const start = ta.selectionStart ?? text.length;
      const end = ta.selectionEnd ?? text.length;
      const next = text.slice(0, start) + '\n\n' + insert + '\n\n' + text.slice(end);
      setText(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = start + insert.length + 4; });
    } else {
      setText((prev) => (prev ? prev + '\n\n' : '') + insert + '\n\n');
    }
  }

  async function onPickCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingCover(true);
    const url = await uploadImage(file, 'covers');
    setUploadingCover(false);
    if (!url) { setError('封面上传失败，请确认已创建 blog-images 桶并配置权限。'); return; }
    setCover(url);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !text.trim()) return;
    onSubmit({ title: title.trim(), text, categoryId, cover });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="title">标题</label>
        <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="文章标题" required />
      </div>

      <div className="form-field">
        <label htmlFor="category">分类</label>
        <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">（无分类）</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="form-field">
        <label>封面图（选填）</label>
        <div className="cover-picker">
          {cover ? <img className="cover-preview" src={cover} alt="封面" /> : null}
          <button type="button" className="btn-ghost" onClick={() => coverRef.current?.click()} disabled={uploadingCover}>
            {uploadingCover ? '上传中…' : cover ? '更换封面' : '🖼 上传封面'}
          </button>
          {cover ? (
            <button type="button" className="btn-ghost" onClick={() => setCover('')}>移除</button>
          ) : null}
          <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickCover} />
        </div>
      </div>

      <div className="form-field">
        <div className="editor-head">
          <label htmlFor="text">正文</label>
          <div className="editor-tabs">
            <button type="button" className={mode === 'edit' ? 'tab active' : 'tab'} onClick={() => setMode('edit')}>编辑</button>
            <button type="button" className={mode === 'preview' ? 'tab active' : 'tab'} onClick={() => setMode('preview')}>预览</button>
          </div>
        </div>

        {mode === 'edit' ? (
          <>
            <textarea id="text" ref={textRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="在这里写正文……" required />
            <div className="editor-toolbar">
              <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? '上传中…' : '🖼 插入图片'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickImage} />
              <span className="gb-note">支持 `![描述](图片地址)` 配图、`$$公式$$`、`## 标题`、`&gt; 引用`。</span>
            </div>
          </>
        ) : (
          <div className="editor-preview post card">
            {title ? <h1>{title}</h1> : null}
            {cover ? <figure><img src={cover} alt="封面" /></figure> : null}
            <div className="body" dangerouslySetInnerHTML={{ __html: renderHtml(text) || '<p style="color:var(--ink-3)">（还没有内容）</p>' }} />
          </div>
        )}
      </div>

      {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
      <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? '提交中…' : submitLabel}</button>
    </form>
  );
}
