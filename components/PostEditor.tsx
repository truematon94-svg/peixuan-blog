'use client';

import { useState, useRef, useEffect } from 'react';
import { renderHtml } from '@/lib/render';
import { uploadImage } from '@/lib/storage';

type Cat = { id: number; name: string };

// 语法帮助内容（与 render.ts 实际支持一一对应）
const SYNTAX_GROUPS: { title: string; items: { syntax: string; desc: string }[] }[] = [
  {
    title: '标题',
    items: [
      { syntax: '## 二级标题', desc: '## 开头' },
      { syntax: '### 三级标题', desc: '### 开头' },
      { syntax: '#### 四级标题', desc: '#### 开头' },
    ],
  },
  {
    title: '文字样式',
    items: [
      { syntax: '**加粗**', desc: '两个星号包裹' },
      { syntax: '*斜体*', desc: '一个星号包裹' },
      { syntax: '`行内代码`', desc: '反引号包裹' },
    ],
  },
  {
    title: '列表',
    items: [
      { syntax: '- 项目一', desc: '减号开头，逐行写' },
      { syntax: '1. 第一步', desc: '数字+点开头' },
    ],
  },
  {
    title: '引用',
    items: [{ syntax: '> 引用内容', desc: '大于号开头，多行可连写' }],
  },
  {
    title: '图片',
    items: [
      { syntax: '![描述](图片地址)', desc: '单独成段即为大图' },
      { syntax: '[[img:文件名]]', desc: '旧版配图写法（兼容）' },
    ],
  },
  {
    title: '公式',
    items: [
      { syntax: '$$ E=mc^2 $$', desc: '整块独立公式' },
      { syntax: '$x^2$', desc: '行内公式' },
    ],
  },
  {
    title: '代码块',
    items: [{ syntax: '```\n代码\n```', desc: '三个反引号包裹' }],
  },
  {
    title: '其它',
    items: [
      { syntax: '---', desc: '分隔线（单独成段）' },
      { syntax: 'https://...', desc: '网址自动变成链接' },
    ],
  },
];

