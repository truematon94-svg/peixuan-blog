# 李沛轩个人博客（Next.js 版）

基于 Next.js + Supabase 的个人博客，从 Django 版 1:1 迁移而来。视觉、交互、数据完全一致。

线上地址：https://peixuan-blog.vercel.app

## 技术栈

- **框架**：Next.js 15（App Router）+ React 19 + TypeScript
- **数据库**：Supabase（PostgreSQL + Auth + Storage）
- **部署**：Vercel（连接 GitHub 自动部署）
- **公式**：MathJax（本地 vendor，不走 CDN）

## 页面结构

| 路由 | 说明 |
|------|------|
| `/` | 首页（Hero + 影像手记 + 个人新闻） |
| `/articles` | 博客列表（分类占比 + 发布热力图 + 文章卡片） |
| `/posts/[id]` | 文章详情（左侧目录 TOC + 正文 + 标签 + 阅读统计） |
| `/posts/new` | 写文章（需登录） |
| `/posts/[id]/edit` | 编辑文章（需登录） |
| `/research` | 科研（论文列表） |
| `/album` | 相册（朋友圈动态结构，分类 + 年份分层） |
| `/news` | 个人新闻（时间轴，全部列表） |
| `/cv` | 简历 |
| `/stack` | 技术栈 |
| `/friends` | 友链 |
| `/guestbook` | 留言板 |
| `/login` `/logout` | 登录 / 退出 |
| `/admin` | 管理后台（含阅读统计标签页） |

## 核心功能

- **文章系统**：Markdown 渲染（标题 / 列表 / 引用 / LaTeX 公式 / 图片），左侧目录导航（TOC），真实字数统计、预计阅读时长，标签云，封面图，管理员日期编辑。
- **阅读统计**：`beforeunload` + `visibilitychange` 双保险埋点，记录用户停留时长，仅管理员可见（文章页底部 + 后台标签页）。
- **个人新闻**：时间轴风格，主页最多展示 7 条（最新优先），`/news` 查看全部。
- **相册**：朋友圈动态结构，支持分类与年份分层。
- **多语言**：中英文切换（i18n）。
- **暗色模式**：支持浅色 / 深色主题切换。

## 本地运行

```bash
npm install
cp .env.local.example .env.local   # 填入你的 Supabase URL 和 anon key
npm run dev                        # 开发模式 http://localhost:3000
```

生产模式：

```bash
npm run build
npm start
```

## 环境变量

在 `.env.local`（本地）或 Vercel 项目设置里配置：

```
NEXT_PUBLIC_SUPABASE_URL=你的 Supabase 项目 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的 anon key
```

> 没有配置 Supabase 时，站点会自动回退到 `lib/seed-data.json` 里的种子数据（本地预览用），但留言板、登录、写文章功能不可用。

## 数据库

建表和种子数据 SQL 在 `supabase-schema.sql`。首次部署时在 Supabase 的 SQL Editor 里运行一次即可。

数据表：

- `categories` 文章分类
- `posts` 文章（含 `tags` 标签字段、`cover` 封面）
- `tags` 科研论文标签
- `papers` 科研论文
- `educations` 教育经历
- `news` 个人新闻
- `messages` 留言
- `reading_stats` 阅读时长统计
- `site_profile` 首页介绍
- `album_categories` / `album_posts` / `album_photos` 相册
- `photos` 照片（旧结构，已弃用）

## 部署到 Vercel

1. 把本仓库推到 GitHub；
2. 在 Vercel 里 **Import Project** 选择这个仓库；
3. 框架自动识别 Next.js；
4. 在 **Environment Variables** 里填 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`；
5. 点击 **Deploy**。

以后每次 `git push`，Vercel 会自动重新构建上线。

## 修改内容

- **改文章 / 照片 / 教育 / 新闻**：在 Supabase 后台（Table Editor）直接改，或通过博客登录后写文章；
- **改样式 / 加功能**：改代码后 `git push`，Vercel 自动更新。

> 说明：文章正文中的配图（`[[img:xxx.svg]]` 等）走的是仓库 `public/static/blogs/img/` 下的静态文件，随 `git push` 上线；封面上传图走 Supabase Storage。两者互不影响。
