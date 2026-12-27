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
      out.push('<' + tag + '>' + inline(headingMatch[2].trim()) + '</' + tag + '>');
      continue;
    }

    const content = inline(block).replace(/\n/g, '<br>');
    out.push('<p>' + content + '</p>');
  }
  return out.join('');
}

// 阅读时长（每分钟约 400 字）
export function readingTime(text: string): number {
  return Math.max(1, Math.ceil(text.length / 400));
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