export default function PostEditor({
  initialTitle = '',
  initialText = '',
  initialCategoryId = '',
  initialCover = '',
  initialDate = '',
  initialTags = '',
  initialVisibility = 'public',
  categories,
  submitting,
  submitLabel,
  onSubmit,
}: {
  initialTitle?: string;
  initialText?: string;
  initialCategoryId?: string;
  initialCover?: string;
  initialDate?: string;
  initialTags?: string;
  initialVisibility?: string;
  categories: Cat[];
  submitting: boolean;
  submitLabel: string;
  onSubmit: (payload: { title: string; text: string; categoryId: string; cover: string; date: string; tags: string; visibility: string }) => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [text, setText] = useState(initialText);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [cover, setCover] = useState(initialCover);
  const [date, setDate] = useState(initialDate);
  const [tags, setTags] = useState(initialTags);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [uploading, setUploading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const wordCount = text.replace(/\s/g, '').length;

  // 切换到预览时，渲染完 HTML 后触发 MathJax 重排
  useEffect(() => {
    if (mode === 'preview') {
      const M = (window as any).MathJax;
      if (M && M.typesetPromise) {
        requestAnimationFrame(() => { M.typesetPromise().catch(() => {}); });
      }
    }
  }, [mode, text]);

  // 点击面板外关闭语法帮助
  useEffect(() => {
    if (!helpOpen) return;
    const onDoc = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest('.syntax-pop')) setHelpOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [helpOpen]);

  // 在光标处插入文本（支持选区包裹）
  function insertAtCursor(before: string, after = '', placeholder = '') {
    const ta = textRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? text.length;
    const end = ta.selectionEnd ?? text.length;
    const selected = text.slice(start, end) || placeholder;
    const next = text.slice(0, start) + before + selected + after + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + before.length + selected.length + after.length;
      ta.selectionStart = ta.selectionEnd = pos;
    });
  }

  function wrapSelection(left: string, right: string, placeholder = '') {
    const ta = textRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? text.length;
    const end = ta.selectionEnd ?? text.length;
    const selected = text.slice(start, end) || placeholder;
    const next = text.slice(0, start) + left + selected + right + text.slice(end);
    setText(next);
    requestAnimationFrame(() => {
      ta.focus();
      if (!text.slice(start, end)) {
        ta.selectionStart = start + left.length;
        ta.selectionEnd = start + left.length + selected.length;
      } else {
        ta.selectionStart = ta.selectionEnd = start + left.length + selected.length + right.length;
      }
    });
  }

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
    if (!title.trim()) { setError('请先填写标题'); return; }
    if (!text.trim()) { setError('请先填写正文'); return; }
    onSubmit({ title: title.trim(), text, categoryId, cover, date, tags: tags.trim(), visibility });
  }

  // 快捷工具栏按钮定义
  const tools: { icon: string; label: string; run: () => void }[] = [
    { icon: 'H2', label: '二级标题', run: () => insertAtCursor('## ', '', '标题') },
    { icon: 'B', label: '加粗', run: () => wrapSelection('**', '**', '加粗文字') },
    { icon: 'I', label: '斜体', run: () => wrapSelection('*', '*', '斜体文字') },
    { icon: '❝', label: '引用', run: () => insertAtCursor('> ', '', '引用内容') },
    { icon: '≡', label: '无序列表', run: () => insertAtCursor('- ', '', '列表项') },
    { icon: '1.', label: '有序列表', run: () => insertAtCursor('1. ', '', '列表项') },
    { icon: '</>', label: '代码块', run: () => insertAtCursor('```\n', '\n```', '代码') },
    { icon: '∑', label: '公式', run: () => insertAtCursor('$$\n', '\n$$', 'E=mc^2') },
    { icon: '🔗', label: '链接', run: () => wrapSelection('[', '](https://)', '链接文字') },
    { icon: '―', label: '分隔线', run: () => insertAtCursor('\n\n---\n\n') },
  ];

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
        <label htmlFor="date">发布日期</label>
        <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <span className="field-hint">留空则使用当前时间；设置后文章按此日期排序显示</span>
      </div>

      <div className="form-field">
        <label htmlFor="tags">标签（选填）</label>
        <input type="text" id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="多个标签用逗号分隔，如：线性代数,回归,机器学习" />
        <span className="field-hint">逗号分隔的标签，会展示在文章卡片和详情页</span>
      </div>

      <div className="form-field">
        <label htmlFor="visibility">可见性</label>
        <select id="visibility" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="public">公开（所有人可见）</option>
          <option value="private">私密（仅自己可见）</option>
        </select>
        <span className="field-hint">私密文章不会出现在列表和首页，仅登录后自己可见</span>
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
          <div className="editor-head-right">
            <span className="editor-count">{wordCount} 字</span>
            <div className="editor-tabs">
              <button type="button" className={mode === 'edit' ? 'tab active' : 'tab'} onClick={() => setMode('edit')}>编辑</button>
              <button type="button" className={mode === 'preview' ? 'tab active' : 'tab'} onClick={() => setMode('preview')}>预览</button>
            </div>
          </div>
        </div>

        {mode === 'edit' ? (
          <>
            <div className="editor-toolbar">
              {tools.map((t) => (
                <button key={t.label} type="button" className="tool-btn" title={t.label} onClick={t.run}>
                  {t.icon}
                </button>
              ))}
              <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? '上传中…' : '🖼 插图'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickImage} />

              <div className="syntax-wrap">
                <button type="button" className="syntax-btn" onClick={() => setHelpOpen((v) => !v)}>
                  ? 语法
                </button>
                {helpOpen ? (
                  <div className="syntax-pop">
                    <div className="syntax-pop-title">常用语法</div>
                    {SYNTAX_GROUPS.map((g) => (
                      <div className="syntax-group" key={g.title}>
                        <div className="syntax-group-title">{g.title}</div>
                        {g.items.map((it) => (
                          <div className="syntax-row" key={it.syntax}>
                            <code className="syntax-code">{it.syntax}</code>
                            <span className="syntax-desc">{it.desc}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
            <textarea id="text" ref={textRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="在这里写正文……" required />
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
