// 1:1 还原 Django models.py 的 render_html 逻辑，并扩展了完整 Markdown 语法
// 支持：## 标题、> 引用、[[img:文件名]] 配图、![alt](url) 插图、$$...$$ / $...$ 公式、
//       **加粗**、*斜体*、`行内代码`、- 无序列表、1. 有序列表、```代码块```、--- 分隔线、URL 自动链接

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const urlRe = /(https?:\/\/[A-Za-z0-9\-._~:/?#\[\]@!$&'()*+,;=%]+)/;

function autolink(text: string): string {
  const escaped = escapeHtml(text);
  return escaped.replace(
    urlRe,
    '<a href="$1" target="_blank" rel="noopener">$1</a>'
  );
}

// 行内 Markdown：加粗 **x**、斜体 *x*、行内代码 `x`（先做代码，避免 ** 里的反引号被误处理）
function inline(text: string): string {
  let s = escapeHtml(text);
  // 行内代码 `...`
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  // 加粗 **...**
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // 斜体 *...*（不匹配 ** 已处理后的内容）
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  // 自动链接
  s = s.replace(
    urlRe,
    '<a href="$1" target="_blank" rel="noopener">$1</a>'
  );
  return s;
}

export function renderHtml(rawText: string): string {
  // 归一化换行符：Supabase 返回的文本含 \r\n（Windows 换行），会导致空行切分失败、公式/标题无法识别
  const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const out: string[] = [];
  const blocks = text.split('\n\n');
  for (const rawBlock of blocks) {
    const block = rawBlock.trim();
    if (!block) continue;

    // 配图标记 [[img:xxx]] —— 兼容旧文章；支持本地路径或完整 URL
    if (block.startsWith('[[') && block.endsWith(']]')) {
      const name = block.slice(2, -2).trim();
      if (name.startsWith('img:')) {
        let src = name.slice(4).trim();
        // 完整 URL（http/https）直接使用；否则当作本地静态图
        if (!/^https?:\/\//i.test(src)) {
          src = '/static/blogs/img/' + src;
        }
        out.push(
          '<figure><img src="' + escapeHtml(src) + '" alt="配图" loading="lazy"/></figure>'
        );
      }
      continue;
    }

    // Markdown 图片语法 ![alt](url) —— 支持自由插图
    const mdImg = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (mdImg) {
      const alt = mdImg[1] || '配图';
      const src = mdImg[2];
      out.push(
        '<figure><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="lazy"/></figure>'
      );
      continue;
    }

    // 独立的块级公式：整块以 $$ 开头并以 $$ 结尾
    // 用 <div class="math-block"> 包裹，避免 $$ 跨 <p> 边界导致 MathJax 无法配对
    if (block.startsWith('$$') && block.endsWith('$$')) {
      out.push('<div class="math-block">' + block + '</div>');
      continue;
    }

    // 分隔线 --- 或 ***
    if (/^(-{3,}|\*{3,})$/.test(block)) {
      out.push('<hr/>');
      continue;
    }

    // 代码块 ```...```
    if (block.startsWith('```')) {
      const code = block.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
      out.push('<pre><code>' + escapeHtml(code) + '</code></pre>');
      continue;
    }

    const lines = block.split('\n');
    // 引用块
    if (lines.every((l) => l.trimStart().startsWith('> '))) {
      const content = lines
        .map((l) => inline(l.trimStart().slice(2)))
        .join('<br>');
      out.push('<blockquote>' + content + '</blockquote>');
      continue;
    }
    // 无序列表
    if (lines.every((l) => /^\s*[-*+]\s+/.test(l))) {
      const items = lines.map((l) => '<li>' + inline(l.replace(/^\s*[-*+]\s+/, '')) + '</li>').join('');
      out.push('<ul>' + items + '</ul>');
      continue;
    }
    // 有序列表
    if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
      const items = lines.map((l) => '<li>' + inline(l.replace(/^\s*\d+[.)]\s+/, '')) + '</li>').join('');
      out.push('<ol>' + items + '</ol>');
      continue;
    }
    // 标题（## / ### / #### 三级）
    const headingMatch = lines.length === 1 ? lines[0].trimStart().match(/^(#{2,4})\s+(.+)$/) : null;
    if (headingMatch) {
      const level = headingMatch[1].length; // 2/3/4
      const tag = 'h' + Math.min(level, 4);
      const rawTitle = headingMatch[2].trim();
      const plain = rawTitle
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim();
      const id = slugify(plain);
      out.push('<' + tag + ' id="' + escapeHtml(id) + '">' + inline(rawTitle) + '</' + tag + '>');
      continue;
    }

    const content = inline(block).replace(/\n/g, '<br>');
    out.push('<p>' + content + '</p>');
  }
  return out.join('');
}

// 生成标题锚点 id（中文友好：保留中英文数字，空格转连字符，去重）
function slugify(s: string): string {
  const base = s
    .trim()
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'section';
}

// 从 Markdown 提取标题，生成目录（返回 [{ id, text, level }]）
export type TocItem = { id: string; text: string; level: number };
export function extractToc(rawText: string): TocItem[] {
  const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const items: TocItem[] = [];
  const seen = new Set<string>();
  for (const rawLine of text.split('\n')) {
    const m = rawLine.trimStart().match(/^(#{2,4})\s+(.+)$/);
    if (!m) continue;
    const level = m[1].length;
    const title = m[2].trim();
    // 去掉标题里的行内 markdown 符号，得到纯文本
    const plain = title
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
      .trim();
    if (!plain) continue;
    let id = slugify(plain);
    let n = 2;
    while (seen.has(id)) { id = slugify(plain) + '-' + n; n++; }
    seen.add(id);
    items.push({ id, text: plain, level });
  }
  return items;
}

// 统计正文真实可见字数（剔除 Markdown 语法符号、图片标记、代码块、公式等）
export function wordCount(rawText: string): number {
  const text = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  let s = text
    // 图片：[[img:xxx]] 与 ![alt](url)
    .replace(/\[\[img:[^\]]*\]\]/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    // 代码块（```...```）
    .replace(/```[\s\S]*?```/g, '')
    // 公式块 $$...$$
    .replace(/\$\$[\s\S]*?\$\$/g, '')
    // 行内公式 $...$
    .replace(/\$[^$\n]+\$/g, '')
    // 标题 # 符号
    .replace(/^#{2,4}\s+/gm, '')
    // 引用 > 符号
    .replace(/^>\s?/gm, '')
    // 列表符号 - * + 和 数字.
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    // 分隔线 --- ***
    .replace(/^(-{3,}|\*{3,})$/gm, '')
    // 加粗/斜体/行内代码标记
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
  // 去掉所有空白，剩下的就是实际可读字符数（中文+英文+数字）
  const visible = s.replace(/\s/g, '');
  return visible.length;
}

// 阅读时长：按真实字数估算（中文约 300 字/分钟，中英混合取 300，更贴近真实阅读速度）
export function readingTime(text: string): number {
  const n = wordCount(text);
  if (n === 0) return 1;
  return Math.max(1, Math.round(n / 300));
}

// 归一化日期字符串：兼容 Supabase 的 ISO（含 +00:00 / 微秒）与本地 seed 的 "YYYY-MM-DD HH:mm:ss"
function parseDate(iso: string): Date {
  if (!iso) return new Date(NaN);
  // "YYYY-MM-DD HH:mm:ss"（本地 seed 格式）→ 补 T 与 Z
  let s = iso.trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    s = s.replace(' ', 'T') + 'Z';
  }
  return new Date(s);
}

// 日期格式化（对应 Django date:"Y 年 n 月 j 日"）
export function formatDateCn(iso: string): string {
  const d = parseDate(iso);
  return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
}

// 日期格式化（对应 Django date:"Y.m.d"）
export function formatDateDot(iso: string): string {
  const d = parseDate(iso);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '.' + m + '.' + day;
}
